import asyncio
import json
import random
import re
import string
import time
from uuid import uuid4
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI()
HERE = Path(__file__).parent
rooms: dict[str, dict] = {}  # ponytail: in-memory, single instance; add Redis if scaling out
MAX_PLAYERS = 12
GRACE = 15      # sec before a dropped player counts as gone (refresh/reconnect window)
ROOM_TTL = 1800  # sec an empty room is kept for rejoining
YT = re.compile(r"(?:youtube\.com/(?:watch\?(?:[^\s#]*&)?v=|shorts/|embed/|live/)|youtu\.be/)([\w-]{11})")


# ---------- game logic (sync, no I/O) ----------

def new_room(code, pid, name):
    r = dict(code=code, host=pid, phase="lobby", killer=None, spin_seq=0,
             prompts=[], current=None, last="", winner=None, rounds=5, round=0, players={})
    add_player(r, pid, name)
    return r


def add_player(r, pid, name):
    r["players"][pid] = dict(name=(name.strip()[:20] or "Player"), alive=True, connected=True,
                             word=None, ready=False, vote=None, ws=None)


def alive_ids(r):
    return [p for p, v in r["players"].items() if v["alive"]]


def active_ids(r):
    return [p for p, v in r["players"].items() if v["alive"] and v["connected"]]


def non_killers_alive(r):
    return [p for p in alive_ids(r) if p != r["killer"]]


def spin(r):
    if r["phase"] != "lobby" or len(r["players"]) < 3:
        return "Need 3+ players in lobby"
    r["killer"] = random.choice(list(r["players"]))
    r["spin_seq"] += 1
    r["phase"] = "spin"


def set_rounds(r, n):
    if r["phase"] != "lobby" or type(n) is not int or not 1 <= n <= 50:  # bool is an int subclass
        return "Rounds must be 1-50, set in lobby"
    r["rounds"] = n


MAX_PER_PLAYER = 50


def add_prompt(r, pid, text, kind):
    text = (text or "").strip()[:2000]
    if not text or r["phase"] not in ("lobby", "spin", "prompts"):
        return "Can't add prompt now"
    if kind == "yt":  # one paste may hold many links
        items = list(dict.fromkeys(YT.findall(text)))
        if not items:
            return "Not a valid YouTube link"
    elif kind == "q":
        items = [text[:300]]
    else:
        return "Pick YouTube link or question"
    for t in items:
        if any(x["kind"] == kind and x["text"] == t for x in r["prompts"]):
            continue  # dupe
        if sum(x["owner"] == pid for x in r["prompts"]) >= MAX_PER_PLAYER:
            return f"Max {MAX_PER_PLAYER} each"
        r["prompts"].append(dict(id=uuid4().hex[:8], owner=pid, kind=kind, text=t))


def remove_prompt(r, pid, id):
    r["prompts"] = [x for x in r["prompts"] if not (x["id"] == id and x["owner"] == pid)]


def start_round(r):
    if r["phase"] != "prompts" or not r["prompts"]:
        return "Need at least one prompt"
    x = r["prompts"].pop(random.randrange(len(r["prompts"])))
    r["current"] = dict(kind=x["kind"], text=x["text"])
    for v in r["players"].values():
        v.update(word=None, ready=False, vote=None)
    r["last"] = ""
    r["round"] += 1
    r["phase"] = "guess"


def submit_word(r, pid, word):
    p = r["players"][pid]
    word = (word or "").strip()
    if r["phase"] != "guess" or not p["alive"] or p["ready"]:
        return "Can't submit now"
    if not word or len(word.split()) != 1 or len(word) > 30:
        return "One word only (max 30 chars)"
    p["word"], p["ready"] = word, True
    advance(r)


def reveal(r):
    kw = (r["players"][r["killer"]]["word"] or "").casefold()
    out = []
    if kw:
        for pid in non_killers_alive(r):
            p = r["players"][pid]
            if (p["word"] or "").casefold() == kw:
                p["alive"] = False
                out.append(p["name"])
    r["last"] = ("Out for matching the killer: " + ", ".join(out)) if out else "Nobody matched the killer."
    for v in r["players"].values():
        v["vote"] = None
    r["phase"] = "vote"
    if not non_killers_alive(r):
        finish_round(r)


def vote(r, pid, target):
    p = r["players"][pid]
    if r["phase"] != "vote" or not p["alive"]:
        return "Can't vote now"
    if target != "skip" and (target == pid or target == r["killer"] or target not in alive_ids(r)):
        return "Invalid target"
    p["vote"] = target
    advance(r)


def tally(r):
    voters = active_ids(r)
    counts: dict[str, int] = {}
    for pid in voters:
        t = r["players"][pid]["vote"]
        if t and t != "skip":
            counts[t] = counts.get(t, 0) + 1
    msg = "Vote: nobody voted out."
    if counts:
        top, n = max(counts.items(), key=lambda kv: kv[1])
        if n * 2 > len(voters):
            r["players"][top]["alive"] = False
            msg = f"Vote: {r['players'][top]['name']} voted out for an invalid word."
    r["last"] += " " + msg
    finish_round(r)


def finish_round(r):
    if not non_killers_alive(r):
        r["phase"], r["winner"] = "over", "killer"
    elif not r["prompts"] or r["round"] >= r["rounds"]:
        r["phase"], r["winner"] = "over", "survivors"
    else:
        r["phase"] = "prompts"


def advance(r):
    """Move on if everyone active is done. Safe to call anytime."""
    act = active_ids(r)
    if not act:
        return
    if r["phase"] == "guess" and all(r["players"][p]["ready"] for p in act):
        reveal(r)
    elif r["phase"] == "vote" and all(r["players"][p]["vote"] is not None for p in act):
        tally(r)


