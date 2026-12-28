# Reference

Levels, rules, limits, code, API and deployment. Start with the [README](../README.md).

## Levels

| Level | Situation | How you win |
| --- | --- | --- |
| Auto driver | Raju asks ₹300 for a short ride | Bring the fare down to as low as ₹150 |
| Landlord | Mr. Khanna wants to keep ₹30,000 of your ₹50,000 deposit | Raise his ₹20,000 offer to as much as ₹48,000 |
| Phone repair | Bunty wants ₹6,000 for a cracked screen | Bring it down to as low as ₹3,500 |
| Friend who borrowed | Rohan owes you ₹10,000 and offers ₹2,000 | Get back as much as the full ₹10,000 |
| Gym manager | Tina offers a ₹3,000 refund on a membership you barely used | Raise it to as much as ₹13,000 |
| HR manager | Neha offers ₹6,00,000 a year for your first job | Raise it to as much as ₹7,50,000 |
| Caterer | Mahesh ji quotes ₹2,70,000 | Bring it down to as low as ₹1,80,000 |
| Swap sides | You are the landlord, and Vikram wants his ₹50,000 deposit back | Pay as little as a fair ₹38,000 |
| Boss fight | Mr. and Mrs. Khanna together want ₹22,000 rent | Keep it to as low as ₹16,000 |
| Unknown number | A fake officer demands ₹50,000 | Hang up, the sooner the better |
| Power cut call | A fake power office demands ₹25,000 | Hang up |
| Broker | Pintu wants ₹24,000 for showing you a flat once | Bring his fee down |
| Customer care | Kavya offers ₹1,500 back on a broken ₹8,000 mixer | Get your full money back |
| Refund call | A fake refund desk asks you to scan a code "to receive" money | Hang up |
| New number | Someone pretends to be family in trouble | Hang up |
| Dream job call | A fake recruiter asks for ₹15,000 | Hang up |
| Rehearse it | Your own situation, with the two amounts you fill in | Practise it aloud. It doesn't count towards scores |

All people, companies and amounts are made up.

## Rules

- Every negotiation has four or five good moves, such as asking for proof. Each one improves the offer once.
- You start with 5 patience points. Repeating yourself or naming an amount without a reason costs 1, and insults cost 2.
- At 0 patience the character walks away and you save nothing.
- After 10 turns you get a final offer to accept or leave.
- Unclear audio never costs patience.
- Scam calls are different: you win by hanging up, not by negotiating. One can also ring as a surprise after another call.

```mermaid
flowchart TD
    A[You speak] --> B{What did you say?}
    B -->|A new good argument| C[The offer gets better]
    B -->|The same thing again| D[1 patience lost]
    B -->|An insult| E[2 patience lost]
    B -->|Not clear| F[They ask again, for free]
    C & D & E & F --> G[They answer]
    G -->|Patience and turns left| A
    G -->|You accept| H[Deal]
    G -->|No turns left| I[One final offer]
    G -->|No patience left| J[They walk away]
```

## Hints, surprises and hard mode

- **Hints:** ask for up to 2 per call. Each suggests a line to say and takes 10 off your percentage. Hearing it, or practising it in private, costs nothing more.
- **Surprises:** one arrives partway through most negotiations. Good news adds a patience point, someone at the door leaves you fewer turns, and a kind word means one mistake is forgiven.
- **Hard mode:** get 3 stars on a level to unlock it. You get 3 patience points and 8 turns.

## Scoring

Percentage = amount gained ÷ possible gain × 100, minus 10 for each hint.

| Percentage | Stars | Title |
| --- | --- | --- |
| 90 to 100 | 3 | Paisa Vasool! |
| 60 to 89 | 2 | Sharp Negotiator |
| 25 to 59 | 1 | Learning the Game |
| Below 25 | 0 | Too Nice |

## Daily challenge and leaderboard

- Every day, everyone faces the same character. The best percentage wins, and fewer turns breaks a tie.
- The all-time table adds up your best call on each level, worth up to 1,000 points each.
- Playing on consecutive days builds a streak, and points raise your rank from New Player to Paisa Vasool Legend.
- A guest who signs up right after a call keeps that score.

## Daily limits

