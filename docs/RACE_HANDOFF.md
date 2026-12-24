# Frontier Lab: Race to the Frontier (build handoff)

For a Claude Code session in `Jxstrr0/FrontierLab`. Owner: Kelbo, Longlight Interactive.
Written 24 December 2026 against `main` at `a0a2691` (v0.1.72.1, save schema 40).

**Goal:** make the AI race the heart of the game, give a career real danger and an ending, and ship it as **1.0.0.0**.

Read `CLAUDE.md` first, then this file, then `docs/DESIGN.md` and the top of `docs/PROGRESS.md`. `CLAUDE.md` wins on how to work. This file wins on what this update is. Copy it into the repo as `docs/RACE_HANDOFF.md` in the first pull request.

---

## 1. Why this update

The game looks great and has plenty of systems. It is still a bank tycoon underneath, and the AI part is the thinnest bit.

| Finding | Evidence |
|---|---|
| Training a model is a budget, a wait and one dice roll | `src/sim/training.ts` is 106 lines. Odds are fixed at the start, `finishTraining` rolls 1 to 5 stars, and nothing happens in between |
| The sports club has about four times the code of training runs | `franchise.ts`, `franchiseMath.ts` and `franchisePlayers.ts` total 439 lines |
| The race barely moves | Each rival ships with a 20% chance a quarter and gains about 0.18 (`RIVAL_MODEL`), so roughly 0.15 quality a year, before its researchers' bonus, on a 10-point scale |
| Coasting is safe | The `idle` bot runs one office for 10 years and ends with $33M to $38M equity on seeds 1, 7, 42 and 99. It never loses |
| Late money has nowhere to go | The `steady` bot holds $702M cash in year 5, $3.5B in year 10 and $7.4B in year 15, and opens no offices past 28 |
| Danger has no teeth | That same `steady` run sits at the Critical safety tier in year 15 with cash still climbing |
| There is no ending | DESIGN §4.3 says so. The Passport's `career_complete` flag is still waiting for a definition (PROGRESS, 11 December) |

The bots play simply, so treat these as signals and not proof. Rerun them in R0 and save the numbers as the "before" column.

## 2. What to build, in one paragraph

Training runs become short stories with choices. Rivals become characters who race, leak, poach and cut corners. Falling behind costs customers, so coasting loses. Every lab is heading for one finish line, and how you get there decides which ending you see. After the ending you can keep playing.

## 3. Decisions

**Settled**

- Keep the City ink look, the engraved maps, the phone-first layout and the existing systems. This is an addition, not a rebuild.
- Free, no backend, fictional names only, Canadian spelling, saves never break.
- Old careers must load and stay playable.

**Defaults to build with.** Kelbo asked for this handoff but hasn't confirmed these. Post the list as one short multiple-choice message at the start, then carry on with the defaults if there's no answer. Keep each one easy to change.

| # | Question | Default |
|---|---|---|
| D1 | How does a career end? | Several endings, based on who gets there first and how safely. Play can continue afterwards |
| D2 | What is the finish line called? | "The Threshold": the first model that can do research on its own. Avoid real companies' terms |
| D3 | How long to the finish? | A good player reaches it around years 10 to 14. A rival gets there by about year 15 if nobody else does |
| D4 | Can you lose by falling behind? | Yes. A lab left far behind gets a buyout offer. Refusing is allowed, but the slide continues |
| D5 | How often do training choices stop the clock? | At most 2 per run of 12 weeks or less, and 4 per longer run. The CPO can handle them |
| D6 | New voice or music? | None. No ElevenLabs spend. Sounds stay made in code |

**Ask before:** removing an existing system, cutting the personal empire, spending money or credits, or changing the difficulty of old saves.

## 4. Build stages

Each stage is its own branch and pull request, ends playable, and updates `docs/PROGRESS.md`, DESIGN's decision log and SIMULATION's formulas. Hide half-built systems behind `FEATURES` in `balance.ts`. It is currently empty, so add `race: false` and turn it on when R3 lands.

### R0. Baseline
- Rerun `idle`, `turtle`, `steady`, `aggressive` and `stress` for 15 years on seeds 1 to 20. Save the table in PROGRESS.
- Play the first 30 minutes on the live site at 390×844. Note every spot that feels like a bank.
- List any player-facing bank wording that's left. Code names (`branch`, `treasury`, `underwriting`) stay as they are.

### R1. Training runs worth watching
Turn one roll into a run with phases.

