# Animal Dodge

A mobile-friendly browser arcade game — dodge falling animals, collect power-ups, and survive the night.

---

## How to Play

- Move your **finger or mouse** to control the white ball
- **Dodge** animals falling from the top
- **Run into** glowing power-ups to collect them
- You have **3 lives** — lose them all and it's game over
- Every **30 seconds** a massive Boss animal drops — dodge sideways!

---

## Animals

| Type | Examples | Speed |
|------|----------|-------|
| Light | 🦋 🐦 🐱 🐇 🐝 | Slow, drift side to side |
| Heavy | 🐘 🦛 🐋 🐊 🦍 | Fast, some home toward you |
| Boss  | 🐘 🐋 🦣 | Massive, spawns every 30s |

---

## Power-ups

| Icon | Effect | Duration |
|------|--------|----------|
| ⭐ | Score ×2 | 6s |
| 🛡️ | Shield — ram through and destroy animals | 10s |
| ❄️ | Freeze — all animals slow to a crawl | 5s |
| 💥 | Blast — clears every animal on screen | Instant |

---

## Features

- Unlimited loop — speed and spawn rate increase over time
- High score saved in browser (localStorage)
- 3 lives with invincibility frames after each hit
- Screen shake on collision
- Boss wave every 30 seconds with fullscreen warning
- Night sky background with twinkling stars
- Uplifting compliment shown after every game over
- Every 3rd animal targets your position — no corner hiding
- Works on mobile and desktop, portrait-first layout
- No dependencies — pure HTML5 Canvas

---

## Project Structure

```
animal-dodge/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── game.js
├── data/
│   └── compliments.json
└── README.md
```

---

## Run Locally

```bash
python -m http.server 8000
# open http://localhost:8000
```