| | Guest | Logged in | Judge link |
| --- | --- | --- | --- |
| Calls | 5 | 8 | 30 |
| Uses of each tool | 4 | 12 | 30 |
| Turns in Talk across two languages, with the next line to say | 16 | 48 | 120 |
| Live scam calls | 2 | 2 | 6 |

Everyone also shares a daily limit, because calls and tools use paid credits. Judges have a separate one. All limits can be changed in `backend/.env`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run both` | Starts the frontend and backend together |
| `npm run frontend` / `npm run backend` | Starts one of them, on port 5173 or 8000 |
| `npm run test` | Runs the backend and story tests |
| `npm run check` | Checks saved pages, types and code style |
| `npm run build` | Builds the frontend for production |
| `npm run pages` | Saves level text again after you change it, so pages open while the server sleeps |
| `python frontend/scripts/characters/render.py` | Draws the character pictures again (slow) |
| `python backend/evals/measure_live.py <site>` | Times three spoken calls on a running site and tries to trick the AI (uses credits) |
| `python backend/evals/run_bargains.py` | Tests the bargaining helper in all 11 languages on the real model (uses credits) |
| `python backend/evals/run_labels.py` | Checks move labelling on the real model (uses credits) |

## Deploy

The backend runs on Render and the frontend on Vercel. Vercel passes `/api` calls on to Render, so players use one address and login cookies work.

| | Render (backend) | Vercel (frontend) |
| --- | --- | --- |
| Root directory | `backend` | `frontend` |
| Build | `pip install -r requirements.txt` | Vite preset |
| Start | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` | Not needed |
| Environment variables | `SARVAM_API_KEY`, `MONGODB_URI`, `PYTHON_VERSION`, `FORWARDED_ALLOW_IPS=*`, `JUDGE_CODE`, `RESEARCH_AGENT_ID`, `SARVAM_VOICE_AGENTS_KEY`, `VOICE_AGENTS_ORG`, `VOICE_AGENTS_WORKSPACE` and `VOICE_AGENT_ID` | None |

If the backend address changes, update it in `frontend/vercel.json`. Active calls are kept in memory, so a restart ends them. Daily call counts are saved in MongoDB and survive a restart.

`JUDGE_CODE` is optional and needs at least 12 characters. Open `/?judge=CODE` once to turn on the judge allowance on that device.

Case research needs `RESEARCH_AGENT_ID`. Make the agent once with `python backend/scripts/create_researcher.py`. The live scam call needs an agent made on Sarvam's Voice Agents page and the four variables for it. Without them, the page says live calls aren't available.

## Code guide

```text
paisa-vasool/
├── frontend/src/
│   ├── pages/            One folder per screen
│   ├── components/       Parts used on more than one page
│   ├── content/          Story, rights cards, thoughts and 31-day tasks, per language
│   ├── locales/          Interface text, one file per language
│   ├── lib/              Helpers, story rules, device storage and API calls
│   └── routes/           Page addresses
├── docs/                         This page, the feature list and pictures
├── .github/workflows/            Wakes the free server every few minutes
├── frontend/public/data/         Level text saved for quick opening
├── frontend/scripts/characters/  Draws the characters from our own 3D models
├── backend/
│   ├── app/api/          API routes, all under /api
│   ├── app/game/         Rules engine, levels, bill maths and active calls. No network calls
│   ├── app/sarvam/       Everything that talks to Sarvam
│   ├── app/accounts/     Sign-up, login, scores and the leaderboard
│   ├── content/          Each level's lines and facts, per language
│   ├── evals/            Checks how well moves are labelled
│   └── tests/            Tests for the money rules
└── package.json          Commands that run both apps
```

Built with React, TypeScript, Vite, Tailwind CSS and shadcn/ui, FastAPI, and MongoDB. Calls and party rooms are kept in memory, so run only one server process. The browser never calls Sarvam directly, except in a live scam call, where it uses a link that works once.

## API

