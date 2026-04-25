# Testing Business Tycoon (web build)

This is an idle/incremental game. The game loop produces money over time, and most interesting states require either grinding or cheating. To test efficiently, manipulate the persisted state via Chrome DevTools Protocol.

## Quick start

1. `npm install && npm run dev` — Vite dev server on `localhost:5173`.
2. Launch the real Chrome (not the shim at `/home/ubuntu/.local/bin/google-chrome`, which only POSTs to a CDP endpoint that may not exist):
   ```
   /opt/.devin/chrome/chrome/linux-137.0.7118.2/chrome-linux64/chrome \
     --no-sandbox --disable-dev-shm-usage --remote-debugging-port=29229 \
     --user-data-dir=/home/ubuntu/.browser_data_dir \
     --window-size=420,900 http://localhost:5173 &
   ```
3. Confirm: `curl -s http://localhost:29229/json/version` should return JSON. Then activate the window with `xdotool search --class chrome | head -1 | xargs xdotool windowactivate`.

## Manipulating game state via CDP

`browser_console` may report "Chrome is not in the foreground" because Chrome-for-Testing isn't recognized. Use websockets+CDP instead:

```python
import asyncio, json, websockets, urllib.request
async def evaluate(expr):
    tabs = json.loads(urllib.request.urlopen('http://localhost:29229/json').read())
    ws_url = next(t['webSocketDebuggerUrl'] for t in tabs if t['type']=='page')
    async with websockets.connect(ws_url) as ws:
        await ws.send(json.dumps({"id":1,"method":"Runtime.evaluate",
            "params":{"expression":expr,"returnByValue":True,"awaitPromise":True}}))
        return json.loads(await ws.recv())['result']['result'].get('value')
```

### Save key & shape

The game persists to `localStorage['business_tycoon_save_v1']` as a JSON SnapshotData object containing `money`, `totalEarned`, `lastSeenAt`, `lastRentAt`, `businesses`, `stocks`, `properties`, `achievementsUnlocked`, `eventsLog`, `globalIncomeMult`, `prestige`.

### Critical gotcha: autosave races

The gameStore autosaves every 5 seconds. If you do `localStorage.setItem(...)` and then call `location.reload()` as a separate CDP call, an autosave can fire between the two and overwrite your edit. **Always combine edit + reload into a single Runtime.evaluate expression**:

```js
(function(){
  const c = JSON.parse(localStorage.getItem('business_tycoon_save_v1') || '{}');
  c.money = 6_000_000;
  c.lastSeenAt = Date.now() - 30*60*1000;
  localStorage.setItem('business_tycoon_save_v1', JSON.stringify(c));
  location.reload();
  return 'ok';
})()
```

## Pre-built recipes

- **Skip grind**: set `money` to `5_000_000` and reload to test real estate without playing for hours.
- **Trigger offline progress**: set `lastSeenAt` to `Date.now() - 30*60*1000`. Hydrate path will credit ~50% efficiency × elapsed × per-second income, plus full rent for owned properties. Without this trick offline progress is impractical to verify in real time.
- **Force rent now**: set `lastRentAt` to `Date.now() - 65000` BEFORE a reload (rent runs at next tick after a 60s interval). In-memory `lastRentAt` is held in zustand so editing storage alone won't fire rent until reload re-hydrates.

## What to verify (adversarial checklist)

- Buy/upgrade deducts exact displayed cost.
- Manager removes the manager button and replaces with "Авто-сбор активен"; progress bar fills with no taps.
- Stock sparklines visibly animate over 3-4 seconds (not flat lines).
- Property rent fires every 60s — verify `lastRentAt` advances and money jumps by `baseRent × intervals`.
- Manual event "Сгенерировать" appends to log AND applies money/stock effect (not no-op).
- Each achievement unlock pays its listed bonus (e.g. "Первый бизнес +$200" means money exceeds the naive post-buy value).
- Reset → exactly $100 cash, 0/12 bizs, 0/14 achievements; survives reload (i.e. save was cleared, not just RAM state).

## Known minor bugs (as of PR #1)

- Stock modal `MAX` in **Sell** mode populates qty with `floor(cash/price)` instead of position size. Store rejects oversell, so it's UX-only.
- `Dashboard.tsx` / `Businesses.tsx` hardcode `globalIncomeMult = 1` instead of reading from store (no observable impact yet because prestige doesn't grant multipliers).
- `TopBar.tsx` money-flash effect can leave `flash=true` stuck if money decreases within 350ms after an increase.

## Recording tips

- Maximize Chrome before recording: `xdotool search --class chrome | head -1 | xargs xdotool windowactivate windowsize 100% 100%`.
- Use `annotate_recording` with `test_start` / `assertion` / `setup` types — the post-processed video slows down at annotations.

## Devin Secrets Needed

None. The game has no auth, no backend, no API keys. Local-only testing.