def force(r):
    ph = r["phase"]
    if ph == "spin":
        r["phase"] = "prompts"
    elif ph == "guess":
        reveal(r)
    elif ph == "vote":
        tally(r)


def restart(r):
    if r["phase"] != "over":
        return
    r.update(phase="lobby", killer=None, prompts=[], current=None, last="", winner=None, round=0)
    for v in r["players"].values():
        v.update(alive=True, word=None, ready=False, vote=None)


def serialize(r, me):
    show_words = r["phase"] in ("vote", "over")
    players = []
    for pid, v in r["players"].items():
        players.append(dict(
            id=pid, name=v["name"], alive=v["alive"], connected=v["connected"], ready=v["ready"],
            voted=v["vote"] is not None,
            word=v["word"] if (show_words or pid == me) else None))
    return dict(type="state", code=r["code"], you=me, phase=r["phase"], host=r["host"],
                killer=r["killer"], spin_seq=r["spin_seq"], current=r["current"], last=r["last"],
                winner=r["winner"], prompts=len(r["prompts"]), rounds=r["rounds"], round=r["round"], mine=[x for x in r["prompts"] if x["owner"] == me],
                my_vote=r["players"][me]["vote"], players=players)


# ---------- I/O ----------

async def broadcast(r):
    for pid, v in list(r["players"].items()):
        if v["ws"] and v["connected"]:
            try:
                await v["ws"].send_json(serialize(r, pid))
            except Exception:
                v["connected"] = False


def purge_empty():
    now = time.time()
    for c in [c for c, r in rooms.items()
              if not any(v["connected"] for v in r["players"].values()) and now - r.get("idle", 0) > ROOM_TTL]:
        del rooms[c]


def pick_host(r):
    nxt = [p for p, v in r["players"].items() if v["connected"]]
    if nxt:
        r["host"] = nxt[0]


def leave(r, pid):
    """Explicit leave. Lobby: remove player. Mid-game: keep slot, mark offline (can rejoin by code)."""
    if r["phase"] == "lobby":
        del r["players"][pid]
    else:
        r["players"][pid].update(connected=False, ws=None)
    if r["host"] == pid:
        pick_host(r)
    if not any(v["connected"] for v in r["players"].values()):
        r["idle"] = time.time()
        if not r["players"]:
            rooms.pop(r["code"], None)
    advance(r)


async def grace(r, pid):
    await asyncio.sleep(GRACE)
    p = r["players"].get(pid)
    if not p or p["connected"]:
        return
    if r["host"] == pid:
        pick_host(r)
    advance(r)
    await broadcast(r)


@app.get("/")
def index():
    return FileResponse(HERE / "static" / "index.html", headers={"Cache-Control": "no-cache"})


# The client is built from web/ into static/ (see README); its hashed JS, CSS and fonts live in static/assets.
app.mount("/assets", StaticFiles(directory=HERE / "static" / "assets", check_dir=False), name="assets")


@app.get("/healthz")
def healthz():
    return "ok"


@app.websocket("/ws")
async def ws_endpoint(ws: WebSocket):
    await ws.accept()
    r = pid = None
    try:
        while True:
            try:
                m = json.loads(await ws.receive_text())
            except ValueError:
                continue
            if not isinstance(m, dict) or not isinstance(m.get("type"), str):
                continue
            t = m["type"]
            err = None
            if r is None:
                name = str(m.get("name", ""))
                pid = str(m.get("pid", "")).strip()[:64]
                if not pid:
                    await ws.send_json(dict(type="error", msg="Missing player id, reload the page"))
                    continue
                if t == "create":
                    purge_empty()
                    code = "".join(random.choices(string.ascii_uppercase, k=4))
                    while code in rooms:
                        code = "".join(random.choices(string.ascii_uppercase, k=4))
                    r = rooms[code] = new_room(code, pid, name)
                elif t == "join":
                    cand = rooms.get(str(m.get("room", "")).strip().upper())
                    if not cand:
                        err = "Room not found"
                    elif pid in cand["players"]:
                        cand["players"][pid]["connected"] = True
                        r = cand
                    elif cand["phase"] != "lobby":
                        err = "Game already started"
                    elif len(cand["players"]) >= MAX_PLAYERS:
                        err = "Room full"
                    else:
                        add_player(cand, pid, name)
                        r = cand
                if r is None:
                    pid = None
                    await ws.send_json(dict(type="error", msg=err or "Join first"))
                    continue
                r["players"][pid]["ws"] = ws
            else:
                is_host = r["host"] == pid
                if t == "spin" and is_host:
                    err = spin(r)
                elif t == "add_prompt":
                    err = add_prompt(r, pid, m.get("text"), m.get("kind"))
                elif t == "set_rounds" and is_host:
                    err = set_rounds(r, m.get("n"))
                elif t == "remove_prompt":
                    remove_prompt(r, pid, m.get("id"))
                elif t == "start_round" and is_host:
                    err = start_round(r)
                elif t == "word":
                    err = submit_word(r, pid, m.get("word"))
                elif t == "vote":
                    err = vote(r, pid, m.get("target"))
                elif t == "next" and is_host:
                    force(r)
                elif t == "restart" and is_host:
                    restart(r)
                elif t == "leave":
                    leave(r, pid)
                    await broadcast(r)
                    await ws.send_json(dict(type="left"))
                    r = pid = None
                    continue
                if err:
                    await ws.send_json(dict(type="error", msg=err))
            await broadcast(r)
    except WebSocketDisconnect:
        pass
    finally:
        if r and pid in r["players"] and r["players"][pid]["ws"] is ws:
            r["players"][pid]["connected"] = False
            r["idle"] = time.time()
            await broadcast(r)
            asyncio.create_task(grace(r, pid))  # host handoff + round advance only if they stay gone