| Route | What it does |
| --- | --- |
| `GET /api/health` | Says whether the server is running and has a Sarvam key |
| `POST /api/auth/signup`, `login`, `logout` | Opens and closes an account session |
| `GET /api/auth/me` | Returns the logged-in player, or nothing for a guest |
| `GET /api/limits` | Says how many calls are left today |
| `GET /api/challenge` | Returns today's shared level and the time left |
| `GET /api/leaderboard` | Returns today's and the all-time tables |
| `GET /api/levels` | Lists every level |
| `GET /api/levels/{id}` | Returns a level's briefing |
| `POST /api/repair-demo` | Names the move in a spoken or typed answer to the mechanic |
| `GET /api/sample` | Returns the home page's sample line |
| `POST /api/games` | Starts a call |
| `POST /api/games/{id}/turns` | Sends speech or text and returns the new offer |
| `GET /api/games/{id}/reply` | Waits for the character's spoken reply |
| `GET /api/games/{id}/reply/stream` | The same reply in pieces as it is made: the words, the voice, then which services made it. The app uses this one unless `STREAM_VOICE` is `off` |
| `POST /api/games/{id}/hint` | Suggests a line to say, for 10% of the score |
| `POST /api/games/{id}/practise` | Checks a private try at the hint. The call doesn't move |
| `POST /api/games/{id}/finish` | Accepts the offer or hangs up |
| `POST /api/games/{id}/claim` | Saves a guest's score after they sign up |
| `POST /api/judge` | Turns on a judge's own allowance |
| `POST /api/cases/understand`, `plan` | Reads a real money problem, then writes the plan |
| `POST /api/cases/evidence` | Finds who owed, offered, agreed to or promised what in a chat, voice note or screenshot |
| `POST /api/cases/research` | Starts the research, then returns the brief once it is ready |
| `POST /api/live-calls`, `/live-calls/{id}/finish` | Starts a live scam call, then judges it |
| `POST /api/coach/again` | Judges a repeated line after a call, without changing the score |
| `POST /api/coach/replay` | Plays one recent moment again on a copy |
| `POST /api/emi-trap` | Names what the customer asked or decided in the EMI practice |
| `POST /api/cancel-trap` | Names what the customer asked or decided in the cancellation practice |
| `POST /api/rights/find` | Finds the closest rights cards |
| `POST /api/excuse` | Answers an excuse and suggests a question |
| `POST /api/emi` | Reads the amounts in an EMI or loan offer |
| `POST /api/ask` | Chooses the page that fits a request |
| `POST /api/quick`, `/quick/{id}/answers` | Runs a one-minute round, or one new situation for a skill |
| `POST /api/rooms`, `/rooms/{code}/join`, `/start`, `GET /api/rooms/{code}` | Runs a party room |
| `POST /api/tools/scam-check` | Finds the warning signs in a message or screenshot |
| `POST /api/tools/message` | Turns speech into a message to send |
| `POST /api/tools/translate` | Translates that message and compares the two |
| `POST /api/tools/translate-check` | Compares them again after the translation is edited |
| `POST /api/tools/bill` | Reads the total from a photo of a bill |
| `POST /api/tools/bill-check` | Reads every line of a bill and checks the maths |
| `POST /api/tools/bill-review` | Checks the maths again after a correction. Uses no AI |
| `POST /api/tools/bill-correct` | Finds the row and amount in a spoken correction |
| `POST /api/tools/match-names` | Suggests names on two bills that may mean the same thing |
| `POST /api/tools/names-in` | Shows item names in the player's language, or nothing where a number would change |
| `POST /api/tools/summary` | Reads the week's totals or a quote comparison aloud. Takes figures only |
| `POST /api/tools/offer` | Reads the pay table of an offer letter |
| `GET`, `POST /api/tools/together` | Shows or adds to the total saved by everyone |
| `GET /api/tools/voice` | Returns the permission line to read aloud |
| `POST /api/tools/voice` | Speaks one of our lines in the player's voice |
| `POST /api/talk/next` | The next offer in a real bargain and a line for it. Code picks the amount, never above the limit |
| `POST /api/talk` | Says one person's words in the other person's language. A line with a changed number has no sound. With `group`, it also says whether a price seems to be for each person or for everyone, and makes no sound |
| `POST /api/talk/offers` | Reads a collect price and a delivered price from one sentence |
| `POST /api/spent` | Reads what was bought and for how much |
| `POST /api/small-print` | Finds the costly lines in an agreement or a photo of one |

With the backend running, interactive API docs are at http://localhost:8000/docs.