- **Plan:** name, focus, term and budget as now, plus one bet: *Proven recipe* (narrow odds), *New architecture* (wide odds) or *Efficient run* (cheaper, better Efficiency).
- **Run:** a live loss curve on the training card, moving with real progress and events. This is the signature picture of the update.
- **Choices mid-run,** drawn from a table of at least 24 events, each with 2 or 3 options and a real trade-off. For example:
  - Loss spike: roll back and lose two weeks, or push through
  - Contaminated data: scrub it, or ship with a hidden Safety penalty
  - Plateau: stop early, or gamble more compute
  - A strange new ability: study it, or ignore it
  - A researcher wants to change the plan: trust them, or hold the line
- **Evaluation before launch:** the finished model has a *known* score and a *hidden* risk. Testing costs weeks and reveals the risk. Then ship, fix or shelve it.
- **Consequences:** a model shipped with hidden risk raises the odds of the matching incidents that already exist in `incidentsAi.ts` (jailbreak, hallucination lawsuit, weights leak).
- **Delegation:** the CPO's training switch resolves choices by their style dial. Someone who never opens the Products floor must not be blocked.

Touches: `sim/training.ts`, `sim/frontier.ts`, `sim/commands/training.ts`, `sim/execDelegationsResearch.ts`, `app/hq/products/TrainingCard.tsx`, a new `data/trainingEvents.ts`, and `scripts/strategies/training.ts` so the bots can decide.

### R2. Rivals with a face
- Give each rival a named leader with a portrait from the existing generator, and a race style: *Reckless*, *Careful*, *Open* or *Copycat*. Seed it from the existing `strategy` field.
- Style changes how often they ship, how big the jumps are and how often it blows up on them.
- New moves: leak a benchmark, copy your open weights, rush an unsafe model and suffer for it, ask for a pause, offer a research truce, and gloat or congratulate in *The Weekly Inference*.
- They remember you. Poach their researcher and they come after yours.
- Raise the pace of the frontier so it matters by year 3. Tune with R4.

Touches: `sim/rivalModels.ts`, `sim/rivalQuarter.ts`, `sim/talent.ts`, `data/rivals.ts`, `data/rivalCharters.ts`, the news templates and `app/hq/products/LeaderboardCard.tsx`.

### R3. The race itself
- **Race panel:** one screen showing every lab's distance to the Threshold, who's leading and roughly when. Put a small "2nd, 0.4 behind" chip on the HUD or company summary so the race is always in view.
- **Three milestones** on the way (name them), each a front page and a lasting change to the world: new customer demand, tougher rules, rivals panicking.
- **The final run:** a special long training run with a serious entry price in compute, researchers and safety. It gives late cash something to buy. Build it on the existing frontier projects (`data/frontierProjects.ts`), which already raise the model ceiling to 14, and don't add a second parallel system.
- **World risk:** a gauge pushed up by reckless launches, yours and theirs, and pulled down by safety work and truces.

### R4. Danger
- Falling behind the frontier bleeds customers, prices and staff, gradually and visibly, with a warning well before it hurts.
- Critical safety must bite: lost contracts, researchers leaving, investors asking questions.
- Buyout offer when far behind (D4).
- Growing labs should keep needing their money.

**Balance targets** (20 seeds each, normal difficulty)

| Bot | Today | Target |
|---|---|---|
| `idle` | Grows all 10 years | ARR peaks by about year 4, is down at least 30% by year 8, and most seeds get a buyout offer by year 10 |
| `turtle` | $4M equity at year 10 on seed 42 | Still solvent at year 10. Never wins the race |
| `steady` | $3.4B equity at year 10, no finish line | Reaches the Threshold in years 10 to 14 on most seeds |
| `aggressive` | On the regulator's watch list for years, still growing | Faster than steady, with clearly more disasters |
| New `safe` bot | n/a | Finishes later than aggressive, with a better ending |
| New `reckless` bot | n/a | Sometimes first, often ends badly |

Leave the first year alone. The first-branch checkpoints in SIMULATION §25 all pass today and the opening was just reworked in v0.1.71.0, so keep both intact.

### R5. Endings
At least six, told as a front page of *The Weekly Inference* plus a one-screen career summary with a shareable picture.

| Ending | Roughly |
|---|---|
| The Careful Dawn | You cross first, with strong safety |
| First at Any Cost | You cross first, with high world risk |
| The Shared Threshold | You cross through a truce with a rival |
| Second Place | A rival crosses first and you're still standing |
| Absorbed | You took the buyout |
| The Long Pause | World risk maxes out and regulators stop the race |

