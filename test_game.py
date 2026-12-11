from app import *


def test():
    r = new_room("TEST", "a", "A")
    for p in "bcd":
        add_player(r, p, p.upper())
    assert spin(r) is None and r["phase"] == "spin"
    r["killer"] = "a"
    force(r)
    assert r["phase"] == "prompts"
    add_prompt(r, "b", "q1", "q"); assert add_prompt(r, "c", "nope", "yt"); add_prompt(r, "c", "https://youtu.be/dQw4w9WgXcQ", "yt")
    assert start_round(r) is None and r["phase"] == "guess"
    assert submit_word(r, "b", "two words")  # rejected
    for p, w in [("a", "Cat"), ("b", "cat"), ("c", "dog"), ("d", "bird")]:
        submit_word(r, p, w)
    assert r["phase"] == "vote" and not r["players"]["b"]["alive"]  # matched killer
    assert vote(r, "b", "c")  # out player can't vote
    assert vote(r, "c", "a")  # can't vote killer
    vote(r, "c", "d"); vote(r, "a", "d"); vote(r, "d", "skip")
    assert not r["players"]["d"]["alive"] and r["phase"] == "prompts"
    start_round(r)
    submit_word(r, "a", "x"); submit_word(r, "c", "X")
    assert r["phase"] == "over" and r["winner"] == "killer"
    restart(r)
    assert r["phase"] == "lobby" and all(v["alive"] for v in r["players"].values())

    # survivors win when prompts run out
    r["killer"] = "a"; r["phase"] = "prompts"; add_prompt(r, "b", "q", "q"); start_round(r)
    for p, w in [("a", "x"), ("b", "y"), ("c", "z"), ("d", "w")]:
        submit_word(r, p, w)
    for p in "abcd":
        vote(r, p, "skip")
    assert r["phase"] == "over" and r["winner"] == "survivors"

    # rounds limit ends game even with prompts left
    restart(r); assert set_rounds(r, 0) and set_rounds(r, True) and set_rounds(r, "3")  # rejected
    set_rounds(r, 1); r["killer"] = "a"; r["phase"] = "prompts"
    add_prompt(r, "b", "q", "q"); add_prompt(r, "b", "q2", "q"); start_round(r)
    for p, w in [("a", "x"), ("b", "y"), ("c", "z"), ("d", "w")]:
        submit_word(r, p, w)
    for p in "abcd":
        vote(r, p, "skip")
    assert r["phase"] == "over" and r["winner"] == "survivors"
    print("ok")


if __name__ == "__main__":
    test()
