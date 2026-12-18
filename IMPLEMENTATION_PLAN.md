# Bugaga implementation plan

Render the title as **Bug**aga. Keep the word together, give **Bug** a brighter color and heavier weight, and use “Bugaga” in the browser title and accessible text. Use an original programmer, laptop, code-shaped enemies and arcade lettering.

The first release is a single portrait-first browser run. Enter a project name, defend against escalating Sprints, fight the project as a Blocker, then see the outcome and restart. The design tables in [the brief](<Bug Shooter tasks for AI models.md>) supply the initial balance values. T1–T14 below refer to its task numbers.

## Decisions for the first build

The decisions below take precedence where the brief differs, including its generic naming and asset rules.

| Decision | Confirmed behavior | Consequence |
| --- | --- | --- |
| Launch | Native ES modules over HTTP, no build or runtime packages | Run `python -m http.server 8000 --bind 127.0.0.1` from the project folder and open [Bugaga](http://127.0.0.1:8000/). Direct file opening is outside this setup. |
| Length | Five regular Sprints followed by one Blocker | Aim for 3–4 minutes including the fight. Track actual clear times separately from timeouts. |
| Tokens | Refill to 100 only while a model is active | A model swap preserves tokens. |
| Deadline | Lose immediately at 45 seconds | Show “Production is down” separately from the 100% Tech Debt loss. |
| Project name | Use sessionStorage for the last name | Reload restores it in this tab. Persist only best score and mute across visits using localStorage. Allow play if storage fails. |
| Controls | Auto-fire on all devices | Drag or use mouse, arrows or A/D to move. Space is unnecessary during play. |

## AI pickups · T8–T9

Use the real product icons on falling pickups and beside the active weapon meter. Keep the names unchanged in both languages. These are fictional game powers with no API calls. Claude is the strongest upgrade. The ordering of DeepSeek and GPT is proposed.

| Model | Weapon | Damage | Volleys/s | Tokens/volley |
| --- | --- | --- | --- | --- |
| DeepSeek | Rapid single shot | 1 | 8 | 1 |
| GPT | Three-way spread | 1 per projectile | 4 | 3 |
| Claude | Auto-aiming piercing beam | 4 per target | 2 | 6 |

Claude and DeepSeek both start at 8 single-target damage per second. To make Claude strongest even against the boss, test 5 damage per beam (10/s) and limit GPT to one hit per target per volley. Check boss duration before finalizing these proposed changes.

Use official, unmodified files in `assets/icons/` and preload once. Confirm which asset represents GPT (proposed ChatGPT icon), record sources and verify permitted game use before distribution. See [OpenAI brand guidance](https://openai.com/brand/). Keep effects on the pickup frame. Use a readable name if an icon fails to load. Check all three icons on a phone and after model swaps.

## English and Russian · T1, T7, T8, T12–T14

- Start in English on first visit regardless of browser locale. Offer English and Русский on the menu and results screen. Remember an explicit choice in localStorage, independently of the session-only project name.
- Add `src/i18n.js` with matching en and ru keys, English fallback, parameterized messages and locale-aware number formatting. Set document language and update both HTML and canvas text on selection. Keep simulation IDs independent of translations.
- Translate prompts, validation, default project name, controls, accessible labels, Sprint banners, enemy severities, pickup effects, HUD, boss warnings, results and audio controls. Preserve Bugaga, AI names, literal code identifiers and user-entered names. Store a blank default as empty so it can be localized again.
- Example pairs include “Tech Debt” / “Техдолг”, “Sprint 2” / “Спринт 2”, “BLOCKER” / “БЛОКЕР” and “Production is down” / “Продакшен упал”.
- Verify matching keys and play both languages through victory, debt loss, timeout and restart. Test Cyrillic glyphs, long labels and mixed-script names at 390 × 844. Measure the boss label to fit within the available width even below the character limit. Verify that switching languages preserves high score and typed text.

## Proposed edge-case rules

These are implementation recommendations to check during playtesting.

- If the next volley costs more than the remaining tokens, discard the remainder and resume commit. This prevents Medium from stalling at one token and Large at four.
- Charge each colliding bug only once. Count surviving enemies as escapes at a Sprint timeout.
- Refresh duplicate timed effects without multiplying their strength.
- Give a lethal hit on the last tick priority over boss timeout.

## Maintainability requirements for every task

Keep gameplay runnable in tests without a browser. Introduce each module when its first behavior is needed. Use plain ES modules and explicit imports. Avoid circular imports, mutable global state and a shared event bus.

| Module | Owns | Interface rule |
| --- | --- | --- |
| `main.js` | Browser lifecycle, screens, frame scheduling | Pass normalized input to the run and display its outcome. Keep gameplay rules out of frame callbacks. |
| `run.js` | One run, simulation order, progression and final outcome | Create a fresh run on restart. Expose a fixed tick and a read-only view of current state. Pass each module only the data it needs. |
| `combat.js` | Hit resolution, invulnerability, escapes, debt and scoring | Resolve each contact once. Return kill and escape outcomes so other modules can handle drops and splits. |
| `weapons.js` | Firing cadence, targeting, token costs, model swaps and depletion | Player input and pickups request actions. Only weapons changes the active model or token count. |
| `bugs.js`, `waves.js`, `boss.js`, `bonuses.js` | Enemy behavior, spawn schedules, boss phases and pickup effects respectively | Keep each rule with its owner. Use stable IDs for enemies, weapons and effects. |
| Browser modules | Input, drawing, HUD, audio, storage and translations | Read simulation results. Never write gameplay state or use translated text to drive logic. |

Use one explicit tick order in `run.js`. Apply input and scheduled actions, move entities, resolve combat, process drops and splits, then check progression and the final outcome. Keep rendering and sound outside the tick. Supply randomness at run creation so tests can reproduce failures.

### Review checklist before marking a task done

- [ ] Each changed rule has one owner. A new Sprint needs only wave data, a damage adjustment only configuration, and a wording change only translation entries.
- [ ] Exports describe gameplay actions. Use clear names with units such as `cooldownSeconds`. Document surprising rules and timing decisions. Remove unused helpers and duplicate branches.
- [ ] Check the import direction. Gameplay modules must load without DOM, Canvas, audio or storage. Keep pooled object reuse private and reset every field on reuse.
- [ ] Add deterministic behavior tests as rules appear. Use Node's built-in test runner with ES modules and no third-party packages. Cover single scoring, collision versus escape, token remainders, split enemies blocking progression, last-tick victory and clean restart.
- [ ] Run the tests and the phase's browser checks. Record results and any unverified cases. For bug fixes, include a regression test that fails before the fix.

## Build sequence

Keep each numbered task runnable. Build a complete basic wave before adding weapon variants or advanced enemies. Start T7 after T1 so the menu can launch every subsequent playtest.

### 1. Launch and name entry · T1, T7

- Create the page, responsive styles and source modules listed in the brief. Use HTML for the start and result forms and one logical canvas with width 390 and adaptive height (844 reference) for play. Scale its backing store for device pixel ratio and map pointer coordinates through the displayed bounds.
- In `main.js`, own menu, playing and result transitions. Advance the simulation at 60 Hz with a capped accumulator. Pause when hidden, clear held inputs and reset the clock on resume. Keep drawing read-only. Add the F3 performance overlay.
- Trim the name, default blank input to Legacy Monolith, validate 2–40 characters and always display plain text. Keep the full name for replay and shorten only the boss display above 24 characters.
- **Exit check** — Start on desktop and in mobile emulation. Check empty, 1, 2, 24, 25, 40 and 41 character names, Unicode and literal `<b>&`. Verify reload, keyboard dismissal, rotation and a hidden tab.

### 2. First playable wave · T2–T4

- Implement pointer capture, cancellation and keyboard movement in `input.js`. Smooth and clamp the laptop character in `player.js`. Fire commit at four shots per second.
- Add pooled bullets, enemies and particles. Implement Minor dives, Major formations and return fire. Keep damage, score and removal in the simulation. Emit each kill once.
- **Exit check** — Clear a small mixed formation using pointer and keyboard separately. Verify one and three hits respectively, scores of 10 and 30, and no new allocation per shot.

### 3. Run progression and loss · T5, T6

- Define Sprints as spawn data in `waves.js`. Keep speeds, HP, delays, damage, points and drop weights in `config.js`. Begin with swarms, then formations, then mixed groups. Reserve space above play for score, Sprint and Tech Debt.
- Advance after the spawn queue and live enemies clear. Proposed timeout rule counts remaining live bugs as escapes once, clears hostile shots and checks defeat before advancing. Never silently skip queued spawns.
- Apply escape debt by type. A player hit adds 10 percentage points and starts two seconds of invulnerability. Remove the colliding bug without also charging escape debt. End at 100%.
- **Exit check** — Force a clear, a timeout and a defeat. Verify simultaneous hits, escaped enemies during invulnerability and exactly one transition per Sprint.

### 4. Weapons and pickups · T8–T10

- Implement Small, Medium and Large from the weapon table. Charge once per volley. Start a fresh model at 100 tokens. Show the active weapon and tokens in the HUD.
- Roll once per kill at 6% or 25% for Critical. Select eligible rewards by configurable weights. Boost token weight shortly after activation. Ignore a falling refill if the model has expired.
- Below 20 tokens, flash the meter and roll 30% deviation within ±25° per volley. Apply deviation after aiming. Implement Coffee, Unit Tests, Wednesday Frog, Refactor and Friday Deploy. Refresh duplicate timed effects and cap the shield at one hit.
- **Exit check** — Force every drop. Check 20 versus 19 tokens, swaps, depletion, a shielded collision, expiration, debt clamping at zero and six extra Minors. Use controlled random inputs for probability boundaries.

### 5. Advanced enemies and final fight · T11, T12

- Introduce Race Condition and Memory Leak in the later Sprints, then Heisenbug and Merge Conflict. Include spawned children in the clear condition. Keep labels and hitboxes aligned as enemies grow, teleport or flicker.
- Start the 30 HP Blocker after the last regular Sprint. Show the project label and countdown. Telegraph attacks for 0.5 seconds. Introduce slow lines, Minor reinforcements every three seconds at 66% HP, then faster movement and aimed shots at 33%.
- **Exit check** — Force both splits, growth and invisible hit rejection. Verify each boss threshold, warning timing, timer expiry and victory. Resolve lethal damage on the final tick before checking timeout. Stop all spawns when the run ends.

### 6. Replay and release checks · T13, T14

- Show outcome, score, elapsed active time, final Tech Debt and best score. Restart with clean pools, timers, effects and score. Initialize Web Audio on user interaction, respect mute and support silent play.
- Test repeated runs in desktop browsers and mobile emulation. Verify an actual iPhone and Android phone separately using a reachable static host. Check safe areas, finger occlusion, orientation, backgrounding and the soft keyboard.
- **Exit check** — Exercise victory and both loss paths through restart. Check console output and profile 80 active entities against 60 FPS. Record devices, frame rates and at least ten playthroughs in `BALANCE.md`. Track boss reach rate, win rate, run duration and causes of loss. Treat ten runs as an initial tuning sample.

## Balance risks to test early

- At perfect accuracy commit delivers 4 damage per second. A 30 HP boss lasts roughly 7.5 seconds, and Large delivers 8 damage per second. Check whether players see the warnings and reinforcement phase before adjusting HP or movement.
- A timeout caps a Sprint's duration. It cannot guarantee a three-minute run. Measure clear times and adjust spawn pacing before adding more enemies. Aim for most newcomers to reach the boss and roughly one in three to win.
- Keep an eye on peak entity count during splits, Friday Deploy and spread fire. Size pools from measured peaks and drop cosmetic particles first under pressure.

Defer generated boss patterns, result sharing, daily challenges, difficulty modes and additional enemy types until the core run passes these checks.