- Bankruptcy stays as it is. Keep every ending all-ages: serious, never graphic.
- After any ending except bankruptcy and Absorbed, offer **Keep playing**.
- Set the Passport's `career_complete` flag on any ending except bankruptcy.
- Show a shelf of endings found on the title screen, stored per device and outside the save.

### R6. Replay
- **Scenarios** (already in the ROADMAP backlog): at least four, such as *Start in a recession*, *Rescue a failing lab*, *Two years behind* and *Open weights only*.
- **Daily challenge:** one seeded scenario a day, the same for everyone, playable in about 10 minutes, with a score and a streak. Check how On the Record, Season Ticket and Late Checkout do theirs before designing it.

### R7. 1.0
- Tutorial: add a guide for the race and for training choices. Keep the first office open in week one.
- Rewrite the pitch in DESIGN §1 and the README around the race.
- Full phone pass, performance check (Lighthouse mobile 90 or better) and accessibility check.
- Set `gameVersion` to `1.0.0.0`.
- Leave a note for a separate `Kelbo.Website` session: change "Polishing" to "Released", a new clip and shots, and the new summary. Never edit that repo from here.

**If time or usage runs short,** ship in this order: R1, R4, R3, R5, R2, R6. R1 alone is a worthwhile release.

## 5. Traps in this codebase

- **Saves:** schema is 40 (`SCHEMA_VERSION` in `sim/state.ts`). Bump it and add a migration for every shape change. Test a save with a training run in progress, a public lab, and a lab past year 15.
- **Old careers:** start them in the race at a fair position with at least a year of grace. Never load someone straight into a loss.
- **Determinism:** no `Math.random()` or `Date.now()` in `src/sim`. Use new RNG stream names (for example `trainingEvents` and `race`) so existing streams don't shift. The seed-42 snapshot will change, so update it once per stage and say why.
- **Commands only:** every choice goes through `sim/commands/`. The UI never changes state.
- **Numbers** go in `config/balance.ts`, words in `data/*.ts`. `state.ts` is already 1,109 lines, so put new types in their own file.
- **Popups:** this game was already audited for too many. Reuse the incident modal and the moment cards (`app/moments/pick.ts`), and count interruptions per game year before and after.
- **CLAUDE.md rule 1** says to mirror the original tycoon's structure. This update goes past it on purpose. Log that in DESIGN's decision log so later sessions don't undo it.
- **"Keep it lean"** in CLAUDE.md is a preference. This is a big feature and may be as large as it needs to be. Still reuse what's here, and run `/simplify` before each pull request.
- **Names:** check `LONGLIGHT-STUDIO.md` before naming leaders, models or milestones.
- **Public repo:** use the name Kelbo only. No real name, no email, no keys.

## 6. Working rules

- One branch and pull request per stage, auto-merge on green, as CLAUDE.md sets out.
- Commit and push often. A usage limit can stop the session at any moment, so keep PROGRESS current enough for a fresh session to pick up.
- Before each merge: `npm run lint`, `npm test -- --run`, `npm run build`, and the balance bots.
- Actually play each stage at 390×844. Passing tests don't tell you if it's fun.
- Safe to run side by side once R0 is merged: R1 (training) and R2 (rivals). Do R3 to R5 in order.

## 7. Done means

- [ ] A training run has real choices, and a player can say why their model turned out the way it did
- [ ] You always know who's winning the race
- [ ] Every bot target in R4 is met on 20 seeds, with before and after tables in PROGRESS
- [ ] Every ending has been reached, by a bot or by hand, with a screenshot
- [ ] Old saves from schema 40 load and play on
- [ ] No console errors, all checks green, live site working
- [ ] A short plain-language summary for Kelbo: what changed, what to tap, and what needs his call

## 8. Kickoff prompt

> Read CLAUDE.md, then the attached FRONTIER-LAB-HANDOFF.md, then docs/DESIGN.md and the top of docs/PROGRESS.md. Save the handoff as docs/RACE_HANDOFF.md. Post the D1 to D6 defaults as one short multiple-choice message, then start without waiting: do R0, then R1, and keep going through the stages in order. This is a big update, so go for quality and depth over the smallest change. One pull request per stage, merge on green, play each stage at phone size before merging, and commit often in case we hit a usage limit. Stop and ask only for the items under "Ask before". When you stop, tell me what changed, what to tap to try it, and what needs my call.
