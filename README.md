# Killer

A browser party word game for 3 to 12 players. One player is the killer, and everyone knows who.
Each round a YouTube clip or a question is played and everyone answers with one word.
Anyone whose word matches the killer's is out. Then the group votes out anyone whose word
doesn't really fit. Survivors win if they last until the rounds or the prompts run out.

## How a game goes

1. Someone creates a room and shares the 4-letter code (tap the code to copy an invite link).
2. The host spins the wheel to pick the killer and sets how many rounds the killer gets.
3. Everyone adds YouTube links (paste several at once) or questions to a shared pool.
4. Each round: answer in one word, see the reveal, vote. The host can force the reveal or the
   vote count if someone is taking too long.

Players who refresh or drop out briefly keep their seat and rejoin automatically.

## Run it locally

```bash
pip install -r requirements.txt
uvicorn app:app --reload
```

Open http://localhost:8000 in a few browser tabs (or on phones on the same network, using
your machine's LAN address).

## Tests

```bash
python test_game.py
```

The game logic in `app.py` is plain synchronous functions on a room dict, so the test drives
whole games without a server.

## Layout

- `app.py`: FastAPI app. Game rules at the top (no I/O), WebSocket handling at the bottom.
  Rooms live in memory, so run a single instance.
- `static/index.html`: the whole client (HTML, CSS and JS in one file, no build step).
- `render.yaml`: one-click deploy on Render.
