# Progress Log

Claude Code updates this at the end of every session. Newest entries go at the top.

**Project:** Frontier Lab, an AI-lab tycoon forked from Vault Street (reference remote `upstream`, read-only).
**Current stage:** the race update (docs/RACE_HANDOFF.md), stages R0 to R7, all done. (v1.2.4.0, save schema 43.) What is left is a session in `Jxstrr0/Kelbo.Website` (see the R7 entry below). Before it: audit fixes (v0.1.72.1, save schema 40). After the owner's review batches, an audit of clunky spots, content gaps and over-complexity; the owner asked for all of it. Batches A (pacing, popups and navigation), B (content top-ups), C (bank-leftover cleanup) and D (one awareness, coins from the model) are in. 
**Live URL:** https://frontierlab.longlight.games/
**Determinism snapshot:** `0e337c3109d61f` (seed 42, scripted commands, 260 weeks; `tests/sim/determinism.test.ts`)

---

## Session log

### 2026-12-27 — Two phones saving in the same moment (v1.2.4.0, no schema change)
The game already looked before it sent a cloud copy, but two phones seconds apart could both look, then both send, and the later one won without a word. Kelbo's pick: close that gap in every game.
- **Each send names the copy it means to replace** (`over`: the service's own time on the copy the look found, or 0 for none). If another copy got there first, the service writes nothing. The game looks once more and shows the same Paused message and choices as before.
- **No false alarms.** If the copy up there is this phone's own (a send that landed late as the page closed, or another tab), it says nothing and tries again a minute later. It now remembers the last four sends with no answer, not one (`tries` in `frontierlab.cloud`; the old `tryFp` is still read).
- Normal play makes no extra requests. Words on screen, saves, save codes and backup files are unchanged.
- Tests: `tests/app/cloudOver.test.ts`, against a stand-in for the service, and once against the service's real code with a pretend database. Not tried on a real iPhone.

### 2026-12-26 — Counted ARR (v1.2.3.0, no schema change)
- **Done:** a price jump of a week or two now counts for nothing. Medals judged on ARR, share sales, the valuation and the IPO rule count the lower of today's ARR and its 13-week median (Kelbo's pick), and so do the billion milestone, frontier projects' minimum and the loan rate. Growth, the IPO's profitable quarters and the earnings shock read each quarter's sales at its middle week (SIMULATION §10.7). Screens that state a requirement say which figure counts. Saves are unchanged.
- **Daily medal lines** are about 15% lower (Kelbo's pick). Stored daily results are not recomputed; career goals did not move.
- **Why:** one week at top prices multiplied ARR about four times. It now moves counted figures by a few percent at most, once a lab is half a year old.
- **Honest play:** counted ARR runs about 6 weeks behind today's on a growing lab. A young lab counts little (about a quarter of today's at week 8).
- **Determinism snapshot:** changed (`0a28f945a3614c` → `0e337c3109d61f`): loan offer rates, the valuation history and the annual report's value and worth.
- **The early game eased (Kelbo's pick).** The IPO asks for $85M of counted ARR (was $100M of today's) and the private discount is 10% (was 20%). Listing against before any of this, 25 cities, first five years: steady 1.5 weeks later on average (5.1 without the easing), safe 0.5 (6.8). A listing only happens at a quarter's end, so a city lists on the same week or a whole quarter off. The typical (median) city’s ARR is within about 2% in years 1, 2, 3, 5 and 10, and no strategy ends clearly richer. Daily medals did not move, so their lines did not either.
- **Seed 42 is still the slow one** (steady, 10 years): IPO listed week 157 → 182, year 1 ARR $9.5M → $8.0M, year 2 $50.6M → $20.8M, year 10 $3.53B → $3.67B. Its script sells a quarter of the lab in week 8, when hardly any ARR counts yet, for half the money; that delays its first office's growth, and the second round it used to sell in week 71 never comes. Only 2 of the 25 cities raise that early.

### 2026-12-26 — Bug pass: saves, shares, small screens (v1.2.2.0, no schema change)
Nineteen bugs from a round of testing. One more, on how the daily lab is scored, waits for the owner (below).
- **Saves.** Quick start, Open the doors and scenarios ask before they take over a lab in the autosave. Exit to title leaves the autosave alone when you only looked at another or an older lab. A phone clock that was once ahead no longer hides newer play, and a dropped database connection is opened again instead of reading "Storage full". Saves from versions 1 to 16 load again.
- **Shares.** One secondary offering a quarter (`SECONDARY.gapWeeks`), kept in `stock.placements`. In a takeover your own shares in the target are paid at the price before the offer.
- **Models.** Switching twice in one week counts as one switch: a detour through an old model made the launch bigger, and a slip cost a week of quality.
- **− and +** step on the tap, so a swipe that starts there only scrolls. They work from a keyboard too.
- **Tutorial.** A replay skips the building steps in a city where your office is open. The card stays off Layers and Menu when it sends you there.
- **A phone sideways, or large text.** The guide's card no longer pushes a panel's tabs off the screen, popups keep their title and Close button, the founder's face can be edited, and both build buttons can be reached.
- **Incidents** take no answer for their first 0.4 s, so a double tap answers one case.
- **Battery.** The city stands still behind a panel or popup, and a still map stops painting once its store is full.
- The determinism snapshot and the ten-year balance run are unchanged.
- **For the owner:** the daily lab and scenarios are judged on ARR in the last week alone, so a price jump just before the end wins a medal. How to judge them instead is a design call.
- Checked at phone sizes in a computer's browser, not on a real iPhone.

### 2026-12-26 — A phone that is behind no longer replaces the newer cloud copy (v1.2.1.0, no schema change)
With two devices on one cloud code, playing a week on the one that was behind put its older lab over the newer copy, without a word.
- **It looks first.** Every send reads the online copy. If this device never sent or restored it, nothing goes up and backup pauses. A look that fails sends nothing and tries again. The send as the page closes looks too.
- **You choose.** In a game a note says backup is paused, with a Choose button (it waits for the weekly results to close). Saves shows both labs with their name, date, cash and age, and **Get that lab** or **Keep this one**. If the other device has sent another copy since, Keep this one pauses again on the new one.
- **Restore from cloud now goes into the autosave at once.** Before, Back up now right after a restore sent the old lab back up. It asks first whenever the autosave holds a lab, and names both. It doesn't guess whether they are the same lab: every Quick start lab is called Frontier Lab.
- **Two tabs share one cloud code.** Each used to make its own.
- Save codes, saves and backup files are unchanged. `frontierlab.cloud` has one new optional field, `tryFp`.
- Tests: `tests/app/cloudTwoDevices.test.ts`, `tests/app/cloudRestoreAsks.test.ts`. Checked in two phone-sized browsers against a stand-in for the saves service, never the real one. Not tried on a real iPhone.

### 2026-12-25 — Something to decide in weeks 5 to 12 (v1.2.0.0, no schema change)
A playtest found the first quarter empty once the tutorial ended. Over 100 simulated labs, 39 got no decision at all in weeks 5 to 12. The owner picked "a decision every second week" from four ideas.
- **A founder's case lands in weeks 5, 7, 9 and 11** (`FOUNDER_DESK.earlyWeeks`, `earlyCase` in `founderRules.ts`), a different one each time, drawn from seven. It waits for an office with customers and for the last case to be answered.
- **Four new cases** for those weeks only: a rush job, a worn-out team, a two-star review and a rival's giveaway. The interview, the cloud outage and the course credits were already written. The other five stay for later, when the desk rolls as before.
- **Scenarios and the daily lab don't get the schedule**, so their medals and today's lab are unchanged (five daily labs played to week 104, identical before and after). A scenario is now marked before its setup, because the rescue lab's first half year is played there.
- **Balance**: with all ten cases in the draw, year-one ARR went over its target ($8.3M, target $3–8M), so the three biggest lifts were left out. Now, median of 20 cities: $7.6M (was $7.5M) at week 52 and $16.1M (was $17.7M) at week 104, every checkpoint in range. Over 150 Calgary labs, year-one ARR is up about 4% and cash about 2%.
- The determinism snapshot changed on purpose, because the cases are new.

### 2026-12-25 — A warning before an HQ you can't afford (v1.1.6.0, no schema change)
The owner's pick after the playtest: warn, and change no prices. Two of three plain labs that built an HQ in week 5 went broke inside two years.
- **Office for lease** now shows what the teams will cost a week and how long the cash would last. Under 12 months (`RUNWAY.gateMonths`, the bar the game already uses for big spending) a "Careful" note sits above the button. It never blocks the lease.
- The map glides to an office or bank with no other pin on top of it. The nearest one could sit under a rival's pin, which took the tap.
- The pay estimate uses the same starting team and salary a new floor gets (`startingPayroll` in `hq.ts`).

### 2026-12-25 — Three messages that weren't true (v1.1.5.0, no schema change)
- **"Top of the leaderboard"** could be stamped in a new lab's first week, for the model it rents. It now needs a model you trained. A lab that already has the milestone keeps it.
- **"Shipped its first trained model"** came up when training ended, before you chose to test or ship. It now says training is done and the model still has to ship.
- **"All clear: nothing needs you right now"** sat above a Critical runway of 2.5 months. "Where to look" now says when the cash runs out.

### 2026-12-25 — Leaving mid-week keeps your decisions (v1.1.4.0, no schema change)
The game only saved at each week's close, so an answered case, a new price or a training run started since then was gone after a reload, or when the phone closed the page in the background.
- The game now also saves a second after each decision, and at once when the page is hidden: locking the phone, switching apps, closing the tab (`src/app/saves/keepSaved.ts`). A daily lab too.
- It only moves the autosave forward. Opening an older slot or another lab for a look leaves the autosave alone until you play a week of it, as before, and so does a tab that has fallen behind.

### 2026-12-25 — A new lab knows what it is racing for (v1.1.3.0, no schema change)
The tutorial ended with no word about the race, and the race guide came in week 16. A newcomer had nothing to aim for in between.
- **The tutorial's last card** names the race, what wins it, and the first aim: an office in profit.
- **Guides:** the race comes first, in week 4 (was 16). Raising money waits until week 8 and a second city until week 12; they used to open back to back in week 4.
- **Your next step** on the race screen, until the first model is out: get into profit, open a Products floor, train, ship. Each has a button to where it is done (`src/sim/raceNext.ts`).
- **Why profit first:** three test labs that built an HQ and trained in week 5 were compared with three that waited. Two of the early three were out of cash inside two years, with only one plain office earning. No balance number changed.
- **The race chip** says "Race" over the place, and shows from week 4 (was 8).
- **Words:** the guides said the menu was top right and the city name at the top. Both are at the foot of the map.

### 2026-12-25 — Guides bring the map to the place (v1.1.2.0, no schema change)
A newcomer following the "Raising money" guide could get stuck: the bank was off the screen, and the guide's own card covered the Layers button it told you to tap. The low-cash guide had the same dead end.
- **Guides:** a step about a place on the map (an investment bank, an office for lease) glides the map to the nearest one and rings it. With that layer switched off, the card sits at the top so Layers can be tapped.
- **HQ:** "Show offices on the map" now goes to the nearest office for lease. It used to close the panel and leave the map where it was.
- **Words:** the tutorial's first line says "the gold marker in the ring" (zoomed out, the markers show no $). The first incident note no longer says something has gone wrong, because some cases are good news.

### 2026-12-24 — The race road on narrow phones (v1.1.1.0)
On the race screen the "3" marker ran into the word Threshold at 360 px wide, and up to 430 px with text at 130%. The word now sits on its own line above the numbers. Checked at 320, 360 and 390 px, and at 360 and 430 px with the largest text.

### 2026-12-24 — A newsreader for the race's big news (v1.1.0.0, no schema change)
The owner approved the spend and picked the voice from three samples.
- **Read aloud:** each of the six endings, the three race milestones, and the start of a final run (yours or a rival's). Eleven lines in all.
- **On an ending's page** it starts by itself with Sound on, and the words show under the headline. "Hear it read" plays it again, even with Sound off. Closing the page stops it.
- **On a milestone or final run** it starts just after the stamp lands.
- **Load:** the clips (1.5 MB) are not in the first download or the offline set. Each is fetched when first heard and kept after that. Offline, one not heard before is silent.
- **Voice:** ElevenLabs, eleven_v4, "Chris D", 2 takes a line, 2,145 credits including the three samples. The words are in `src/data/newsreader.ts`. A changed line needs a quote, the owner's yes and a new file name.
- **Checked:** every take was transcribed and matches the script. Takes were chosen by level and pacing, not by ear, so the owner's ear is the last check.

### 2026-12-24 — Race update R7: version 1.0 (v1.0.0.0, no schema change)
The race is now what the game says it is about, and new players are shown it.
- **New guides:** a short one for the race, from week 16, once the first office has settled. Training questions, calls from rival leaders and the race screen each get one first-look note. The first office still opens in week one, as before.
- **The pitch:** "Found a lab. Win the race." on the start screen, the link picture, the page description, the README and DESIGN §1.
- **A quicker start:** the first download is about 90 KB of code, down from about 290 KB. The Passport stamp and the daily log had pulled the whole simulation into the start screen. The rest now follows once the menu is up, and a test stops it creeping back.
- **Accessibility:** automated checks (axe) on the start screen, map, race, HQ, company, rivals, a training question, a rival's call and an ending. Fixed: small grey text on the start screen, the date button's spoken name, and long pages that a keyboard couldn't scroll. The one note left is about the monograms on map pins, which are logos.
- **Checked on the build at 390×844:** a new lab, Continue, the daily lab sheet, and Continue with no connection. No console errors.

**For the Kelbo.Website session** (never edit that repo from here), in its `projects.json` entry for Frontier Lab:
- Status: "Polishing" to "Released".
- Summary, suggested: "Found an AI lab and race the others to the Threshold, the first model that can do research on its own. Train models, answer for them when they go wrong, deal with rival leaders, and reach one of six endings."
- New clip and shots: the race screen, a training question with its curve, a rival's call, and an ending's front page (The Careful Dawn). The film kit's `?debug` tools still work; add `race`, `place-race`, `modal-training` and `modal-rival` to its list of hidden guides.
- Whether it stays on the Workbench for Supporters or goes public is the owner's call.

### 2026-12-24 — Race update R6: the medals after R4 and R5 (v0.6.1.0)
The scenarios and the daily lab were tuned before falling behind cost anything. Played again with the scripted players (`npx tsx scripts/scenarioBaseline.ts`, 32 days and 6 seeds a scenario; it was `dailyBaseline.ts` and now does the five-year scenarios too).
- **Harder:** the recession, because gold had become the usual result over five years and doing nothing could win a daily bronze. Two years behind needs a clearer lead for gold.
- **Easier:** Rescue a failing lab. Nobody reached its old gold over five years.
- **Now:** opening an office and doing nothing never wins a medal; steady play lands on bronze or silver most of the time; in the rescue it can still miss.
- A daily lab that was sold to a rival says so, instead of saying it ran out of cash.

### 2026-12-24 — Race update R4 and R5: real danger and six endings (v0.6.0.0, no schema change)
You can now lose the race, and every career has somewhere to end.
- **Falling behind costs you.** Once the best rival's model is well ahead of yours, new customers slow, more of them leave, and the teams' morale drops. A warning comes first, and nothing bites in the first year.
- **A buyout offer.** Stay far behind for most of a year and the leading lab offers to buy you. You can refuse; each new offer is lower. Selling ends the career.
- **Safety matters more.** A lab at Restricted or Critical loses contracts, researchers and investors. A risky final run can slip and worry the world.
- **Six endings:** The Careful Dawn, The Shared Threshold, First at Any Cost, Second Place, The Long Pause and Absorbed. Each is a front page of The Weekly Inference with a career summary and a picture to share. A shelf keeps the ones you've found on this device. You can play on after all but Absorbed.
- **Old saves:** saves from v0.1.72.1 (schema 40) load and play on. The first year with them is free of the new penalties.

Before and after, median of 20 seeds, 15 years (full tables in RACE_BASELINE.md):

| Bot | Year-5 ARR | Year-10 ARR | Year-15 ARR | Bankrupt | Crosses first (after) | Disasters (after) |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| idle | $7.8M → $6.0M | $15.2M → $3.2M | $28.9M → $1.7M | 0 → 0 | never; offers in 20 of 20 | 5 |
| turtle | $3.5M → $2.5M | $6.3M → $2.3M | $7.5M → $0.0M | 0 → 15 (year 13) | never; offers in 20 of 20 | 4.5 |
| steady | $1,132M → $1,137M | $3,763M → $3,777M | $7,424M → $6,104M | 0 → 0 | 20 of 20, year 11.8, 9 safely | 13 |
| aggressive | $1,108M → $1,134M | $3,727M → $3,703M | $7,400M → $6,457M | 0 → 0 | 18 of 20, year 11.4, 0 safely | 16 |
| stress | $1,162M → $1,155M | $3,773M → $3,797M | $7,475M → $6,047M | 0 → 0 | 20 of 20, year 11.3, 7 safely | 11.5 |
| safe (new) | $1,120M | $3,718M | $6,022M | 0 | 14 of 20, year 12.8, 8 safely | 10 |
| reckless (new) | $494M | $2,942M | $4,662M | 0 | 10 of 20, year 11.9, 0 safely | 30.5 |

- **Against the targets:** all met but one that is close. The idle lab's income peaks in year 5, not year 4, then is down 30% by year 8. Bringing it earlier would have changed the opening, which the plan says to leave alone. Turtle is solvent at year 10 on 19 of 20 seeds; the other bankruptcies come later.
- **Determinism snapshot** changed on purpose: the danger rules and rival changes move every long run.
- **Checked:** every ending opened at phone size, with its share picture; no console errors.

### 2026-12-24 — Race update R6: scenarios and the daily lab (v0.5.0.0, no schema change)
Two new ways to play again, side by side on the start screen.
- **Scenarios:** Start in a recession, Rescue a failing lab, Two years behind and Open weights only. Each has one goal to reach in five years with bronze, silver and gold, and play carries on after it is judged. The best medal shows on the list.
- **Daily lab:** one of the four a day in one of the start cities, the same lab for everyone, two years long (about ten minutes at 4×). The first finished run of the day counts, later ones are practice. There is a streak and a result to share.
- **Your own lab is safe:** a daily run saves itself every week in a place of its own. It never touches the save slots, a save code, the cloud copy or the Passport stamp. Leave it and pick it up later.
- **How hard:** measured with the scripted players (`npx tsx scripts/scenarioBaseline.ts 24`). Doing nothing after the first office misses almost every day; steady play lands on bronze to gold. In the rescue, doing nothing went under in 4 of 7 seeds.
- **Seed 42** is unchanged: an ordinary game plays exactly as before.

### 2026-12-24 — Race update R3: the race itself (v0.4.0.0, schema 43)
There is a finish line now, everyone is heading for it, and you can see where you stand.
- **The race screen:** every lab on the road to the Threshold, with its leader's face and the year it gets there at this pace. A small chip under your cash ("2nd, 0.4 behind") opens it.
- **Three milestones:** First Colleague, The Long Exam and The Quickening. The first lab past each makes the front page and changes the world for everyone.
- **World risk:** a gauge that risky launches push up and tests, fixes, pauses and truces bring down. When it's dangerous, every safety tier gets harder to hold.
- **Your final run:** the last frontier project. It needs a model of 11.5, 250,000 GPUs, five good researchers and a few billion dollars. Go carefully, flat out, or together with a lab you have a truce with. Three hard questions come up on the way.
- **Rivals run too.** The best one starts its own final run when it's ready, with a warning on the front page and the chip in red.
- **What happens after:** for now the race is recorded and play carries on. The endings come in R5.
- **Timing (6 seeds):** steady and aggressive labs cross around year 12. If nobody runs, a rival does around year 14.6, which is the plan's "about year 15".
- **Fewer calls about researchers:** at most one rival bid reaches you each quarter.
- **Old saves:** the race starts from the day the save loads, so an old career has the same years ahead as a new one.

### 2026-12-24 — Race update R2: rivals with a face (v0.3.0.0, schema 42)
Rival labs were names on a list that crept up 0.15 a year. Now they are people in a race.
- **Four styles:** Reckless, Careful, Open and Copycat, from the strategy each lab already had. The leader's face, name and style are on the leaderboard and the rival's head office.
- **They do things:** a reckless lab that falls behind rushes, and sometimes its model blows up. Labs build on your open weights. A loud one may leak its numbers on top of your launch. When the lead changes hands, the other leader has something to say in the paper.
- **They remember:** hire a researcher away and that lab comes after yours.
- **They ask:** a careful leader may call for a 10-week pause (sign it, cheat, or refuse), and an open one may offer a year's truce. Once a year at most, never in the first two years.
- **The pace:** the best rival now gains about half a point a year instead of a quarter. On 4 seeds of steady play the best rival is level with you from year 3 to year 10 and ahead after that; before, nobody ever caught you.
- **Still true:** a model far behind costs almost nothing. Idle's ARR barely noticed. That is R4's job.
- **Old saves:** each rival gets a style on loading. Their models stay as they were.

### 2026-12-24 — Race update R1: training runs with a story (v0.2.0.0, schema 41)
Training was a budget, a wait and one dice roll. Now a run is a bet, things happen on the way, and what comes out can hide something.
- **Pick a plan:** Proven recipe (narrow odds), New architecture (wide odds, a third more lift) or Efficient run (money goes further, cheaper model, less gain).
- **Watch the curve:** the training card leads with a live loss curve against the plan. Under the dashed line is good news, and it hints at the result before the run ends.
- **27 things can happen**, each with two or three choices that trade time, money, quality and hidden risk. At most 2 questions in a run up to 12 weeks and 4 in a longer one. A CPO trusted with training answers them, bold, balanced or careful by the Training style dial. Leave one unanswered and the team picks after two weeks, so a run never gets stuck.
- **Judge the model:** the score is known, the hidden risk isn't. Test it (3 weeks), fix it (4 weeks), ship it or shelve it. A risky model brings more jailbreaks, lawsuits and leaks while it serves customers.
- **Old saves:** a run under way finishes on the odds it started with. Models trained before have no hidden risk.
- **Effect on the numbers (4 seeds; R4 does the real tuning):** steady's year-10 ARR is $3.8B, as before. Aggressive runs a little ahead of steady on model quality in years 4 to 6. Questions per year for a lab that trains all the time without a CPO: about 12 cases a year from year 4, up from about 7.
- **Determinism snapshot:** changed because the save version is part of it and runs have new fields.

### 2026-12-24 — Race update R0: the "before" numbers (no version change)
Kelbo's handoff for the race update is in `docs/RACE_HANDOFF.md`. This stage only measures; one newspaper headline aside, nothing in the game changed.
- **Tool:** `npm run baseline -- steady 1-20 15` plays a scripted lab over many seeds and prints medians per year. Full tables: `docs/RACE_BASELINE.md`.

| Bot, median of 20 seeds | Year-5 ARR | Year-10 ARR | Year-15 ARR | Year-15 cash | Best model, year-ends of 15 | Bankrupt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| idle | $7.8M | $15.2M | $28.9M | $89.4M | 0 | 0 of 20 |
| turtle | $3.5M | $6.3M | $7.5M | $19.8M | 0 | 0 of 20 |
| steady | $1,132M | $3,763M | $7,424M | $7,548M | 13 | 0 of 20 |
| aggressive | $1,108M | $3,727M | $7,400M | $7,643M | 13 | 0 of 20 |
| stress | $1,162M | $3,773M | $7,475M | $8,243M | 13 | 0 of 20 |

- **What it shows:** no bot ever goes under or shrinks: every one's best year is its last. Idle keeps growing with a model four points behind the best. Aggressive play earns the same as steady play and risks nothing. Anyone who trains leads the board from about year 3 and is never caught.
- **Phone look (live site, 390×844, first seven months):** the bank feeling comes from what's on screen, not from words. The HUD shows cash and nothing about your model or your rivals. The Company screen opens on runway. A sales office is about service, staff and reviews. Your AI model first appears on the HQ Products floor, which a new lab may not open for a year or two. R3's race chip and panel are the answer.
- **Leftover bank words:** a scan of every player-facing string found 101 uses of words like loan, bank and deposit. Nearly all are right for a company today (investment banks, central banks, a lease deposit, a term loan). One was a leftover, "turns to the lender of last resort", now "turns to emergency credit".

### 2026-12-22 — The angel pays a fair price (v0.1.72.1)
From the owner's AI playtest: an angel investor took 5% of the lab for $0. It was a real deal, not a display slip.
- **Cause:** the angel's price divided the company's value by the number of shares twice, so a new lab's cheque came to half a cent. It is now 5% of the lab at 30% under its private value: about $52,000 in a lab's first weeks, more as it grows.
- **Smallest cheque:** no angel calls while the cheque would be under $10,000 (`FOUNDER_DESK.angelMinCheque`), so a lab worth next to nothing doesn't get a silly offer.
- **Other funding:** private rounds, the IPO and later share sales were read through and price shares correctly.
- **Old saves (schema 40):** a $0 offer still waiting is withdrawn, and the angel may call again. A deal already taken stays as it was.
- **Checks:** three new tests. The determinism snapshot changed only because the save version is part of the hash: with the version held at 39 it is unchanged.

### 2026-12-22 — City ink (v0.1.72.0)
The look half of the same pass. Kelbo picked "City ink" from three looks shown on the real game. No rule, balance number or save field changed.
- **Look:** every menu is clean paper printed in the current city's ink (`tokens.css`, `cityInk.ts`), so the interface changes colour as you travel. ART_DIRECTION §1 has the tokens. A test holds every city's ink to 4.5:1.
- **Start screen:** the engraved city fills it, with the name printed over its foot; checked from 320×568 to desktop and sideways.
- **Icon and link preview:** new app icon (`scripts/icons.ts`); the page had no link-preview tags or picture, now it does (`public/og.jpg`, `scripts/shareImage.ts`).
- **Font:** `@fontsource/hanken-grotesk` replaces `@fontsource/public-sans` (On the Record uses Public Sans; each game has its own).
- **Words:** "data centre"; the last em-dashes in sentences are gone; the crash card names the right button.
- **Small fixes found on the way:** paired cards on the HQ Finance floor line up, and "Build data centre" on an empty storefront looks like a button.

### 2026-12-22 — Play pass (v0.1.71.0)
The owner asked for the same pass the other games got; this half is how it plays (the look is its own session). No rule, balance number or save field changed; the determinism snapshot is the same.
- **First minutes:** the tutorial starts the clock after two taps on the map and one Build, so the first office opens in week one and the lessons come after it, in shorter lines. "Let's go" at the end closes the panel and starts the clock.
- **Big moments:** the week's biggest news is a stamped card with a sound, a shake or nudge, an Android buzz and a held beat before the results (`src/app/moments/`, SCREENS §21c). A won contract stamps "Signed"; cash below zero and the end of the lab are marked too.
- **Sound:** four new sounds made in code (chime, bell, alarm, fall). Sound is on for new labs unless the phone has it off.
- **Guides:** the next guide (Raising money) waits for week 4 instead of stopping the clock the moment the tutorial ends.
- **Controls:** messages no longer cover the results' Continue button; weekly results go monthly after the first quarter; the cash figure and the city's name fit whole on a 360 px phone.

### 2026-12-19 — Studio catalogue recopied (no version change)
- Kelbo put Flare Stack on the studio site's Games page in Bump Stop's place and moved Bump Stop to Supporters (19 December 2026), so `LONGLIGHT-STUDIO.md` is refreshed from the master on the studio site. Nothing in the game changed.

### 2026-12-17 — Made in Canada (v0.1.70.2)
- Kelbo asked for a made-in-Canada touch in every Longlight game. The title screen's footer now reads "A Longlight Interactive game, made in Canada" with a small maple leaf (an inline SVG in the text colour, the same leaf as longlight.games and the other games), then the version. `MAPLE_LEAF` in `TitleScreen.tsx`, `.title-leaf` in `title.css`.

### 2026-12-17 — Visit counter shared with Hull Down (v0.1.70.1)
- Cloudflare's free plan allows 10 Web Analytics sites, and all 10 were in use. Kelbo chose to give Frontier Lab's spot to Doghouse, so Frontier Lab's own site (and its past visit history) was deleted.
- The beacon at the end of `index.html` now uses Hull Down's token, shared with Late Checkout and Burn Rate (the owner's call, 17 Dec 2026: Scrapline gets its own counter back). Cloudflare counts the visits under Hull Down's site, split by address (`frontierlab.longlight.games`). Nothing else changed.

### 2026-12-11 — Studio catalogue recopied (no version change)
- The studio catalogue master on the studio site was refreshed (today's lineup, the shared studio services and current versions), so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-12-11 — Longlight Passport stamp (v0.1.70.0)
- Kelbo asked to fix the setup gaps across his Longlight games; Frontier Lab was the one with no Passport stamp and no bridge page.
- **What:** after every save (manual, new game and the weekly autosave) the game keeps a stamp in `frontierlab.passport` on this device: Passport id `frontierlab`, the game version, "Year N of the lab, privately held" (or "listed on the exchange") and six numbers: company value, ARR, customers, open sales offices, models trained and milestones reached. No names, no seed, nothing from the save, and it never goes into a save code, backup file or the cloud copy.
- **Button:** Settings › Help and about › Longlight Passport › Add to Longlight Passport. It keeps the stamp, then opens the Passport in a new tab with the stamp in the link, straight from the tap so the browser allows it. It wears the studio's Clay and Slate, since it's a studio piece.
- **Bridge page:** `public/passport-stamp.html`, the studio kit's page with only the stamp key changed, served at the site root. The service worker used to answer every page load with the game, which would have answered the Passport's hidden frame with the game too; it now gives the bridge page its own file.
- **Code:** the kit `src/sim/save/passportStamp.ts` is copied unchanged and sits in `src/sim/save/` because only that folder may touch localStorage; it is left out of ESLint and Prettier so it stays a byte-for-byte copy. `src/sim/save/passport.ts` builds and keeps the stamp. No new dependency.
- **Still to do:** the `career_complete` flag waits on Kelbo saying what a finished career is here. Once this is live, the studio site's session turns the bridge on (`bridgeUrl` in its `passport/registry.json`).
- **Checked:** new `tests/sim/passport.test.ts` (a valid stamp, numbers from a played game, nothing personal, the stored key, the bridge page's key and script fingerprint). Lint, tests and build run in the pull request's checks.

### 2026-12-11 — Anonymous play counts (v0.1.69.0)
- Kelbo asked for PostHog play counts in every Longlight game, the same way Prairie Engine Works does it, to see how the game is really played.
- **What:** `src/app/analytics.ts` sends `$pageview`, `game_ready {load_s}`, `game_started {how, first}`, `year_closed {year}` and `$pageleave` to PostHog in its cookieless mode: one POST the file builds itself (no SDK, no new dependency), batched 1.5 s after the first note, at most 400 a visit, a beacon when the page is put away, dropped when offline. Nothing is stored for it, no id, no person profiles, no screen recordings. `clean()` lets through numbers, true or false and short plain words only.
- **Where it's on:** only at frontierlab.longlight.games (never on itch.io, a local copy or a preview), and only while Settings › Help and about › Play counts is On (the default). Off is `frontierlab.analytics` = "off" on this device, in `storage.ts` with the other device keys, never in a save or code.
- **Hooks:** `main.tsx` (page view, then game_ready once the title is up), `TitleScreen` Continue, `startGame` and the Saves screen's load from the title (game_started), `promptAnnual` in `loop.ts` (year_closed: a week passes every 7 s at 1×, too often to count). The service worker already leaves POSTs and other addresses alone; the game sets no Content-Security-Policy.
- **Checked:** new `tests/app/analytics.test.ts` (clean, hosts, the switch's key, the POST's shape). Lint, tests and build run in the pull request's checks.

### 2026-12-10 — A slow save test gets more time (no version change)
- The main deploy failed on 4 and 8 December with one test, "never refuses a save the game wrote", timing out at vitest's 5 s default. It plays six strategies for two game years each and takes 3.4 to 5.4 s on the CI runner, so it passes or fails by luck. Nothing in the game was wrong; the next push redeployed the site.
- **Fix:** that test gets 60 s, the same room the other sim-heavy tests already have (`tests/sim/saveImport.test.ts`). Test-only, so no version bump and no release.

### 2026-12-10 — Save codes: a list grown past a real game's is refused (v0.1.68.1)
- From the red-team round of 9 December (finding 2 of the npm-1 lane): a save code under 1 M characters with one huge list (`conventions.runs`, a rival's `branches`) imported in a second, then the first "Next week" froze the page for a minute or more, because the weekly tick walks those lists once per entry of another list.
- **Fix:** the import check (`shapeCheck.ts`, called from `importCheck.ts`) now counts each list and table. Over `IMPORT_LIST_MAX` (10,000) anywhere, or a tighter limit in `IMPORT_LIST_CAPS` (`conventions.runs` 200, `rivals.*.branches` 500), the code is refused in plain words. Measured first: after 20 game years the longest list is about 1,600 entries (the world's lots), `conventions.runs` about 20 and a rival's branches under 10, so no real save comes near. The game's own slots don't go through this check, as before.
- **Checked:** lint, tests (new case in `tests/sim/saveImport.test.ts`), build.

### 2026-12-08 — The title in the shared Longlight start screen layout (v0.1.68.0)
- Kelbo asked for one start screen layout in every Longlight game, each keeping its own look. The skyline cover, wordmark and vault colours stay.
- **Title:** one big button with a where-you-are line (Continue, "lab name · Day N", or New game on a first visit), then this game's extras (New game when there is a save, Credits), then the row every game shares: Saves (the Saves screen; a dot shows how safe the game is, the Settings Saves card's count, `savePlaces` in `SavesCard.tsx`), Settings and Help (a new "How a week runs" sheet with the tutorial switch for the next game), in that order. The footer keeps the version and Check for updates. No Supporter line: the game is hidden.
- Short portrait phones (360×640) get a shorter skyline so the whole menu fits, and the wordmark steps down at 380 px wide instead of 350 so it no longer runs off a 360 px screen.
- **Checked:** lint, tests (1,224), build, and Playwright at 390×844 and 360×640 (title and Help).

### 2026-12-08 — Settings and the Menu in the shared Longlight layout (v0.1.67.0)
- Kelbo asked for one settings and pause layout in every Longlight game, each keeping its own look. Frontier Lab's own vault blue, brass and ivory stay.
- **Settings:** a Saves card on top (On this phone, Backup code, Cloud backup, with a "Safe in N places" or "Only on this phone" badge); a row opens that part of the Saves screen, and from the title Close comes back to Settings. Then folds Sound, Display, Game (results, speed, pauses, founder, developer tools), Help and about (tutorial, credits, version), one open at a time, each closed fold saying what is set.
- **Menu sheet:** Resume and a Sound switch at the top, then Save game and Settings, then the company's screens, Exit to title last. The tutorial's menu targets are unchanged.
- **Code:** `src/app/settings/SavesCard.tsx`, `src/app/saves/savesNav.ts` (where the Saves screen opens and where its Close goes), `SettingsScreen.tsx` (`Fold`), `MenuSheet.tsx`, `SavesScreen.tsx` (anchors). Nothing new is stored; no new dependency.
- **Checked:** lint, typecheck, tests (1,224), build, and Playwright at 390×844 (one fold open at a time, the Cloud row opens the Saves screen at Cloud backup, Close returns to Settings, no page errors).

### 2026-12-08 — Saves: a tidier Saves screen and cloud backup (v0.1.66.0)
- Kelbo asked for tidier save screens and free cloud saves in every Longlight game, and said yes to Frontier Lab too ("FL, yes"), even though it promised no network calls. Cloud backup is off until the player switches it on, so the game still makes none by default. The rule change is in CLAUDE.md and DESIGN's decision log.
- **Saves screen:** three parts like every Longlight game: On this phone (the storage line, autosave and slots), Backup code (codes and backup files, unchanged), Cloud backup.
- **Cloud backup:** an On/Off switch, this device's cloud code with Copy, Back up now and Restore from cloud. The copy is the most recently written slot's `FL…` code (the same text Create save code gives), sent to Longlight's shared cloud saves Worker a minute after a save lands and only when it changed; a Web Worker packs it so the game doesn't stall. Restore runs the copy through `importCode`, with every check a pasted code gets, then the usual "Replace your current game?" step. The cloud code lives in `frontierlab.cloud` on this device only.
- **Code:** `src/sim/save/cloudCode.ts` (code, settings, slot to save code; pure), `cloudStore.ts` (the one storage key), `storage.ts` (`onSlotWritten`, `readSlotRaw`), `src/app/saves/cloud.ts`, `cloudWorker.ts`, `CloudBackup.tsx`. No new dependency. The service worker already leaves other addresses alone.
- **Checked:** lint, tests (new `tests/sim/saveCloud.test.ts`), build, and a run against the live Worker.

### 2026-12-07 — Studio catalogue recopied (no version change)
- Kelbo deleted Prairie Proof Works, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-12-05 — Studio catalogue recopied (no version change)
- Kelbo listed Late Checkout on the studio site, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-12-05 — Studio catalogue recopied again (no version change)
- Kelbo added Late Checkout to the studio site as a hidden game, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-12-04 — Studio catalogue recopied again (no version change)
- Kelbo put On the Record on the studio site as its spotlight game, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-12-04 — A build tool updated (v0.1.65.1)
- From the studio security cycle. `cross-spawn`, a helper the lint and test tools use, goes from 7.0.6 to 7.1.2 in `package-lock.json`: it fixes two command-injection bugs that only affect Windows. Only that entry changed (version, address, fingerprint). Nothing in the game changed.
- **Checked:** lint, tests, build.

### 2026-12-04 — Studio catalogue recopied (no version change)
- Kelbo added On the Record to the studio site as a hidden game, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-12-02 — Only main can deploy (no version change)
- From the studio's red-team round of 2 December. The deploy job ran for any push or hand-started run that wasn't a pull request, so a run started by hand on another branch would have tried to publish it; only the Pages environment's branch rule stopped it. The job now also needs `refs/heads/main`, as Lombard, Bump Stop and Hull Down have. Nothing in the game changed.

### 2026-12-02 — Studio catalogue recopied (no version change)
- Kelbo deleted Wrecker and Laminar, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-11-28 — Studio catalogue recopied (no version change)
- Kelbo deleted Crumple, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-11-27 — Studio catalogue recopied again (no version change)
- Bump Stop is now listed on the studio site, so `LONGLIGHT-STUDIO.md` is refreshed from the master. Nothing in the game changed.

### 2026-11-27 — Studio catalogue recopied (no version change)
- Kelbo deleted Mainline, so `LONGLIGHT-STUDIO.md` is refreshed from the master on the studio site. Nothing in the game changed.

### 2026-11-26 — Studio catalogue recopied (no version change)
- Kelbo deleted Outwash, so `LONGLIGHT-STUDIO.md` is refreshed from the master on the studio site. Nothing in the game changed.

### 2026-11-26 — Dependabot watches the GitHub Actions (no version change)
- From the studio's supply-chain test of 26 November (Kelbo's pick). The workflows' actions are pinned to exact commits, which keeps them safe from tampering, but a fix never arrived by itself. `.github/dependabot.yml` now also has a `github-actions` entry: one grouped pull request a month, major versions included, after the same one-week wait as for packages. Check each new pin against the action's own release before merging. Nothing in the game changed.

### 2026-11-25 — Studio catalogue recopied (no version change)
- Kelbo deleted The Whip, so `LONGLIGHT-STUDIO.md` is refreshed from the master on the studio site. Nothing in the game changed.

### 2026-11-25 — Safer save codes and a crash screen (v0.1.65.0)
From the studio security round (Kelbo's pick). A save code or backup file can come from anyone, and the game trusted them too much.
- **Done:**
  - **Size limits.** A code longer than 12 million characters, or one that unpacks to more than 32 million, is refused with "far too big to be a Frontier Lab save". A ten-year game's code is about 1.1 million characters, so there is room to grow tenfold. The unpacking is our own bounded copy of lz-string's reader (`src/sim/save/boundedLz.ts`): the library builds the whole text before anyone can look at its size, and a 20 KB code can be written to unpack to hundreds of megabytes.
  - **A stricter check on imports.** The old check looked for ten top-level names. Now an imported save is compared with a fresh game, part by part (`importCheck.ts`, `shapeCheck.ts`): text where a number belongs, a part emptied or missing, a list where a part belongs are all refused, with a message that says where. Only pasted codes and backup files go through it; the game's own slots load exactly as before.
  - **A crash screen.** A broken game used to leave a blank page. Now a card says the game stopped and the saves are untouched, with a Reload button back to the title (`src/app/crash.ts`). The clock stops first, so the autosave can't write the broken game over a good one.
  - A migration that trips on an old save now says "That save can't be brought up to this version of the game" instead of a line of code-speak.
- **Checked:** lint, tests (determinism snapshot unchanged), build. 96 real save codes made by older builds (save versions 22, 31, 35 and the first 39) all import. Six ways of playing for two years, checked every half year, are never refused (now a test). Hostile saves in a local browser: see the pull request for the numbers.
- **Found, not changed:** save codes from versions 1, 7 and 15 (the first two days after the conversion, 26 to 27 October) can't be brought forward by the migrations; that was already so, and they now get the plain message. A ten-year "steady" game's save is about 2.8 MB uncompressed, over the 2 MB budget in DATA_MODEL §10.
- **New files:** `src/sim/save/boundedLz.ts` (adapted from lz-string, MIT), `importCheck.ts`, `shapeCheck.ts`, `src/config/saveLimits.ts`, `src/app/crash.ts`. No new packages.

### 2026-11-21 — Studio catalogue recopied (no version change)
- Kelbo deleted a retired game's repo, so `LONGLIGHT-STUDIO.md` is refreshed from the master on the studio site. Nothing in the game changed.

### 2026-11-21 — Studio catalogue recopied again (no version change)
- Outwash, a new Longlight game, was added to the studio site (hidden), so `LONGLIGHT-STUDIO.md` is refreshed from the master on the studio site. Nothing in the game changed.

### 2026-11-20 — Build rights and a wait on new packages (no version change)
From the studio's attacker-style test (the owner's picks). Nothing in the game changes.
- **Build rights.** The workflow gave every job the right to publish the site. Now only the `deploy` job has it (`pages: write`, `id-token: write`); the `build` job, which installs and runs npm packages, can only read the repo. So a tampered package could no longer publish anything. `configure-pages` moved to the deploy job with it. Same shape as the other Longlight games.
- **Wait on new packages.** Dependabot's monthly pull request now waits a week after a release before proposing it (`cooldown` in `.github/dependabot.yml`). A package published by mistake or by someone who took over an account is usually pulled within days. Security fixes don't wait.

### 2026-11-20 — Build housekeeping (no version change)
From the studio security test. Nothing in the game changes. The lint tool's nine moderate warnings are cleared the way Lombard and Laminar cleared theirs (eslint 10.15.0 and a `minimatch` pin under `overrides` in `package.json`); it is a developer tool and never part of the game. The build now installs packages with `npm ci --ignore-scripts`, so a package can't run its own script on install.

### 2026-11-14 — Code tidy (v0.1.64.2)
- **Done:** the owner asked for the cleanup a read-only audit suggested. Nothing in the game looks or plays differently, apart from Digital projects now saying "1 week left" (not "1 weeks") and showing a paused build in red like the other progress bars.
  - Deleted `src/sim/eventCatalog.ts` (494 lines that nothing imported) and the 13 unused exports the audit found, including the bank-era `riskPdMult` and its `HQ_EFFECTS.riskPd` number.
  - Removed `cityBranchGuide` and `rivalBvps`, which only tests used; their tests now check the same things directly.
  - Shared pieces for copied layouts: `RenameSheet` (sales office and data center), `OfferCard` (club, property and vacation home offers), `LabMedallion` (twelve copies), `fitRoom` in `isoKit.tsx` (three room pictures) and `ProjectProgress` (developments, training runs, digital projects).
  - Kept the sound and save test hooks (they cost almost nothing and the tests need them).
- **Checked:** lint, tests (determinism snapshot unchanged), build.

### 2026-11-12 — Visit counts (v0.1.64.1)
- **Done:** the owner asked for Cloudflare Web Analytics on the six listed games. The cookieless beacon is the last script in `index.html`, and CLAUDE.md and the DESIGN decision log now allow this one beacon. The loading screen's download-failure check skips it, so an ad blocker can't show the error card.
- **Checked:** lint, tests, build.

### 2026-11-12 — Repo housekeeping (no version change)
- **Done:** from the studio security cycle. Nothing in the game changes, so `gameVersion` stays put. The Deploy workflow no longer keeps its GitHub login after checking out the code (`persist-credentials: false`), `.gitignore` now covers `.env` files, and `.github/dependabot.yml` asks for one grouped pull request a month for minor and patch updates (major versions are left to do by hand). No new dependencies.

### 2026-11-10 — Raising money guide (v0.1.64.0)

Playtest: new players ran out of cash without knowing they could raise. Two new Part 2 guides (`funding`, `runway` in `src/data/lessons.ts`) walk to Raise money on the map, then ring the Private placement card on the Equity tab. "Raising money" starts right after the tutorial; "Cash is running low" starts when cash covers less than `GUIDES.runwayWeeks` (12) weeks of burn. Both need a lab that has never raised and isn't public, end once you raise, and the first is skipped if the low-cash one already ran. Tests in `tests/app/lessons.test.ts`.

### 2026-11-10 — Add floor asks first (v0.1.63.3)
- **Done:** HQ → Add floor no longer spends in one tap. Add opens a confirm with the fit-out, the cash you'd have left, and a note that rent stays the same while salaries come once you hire. `Confirm` takes an optional `tutorial` target so the Safety & Alignment lesson still points at the right button.
- **Next:** the first-minutes design round.

### 2026-11-10 — Playtest quick wins (v0.1.63.2)
- **Skip says how far it jumps.** Two first-time players tried the game; one tapped Skip and lost almost four weeks without warning. Tapping Skip now shows a short message: "Skipping to the end of February: about 3 weeks. Tap Stop to pause sooner."
- **The bank pin says what it is for.** Neither player found how to raise money. Up close, the investment bank's pin on the map now reads "Raise money".
- Checked: lint, tests and build. To test on a phone: tap Skip and read the message; zoom in on an investment bank pin.

### 2026-11-08 — New addresses (v0.1.63.1)

Every Longlight game moved to its own web address this month. Frontier Lab now lives at **https://frontierlab.longlight.games/**, and the old `jxstrr0.github.io/FrontierLab/` address forwards there. The studio site is https://longlight.games/ (press kit: https://longlight.games/press.html).

**What changed:** only words. CLAUDE.md, the README, docs/DEPLOYMENT.md and a comment in `src/sim/save/slotData.ts` give the new addresses and no longer say every game shares one site: the game has its own storage now. Saves made at the old address stay on that address (Kelbo accepted that). `LONGLIGHT-STUDIO.md` is recopied from the master. The game itself plays exactly the same; the version moves to 0.1.63.1 as a republish.

**Checked:** lint, all tests and build pass. No sim change, so the determinism snapshot is unchanged.

### 2026-11-06 — Loading screen (v0.1.63.0)

Before, a phone showed a blank navy page until the game's code had downloaded and drawn the title screen. Now a loading screen is part of the page itself, so it shows on the very first frame.

**What you see:** the FRONTIER LAB wordmark inside a double brass frame, "Powering up the lab…", a thin brass bar that slides back and forth, and "A Longlight Interactive game" underneath. With reduced motion turned on, the bar sits still. When the title screen is ready, the loading screen fades out in about a third of a second.

**If something goes wrong:** if a file can't download (say the connection drops) or the game hits an error while starting, the bar is replaced by a short message and a **Reload** button instead of a blank page. If loading takes more than 20 seconds, a Reload button shows up too, while it keeps trying.

**How:** the screen is plain HTML and CSS in `index.html` with a tiny inline script for the error case; `src/app/boot.ts` (called from `src/main.tsx`) fades it out after the title has painted. No network calls and no storage.

**Checked:** lint, all tests, type-check and build pass. In Chromium at 390×844: with the game's script held back, the loading screen shows; once released, the title screen appears and the loading screen is gone; with the script blocked, the error line and Reload button show. No console errors on a normal load. No sim change, so the determinism snapshot is unchanged.

### 2026-11-06 — Four-number versions (v0.1.62.0)

Kelbo asked for every Longlight game to use the same version scheme: four numbers, Major.Minor.Patch.Build. Frontier Lab was on 0.1.62; it is now **0.1.62.0**, with no other change, so the game plays exactly the same.

**How it works.** npm refuses four-number versions in `package.json`'s `version`, so that field stays `0.1.62` and is only for npm. The game's own number is a new field next to it, `gameVersion`. The build reads that into the title screen ("v0.1.62.0"), the "You have the latest version" toast and new saves, and refuses to build if it isn't four numbers. Nothing in the game parses the version (save upgrades use the save schema number, and the offline cache name is a hash of the files), so old saves are unaffected.

**From now on:** bump `gameVersion` with each release (Minor for a feature batch, Patch for a fix or tweak, Build for a republish). CLAUDE.md ("Versions") and docs/DEPLOYMENT.md say so.

**Checked:** lint, tests and build pass; the built JS carries "0.1.62.0". No sim change, so the determinism snapshot is unchanged.

### 2026-11-06 — Save safety: backup files, storage keep and a reminder (v0.1.62)

Kelbo asked for this in every Longlight game. All the games live on the same site, so they share one storage pot on a phone; if the phone runs low on space, the browser can clear it all at once. Save codes were already the backstop; this makes them easier to keep.

**Backup files.** On the Save game / Load game screen, under "Back up or move a save": **Save backup file** puts the same save code into a small text file named `frontier-lab-backup-YYYY-MM-DD.txt`. On iPhone it opens the share sheet, where "Save to Files" keeps it (this works in the Home Screen app too); elsewhere it downloads. **Load backup file** picks that file and runs it through the normal Import, so the same checks, the same error for a broken code and the same "Replace your current game?" question apply.

**Keeping the storage.** The game asks the browser to keep its storage once per visit, right after the first save of the session (or a backup or restore), and only if it isn't already kept. Chrome and Safari decide quietly; Firefox may ask. A line on the Saves screen says "Storage: protected on this device", or suggests keeping a backup file when it isn't.

**Reminder.** If a game is 8 weeks in and this device has never backed up, or it's been 14 days, a quiet note shows once per session: a small banner under the title menu (Back up / Not now), or, in a game, a notice after the week's autosave that waits for any popup to close. The last backup time (code copied or shared, or file saved) is kept on the device in `frontierlab.lastBackup`, not in the save.

**Also fixed:** the import box said codes start with "VS" (a Vault Street leftover); it now says "FL". A toast's button now closes the toast when tapped.

**Checked:** lint, all tests (new `tests/app/backupFile.test.ts`; a few slow sim files only timed out on a busy machine and pass when re-run), type-check and build pass. In Chromium at 390×844: saved a backup file from the Saves screen, loaded it back through the file picker and the game restored; a broken file shows the import error; no console errors. No sim change, so the determinism snapshot is unchanged.

### 2026-10-31 — Audit batch D: one awareness, coins from the model (v0.1.61)

Two places where the game kept two numbers for one idea now keep one. Old saves load and are upgraded (save schema 38 → 39).

**One awareness per city.** Before, each sales office had its own awareness and each city had a separate "brand awareness", and the game blended them behind the scenes. Now there's one number per city, held by its sales office, as you chose ("Office + HQ only"). Office campaigns, HQ brand campaigns, agency launch campaigns and kit sponsorship all push that same number up, and the bar you see on HQ Marketing is the same one the office's Marketing tab shows. A city with no office has nothing to be aware of yet, so open an office before running HQ campaigns there. Each office also earns a little awareness each week just by being open. Old saves blend their two numbers into one with the same formula the game used, so nothing jumps.

**Coins come from the model.** Before, a product's coins were fixed, and the model's radar score nudged the Products rating separately. Now the coins move with the model, as you chose ("Coins come from the radar"): every radar point above the market's bar adds 0.15 of a coin to every product, and falling behind rival labs takes coins away. The coins on product cards are the real ones that sign-ups and ratings use. Training a better model now shows up directly on every product.

**Kept on purpose:** agency launch campaigns (your earlier call) stay; they now feed the same single awareness number.

**Checked:** lint, all tests (new `migrateOneAwareness.test.ts` upgrades a schema-38 save and checks the blend; new `productCoins.test.ts` checks the 0.15-per-point lift and the 1–5 clamp), type-check and build pass. Steady, aggressive and stress on seed 42 pass every target. The determinism snapshot moved to `05bc250c5d9b10`: intended, since awareness and coins are worked out differently.

### 2026-10-31 — Audit batch C: bank-leftover cleanup (v0.1.60)

The game still carried a hidden bank treasury from Vault Street that no new game could use. It's gone, along with other dead weight: about 2,100 lines lighter. Old saves load and are upgraded (save schema 37 → 38).

**The treasury is gone.** Reserves, overnight loans from the central bank, the emergency window, a wholesale funding market and a liquidity ratio: none of it worked without bank deposits, which the lab doesn't have. Corporate cash is now the lab's only pot of money. If an old save still had treasury money, it is folded into cash as you chose: reserves are added and anything still owed is paid off, so the company's value doesn't change. The Compute floor is untouched (inside the code it shares the old "treasury" name).

**Other dead weight removed.**
- Bank rate machinery (deposit betas, delayed rate changes, rival price lags) that ran every week for a price nothing used.
- Loss tracking on the Safety floor that nothing filled in.
- Accounting lines that were always zero. Old saves move their numbers into the matching live lines. "Bad debts" is now "Write-offs".
- On/off switches for game stages that were always on (about 20 files simpler).
- Unused tuning numbers, saved fields nothing read, and three files that only re-exported other files.

**New:** a data center can be renamed from its panel, using the same form as a sales office.

**What moves:** from year 3 the numbers differ very slightly. The old rival price-lag code used up random draws, so later rival dice rolls fall differently. Steady, aggressive and stress on seed 42 still pass every target.

**Checked:** lint, 1,195 tests (new `migrateBankWeight.test.ts` loads a schema-37 save with treasury money, checks the fold keeps the books balanced, plays four weeks and round-trips the save), type-check and build pass. In Chromium at 390×844 the main panels open with no console errors. The determinism snapshot moved to `165b497d024061`. That is intended: the save shape changed and the rival draws shifted.

### 2026-10-31 — Audit batch B: content top-ups (v0.1.59)

The audit found places where the game repeats itself or runs out of things to say, especially late on. No save change: old saves load as they are.

**Less repetition.**
- **Reviews:** each marketing campaign now has seven review lines (good, neutral and bad, matched to the card's stars), and only about a third of cards mention a campaign.
- **Incidents:** every original case has two or three texts; the six most common (viral complaint, walkout, audit, price war, capital review, dividend due) have three.
- **News:** the 13 most frequent stories now have four or more versions.
- **Names:** the main name pool is five times bigger (100 first names × 100 surnames), and world-news figures and sports players have their own pools, so the same surname stops turning up everywhere.
- **Streets:** each country has its own street names (Paris, Frankfurt and London get their own); the bank-era "Ledger" and "Mint" are gone. Nothing on the map moves.
- **Employers** have mostly city-flavoured names, and **auctions** no longer offer pieces you already own. Two bank-themed collectibles became computing-era ones, and four more were added.
- **The board meeting talks:** the quarter's reminder, the vote's outcome and a remark on how the room split each have several versions.
- **The annual report** has five new kinds of year (IPO year, a frontier project finished, top of the leaderboard, an acquisition spree, a record profit), and every kind has three or four pages that no longer just alternate.

**More late game.**
- **Four new frontier projects**, each building on an earlier one: Project Apex (model ceiling to 14), Terawatt Array (+400,000 GPUs), Stratos Relay and Long Table Fellowship (better service everywhere).
- **Nine new milestones** (41 in all): first and five public contracts held, first and all frontier projects, a landmark tower, model generations 8 and 12, ten and twenty years.
- **News for things that had none:** starting a project, each project finishing (its own story), a project stalling, losing or ending a tender, the special dividend, buying or selling a jet, a car of $1M or more, or a home.
- **The veteran's desk:** six one-off cases from year 3 (a hearing summons, an open letter, a sentience claim, a documentary, a reunion, a safety-audit request), each with two texts and two newspaper stories.
- **Ten more landmark towers** in big cities (New York, Chicago, San Francisco, Toronto, Paris, Frankfurt, Tokyo, Hong Kong, Singapore, Sydney). A city an old save has already visited keeps none.
- **New first-look tips** for frontier projects, milestones, the portfolio, the Deal Desk and tenders, price wars and the annual report.

**Checked:** lint, 1,211 tests (new `milestonesLate.test.ts` and `veteranDesk.test.ts`), type-check and build pass. Steady on seed 42 is inside every target. The determinism snapshot moved to `09a419ef2772cf`. That is intended: names, streets, incident and news versions and review picks all draw differently.

### 2026-10-31 — Audit batch A: pacing, popups and navigation (v0.1.58)

An audit found the game interrupts you too often and hides a few things you need. This batch is all about feel. Old saves load and are upgraded (save schema 36 → 37, one new setting).

**Fewer interruptions.**
- **Results come monthly after the first year.** At 4× the weekly results sheet popped up every 1.75 seconds. A game still on Weekly switches to Monthly once, at the first year end, and a notice says so. The results sheet now has a "Show results" row under Continue, so you can change it right there.
- **Notices with nothing to decide don't stop the game.** Dividend due, Letter from the regulator and Big customer failure now show as a message and close themselves.
- **The board meeting is a chip, not a popup.** At each quarter start a notice says the board is ready, and a **Board** chip under the date opens the meeting when you want it.
- **No double report at year end.** Quarterly results are skipped when the annual report opens, since it covers the same weeks. A new setting, "Open the annual report", lets you turn the yearly popup off (old reports stay in the Ledger archive).

**Smoother time.**
- **Resume remembers your speed.** Every auto-pause used to drop you back to 1×; play now resumes at the speed you were on.
- **Skip ahead.** A new **Skip** chip runs the game very fast (40 days a second) to the end of the month, then shows the month's results and pauses. It stops early, paused, for any popup or bad news.
- **You can see why it paused.** A small line under the date says why ("Cash is below zero", "Skipped to the end of the month").
- **Notices wait their turn.** The week's news messages used to fire behind the results sheet and only three fit. They now wait until the popup closes and queue up.
- **Going into the red pauses once**, and an **In the red 2/4** chip counts the weeks to insolvency (tap it for Company).

**Fewer taps.**
- **Back button in panels.** A panel opened from another (Company → Milestones, Sales offices → an office) has a ‹ Back button.
- **Travel in one tap.** The city pill's Travel sheet now shows the departures board itself, so flying somewhere is pick a city and go.
- **HQ floors put their actions first.** Each floor's own cards (buy GPUs, prices, training) now come before the team controls, unless nobody is hired yet.
- **New game:** Quick start is a button at the top of step 1, and from step 2 you can skip straight to the confirm step with the default city and options.

**Tidied.**
- The Company screen leads with cash and runway. The bank-era Liquidity card, the Treasury reserves line and the duplicate Cash cover line are gone, and the safety card links to the Safety floor for the details. "Where to look" has a "Show N more" button instead of a dead-end line.
- Developer tools only appear in Settings with `?debug` in the address, or if you already switched them on.

**Checked:** lint, 1,193 tests (new `loopSmoothing.test.ts` and `panelBack.test.ts`), type-check and build pass. At 390×844 in Chromium: the HUD with the pause reason, In the red and Skip chips, the Travel sheet's board, the results frequency row and the Back button all look right, with no console errors. The determinism snapshot moved to `0e367379653a3a`. That is intended: the save carries the new setting.

**Next:** batch B (content top-ups), then the cleanup and the treasury removal, then the awareness and quality merges.

### 2026-10-30 — Review batch 5: rich list rescale and the annual report (v0.1.57)

Two things from the review: the rich list was too easy, and a year ending had no payoff. Old saves load and are upgraded (save schema 35 → 36).

**The rich list.** The 50 fortunes used to sit between $150M and $2B. A lab worth billions passed all of them, so a steady game put you at #1 in year 5. They now start between $500M and $30B, so the richest name is worth about $23B. Each fortune still grows with the economy, plus up to 4% a year of its own. In a 10-year steady game on seed 42 you join the list around year 3, sit about 26th in year 5 and reach the top ten around year 8. By then the top fortune is about $44B, so first place takes a long, strong game. In an old save, every fortune moves onto the new range in the same order.

**The annual report.** On the first day of each new year, after the results, a special front page of The Weekly Inference opens. It shows:
- a headline picked from your year: first year, topping the rich list, a first profit, a year under the regulator, doubling, shrinking, or steady growth;
- a short story with your recurring revenue, offices, valuation, the milestones you reached and your rich list place;
- a table of the year's figures beside last year's.

Every tenth year it becomes **the decade in review**: bars of revenue and net income for each of the ten years, and the same table as "then and now". Old reports stay in the menu's Ledger archive, above the weekly issues. Headlines follow fixed rules, so a report reads the same each time you open it.

**Checked:** lint, 1,188 tests (new `annualReport.test.ts`), type-check and build pass. Steady, aggressive and stress on seed 42 pass every target. At 390×844 in Chromium, the report opened by itself after the 2027 results with no console errors. A faked ten-year history showed the decade edition and the archive list. Two fixes came from that check: the archive rows now have an icon, so the text isn't squeezed, and the decade bars use short year labels ('27, '28) so they don't run together. The determinism snapshot moved to `01f3204c67bc2e`. That is intended: the rich list draws from a new range.

**Next:** the owner's review is done. 

### 2026-10-30 — Review batch 4: public-sector tenders (v0.1.56)

Safety mattered for the regulator but rarely paid off directly. Now it wins business. Old saves load and are upgraded (save schema 34 → 35).

**What a tender is.** A few times a year, a city where you have a sales office posts a public tender: its Transit Commission, Health Authority, Courts Service and so on (eight kinds, all generic city services). Tenders are big and long. They are worth about $0.3M–$4M a year at the start of a game, growing with the city's economy, for three to five years. That is several times a large business's contract.

**How you win one.** Tenders appear on the sales office's Deal Desk tab, above the proposal requests, and the tab lights up. You seal a bid (a discount off the budget) and can change or withdraw it. The award is made six weeks after the tender opens. The win chance leans mostly on your AI model's **Safety** score, then on a Strong safety rating and the model's overall quality, then on your discount. If you delegate the Deal Desk, your manager seals a bid for you at the close.

**The catch.** Public bodies only invite labs the regulator rates **Adequate or better**. At Watch you can't win new ones, but you keep the ones you hold. If the regulator **restricts** the lab, every public contract is cancelled at once and the paper runs the story.

**How often.** In a 10-year steady game on seed 42, about 46 tenders open. The lab wins 30 and holds about $60M a year of them by year 8. Then it loses 15 at once when it is restricted in year 10.

**Also fixed.** SIMULATION §11.5 said 30% of contract revenue runs on compute. The game uses 25%, so the doc now says 25%.

**Checked:** lint, 1,183 tests (new `tenders.test.ts`), type-check and build pass. Steady, aggressive and stress on seed 42 pass every target. At 390×844 in Chromium, the Deal Desk tab shows an open tender and a held one with no console errors, and sealing a bid updates the card at once. That last part needed a fix: the card keeps its own discount, so the signals library skipped redrawing it when only the tender changed. The card now subscribes to game updates itself. The determinism snapshot moved to `164f69c2e37d23`. That is intended: tenders add contracts in the scripted run.

**Next:** batch 5 (rich list rescale and the year-end annual report).

### 2026-10-30 — Review batch 3: model launches, open weights and launch campaigns (v0.1.55)

Finishing a training run used to end with a model waiting in a list for you to tap "Use". That's the biggest moment an AI lab has, and it had no fanfare. Now it does. Old saves load and are upgraded (save schema 33 → 34).

**Launching a model.** The first time you switch on a model you trained (the button now says **Launch**), it launches:
- The Inference runs the story, on the front page if the model is the best on the market.
- Awareness goes up at every sales office.
- Customers accept higher prices for a while: extra price headroom that fades to nothing over a quarter. A bigger jump over your old model means a bigger boost, up to 12%.
- If your model beats every rival's, the rivals answer by cutting their plan prices by 5% in the cities where you sell. Those cuts fade over about ten weeks.

The Products floor's AI model card shows the boost ("Launch buzz") while it lasts.

**Open weights.** Any model you trained can be released for anyone to run, once (Manage models → Open weights, with a confirm step). Developers love it: awareness rises everywhere and API sign-ups are 30% higher for half a year. The catch: while your AI model is within 1.5 quality points of the open one, API customers won't pay as much over market (up to 12% less headroom). Train past it and the cost goes away. Plans aren't affected.

**Agencies sell launch campaigns.** Agency packages were one-off awareness boosts, the same job brand campaigns at HQ already do. Now agencies sell only in the 8 weeks after a launch, and each package also keeps the launch buzz at full strength while it runs. The agency panel says whether a launch is open for booking.

**How often.** In a 10-year steady game the lab launches about twice a year from year 3, with 2–5% extra headroom each time; from year 4 its models lead the board, so most launches make the rivals cut prices.

**Checked:** lint, 1,174 tests (new `modelLaunch.test.ts`), type-check and build pass; steady, aggressive and stress on seed 42 pass every target. At 390×844 in Chromium, Manage models (Launch, Open weights and its confirm card), the Products card and an agency during a launch window render with no console errors. The determinism snapshot moved to `03534e62e5380b` (intended: launches change prices and awareness in the scripted run).

**Next:** batch 4 (public-sector tenders).


### 2026-10-30 — Review batch 2: fewer places doing the same job (v0.1.54)

The second half of the review was about overlap: places in the game where two screens did one job. This batch removes six of them. Old saves load and are upgraded (save schema 31 → 33).

**One deal per employer.** An employer used to offer two deals: a staff plan partnership (its staff on your Team plan) and its anchor account on the Deal Desk. They were two ways to sell to the same company. The staff plan partnership is gone; the anchor account, bid for on a sales office's Deal Desk, is the employer's deal. Universities keep the student partnership. In an old save, a running staff plan deal winds down over 12 weeks as if you had released it.

**One place to mix a model.** Data vendors had their own "My model" sliders, the same ones as Manage models on the HQ Products floor. Vendors now sell their packaged models only; custom mixes are built at HQ. A custom model you already use keeps working.

**A shorter menu.** Eleven entries become eight. Portfolio opens from Personal wealth, and Milestones and Frontier projects sit in a new Goals section on the Company screen.

**Launch posture moves to the Safety floor.** The dial trades deal odds against safety risk, so it now sits under the safety ratio it moves instead of on the Finance floor.

**Three product templates retired.** Researcher Plan, Family Plan and Carbon-Neutral Plan were bank-era copies of Plus. They leave the New product form; products you already built from them keep working.

**Currencies cut.** The currency bets had their own market section, portfolio slice and balance-sheet line for very little play. They are gone; an old save sells any positions at their last value into cash.

**How it was built.** Two helpers worked on the employer deal and the currencies cut at the same time in separate copies of the code; the employer-deal one was stopped partway, so I finished it. One fix on the way: it had removed a random roll from city generation, which would have quietly rebuilt every city map differently. That roll is back (it decides which rival starts with each employer's account), so maps from the same seed don't change.

**Commits are now authored as Claude** (the owner's choice), so GitHub shows them as Verified. CLAUDE.md says so.

**Checked:** lint, 1,164 tests (new `migrateCurrencies.test.ts` and `migratePayroll.test.ts`), type-check and build pass; steady, aggressive and stress on seed 42 pass every target. The determinism snapshot moved to `193f6e9e3607b5` (intended: the currencies and staff-plan deals no longer run).

**Next:** batch 3 (model launches and open weights, agencies selling launch campaigns).


### 2026-10-30 — Review batch 1: incidents that follow the lab, and the founder's desk (v0.1.53)

The owner asked for a look over the game for fun and for overlap. The review found that the surprises were in the wrong places, and this batch fixes that. No save change.

**What was wrong.** Counting what a player sees in a 10-year steady game: no incident at all in years 1 and 2, one in year 3, then 22–26 price-war popups a year from year 7 (one per city), while the seven AI cases added on 2026-10-27 fired six times in a decade and the bank-era "server-room break-in" came 2–4 times a year. The AI cases rolled company-wide at a flat tiny chance; the office cases rolled once per office, so only they grew with the lab.

**Incidents now follow the lab.**
- Company-wide cases (jailbreak, hallucination lawsuit, copyright suit, weights leak, data breach, abuse ring) scale with your customers: about 0.7× for a founder, up to 4× for a worldwide lab. Their base odds went up too.
- The break-in and the heatwave no longer happen (they were bank-branch troubles). An old save with one open still resolves it. The API key leak and deepfake cases come half as often.
- A **price war is one decision a quarter**: the case names every rival that cut this month and every city ("Calgary, Toronto, Vancouver and 4 more cities"), and Match it answers in all of them. Older saves' per-city cases still work.
- The same 10-year run now shows 5, 2, 3, 3 cases in years 1–4 and 6–10 a year by year 10, of a dozen kinds, with price wars capped at three a year.

**The founder's desk.** Eight small cases for the first three years, each once a game, at least six weeks apart: a demo clip goes viral, a customer asks for a feature, an angel offers a cheque for 5% of the lab, a reporter wants an interview, a rival wants your office manager, your GPU cloud goes down, a hackathon wants a sponsor, and a professor asks for course credits. Each has a real choice with a cost, and each makes the paper. A COO with Company troubles can settle them like any company case.

**Checked:** lint, 1,162 tests (a new `founderDesk.test.ts`), type-check and build pass; steady, aggressive and stress on seed 42 pass every checkpoint. The determinism snapshot moved to `04d4072dcbb83a` (intended: the incident rolls change the scripted run).

**Next:** batch 2 (one employer deal, one model mixer, posture on the Safety floor, a shorter menu, template trims, currencies cut).


### 2026-10-29 — Stage 10 launch re-check (v0.1.52)

The launch checks were last measured at v0.1.24, before the polish pass. Running them again on v0.1.51 found two problems; both are fixed. No save change.

**Speed: the title screen was slow on phones.** Lighthouse mobile scored 67 for performance on the live site (target 90). The city picture at the top of the title screen is drawn in small pieces over several frames. Every frame also repainted the whole 4-megapixel picture, which on a slow phone kept the page busy for 4–5 seconds and, under phone-speed testing, took about a minute to finish. The pieces are now prepared out of sight and the picture is painted once at the end. It looks the same, appears sooner, and the release build now scores **93** (total blocking time 90 ms, down from 4–5 s).

**Balance: big labs couldn't staff their Safety floor.** The polish pass made the Compute floor grow with your GPUs: one more person per 2,000. By year 10 that was about 155 people. You can run only two main offices, so the Compute floor took the desks the Safety floor needed, and in the recession test the steady lab slid to a Critical safety rating. The Compute floor now needs one more person per 15,000 GPUs (about 20 at year 10). The balance script's lab also leases the roomiest building it can afford when it outgrows its first one, instead of the cheapest.

**Launch checks now.**
- Lighthouse mobile: performance 93, accessibility 95, best practices 96, SEO 100.
- Balance, 20 seeds each over 10 years: stress 18/20, aggressive 17/20, turtle 20/20, and the steady median passes every band. That's the same picture the launch balance pass accepted.
- The tutorial hasn't changed since it was timed at 5–8 minutes.
- No known blocking bugs.

**Left for launch:** the Frontier Lab card on Kelbo.Website, done in its own session in that repo.

**Checked:** lint, 1,150 tests, type-check and build all pass. The title cover was checked at 390×844 with no console errors. The determinism snapshot moved to `0ecc3d788a8928` (intended: the Compute floor change alters the scripted run).

### 2026-10-28 — Polish and bug pass, batch 3: screens and wording (v0.1.51)

The last batch of the polish pass fixes things you see on screen: money in the wrong currency, odd number formats, and words left over from the bank game. No save change.

**Money in your currency.**
- **Messages used dollars.** When you picked pounds, euros or another currency in Settings, most messages from your actions ("You need $2,000,000…"), incident options, campaign labels and pop-up notes still showed dollars. They now use the currency you chose, converted at the same rate as the rest of the screens.
- **Number formats.** $999,999 showed as "$1000K"; it now shows "$1.00M". A loss that rounds to nothing no longer shows as "−$0".

**Small fixes.**
- Clearing a number box and tapping away no longer sets it to 0; it keeps the old value.
- "1 weeks" is now "1 week" on the partner, power-deal and data-center screens.
- The profit chart legend shows a "Loss" swatch when a week lost money.
- The club transfer window and auction pins show dates ("open until 24 Aug") instead of week numbers, like the rest of the game.
- The house-model card says how far your price is over or under market in plain words.
- The Settings switch now says it pauses for incidents and board meetings, which is what it does.

**Bank leftovers.**
- The brand colour "Vault Blue" is now "Midnight Blue" (saved games keep the same colour).
- A startup message said it already had a "loan" from you; it now says compute credits.
- The city info sheet dropped its "Homeowners" row, which meant nothing in the lab game.

**Checked:** lint, 1,150 tests, type-check and build all pass. The determinism snapshot is unchanged.

### 2026-10-28 — Polish and bug pass, batch 2: balance (v0.1.50, schema 31)

The second batch of the polish pass fixes balance problems the reviewers found: loops that always pay, rules that undo your decisions, and leftovers from the bank game.

**Your decisions now stick.**
- **Researchers get pay reviews.** The COO's reviews skipped researchers, so their pay froze while the market rose and rivals poached them more and more. A review now raises them to market pay plus your premium. It never cuts them, because their pay is a contract you agreed, often with a poaching premium.
- **A counter-offer lasts.** When you matched a rival's offer to keep an executive, the next quarterly review set them back to the standard pay. Now a review won't cut them for a year after the counter. The game remembers the week of the counter (save schema 31; old saves load unchanged).
- **New executives don't touch your own money until you say so.** A new CFO came with Share sales and your personal Investing and Buying switched on, so hiring one could sell shares (diluting you) or spend your personal cash. Those three now start off. A seat still remembers whatever its last holder had.

**Loops that always paid.**
- **A one-share grant halved resignations.** Grants now count only if the unvested part is worth at least 25% of the executive's salary.
- **Lobbying grants.** The five grant campaigns paid more than they cost on average and could be repeated forever. Each grant can now be won once per country, and its size moves with prices like the fee does.
- **Startup buyouts always lost money.** A buyer paid 2–6× revenue even when the last round valued the startup far higher. A sale now pays at least 1.25× the last valuation.

**Bank leftovers in the economy.**
- **Currencies all climbed to their ceiling.** Every currency grew with its own country's growth and rates, so after 15–20 years they all sat at the maximum. They now move against the world average, so some rise and some fall.
- **The Compute floor always needed one person,** because its need was tied to bank deposits. It now needs one more person per 2,000 GPUs of demand.
- **A failing listed rival kept its full share price** while its sale asked a fraction of that. Its price now heads toward the asking price.
- **Firing sales office staff was free.** Lowering the staff target now pays each person 4 weeks' wages, like HQ floors already did.
- **Developed products.** Enterprise and Dedicated Capacity beat their base products on every count. They now sign far fewer prospects (big contracts, fewer buyers). Embeddings was priced at exactly its compute cost, so it earned nothing. It now costs a fifth as much to serve.

**Balance.** No targets changed. The 20-seed steady sweep passes every band, and steady, aggressive and turtle on seed 42 pass every check. The determinism snapshot moved to `18d23d581bed69` (intended: the fixes change the simulation).

**Checked.** `npm run lint`, the full test suite (a new `polishBalance.test.ts` covers each fix), `npm run build`, `npm run balance` for three strategies and a 20-seed sweep.

**Still to come.** Batch 3 is screens: money shown in dollars whatever currency you picked, number fields that reset when cleared, "$1000K", wording leftovers, and the tutorial guide covering the top bar.

### 2026-10-28 — Polish and bug pass, batch 1: exploits and sim bugs (v0.1.49)

The owner asked for a polish and bug pass. Four Claude reviewers each read one part of the code like a playtester: the core economy, rivals and markets, people and personal life, and the screens (the last one also played the game in a phone-sized browser). Every finding was checked against the code before it was fixed. This batch fixes the exploits and the simulation bugs; the balance and screen findings follow in their own batches.

**Exploits closed.**
- **Dividends could empty the lab.** While private you hold every share, so the board passes any dividend, and nothing checked cash: a $6M lab could pay out $18M, straight into your personal cash. A dividend now has to leave 12 months of runway in the bank; the board meeting says the most a share it allows.
- **Buying a rival under your own offer.** You could offer a premium for a rival, buy its shares cheaply in the meantime, and have your company pay you the premium. While your offer awaits its answer, nobody can buy that rival's shares.
- **Home and building flips.** A home bought below asking was booked at the asking price and could be sold at once for free money; a building bought cheap could be put up for sale the same week. Homes are now booked at what you paid; a building can be listed only after 26 weeks and its sale pays a 5% agent's fee.
- **Credit lines stacked.** Each investment bank lent up to 60% of your equity, so ten cities meant six times your equity in credit. All your lines now share one 60% limit.
- **Withdrawn products kept billing at any price.** Switching a product off, then raising its price, kept charging its customers without touching your Price stars. A withdrawn product with customers now counts in the Price rating.

**Bugs fixed.**
- **Delegated office managers stopped marketing.** They measured an office's reach by one storefront, not the whole city, so from about week 20 every delegated office ran no campaigns. Fixed — and that showed campaigns cost the same for a Flagship as for a Starter, from the old bank prices, so a big office marketed almost for free. Campaign costs now grow with office size (Starter 1×, Standard 2.5×, Large 5×, Flagship 9×, × a scale of 4), so a Starter still runs a campaign or two and a big office runs the few that pay back. See the balance note below.
- **An acquired rival's cash was locked away** in old bank-style reserves you could never spend. It now lands in company cash.
- **The CMO shut down city campaigns because of your country campaigns.** Their budget counted every brand campaign; it now counts only the city ones they run.
- **Growth cities came back by themselves.** Flipping any executive switch re-marked every city for the COO. Now only hiring a COO or switching Expansion on does.
- **The CFO followed the COO's reserve dial.** Buying and investing now keep their fixed 8 weeks, as the doc says, and the message says so.
- **Firing an executive could overdraw cash.** It now needs the severance in cash (releasing the Executive floor still lets everyone go).
- **Researchers stayed on the payroll without a Products floor.** Releasing the floor now lets them go.
- **GPU lots ran a week short** (a 26-week lot served 25). They now run their full term.
- **A blank discount on the Deal Desk silently lost the bid.** It's now refused with "Enter a discount."
- **The CPO's research-hire message** picked the wrong "cheapest" researcher.

**Balance.** Working office marketing makes offices grow a little faster. With the size-scaled costs, the 20-seed steady median passes every band once the week-104 income ceiling moves from $140k to $150k. Steady, aggressive and turtle on seed 42 pass every check. The determinism snapshot moved to `118f39c1c8c317` (intended: the fixes above change the simulation). No state changed shape, so the schema stays 30.

**Checked.** `npm run lint`, 1,137 tests (a new `polishPass.test.ts` covers each fix), `npm run build`, `npm run balance` for three strategies and a 20-seed sweep.

**Still to come.** Batch 2 is balance (researcher pay and pay reviews, lobbying grants that always pay, startup acquisitions that always lose, currencies drifting to their ceiling, distressed rivals' prices, a one-share grant halving resignations). Batch 3 is screens (money shown in dollars whatever currency you picked, number fields that reset when cleared, "$1000K", wording leftovers, the tutorial guide covering the top bar).

### 2026-10-28 — COO sets floor pay; results dated like the calendar (v0.1.48)

Two asks from the owner.

- **The COO now sets department floor pay too.** With Pay reviews on, each review (quarterly or yearly, as you choose) moves every HQ department floor's salary to its market pay plus your pay premium, like it already did for executives and office managers. The Executive floor is skipped because its people are the executives, who get their own review. Each floor's Team card now says "Your COO reviews this pay once a quarter" (or once a year) under the salary. The COO's description, the pay premium note and the "next review" estimate now include floor staff. You can still change a floor's salary by hand; the next review resets it. The floor salary limits moved into `balance.ts` (DEPT_SALARY_STEP, DEPT_SALARY_RANGE) so the COO and the stepper share them.
- **The calendar and the results report agree.** It wasn't the Next week button. The report dated each week by its last day (a Sunday), while the top bar, the Finance floor charts and the newspaper archive all use the day the week closes (the Monday). After a week closed, the calendar showed 18 Jan and the report said "ending 17 Jan". The report now reads "Week 2 · closed 18 Jan 2027", the same date as the calendar, and the newspaper and "Earlier this month" dates match. Which month or quarter a week belongs to hasn't changed.

**Save and determinism.** No state change, so schema stays 30. The determinism snapshot is unchanged, and `npm run balance` (steady and aggressive, seed 42) prints exactly what main prints: the strategies don't hire a COO.

**Checked.** `npm run lint`, 1,127 tests (a new pay review test covers the floors, the Executive floor being skipped and the estimate), `npm run build`. In Chromium at 390×844 I pressed Next week three times: each report's date matched the top bar.

### 2026-10-28 — C-suite deep dive: direction dials and the research hire (v0.1.47, schema 30)

The owner asked for a deep dive on the hired executives: do their tasks and sliders make sense for the AI game, and can you delegate while still steering? I read every seat's routine against the game as it stands.

**What holds up.** All seven seats run through the normal player commands and fit the AI game: the COO (offices, expansion, troubles, HR, pay), the CFO (runway, raises, investing, buildings), the CTO (compute cover, digital projects), the CMO (awareness) and the CPO's training style. Nothing bank-shaped is left in their jobs.

**What didn't, and what changed.**
- **The Chief Safety Officer had no dial.** Their Launch posture stepped up to Bold by a hidden constant. It now has a **Posture ceiling** (Balanced / Bold / Very bold, default Bold, so nothing changes until you move it). Stepping down at Watch or worse has no floor. The Finance floor's posture card says the ceiling too.
- **The COO's Expansion had no reserve control.** It kept a fixed 8 weeks of costs. A **Cash reserve** dial (8 / 13 / 26 weeks) sits under the switch, with a tagline for what it keeps back and the next move (open or grow, where, for how much, when). The CFO's buying and investing keep their own fixed 8 weeks.
- **The CPO's Developments picked products in file order.** A **Product focus** dial (Plans / API / Apps / Any) says which category comes first; once that category is developed it continues with the rest.
- **Bug: the CPO's Models only saw data vendors where you happened to be standing.** A delegated model switch depended on where you last flew. The CPO now reaches any city with an open sales office, the way the COO already travels for you. Your own buying still needs you in the city.
- **Nobody hired researchers.** The CPO leads research but a hands-off lab never built a team. A new **Research talent** switch hires the best free-agent researcher every 4 weeks (most stars, then cheapest) while researcher pay stays within 3% of revenue and 8 weeks of costs stay in cash. It never poaches from a rival (the premium and signing bonus stay yours) and never answers a rival's bid for your people. A CPO already seated has it off; new hires come with it on, like every switch.
- **Stale descriptions** fixed: Expansion also grows offices; Routine training runs follow the style dial, not "12 weeks at $150k".

**Left alone, on purpose.** The CFO's dividend payout (the board meeting is already your moment to set it). Data centers and power deals (you kept those manual on 2026-10-27). Lobbying and frontier projects (strategic calls with real downside, yours). Counter-offers for poached executives and researchers (your call, as decided before).

**Save and determinism.** Schema 30 (main took 29 for the portrait rework while this was in flight) adds three executive fields with defaults that reproduce the old behaviour. The determinism snapshot moved to `0ca1e708522f78` only because the save carries the new fields and schema number; before the merge with main it was verified to hash to the previous value once those were stripped, so the simulation itself is unchanged.

**Checked.** `npm run lint`, 1,111 tests (new `tests/sim/directionDials.test.ts`: the dial commands, the ceiling, the reserve, the focus, the wider model search, the talent routine and migration 29 → 30), `npm run build`, and `npm run balance` on steady seed 42 (all checkpoints in range; the strategies hire no executives, so it could not move). The COO, CPO and CSO profiles were opened at 390×844 in Chromium from a prepared save: the three dials and the research note render with no console errors.

**Next.** ROADMAP Stage 10 launch items, as before.
### 2026-10-28 — City life on the map (v0.1.46)

Owner's ask: make the cities feel more alive and lived in. Picked options 1, 2 and 4 from the pitch (time of day was left for later).

- **A moving layer over the map.** The city art is drawn once and cached, so nothing in it can move. A second, see-through canvas now sits on top and draws only the moving things: cars and buses both ways along the streets (and over bridges), people on pavements, plazas and park paths, launches with a wake on open water, spray from the fountains and a flock of birds now and then. Anything behind a building is left out, so cars don't float over towers.
- **It follows the game.** Streets are busier in a boom and thinner in a recession. Your offices have people coming and going in line with how busy they are; a struggling rival's office goes quiet. Your data centers get delivery trucks in your brand colour and steam over the roof, more when the compute runs hard.
- **Lived-in details** drawn with the city: parked cars along the kerbs, café tables with umbrellas on plazas, washing lines in some suburban yards, and a tower crane over any office or data center being fitted out (it goes once it opens).
- **Battery.** It redraws at most 30 times a second and only draws what's near the screen (about 1–1.5 ms a frame on a laptop). While the game is paused, or with reduced motion on, everything holds still and nothing redraws.
- View-only: no game state or save change, determinism snapshot unchanged. New config file `src/config/cityLife.ts`; ART_DIRECTION §2.3 describes it all; a decision-log line in DESIGN.
- Checked: lint, 1,110 tests (new `tests/art/cityLife.test.ts`: routes, lane spacing, crowds following the economy and offices, occlusion, props and cranes inside their draw bounds), build, and screenshots at 390×844 in New York and Calgary at zooms 1 and 2.
### 2026-10-28 — Portrait rework (v0.1.45)

The owner asked for better character models and a preview that stays visible while scrolling, and pointed out that some women had beards.

- **Why women had beards:** a portrait had no idea of a person's features, so a randomly generated person could get a bob or a bun together with a full beard. Every portrait now has **Features: Strong or Soft**. Soft faces have a finer chin and brows, lashes and tinted lips. The generator never gives a soft face facial hair or a bald or buzzed head, and never gives a strong face a bob, pixie or braids. The founder can still combine anything they like.
- **Better models:**
  - The portrait is now a proper bust: a bigger head, a short neck and broad shoulders. Before, it was a small head on a long neck.
  - Hair has a colour: black, dark brown, chestnut, auburn, copper, blonde or silver. Brows match the hair colour.
  - Clothes have a colour: charcoal, navy, burgundy, forest, camel or stone.
  - Long hair, locs and braids now fall over the shoulders.
  - New hair styles: quiff, pixie and braids (15 in total).
  - New outfits: hoodie, and blazer with a tee (6 in total).
- **Picker:**
  - The portrait stays pinned at the top while you scroll the options, in both the New Game wizard and Settings → Edit founder avatar.
  - The options are in three groups: Face, Hair and Style.
  - Skin, hair and outfit colours are rows of swatches.
- **Saves:** schema 29. Old saves give everyone a look, hair colour and outfit colour. Generated people get them the same way new people do, and any soft-featured face loses its beard. Your founder keeps what you picked: a veteran gets silver hair, and everyone else gets dark brown.
- **Gameplay unchanged:** balance output for seed 42 is byte-identical to main. The determinism snapshot changed on purpose to `0115c24f75d753`, because portraits are stored in the save.
- **Bug fixed along the way:** the default founder portrait was shared between games, so editing it in one game could change the default for the next. Each game now gets its own copy.


### 2026-10-28 — Balance fix: turtle profits and the aggressive stall (v0.1.44)

The small balance fix from the late-game pitch. A sweep of seeds 1–20 on all five strategies had found the one-office turtle losing money in year 5 on half the seeds, and aggressive seed 20 stuck at one office forever.

- **Why turtle lost money:** the Team plan cost $6 of compute per seat each week but only earned $30 a month, so it barely broke even, and lost money whenever GPUs got pricey. Team is the turtle's biggest plan. Team's compute is now $2.50 a seat (a normal margin, like the other plans). Turtle also now refuses to match rivals' price cuts, since one office can't afford half a year of cheaper plans.
- **Why aggressive seed 20 stalled:** Calgary on that seed only offers 3- and 4-floor office buildings, and the script only leased buildings with 7+ floors. So it never got a Safety floor, the regulator kept it at Restricted, and Restricted blocks new offices. The script now takes the tallest building on offer, and when both main offices are full it stops waiting for floors it can't add and expands abroad.
- **Smaller script fixes:** cash reserves now count tax that is owed but not yet paid (the cause of most small cash dips), and the Safety Institute project goes first when the safety tier slips.
- **Results (seeds 1–20):** turtle 20/20 clean (was 8), aggressive 17/20 (was 14), stress 18/20 (was 17), nohq 20/20. Seed 42 and the 20-city median pass every target. The week-52 office bands moved up a little (customers to 9,500, income to $65k a week) because offices now earn more from Team.
- Determinism snapshot changed on purpose to `031d3063aa4ddd` (Team's compute cost).

### 2026-10-28 — Late game, part 4: new regions after year 5 (v0.1.43)

Fourth and last late-game pick. Eight new cities open to AI labs at the end of year 5 (week 260): Boston, Austin, Los Angeles, Berlin, Dublin, Manchester, Osaka and Melbourne. Before then they are left off the departures board and the flight map. A news story announces the opening. The first sales office you build in one pays a one-off market-entry licence ($15M small city up to $120M for Los Angeles, rising with inflation), shown as its own line on the build sheet; an office bought from a rival comes with its licence. Each city has its own ink, map look and a new engraved landmark (clock tower, capitol dome, observatory domes, columned gate, plaza needle, mill chimneys, castle keep, glass cone). Save schema 28 (one optional field, no data moved). The scripted strategies skip closed cities; a steady lab now reaches 28 cities by year 10, so the balance band moves from 10–25 to 10–32. The determinism snapshot changed on purpose to `01df274c16f993`: world-news stories pick host cities from the longer list. Checked: lint, 1,100 tests, build, balance on all five strategies, and the landmarks at 390×844.

### 2026-10-28 — Late game, part 3: the board's capital review (v0.1.42)

Third of the owner's late-game picks: a yearly moment where the player decides what happens to spare cash, even with every executive delegated.

**What changed.**
- **Board capital review.** At each new year, if the lab holds at least $250M more than it needs, a case lands on your desk. "What it needs" means half a year of ARR, plus what the frontier project under way still costs, plus any dividend already declared. The board wants a plan for half of the surplus:
  - **Fund a frontier project:** starts the next one that can start.
  - **Buy back shares:** listed labs only. Your stake grows.
  - **Special dividend:** paid now. Your share goes to personal cash.
  - **Bank it:** keep the cash.
- **Market reaction.** For a listed lab, the market reacts: banking it costs 4% of sentiment, a dividend adds 4%, a project 3% and a buyback 2% (on top of its usual lift). If you don't answer by the deadline, the board banks it. The COO never answers it for you.
- The balance strategies fund a project when they can, else bank it.
- Small refactor: starting a frontier project now lives in the sim (`beginProject`), shared by the command and the review.
- The pitch also listed an "acquisition budget" option. I left it out: the game has no budget a board could set aside for deals, and adding one would be a new system. A buyout via the investment bank's M&A tab still works as before.

**Not changed.** Save shape (still schema 27). The determinism snapshot is unchanged: the scripted 5-year run never reaches the surplus bar.

**Checked.**
- `npm run lint`, `npx vitest run` (new `tests/sim/capitalReview.test.ts`) and `npm run build` pass.
- Balance on seed 42 is in range for all five strategies.
- 15-year steady run: reviews in years 7, 10 and 13, each funding a project; year-15 cash $4.3B (was $11.5B).
- The modal is checked at 390×844 with no console errors.

### 2026-10-28 — Late game, part 2: frontier projects (v0.1.41, schema 27)

Second of the owner's four late-game picks. The lab had nothing big to spend on once every city had an office, and the model stopped improving at 10 on every axis. **Frontier projects** (menu → Frontier projects) are multi-year builds that cost hundreds of millions to billions, one at a time, paid weekly.

**What changed.**
- **Six projects.** Three breakthroughs in a chain (Lodestar $300M → Meridian $1.2B → Zenith $4B), each raising the model's ceiling by 1, so training has somewhere to go past 10. A Gigawatt Campus ($2B, 200,000 GPUs with its own power bill), a Safety Institute ($600M: lower exposure, rarer company-wide incidents) and a Global Edge Network ($1B: +0.15 Service in every office). Each needs a minimum ARR.
- **Risk.** Starting needs 13 weeks of payments in cash. A week you can't pay stalls the project. Each quarter there's a 15% chance of an overrun: 10–25% more weeks at the same weekly cost. Cancelling loses what was spent.
- **Rival labs** can now also pass 10 once your ceiling rises (they share it), so the race carries on.
- The model card shows "/ ceiling" and its rosettes scale to it. The steady and aggressive strategies start a project when cash is twice its price.

**Save.** Schema 27 adds `projects`; old saves start with none done.

**Checked.**
- `npm run lint`, `npx vitest run` (new `tests/sim/projects.test.ts`) and `npm run build` pass.
- Balance on seed 42 is in range for all five strategies.
- 15-year steady run: Lodestar done in year 7, Meridian in year 13, model quality 12, year-15 cash $11.5B (was $14.8B).
- The determinism snapshot changed on purpose to `1980106f70da7f` (new state field and the projects stream).

### 2026-10-27 — Late game, part 1: costs that grow with the lab (v0.1.40)

The owner asked for a late-game audit. By year 5 every city has an office, and the lab then piles up cash with nothing worth buying: $5B by year 10, $15B by year 15 (seed 42, steady). The owner picked four changes. This is the first, **costs that grow with the company**; frontier projects, a yearly board decision on surplus cash, and new regions follow in their own PRs.

**What changed.**
- **The frontier gets expensive.** Past model quality 7, each point makes training 2.5× dearer. A run's budget counts for less, and the budget slider's top and the CPO's weekly cap grow by the same factor, so a delegated CPO keeps pace by spending more. On seed 42 the CPO's runs go from $150k a week to about $1.7M a week by year 7. The training card notes how much dearer each step is.
- **No pointless runs at the ceiling.** Once every axis of the model is at 10, the CPO (and the scripted strategies) stop starting runs, which used to cost money and lift nothing. The card and the CPO's dial say so. The next PR, frontier projects, adds a way to raise that ceiling.
- **Researchers ask more as the frontier climbs.** The going salary rises 60% for each point the best model anywhere stands past 7. Anyone you pay below the going rate is more likely to be poached, so keeping a top team costs real money late on.
- **A bigger lab pays more for its incidents.** The jailbreak fix and post-mortem, the weights-leak rotation and the breach forensics used to cost the same flat few hundred thousand at any size. They now scale with ARR (×(ARR ÷ $50M)^0.8), so a $2.5B lab pays about 23×.
- **Hyperscale data centers.** A fourth option in each slot: Hyperscale hall ($140M, 60,000 GPUs, 26 weeks), Own power plant ($38M, runs 80,000), Two-phase cooling ($18M, PUE 1.04). The exterior and hall art draw them.

**Not changed.** Save shape (still schema 26).

**Checked.**
- `npm run lint`, `npx vitest run` (new `tests/sim/frontier.test.ts`) and `npm run build` pass.
- Balance on seed 42 is in range for all five strategies.
- The determinism snapshot changed on purpose to `17f6a4f80a983b`: training budgets now follow the frontier.

**Seeds 1–20 balance (before this change), for the record.**
- The median first branch is in range on every check. Steady, aggressive, stress and no-HQ are in range on most seeds.
- **Turtle:** misses its "profitable in year 5" target on 11 of 20 seeds by under $0.3M, and seed 13 runs out of cash (−$74k).
- **Aggressive seed 20:** stalls at one office.
- Both are noted for a later balance pass.

### 2026-10-27 — Compute cover tagline wording (v0.1.39)

The owner's CTO Compute dial read "Covered now 74% · no offer under spot fits" at a 75% target. The real reason nothing was reserved: the CTO only acts when the gap is at least 5% of demand (`CTO_COMPUTE.slack`). The tagline now says "within 5% of target, nothing to reserve" in that case and keeps "no offer under spot fits" for when offers really are the problem. Wording only; no sim change.

**Checked.** `npm run lint`, typecheck, `npx vitest run` and `npm run build` pass.

### 2026-10-27 — Hiring in big offices, and a CPO training style dial (v0.1.38, schema 26)

The owner saw a delegated manager run an office at 18 of 20 desks while asking "Can we hire?", with the staff controls locked to the manager, and asked to check hire limits in scaled-up offices. They also asked for a CPO toggle between quality and quantity of new models.

**What was wrong with hiring.**
- **The manager staffed under the desks.** A delegated manager aimed for desks × the queue (clamped 0.9–1.3), so a short queue meant 90% of desks: 18 of 20. Now the floor is every desk; a long queue (and the COO's step) only adds staff on top.
- **Hiring speed didn't grow with the office.** Everyone hired about 3 people a week, whether a Starter office (a handful of desks) or a Flagship (9× the desks), so a fresh Flagship took most of a year to fill and quits kept it short. Hires per week now scale with the office's size (Starter ×1, Standard ×2.5, Large ×5, Flagship ×9). HQ departments scale by their floor count the same way, which matters in the new landmark towers.
- The manual limit (up to 3× the desks needed) already scaled with size; unchanged.

**CPO training style.** Under the CPO's Routine training runs there's now a **Training style** dial: Quantity (8-week runs, 0.6× budget: more model generations, weaker odds), Balanced (12 weeks, as before) and Quality (24 weeks, 1.5× budget: fewer, stronger models). The tagline shows the run length, weekly budget, the axis it'll train and the chance of a 4★ or better model.

**Save schema 26.** Migration 25 → 26 sets the style to Balanced. **Determinism snapshot** `1eb88e2834bb61` → `133b7b9121d061` (schema bump, the new field and the hiring change).

**Checked.** `npm run lint`, `npx vitest run` (1063 tests, 2 new) and `npm run build` pass. Balance at year 10 is unchanged in every strategy (steady $2.38B ARR, aggressive $2.40B, turtle $1.5M, nohq $74M, stress $2.39B).

**Dependencies:** none added.

### 2026-10-27 — Landmark towers in London and Moscow (v0.1.37, schema 25)

The owner asked for a giant rental office in London's and Moscow's business districts, big enough to build everything in one place rather than sprawling across two main offices.

**What changed.**
- **Kestrel Tower** (London, 20 floors) and **Polaris Tower** (Moscow, 18 floors) are new office listings in each city's Financial District, with open-plan 32-desk floors. Ordinary listings top out at 10 floors and there are 9 departments, so a tower fits every department with spare floors for second floors of the busy ones. Rent and fit-out work like any other listing: the whole building, per floor.
- Content lives in `src/data/landmarkTowers.ts`; `src/sim/landmarkTowers.ts` places each tower last, from its own random stream, so no other building in any city moves. The layout test checks that: with the tower set aside, London's and Moscow's maps are unchanged.
- On the map they draw as 22-storey office towers (lobby and crown on top). Checked in the map lab at 390×844: London's is the tallest thing in its block; Moscow's stands among its existing skyscrapers. No console errors.
- **Save schema 25.** Migration 24 → 25 adds the tower to any save that already has London or Moscow.
- **Determinism snapshot** `1311ec96765325` → `1eb88e2834bb61`. Only the schema number changed: the script never leaves Calgary, and with the schema set back to 24 the old snapshot matches.

**Checked.** `npm run lint`, `npx vitest run` (1061 tests, 5 new) and `npm run build` pass. Balance unchanged (scripts don't lease towers).

**Dependencies:** none added.

### 2026-10-27 — Balance table drops the bank columns (v0.1.36)

`npm run balance` no longer prints the **Loans** and **Loss** columns. They were left over from the bank game and read 0 for every strategy every year, since the lab has no loan book. Scripts only, no game change.

**Checked.** `npm run lint`, `npx vitest run` and `npm run build` pass; all five strategies (seed 42, 10 years) are in range.

**Dependencies:** none added.

### 2026-10-27 — Turtle tops up its runway (v0.1.35)

The balance bot "turtle" (one office, never lists) ran out of cash in year 10 on seed 42 (−$23.6k). The game wasn't wrong: a lone office with fixed prices slowly loses money as wages and rent rise, runway shows Critical, and four weeks in the red ends the game. The bot simply ignored all of that.

**What changed.** Scripts only, no game change. New `topUpRunway` in `scripts/strategies/equity.ts`: once runway leaves Comfortable (under 12 months), turtle sells a private placement of half the largest size (or a secondary once listed), as a careful player or the CFO's Share sales switch would. SIMULATION's strategy list says so.

**Checked.** `npm run lint`, `npx vitest run` (1056 tests) and `npm run build` pass. Determinism snapshot unchanged (it doesn't run the bots). `npm run balance` turtle and steady on seed 42: all checks in range. Turtle across seeds 1–20: cash never below zero (lowest $189k).

**Dependencies:** none added.

### 2026-10-27 — Runway replaces the credit ratio (v0.1.34, schema 24)

The owner's pick after the credit-ratio review: the bank-era credit ratio never limited anything (it never fell below 17%), so it is gone, and **runway** takes its place.

**What changed.**
- **Runway** (new module `src/sim/runway.ts`, SIMULATION §15) is how many months your cash lasts at your net burn: the average weekly loss over the last 13 weeks. A lab that is making money is not burning cash and reads **Strong**. Tiers: Strong 24+ months, Comfortable 12–24, Tight 6–12, Critical under 6 (or cash below zero). All numbers are in `RUNWAY` in `balance.ts`.
- **What it gates.** A buyback, and the CFO's Investing and Buying switches, must leave at least 12 months of runway. An acquisition paid in cash can't leave you under 12 months. A home recession blocks an IPO unless runway is Strong.
- **The CFO.** Capital sells the lab's stocks at Tight or Critical runway; Share sales raises new shares under 12 months, sized to reach 18 months. The old risk-appetite step is gone.
- **Debt pricing.** The funding-market spread now follows the runway tier, and venture-debt rates follow runway and ARR.
- **Screens.** The Company panel's Cash card and the Finance floor show runway months, a tier badge, a four-band meter and net burn. The credit ratio row is gone; the safety ratio is unchanged.
- **Cleanup.** The bank's risk weights, `TIER_THRESHOLDS` and the credit-ratio code in `capital.ts` are removed (it keeps only the safety buffer).
- **Save schema 24.** Migration 23 → 24 drops `company.capitalRatio` and the weekly `capitalRatio` and `totals.rwa`. Runway is worked out fresh from cash and history, so nothing new is stored.
- **Determinism snapshot** `10188f73131935` → `1311ec96765325`: the CFO and the gates now follow runway; intended.

**Balance (seed 42, 10 years, weeks in each runway tier).** Steady: Strong 507, Comfortable 9, Tight 4. Aggressive: Critical 8, Tight 4. Turtle: Comfortable 72, Tight 24, Critical 24. The balance strategies now gate expansion on runway.

**Checked.** `npm run lint`, `npx vitest run` (1056 tests) and `npm run build` pass. `npm run balance` steady, aggressive, nohq and stress are in range. Turtle fails one check ("Corporate cash never < 0", −$23.6k); the same failure shows on `main` before this change, so it is not new. Left for a later tuning pass.

**Dependencies:** none added.

### 2026-10-27 — Rival labs keep AI books (v0.1.33, schema 23)

Fourth audit release, the owner's pick from the content-gap review: rivals stop running hidden bank books.

**What changed.**
- **Each rival office has customers and the ARR they pay** at that lab's own prices. A lab's week is ARR ÷ 52 less compute, offices and training, banked as cash. Its equity is cash plus its offices at replacement value. New module `src/sim/rivalFinance.ts`.
- **Runway, not a capital ratio.** Rival panels and the M&A tab show customers, ARR, cash and runway. A lab short of runway may raise a funding round (diluting holders); a lab whose cash is negative at two quarter-ends, or more than 13 weeks of costs in the hole, "goes into administration".
- **M&A prices on ARR** × the valuation multiple; a distressed sale goes for 0.5–0.8× ARR. An acquired office brings its real customers.
- Downturns shrink rival customers and spend, and your share of a city's prospects presses on every rival office there.
- **A bug found on the way:** the old books' mass rival failures (34 in ten years) came from the price-war cut being read as a 20-point margin cut. Gone with the old books.
- **Tuning.** Honest books first gave zero failures, which would have killed distressed buyouts. Offices now cost $45k a week, rescue rounds land 5% of the time, disruptors start with 20–40 weeks of runway, and a lab expands only with 39 weeks in hand. Ten years, steady strategy: rival failures 0 / 8 / 5 on seeds 42 / 7 / 3; labs grown 10 / 6 / 8; offices opened 25 / 18 / 21 (old books: 7 grown, 21 opened).
- **Save schema 23.** Migration 22 → 23 (`migrateRivalBooks`) turns each rival office's old deposits into customers (one per $10,000) paying the lab's prices, sets each lab's cash to its old equity less its offices (at least 13 weeks of running costs), and drops loans and the capital ratio.
- **Determinism snapshot** `1d68d256a0e64b` → `10188f73131935`: rivals now run on the new books; intended.

**Checked.** `npm run lint`, `npx vitest run` (1057 tests) and `npm run build` pass. `npm run balance -- --years 10 --seed 42 --strategy steady`: all checkpoints in range.

**Dependencies:** none added.

### 2026-10-27 — Seven executive seats (v0.1.32, schema 22)

Third audit release, the owner's choice from the staff review: fewer people to manage. The executive floor goes from nine seats to seven: you plus COO, CFO, CPO, CMO, CTO and the Chief Safety Officer.

**What changed.**
- **The Chief Scientist folds into the CPO.** The CPO gains a *Training* switch (routine training runs) and lifts training odds with their own expertise, as the Chief Scientist did. One routine now owns which model is active: the CPO's *Models* switch weighs trained models against data-vendor packages, so the two can no longer fight.
- **The Chief Infrastructure Officer folds into the CFO.** The CFO gains *Rents* and *Buying* for the lab and for you, with the two occupancy dials, and their expertise sets rent pricing power. The CFO's profile groups its switches under *Investing* and *Buildings*. Owned buildings say "Managed by your CFO".
- **Three switches that did nothing are gone:** the CFO's *Funding* and *Sales office guidance*, and the CSO's *Sales office guidance* (all three only moved deposit and loan rates no product uses).
- **One way to auto-hire office managers.** The HR floor's *Hire managers* card is gone; the COO's *Sales office operations* switch does both jobs (hire a manager for every new office and turn on delegation).
- The Executive floor has 7 desks.
- **Save schema 22.** Migration 21 → 22: a seated Chief Scientist moves into an empty CPO seat, otherwise leaves with grants settled (no severance); the same for the Chief Infrastructure Officer and the CFO. Their switches carry over to the new seat, their candidates, rerolls and poaching cases are cleared, the dead switches are dropped, and an old *Hire managers* setting turns the COO's switch on if a COO is seated.
- **Determinism snapshot** `057e043201ebad` → `1d68d256a0e64b`: the new-game state no longer carries the removed fields; intended.

**Checked.** `npm run lint`, `npx vitest run` (1045 tests, 5 new migration tests) and `npm run build` pass. `npm run balance -- --years 10 --seed 42 --strategy steady`: all checkpoints in range.

**Dependencies:** none added.

### 2026-10-27 — AI milestones and AI-native incidents (v0.1.31)

Second of the three audit releases. The goals and the trouble now belong to an AI lab.

**What changed.**
- **Milestones 25 → 32.** The three total-assets goals keep their ids but are now valuation goals: *A ten-billion lab*, *A hundred-billion lab*, *A trillion-dollar lab* (market cap when listed, otherwise the private valuation). Seven new ones: first trained model shipped; model generation 5; top of the benchmark board (your model beats every rival's); a full research team (8); the Strong safety tier held for two years; a full quarter with every GPU of demand met from your own data centers; a first enterprise contract worth $1M+ a year. Thresholds in `MILESTONE_GOALS`. The Milestones screen reads "n of 32".
- **Seven new incidents**, each with two texts: *Jailbreak goes viral* (patch / ignore / post-mortem), *Hallucination lawsuit* (settle / fight / disclaimers), *Training-data copyright suit* (licence / fight, odds from the CSO and the Safety floor / retrain, −0.3 Breadth), *Model weights leak* (rotate and notify / stay quiet, with the breach-style exposure roll), *Deepfake misuse* in a city (watermark / pull Creative Suite there for 8 weeks / statement), *Data-centre fire* (30% fewer running GPUs for 12 weeks or pay for repairs) and *Grid failure* at an energy site (a week of outage or diesel backup). Odds and costs in `incidentParams.ts` and `balance.ts`; news templates in `ledgerTemplatesIncidents.ts`.
- **Under the hood:** two new timed effects (`pulled` for a product in one office, `gpuDerate` for a data center) and `runningGpus()` for a derated hall; an optional `compute.ownedStreak` counter for the owned-compute milestone. No save change: every new field is optional.
- **Docs:** CONTENT §19b (milestones table, new) and §22; SIMULATION §23; DESIGN §5.14, §5.18 and the decision log; SCREENS §28; DATA_MODEL note.
- **Determinism snapshot** `1450001cc8011a` → `057e043201ebad`: the weekly jailbreak and lawsuit rolls draw from the incidents stream once customers exist; intended.

**Checked.** `npm run lint`, `npx vitest run` (1043 tests, 24 new) and `npm run build` pass. `npm run balance -- --years 10 --seed 42 --strategy steady`: all checkpoints in range.

**Dependencies:** none added.

### 2026-10-27 — Bank-wording sweep and content fills (v0.1.30, schema 21)

An audit of the whole game for three things: bank-era text that still reaches the player, content pools too small for how often they're seen, and places where the AI-lab framing didn't hold together. This release covers the first two. Two further releases follow: AI milestones and AI-native incidents, then the executive floor trimmed to seven seats and the rival labs' accounting rewritten on ARR.

**What changed.**
- **About 115 bank-era strings replaced** across screens, toasts, news and data. The old bank run is an *outage rumour* ("customers are cancelling"), a failed rival *goes into administration* instead of being seized by regulators, "capital ratio" is the *credit ratio* everywhere, "risk appetite" is *launch posture*, "rates" are *prices*, "deposits/accounts" are *sign-ups/seats*, the Head teller is the *Office lead*, the Deal Desk fallback is the CSO (not CRO), rival strategy labels read Incumbent / Premium / Open-model *lab*, and rival news says "established lab" not "high-street bank". Compute credits for startups are now offered by a *Provider* for an *annual fee* ("Offer credits"), not a lender at a rate. Partnerships are *staff plan deals* with *seats*. Game over reports customers served and ARR, not deposits and loans.
- **Dead cards removed.** The Safety floor's *Losses* and *Model performance* cards came from the bank's loan book and could never show anything ("No loan history yet."). The CFO's and CSO's *Sales office guidance* notes (deposit and loan rate offsets no product uses) are hidden; their toggles go in the next release.
- **AI glyphs for product templates.** Every AI template used to fall back to the savings coin stack; each now has its own icon.
- **Model names bug.** There were 12 model family names for 34+ rival labs, so every lab after the twelfth shipped "Wren N". Now 52 families.
- **Pools filled (CONTENT updated):** review cards 4 → 10 per bucket, plus review lines for the five campaigns that had none; collectibles 12 → 40; digital projects 2 → 10 ("Instant Decisions" is now *Fast Inference*; the "Golden Years Plan" is the *Researcher Plan*); lobbying campaigns 3 → 8 (the five new ones pay a one-off grant on a win, booked as a refund on the lobbying line); cars 7 → 14, dealer names 6 → 20, jets 2 → 4; investor fund names 8 → 25; an *AI & dev tools* startup sector; vacation homes 12 → 25, now in every storefront city (Lake Como moved from Frankfurt to Paris, Aspen Ridge from Seattle to Chicago); six AI policies in the world news; the stock-market "banking" beats rewritten as AI-lab beats.
- **Docs:** stale bank wording fixed in ART_DIRECTION, COVER_SCREEN, CONTENT, ROADMAP, SCREENS, DESIGN, DATA_MODEL; SIMULATION §21.6 lists the grant campaigns; the conference tip now says four weeks, matching the balance file.
- **Save schema 21.** Migration 20 → 21 re-runs the personal-site generator for every generated city so the new homes get map sites. Existing sites keep their tiles (the generator skips ids it already has before drawing). The layout-1 fixture digests were regenerated for the nine cities that gained a home.
- **Determinism snapshot** `0bf7d7abb55509` → `1450001cc8011a`: bigger name pools and the extra sites change RNG draws; intended.

**Checked.** `npm run lint`, `npx vitest run` (1011 tests) and `npm run build` pass. `npm run balance -- --years 10 --seed 42 --strategy steady`: all checkpoints in range.

**Dependencies:** none added.

### 2026-10-27 — City text fix, menu scrolling, free top rerolls (v0.1.29)

**What changed.**
- **City picker text fixed.** My last change put the new Paris, Frankfurt and Amsterdam blurbs in the wrong place: their country line ("France", "Germany", "Netherlands") was overwritten with the blurb, and the blurb itself was still the old one. Both are right now, and a test checks the country lines.
- **Menu scrolling.** Three fixes, found by driving the game on a simulated iPhone screen with touch swipes:
  - Switching tabs in a panel (a sales office's Service / Products / Deal Desk…, or HQ's floors) used to keep the old scroll position, so you landed halfway down the new tab. A new tab now starts at its top.
  - While the tutorial guide is showing, its bar sat over the bottom ~240 px of every panel. The last cards could never scroll out from under it, and it covered the panel's tab bar. Now the bar sits just above the tab bar, and the panel (or sheet) gets extra room at the bottom so everything can scroll into view.
  - Bottom sheets (Menu, Layers…) were sized to 88% of Safari's full-screen height, which is taller than what you see while Safari's toolbars show. They now use the visible height.
- **Settings → Developer → Free top rerolls.** With developer tools on, inside a game: "New candidates" for managers and executives costs nothing (the button says "Free"), and every rerolled candidate rolls 95–99 in every skill, with an asking salary to match. "Top staff" (the earlier switch) only lifts the *teams* (office staff and HQ floors), not the candidates you hire, which is why it didn't do what you wanted. This one does. Saved with the game; no save change, determinism snapshot unchanged.

**Checked.** `npm run lint`, `npx vitest run` (1013 tests, 4 new) and `npm run build` pass. Swipe tests at 390×844 in Chromium's iPhone emulation, with the clock running.

**Dependencies:** none added.

### 2026-10-27 — Dev tools for staff and bankruptcy, AI-lab city blurbs (v0.1.28)

**What changed.**
- **Settings → Developer → Top staff.** With developer tools on, inside a game, this holds the skill and morale of every sales office's staff and every HQ team at 95 or better. It applies the moment you switch it on and again after every weekly update, so hiring and wages can't drag the average down. Switch it off and they drift back to normal.
- **Settings → Developer → No bankruptcy.** Weeks with cash below zero no longer end the game. Cash still goes negative and the warnings still show, so you can see what happens without losing the run. A game already over isn't revived.
- Both switches are saved with the game, not the device. They're optional flags, so no save change and the determinism snapshot stays `0bf7d7abb55509`.
- **City picker blurbs.** All 20 start cities now read the way an AI lab would see them: talent, cheap power, rents, rival labs and who the customers are. The intro line now says the start country sets the interest rates you borrow at, the taxes and the exchange, instead of "the central bank you borrow from".

**Checked.** `npm run lint`, `npx vitest run` and `npm run build` pass, including 4 new tests for the two switches.

**Dependencies:** none added.

### 2026-10-27 — The CTO manages compute (v0.1.27)

**What changed.**
- **New CTO delegation: Compute.** Until now nobody managed compute for you: auto spot-buy filled gaps at the spot price, and GPU reservations, data centers and power deals were all up to you. A seated CTO now has a **Compute** switch. Each week, with a Compute floor at HQ, they reserve GPUs from the floor's market until your own and reserved GPUs cover a share of last week's demand. Auto spot-buy still covers the rest.
- **Cover target dial** under the switch: 60%, 75% (default) or 90%. Below 100% on purpose: if customers leave, you aren't stuck paying for idle reservations. The line under the dial says how much is covered now and what the CTO would reserve this week and for how much a week.
- **How the CTO picks.**
  - Only offers cheaper than spot.
  - In a chip glut (spot cheap), they lock in long 3-year terms.
  - In a shortage (spot expensive), they take short 6-month terms so the high price doesn't stick.
  - In a normal market, the cheapest price per GPU.
  - Data centers still being fitted out count as covered, so the CTO doesn't double up.
  - Small gaps (under 5% of demand) are left to spot.
- **The Compute floor now belongs to the CTO, not the CFO.** A strong CTO makes that team work better, which brings more and cheaper GPU offers. The CFO keeps the Finance floor.
- **Older saves.** A CTO you already hired starts with the new switch off, so nothing changes until you turn it on. Newly hired CTOs come with it on, like every delegation. Save schema 19 → 20 adds the dial (set to 75%).

**What you chose (pitched as questions).** GPUs only, no data center building; a dial rather than a fixed target; terms follow the chip cycle; the CTO takes over the Compute floor.

**Checked.** `npm run lint`, `npx vitest run` (158 files, 1,005 tests, including 8 new ones for the delegation) and `npm run build` pass. The determinism snapshot changed from `15c9b9a3361bdb` to `0bf7d7abb55509`. That is only the new save field and schema number: with both removed, the run hashes to the old value, so the game plays out the same. No balance strategy hires executives, so the balance runs are unaffected. The CTO's profile with the dial was checked in Chromium at 390×844 with no console errors.

**Dependencies:** none added.

### 2026-10-27 — Post-C8 polish: the four open items (v0.1.26)

**What changed.**
- **Cover art.** The title screen's city print now draws your data centers as low halls instead of storefronts, and energy sites as substation yards, the same as the live map. To do that, each save card now remembers which of your flags are data centers. Older save cards don't have that list and simply show storefronts until you save again. This is save-card information, not game state, so there is no save schema change.
- **Safety floor.** The safe is gone. In its place is a server rack behind a wire cage, the red-team sandbox where models are tested.
- **Map coins.** Open locations show a "+" coin instead of "$": they're places to build, not money.
- **Long lab names.**
  - A sales office's header now reads its own name (for example "Midtown") with "Your Lab · address" under it. Before, a long lab name pushed the district onto a second line.
  - The HQ header now reads "HQ" with "Your Lab · address · city" under it. The Office button beside it left so little room that even "Frontier Lab HQ" was cut to "Frontier Lab …".
  - The title screen caption trims a long name with "…" before it reaches the page dots.
  - Elsewhere, panel titles already trim cleanly; I checked the Company, HQ, sales office and title screens with the longest allowed name (24 wide letters).
- **Debt tab, checked at phone size (390×844).** It works and fits. Two fixes:
  - Before you have a sales office in the bank's city, "Venture debt" showed an empty heading. It now says "Term loan offers appear once you have a sales office here."
  - The credit line showed a Draw slider stuck at $0. It now hides the controls and says you can draw once you have a sales office there. (If you moved away with money still drawn, Repay still shows.)
- **Code tidy-up.** `src/app/map/pins.ts` (495 lines) is split into four files: `pins.ts` (sales office, business and office pins, and the pin list, 253 lines), `pinTypes.ts` (pin types and the roof anchor), `sitePins.ts` (pins for bureaus, employers, banks and other places) and `mapOccupants.ts` (what the renderer draws on each lot). No behaviour change.

**Checked.** `npm run lint`, `npx vitest run` (157 files, 997 tests, including a new test for the data-center cover record) and `npm run build` all pass. The determinism snapshot is unchanged (`15c9b9a3361bdb`). Screens checked in Chromium at 390×844, with no console errors: Company, HQ, sales office, Investment Bank Debt tab (with and without a sales office) and the title cover with three data centers. The Safety floor's caged rack checked on a leased HQ too.

**Dependencies:** none added.

**Open items, not blocking.** None from this list.

### 2026-10-27 — Stages C8e–C8f: docs sweep and the last bank leftovers (v0.1.25). Conversion complete.

**What changed.**
- **Docs in AI terms (C8e).** DESIGN, SIMULATION, SCREENS and CONTENT now describe the AI lab throughout. Bank-era code names (`branch`, `bankName`, `treasury` = Compute, `risk` = Safety) are explained once at the top of DESIGN and in a glossary in SIMULATION. The conversion plan is archived in `docs/archive/CONVERSION_PLAN.md`. While rewriting, the helpers found places where the docs and the code disagreed (tick order, the Executive suite's 8 desks, the founder ramp); the docs now follow the code.
- **On-screen polish (C8e).**
  - The default lab is "Frontier Lab" with an "FL" monogram, and the app icon and theme colour match the new palette.
  - Build options have AI names: Sales desks, Machine room and Demo kiosks.
- **Seed money (C8f).** The locked $2M "charter capital" is gone. A new lab starts with a $1.5M seed round, and all of it is spendable; the New Game options are $1M, $1.5M, $2M and $2.5M. Old saves get their locked reserve moved into cash when they load (save schema 19).
- **"A billion in ARR" (C8f).** This milestone replaces "A billion in deposits", which no lab could ever reach.
- **Launch posture (C8f).** The Finance floor's old "Risk appetite" dial is now **Launch posture**, from Very cautious to Very bold.
  - Bolder levels win more deals: up to +6 points on every Deal Desk bid.
  - They also carry more safety risk: up to +16% safety exposure.
  - Levels 4–5 still make capability over-claims more likely.
  - A Chief Safety Officer with the switch on steps the posture down while the safety tier is weak and back up while it's Strong.
- **Incidents that cost $0 now cost money (C8f).**
  - Capability over-claim: refunds are 2% of the sales office's ARR.
  - Outage rumour: the old "Central bank window" choice is now **Service credits**, worth 2% of your ARR, which end the rumour on the spot. Its text now talks about customers cancelling plans, not depositors.
- **Borrowing moved to investment banks (C8f).** The Investment Bank has a new **Debt** tab: venture-debt offers and a credit line. A bank lends if you run a sales office in its city. Rival labs no longer lend to you. Loans already taken from a rival keep running and can be repaid from the Debt tab. A city usually has one investment bank where it had about three rival lenders, so each credit line is now 60% of equity (it was 20%). That keeps your emergency borrowing room about the same.
- **Bank words on screen (C8f).**
  - Manager toggles now read "Products & prices" and "Deal approvals". The review category is "Price", and the office P&L line is "Bad debts".
  - The office advisor now says "The pipeline's warm…".
  - The wizard field is "Lab name", and the HQ tabs are "Platform" and "Safety".
  - The M&A card shows "Customers", and the merger test checks "Customer share".
  - The university and employer panels say "Plans partner" and "Staff plan deal".
  - The central bank's standing facility, the liquidity row and the Safety floor's Losses card show only in old saves that still have bank money to manage.

**Balance.** A bigger seed you can spend makes the first year faster. The early targets moved:
- Week 26 ARR: $1.5–5M.
- Week 52 ARR: $3–8M.
- Week 52 customers: up to 9,000.
- Late-game income ceilings rose about 20%, while ARR stays inside its old bands.

The turtle test lab now grows its office only after a profitable quarter, with half a year of costs in hand. A bug in the strategy checker meant Restricted didn't count as "Watch or worse"; it's fixed. Every strategy (steady, turtle, aggressive, stress) passes on seeds 42 and 7, and the 20-seed median passes.

**Launch check (ROADMAP Stage 10).**
- Lighthouse mobile: performance 95, accessibility 95, best practices 96, SEO 91.
- The new tutorial takes about 5–8 minutes.
- No known blocking bugs.

**Checked.** `npm run lint`, `npx vitest run` (157 files, 996 tests) and `npm run build` all pass. The determinism snapshot changed from `0c381894b44017` to `15c9b9a3361bdb`. That's intended: the new default name, the seed money, the launch posture and the move to investment-bank lending all change the scripted run.

**Dependencies:** none added.

**Open items, not blocking.** All four were fixed in v0.1.26 (entry above).

### 2026-10-27 — Stages C8b–C8d: tutorial, art and balance (v0.1.24)

**What changed.**
- **New tutorial (C8b).** Part 1 is now "Seed to first contract", nine steps from the seed round to winning your first enterprise contract:
  1. Find a storefront.
  2. Build a sales office.
  3. Set the Plus price.
  4. Turn on the Standard API.
  5. Hire a manager.
  6. Run a campaign.
  7. Open the doors and read the first weekly results.
  8. Meet the lab on the Company screen: cash, ARR, safety and compute.
  9. Bid on a proposal request at the Deal Desk.

  It should take a new player about 5–8 minutes.
  - Three new guides: Safety & Alignment, Short of compute, and Train our own model. The capital guide is now "Safety is slipping".
  - The first-look tips are rewritten in AI terms.
  - Fixed: a lost bid in the tutorial used to leave you stuck. Another business now asks right away.
- **Art pass (C8c).**
  - Data centers have their own low, wide engraved hall on the map, with chillers on the roof and a transformer yard. Energy sites draw a substation and pylon.
  - The data center screen has a picture with an Outside / Inside switch. Inside shows the GPU racks lit for the GPUs that run, and the cooling you chose.
  - The sales office interior swaps the vault and ATMs for a machine room and demo kiosks.
  - New and redrawn icons.
  - A cooler navy palette with a teal "signal" accent for compute. Text contrast still passes accessibility checks.
- **Balance pass (C8d).**
  - Listed rival labs are now valued on their revenue, like yours: about 1–8× book value instead of near book. Buying one costs more.
  - The two recession checks that read "n/a" now test the safety tier and cash:
    - The aggressive lab must slip to Watch at some point.
    - In a forced recession, the aggressive lab must slip to Watch and keep its cash at $0 or more.
  - Results on seeds 42 and 7: steady, turtle, aggressive and stress meet every target. The 20-city median passes every first-office checkpoint.

**What was checked.** Lint, all tests and the build are clean. The tutorial was walked end to end at phone size with no console errors. The determinism snapshot changed because rival share prices now follow revenue.

**Left for later (noted by the helpers):** some build options still have bank names ("Teller line", "Vault", "ATM"). The browser-tab colour and favicon still use the old navy.

### 2026-10-27 — Stage C8a: power deals at energy sites (v0.1.23)

**What you asked for:** go through C8 and finish the conversion. This is the first part of C8.

**What changed.**
- **Energy sites sign power deals.** The mines, camps and oil fields used to sign payroll partnerships, like any employer. Now they sign a data-centre and power deal: a seven-year contract that works like a partnership, with the same ramp-up curve, health, renewal and release.
  - You pay a signing fee up front: $500 per worker at the site (about $0.6–2.5M). Travel there to sign.
  - The deal brings contracted GPUs that ramp up over two years, to about 1.5 per worker. They join your compute pool as owned capacity, so you buy less at spot.
  - You pay $20 a week for each one, used or not. That's half the spot price, and the price is fixed for the contract.
  - Your data centers in that country pay 25% less for power while the deal runs.
  - Health starts at 60 and heads for 50, or 70 with a data center of yours in the country. A weak safety tier pulls it down. If health stays under 30 for 8 weeks, the site walks away.
- **Where to find it:** tap an energy site on the map. The Power deal card sits above the Energy site section.
- **Old saves:** they get an empty deal book (save schema 18). A payroll deal you already signed at an energy site keeps running.
- **Also fixed:** two incident and news texts showed "{sales office}" instead of the office's name.

**What was checked.**
- New tests: signing, the fee, the GPU ramp into the pool, the bill, the power discount, health, renewal, release and runoff, the payroll block, and the migration.
- All tests pass, and lint and the build are clean.
- The determinism snapshot changed because the save has a new field. The scripted run doesn't sign a deal, so nothing else moved.

### 2026-10-27 — Stage C7b: valuing the lab on revenue (v0.1.22)

**What you asked for:** finish C6, then C7. This is the second and last part of C7.

**What changed.**
- **The lab is valued on its revenue, not its book.** Valuing an AI lab on book value and return on equity made a fast-growing lab almost worthless. The value now comes from your ARR times a multiple.
  - The multiple starts at 3×. Revenue growth adds up to 12 more: doubling revenue in a year adds 6. A model ahead of the market adds 2 per point of quality. The multiple stays between 1.5× and 16×.
  - Book value is the floor. A lab is never worth less than its net assets.
  - While private, investors take 20% off. The IPO offer takes 10% off. Once listed, sentiment and investor relations move the price, as before.
  - The Company screen's share card explains the multiple.
- **IPO rules on ARR.** You need $100M of ARR to list, instead of $25M of equity. The other rules stay: four profitable quarters, Finance cover, a safety tier of Adequate or better, and no recession at home unless the credit ratio is 14% or more.
- **Lobbying becomes AI policy.**
  - "Ease the AI safety rules" lowers every safety tier line by 5 points for a year.
  - "Stall the AI safety bill" makes a pending safety bill fail its vote.
  - "Fast-track a merger review" now reads in market share.
  - The politics bill that raises the lines is now an AI safety buffer.

**Balance.**
- Seed 42 steady still lists in week 209 (year 5). The IPO now raises far more: equity at the end of year 5 is $582M, up from $162M.
- Aggressive and turtle pass every check. The 20-city panel passes every check.
- Rival labs still use the bank-style price for now. They get revenue numbers in the C8 balance pass.

**Checks.**
- New tests cover:
  - the valuation worked examples: flat growth, doubled revenue, the growth cap, a young lab's growth scaled to a year, the book floor and the quality lift;
  - the public target;
  - the ARR rule on the IPO checklist.
- The IPO acceptance test still passes.
- No save changes: v0.1.21 saves load as they are.
- I checked the Company panel at iPhone size with a pause under way: the pause banner, safety meter, credit row and the new valuation note all show, with no console errors. That also covers the phone check C7a left open.
- The determinism snapshot changed as intended.

**Next:** C8, polish and relaunch.

### 2026-10-27 — Stage C7a: the safety ratio and the AI regulator (v0.1.21)

**What you asked for:** finish C6, then move on to C7. C7 comes in two parts; this is the first.

**What changed.**
- **The capital ratio becomes the safety ratio.** It measures how well your Safety & Alignment floor covers the risk your model carries.
  - Staffing the Safety floor raises it. Staff above the requirement add a little more.
  - A model far ahead of the market's bar carries more risk and lowers it; a model with a high Safety score lowers the risk.
  - Tiers run Strong, Adequate, Watch, Restricted, Critical, as before. A policy buffer still raises every line.
- **What the tier does.**
  - A weak tier now slows **all** new customers, not only loans as in the bank game.
  - Data-sensitive businesses on the Deal Desk prefer a lab with a strong record: up to +4 points to win or keep a contract at Strong, down to −8 at Critical.
  - At Critical you pay a fine of 0.5% of a quarter's revenue each quarter.
  - Quarterly safety audits fail more often when your model carries more risk.
- **The mandated pause replaces the bank rescue.** After 8 weeks below 40%, the regulator offers a pause.
  - **Accept:** you pay its monitors (2% of a quarter's revenue, at least $250k). They lift your Safety coverage for 8 weeks.
  - During those weeks there are no new customers, no new deal requests and no training. Existing customers and contracts carry on.
  - If the ratio is still below 40% when the pause ends, the licence is revoked.
  - **Decline, or let the deadline pass:** the licence is revoked.
  - **Revoked:** 26 weeks with no new business, then a year of strict watch, with higher tier lines and twice as many failed audits.
  - **It is never game over.** Only running out of money ends the game now.
- **The lenders' credit ratio stays.** The old capital ratio lives on in Finance and Mergers as the "credit ratio". It decides what lenders and your CFO's buybacks will do.
- **Screens.**
  - The Company panel shows the safety ratio with its tier, plus a credit row.
  - The Safety floor has a "Regulator and safety" section.
  - A banner shows during a pause or strict watch.

**Balance.**
- The Safety floor requirement now grows with ARR rather than loans.
- The scripted steady player now leases a Safety floor on its own before it can afford a full office. It also keeps two weeks of costs back before it expands. Without that, one city in twenty dipped $152k below zero at a quarter end that also brought an audit fine.
- 20-city panel: every check passes. ARR is $4.0M at week 52 and $25.0M at week 260, payback takes 39 weeks, and the lowest cash in any city is $179k.
- Seed 42: aggressive and turtle pass every check. Steady lists in year 5 (week 209). Its first office earns $23.3k a week at week 52, just under the $24k band. The panel's median city is inside the band, so I left it.

**Checks.**
- New tests cover:
  - the ratio and its tiers, strict watch, the deal edge;
  - cutting Safety staff mid-run (worse tier, slower sales, likelier audits, the pause offer);
  - every path through the pause (accept, end, revoke, decline, deadline, restore);
  - the save upgrade.
- Saves from v0.1.20 load: the ratio and tier are set, and an old rescue offer is dropped.
- The determinism snapshot changed as intended.
- Not done this session: a quick check of the new banner and Safety floor section on an iPhone-sized screen. That is still to do.

**Next:** C7b, valuation by revenue multiple, IPO rules and AI policy lobbying.

### 2026-10-27 — Stage C6c: the Chief Scientist and the talent war (v0.1.20)

**What you asked for:** finish C6, then move on to C7. This is the last part of C6.

**What changed.**
- **A ninth executive: the Chief Scientist.**
  - They appear on the Executive floor next to the others.
  - Their expertise makes training runs more likely to turn out well: up to +15 points on the run's score.
  - Their one job switch, **Routine training runs**, runs 12-week runs on the model's weakest score while cash allows. It also switches on a newly trained model when it beats the one in use.
- **The talent war.** There are now 16 named AI researchers, most working at rival labs when the game starts. The Products floor has a new **Research team** card.
  - **Hiring:** someone free costs their salary. Poaching from a rival costs 30% more salary plus a signing bonus of about three months' pay. Your team holds up to 8.
  - **What they do:** your researchers make training runs more likely to go well, twice as much when the run focuses on their specialty. A rival's researchers make that rival's new models better, so poaching one also weakens the rival.
  - **Rivals fight back:** each quarter a rival may try to hire one of yours. You get a **Researcher poached** case: counter-offer (+25% salary) or let them go. Paying above the going rate makes these bids rarer.
  - The training card now shows how much your team and the Chief Scientist add. A rival's HQ panel lists its researchers.

**Balance.**
- With rival researchers adding to every rival release, I trimmed the rivals' base gain (0.22 → 0.18 a release). The frontier now raises the bar at 50% of the rivals' rise instead of 60%.
- That keeps the do-nothing strategy above $0 cash. It loses about $2.5k a week through the year-2 recession, so it's always close.
- 20-city median: ARR $4.3M at week 52 and $24.3M at week 260, payback 39.5 weeks. Every check passes.

**Checks.**
- New tests cover hiring and poaching costs, the team cap, the training-odds lift (and its cap), rival lift, how pay affects poaching, the quarterly market, both answers to the poaching case, the Chief Scientist's lift and job switch, and the save upgrade.
- One older test, on executive share grants, only passed by luck: its "never resigns" executive could still be poached now and then. The new seat changed the dice and the executive left. The test now counter-offers.
- Saves from v0.1.19 load: researchers appear, and Chief Scientist candidates are ready if you have an Executive floor.
- I checked the new cards and the 9-seat executive grid in a phone-sized browser, with no console errors. The determinism snapshot changed as intended.

**Next:** C7, safety, regulation and valuation.

### 2026-10-27 — Stage C6b: training runs and the frontier (v0.1.19)

**What you asked for:** carry on with C6. This is the second of its three parts.

**What changed.**
- **Training runs.** The HQ Products floor has a new **Training run** card.
  - You name the next model, pick what to focus on (Reasoning, Speed, Breadth, Safety or Efficiency), choose how long to train and set a weekly budget (from $20k).
  - It shows the odds of each star result and what each one adds to the model. More money and more time give better odds, as with new products.
  - When the run finishes, the new model appears in **Manage models** as "Trained · Gen N". It doesn't switch on by itself: tap **Use as AI model** (the usual two-week switch).
  - Each star result adds to every score, plus a bit more to the focus. Training from a trained model stacks, so generations keep improving.
- **Rival models.** Every rival lab now has a named model (Wren 2, Lantern 2 and so on). Each quarter some of them release a new generation, and the Ledger reports it, with a bigger story when one takes the lead.
- **The frontier.** As the best rival model gets better, customers expect more. If your model stands still, you slowly lose the ability to charge above market, contracts get harder to win, and the Model rating slips. Training is how you keep up.
- **Leaderboard.** A new card ranks every lab's model by quality, with your row highlighted and a line saying how much more than the market your model lets you charge. A rival's HQ panel shows its current model and when it shipped.

**Balance.** The test strategies now train once they have a Products floor.
- Steady run, seed 42: by year 5 it is on its fifth generation, at 8.0 against the best rival's 8.3.
- 20-city median: ARR of $4.3M at week 52 and $24.3M at week 260, payback in 39.5 weeks. Every check passes.
- At first, rival progress cost a do-nothing lab too much: its cash dipped just below zero in the year-3 recession. So the bar now rises by 60% of how far the rivals climb.

**Checks.**
- New tests cover training odds and lift, a run finishing, stacked generations, pausing, cancelling, validation, rival models, the leaderboard and the save upgrade.
- Saves from v0.1.18 load: every rival gets a starting model and the race starts level.
- The determinism snapshot changed as intended.
- One news test's floor went from 60 commodity wraps in six years to 50, because model stories now fill some quiet weeks.

**Next:** C6c, the Chief Scientist seat and the talent war.

### 2026-10-27 — Stage C6a: the AI model (v0.1.18)

**What you asked for:** run C6 after C5. C6 is big, so I split it into three parts:
- **C6a** (this one): turns the old underwriting model into the lab's AI model.
- **C6b**: training runs, rival model releases and a rising frontier.
- **C6c**: the Chief Scientist seat and the talent war.

**What changed.**
- **The model's five scores** are now **Reasoning, Speed, Breadth, Safety and Efficiency**. They reuse the old bank scores' slots and numbers, so nothing jumps when you load a game.
- **Data vendors replace credit bureaus** on the map and in the Layers sheet.
  - The data you mix is now training data: Web Crawl, Licensed Books & Papers, Forum & Social Data, Customer Feedback and Red-Team Data.
  - The ready-made packages have new names, such as Clearline Web Base (the starting model) and Sentinel Guardrails.
- **What a better model does** (new):
  - **Efficiency** cuts the compute behind every customer: 5% less per point above 7.
  - **Quality**, the average of the five scores, lets you charge more. Each point above the starting model lets prices sit 4% over market before customers balk.
  - **Quality also wins contracts:** +5% win and keep chance per point on the Deal Desk.
  - **Safety** matters to businesses with sensitive data, such as hospitals and banks. A safe model wins them more often; an unsafe one loses them.
  - It still lifts the Model rating (Speed lifts Service, and Safety now guards against fraud).
- **Data licences cost money again.** The old "cost per application" had stopped mattering when loans went away. It is now a **licence per customer a year** ($12 for the starting model, up to $26 for TrueMark Complete), charged weekly.
- **Customer Feedback** now unlocks at 5,000 customers instead of loans booked, and gets smarter as you grow (best at 50,000).
- The CPO's automatic model switch now weighs quality against licence cost.
- The HQ Products floor's AI model card has a **What it does** block showing compute per customer, price headroom and the licence.

**Why the starting model shows "0%".** I set the starting package exactly on every reference point, so a new game plays the same as before. All of the gain comes from upgrading the model. The training runs in C6b are where that gets exciting.

**Old saves.** Schema 13 → 14. The old cost per application is multiplied by 10 into the new licence per customer, and ready-made models take their new names.

**Balance.** The 20-city median passes every checkpoint (week 52 ARR $4.3M, week 260 ARR $25.8M, payback 39.5 weeks). The aggressive and turtle strategies stay above zero cash. The licences cost the steady run a little profit, and income at week 260 stays inside the target band.

**Tests.** New `modelEffects.test.ts` covers:
- the neutral starting model
- Efficiency cutting an office's compute bill
- price headroom
- the Model rating lift
- contract chances with Safety and sensitive data
- weekly licence charges
- the migration

The model tests now check licences per customer and the Customer Feedback gate. The Deal Desk formula tests pin data sensitivity at 5 so the model's Safety doesn't move them.

**How I worked.** I wrote the simulation. A helper relabelled the screens (the data vendor panel, the model card, the Mix editor and the map captions) and checked them at iPhone size with no console errors.

**Checks.** `npm run lint`, all tests and `npm run build` pass. The **determinism snapshot** moved from `19488695a0bca7` to `03e826dfac25bd` (intended: licences are charged and the CPO's model choice changed).

**Next:** C6b, training runs. You put the Products team to work training a new model generation. Rival labs release their own models, and the frontier keeps rising, so a model you don't update slowly falls behind.

### 2026-10-27 — Stage C5b: the Deal Desk (v0.1.17)

**What you asked for:** finish C5, then go on to C6, with subagents allowed to help.

**What changed.**
- **The Loan Desk is gone; the Deal Desk replaces it.** The sales office tab is now **Deal Desk**. Businesses with no AI vendor send your office **requests for proposals (RFPs)**. More come when the business is keen on AI and your office is well known. Each request waits three weeks.
- **Bidding.** On a request card you pick a **discount** off the business's yearly budget, see the contract value and your chance of winning, and press **Bid** or **Decline**. Your chance is better with a bigger discount and better stars than the best rival lab in town, and better still with no rival at all. A business you lose or turn down won't ask again for a quarter.
- **Contracts pay every week.** A contract adds its value to your ARR and pays a 52nd of it each week. Running it costs some compute and some service time.
- **The renewal season (your decision A7).** Every contract renews at a quarter start. Four weeks ahead it shows up under **Renewals due**:
  - **Your own contracts:** you set the renewal discount and see your chance of keeping it.
  - **A rival's contracts:** you can switch on **Make an offer** to try to take it.
  - At the quarter start everything due is settled at once. Rival labs also sign some businesses that have no vendor.
- **Losing a contract mid-term** happens only two ways, as you decided: the business fails (more likely in a downturn, and a new business then moves into its storefront), or it walks out during a compute outage.
- **Discount limit and delegation.** Each office has a **discount limit**. When the office manager (or a seated CRO, under the renamed **Deal Desk policy**) runs the desk, they bid within that limit and only when the odds are decent.
- **Elsewhere:**
  - The Enterprise contracts product card shows contracts, contract ARR and requests waiting.
  - Business cards say "Your contract" when you hold it, and point to an open request.
  - News stories cover big wins (and who you won them from) and big losses.
  - Tutorial step 7 is now **Win your first contract**.
  - The company trend chart lost its old lending line.
  - Leftover bank wording ("lending fund", "Loan Desk loans") is gone.

**Balance.** The first run put Calgary's week-26 ARR at $7.2M against a $1–2.5M target: business budgets were far too big. I cut them about five-fold (small $6k, mid $25k, large $90k, anchor $360k base) and rounded them to $100. I then raised the request rate from 0.04 to 0.07, because the UI check showed a single office getting only one to four requests in 30 weeks. Seed 42 steady passes every checkpoint (week 52 ARR $3.8M, week 260 $22.8M). The 20-city median also passes everything (week 52 $4.3M, week 260 $25.1M, payback 39 weeks).

**Old saves.** Schema 12 → 13:
- Any business loans still on the books are repaid into treasury reserves.
- Budgets and contract values are scaled down to match.
- The desk tally is renamed (approved → won, refused → lost).
- Each office gets the default discount limit.

**Tests.** New Deal Desk tests cover:
- requests arriving (and not while the product is off or the business is cooling down)
- the win, keep and request formulas
- bidding, declining, renewals and rival offers
- failures and outage losses
- closing or merging offices
- the migration

Some older tests were rewritten (the recession test now checks business failures instead of loan defaults). One test-only change to know about: the scripted 260-week determinism run used to rely on Loan Desk interest, and without it the run went broke after the week-80 HQ lease. The script now adds $5M of paid-in capital so it keeps going, and the test also checks it never hits game over. Three tests that compared ARR now leave contracts out, because a few big lumpy contracts were drowning out what they check.

**How I worked.** I wrote the simulation myself. Two helpers ran alongside: one built the Deal Desk screens and checked them in the browser at iPhone size (no console errors), and one fixed and wrote the tests. I reviewed and merged their work.

**Checks.** `npm run lint`, all 935 tests and `npm run build` pass. The **determinism snapshot** moved from `1897f86dd7744b` to `19488695a0bca7` (intended: contracts replace loans).

**Next:** C6, the AI model: its five-point profile, data vendors, training runs, rival model releases and the Chief Scientist.

### 2026-10-27 — Stage C5a: customer businesses on the map (v0.1.16)

**What you asked for:** start C5. C5 is big, so I split it like C4: **C5a** puts the businesses on the map (this one), and **C5b** adds the Deal Desk that lets you win and lose their contracts.

**What changed.**
- **Businesses on spare storefronts.** When a city is made, about half of each district's free storefronts become named businesses (for example "Meridian Health" or "Ashgrove Hotel"). Every district keeps at least one storefront free, so you can still open offices and data centers anywhere. A business holds its storefront for good: it isn't for lease.
- **Employers are anchor accounts.** Each employer (City Hall, the hospital, the port…) is now also a big customer, with a budget that grows with its headcount (around $1–4M a year).
- **Each business has:** a sector (12, from cafés to finance), a size (small, mid-size, large), a yearly AI budget, and a five-point profile: AI readiness, Budget, Data sensitivity, Switching cost and Financial health. The Deal Desk will use these in C5b.
- **Rivals already serve some.** In a city with rival labs, about half the businesses (and 70% of anchors) start on a rival's contract, worth 70–100% of their budget. A rival that held an employer's payroll deal holds its AI contract too.
- **The renewal season.** Contracts come up at the start of a quarter, as you decided (A7). For now a due contract simply renews with the same lab; a lab that has left the city loses it, and a lab bought by another hands its contracts to the buyer. C5b turns this into real bidding.
- **On the map:** the Employers layer is now **Businesses**. Each business has a teal handshake pin, captioned with its lab's short name. Its storefront wears an **awning in its lab's colours**, and in yours once you win it (with your seal on the pin). Tapping a pin opens the new **business panel**: budget, vendor, contract, renewal month and the profile. An employer's panel shows its anchor account too.

**Old saves.** Schema 11 → 12. Every city you've already visited gets its businesses from its own random stream, on the storefronts that are still free. A test checks a migrated city gets exactly the businesses a new one would.

**Balance.** All 20 cities still pass every checkpoint, and seed 42 steady passes all of its own. The aggressive test strategy's cash dipped to −$475k: with fewer free storefronts it built on different lots and ran its cash to zero right before a tick. It now keeps three weeks of running costs before it expands, like a sensible player, and its low is +$86k (seeds 7 and 99 are +$83k and +$79k). Rivals still count business storefronts as room in a city, so their growth is unchanged.

**Tests.** New `businesses.test.ts`: businesses per district (one storefront always free), anchors for every employer, rival contracts renewing at a quarter start, the same businesses whatever order you visit cities, the renewal season, and the migration. `mapPins.test.ts` checks the business pins, awnings in the vendor's ink and the layer switch.

**Checked in the browser** at iPhone size: business pins on the map, the business panel and the Layers sheet. No console errors.

**Checks.** `npm run lint`, all tests and `npm run build` pass. The **determinism snapshot** moved from `031bda2c522626` to `1897f86dd7744b` (intended: businesses take storefronts and draw from their own streams).

**Next:** C5b, the Deal Desk: businesses send requests for proposals to your sales office, you sign contracts at a price, and at each renewal season they stay, leave for a rival or go without.

### 2026-10-27 — Stage C4c: spot limits, capacity crunch and outages (v0.1.15)

**What you asked for:** keep rolling. This finishes the compute stage (C4).

**What changed.**
- **Clouds only sell so much at spot.** Each week there's a spot limit. It grows with how much you've been buying, shrinks in a chip shortage, and never goes past 20,000 GPUs. A big lab has to own data centers or reserve GPUs.
- **Emergency burst.** If you need more than the limit, the game buys "burst" GPUs on top, at 1.6× the spot price. For four weeks after that, GPU offers on the market cost 8% more (cloud providers have noticed you're desperate).
- **Capacity crunch.** If even burst isn't enough, customers you can't serve go unserved and **new sign-ups go on a waitlist** (no new plan seats or API customers).
- **Outages.** After three weeks of crunch, the lab starts having outages: customers leave almost twice as fast until two weeks after the crunch ends.
- **Auto spot-buy** is a new switch on the Compute floor. On (the default), the game buys spot and burst for you. Off, you run only on your own and reserved GPUs, and any shortfall goes straight on the waitlist.
- **You'll hear about it:** news stories, a toast, a red item in the attention list, a banner on the Compute floor, a "Waitlist" or "Outage" badge on the Compute card, and the Compute lead's advisor line.
- **How offices pay for compute changed.** Each office is now charged today's spot price for every GPU it uses, whether the GPU came from spot, a reservation or your own data center. The company then books the difference to what the lab really paid. This is the "funds transfer pricing" idea from the bank game. Office P&Ls stay comparable, and the savings from cheap reservations and data centers show up in the company's compute line. The Compute card's new "Pool cost vs spot" row shows the saving (for example 80% means you're paying 20% less than spot).

**Old saves.** Schema 10 → 11. Auto spot-buy starts on, and the spot limit starts high enough to cover what the save already buys, so nothing breaks the week you load. A test checks it.

**Balance.** The test strategies now reserve GPU lots once they use more than 60% of their spot limit, like a sensible player. With that, all 20 cities pass every checkpoint, and seed 42 shows the same single-city warnings as before. The aggressive strategy's cash no longer goes negative (its low is +$20k; in C4a it dipped to −$546k), because reservations are cheaper than spot. I also ran the same strategies with the GPU market emptied every week: they hit the 20,000 ceiling in year 4 and spend most of the rest of the game in crunch and outage. That's the C4 goal: "growing without buying compute visibly causes waitlists, then outages".

**Tests.** New `spotLimits.test.ts`:
- the limit's growth, shortage cut and ceiling;
- how demand splits into spot, burst and unserved;
- a crunch blocks new sign-ups, turns into an outage that raises churn, and then clears;
- burst stigma;
- offices pay spot and the pool books the cost;
- the migration.

`compute.test.ts` and `gpuMarket.test.ts` were updated for the internal charge.

**Checked in the browser** at iPhone size with a save in outage: the banner, the badges and the new rows. No console errors.

**Checks.** `npm run lint`, all 894 tests and `npm run build` pass. The **determinism snapshot** moved from `15dc2a49f9c8bf` to `031bda2c522626` (intended: offices pay the internal charge and the pool settles).

**Next:** C5, businesses and the Deal Desk: companies on the map that sign contracts with you or with rivals.

### 2026-10-27 — Stage C4b: the Compute floor and GPU lots (v0.1.14)

**What you asked for:** keep rolling. This is part 2 of the compute stage.

**What changed.**
- **The Treasury floor at HQ is now the Compute floor** (server icon). Its advisor, lesson card and description talk about GPUs now.
- **A GPU market.** Every two weeks, fictional GPU clouds (Northbeam Cloud, Stratus Forge, Ironleaf Racks and others) offer reservations: 6 months, 1 year or 3 years. Longer terms are cheaper: about 10%, 18% and 28% under today's spot price. A fuller Compute team brings more offers, and a short-staffed one pays up to 10% more.
- **Renting GPUs.** Slide how many GPUs you want (50 or more) and tap Rent. Rented GPUs cover your customers' demand right alongside your data centers, so less is bought at spot. The catch: you pay every week of the term **whether you use them or not**, and you can't cancel. It's a bet on the chip market: lock in before a shortage and you save a lot; lock in before a glut and you overpay.
- **The floor shows:** the Compute card (now with a "GPUs rented in lots" row), your rented GPUs (total and weekly bill, then a card per reservation with its end date), and the market.
- **The old bank cards** (liquidity, funding market, central bank) are hidden unless an old save still has deposits or bank borrowing.

**Old saves.** Schema 9 → 10 adds an empty GPU market and no rentals. A test checks it.

**Balance.** The test strategies don't rent GPUs, so nothing moved: all 20 cities pass, and seed 42 shows the same six single-city warnings as before.

**Tests.** A new `gpuMarket.test.ts`: offers need the floor and are priced and sized as documented; renting checks the floor, offer and size, adds capacity at once and cuts the spot bill; a lot is billed exactly its term, then retires, with the books balanced; the migration.

**Checked in the browser** at iPhone size: the Compute tab, the pool card, a rented lot and the market's offer cards with the GPU slider. No console errors.

**Checks.** `npm run lint`, all 888 tests and `npm run build` pass. The **determinism snapshot** moved from `19f47039dbab9d` to `15dc2a49f9c8bf` (intended: the game state now holds the GPU market).

**Next:** C4c. Spot compute gets a limit, with an emergency burst at a premium; demand beyond capacity builds a waitlist; and outages arrive.

### 2026-10-27 — Stage C4a: the compute price index and compute pool (v0.1.13)

**What you asked for:** keep rolling after C3c. C4 (compute) is big, so like C3 it's split into three parts. This is part 1.

**What changed.**
- **Compute has a market price.** A "chip cycle" moves a compute price index up and down, the same way the economy moves through booms and recessions. There are three moods: a chip glut (compute about 20% cheaper), normal times, and a chip shortage (about 30% dearer). Each lasts at least a quarter, usually a year or so.
- **Your offices' compute is now counted in GPUs.** At normal prices one GPU-week costs $40. A young office uses a few hundred GPUs; a big lab uses tens of thousands.
- **Data centers finally pay off in money.** The GPUs running in your data centers serve your customers first. You only buy the rest at the spot price. Before this, a data center only gave nearby offices a Service boost. A data center still pays its power bill and rent whether or not its GPUs are busy, so building one far bigger than your demand costs more than it saves.
- **A new Compute card** on the Company screen, and on every data center's panel, shows:
  - the spot price per GPU-week, with a badge for the chip mood
  - a two-year price chart
  - the GPUs your customers used last week and the GPUs in your data centers
  - how much of the demand your own GPUs covered, and what the rest cost at spot
- The Company screen's "How this works" sheet gets a short "own it or rent it" explainer.

**How the price is applied.** Each office's compute bill is worked out as before, turned into GPUs, then charged for only the part your data centers didn't cover, at today's price. It uses last week's totals for the "covered" share, because this week's total isn't known until every office has run.

**Old saves.** Schema 8 → 9. Saves start in a normal chip market at a price index of 1 with an empty chart. A test checks it.

**Balance.** Across 20 cities, every office checkpoint still passes except one that now lands just under its floor: the median office's week-52 income is $24.5k a week against a $25k floor (it was $25.1k). That's compute-price wobble of a few percent, so I lowered that floor to $24k and wrote down why in SIMULATION §25. Week 260 ARR is $23.5M, payback 42.5 weeks, and cash stays above zero in every city. Seed 42 aggressive dips lower than before (−$546k in week 169), but that happens during a cheap-compute glut, so it's the strategy taking a different expansion path, not compute prices biting.

**Tests.** A new `compute.test.ts`:
- the price index stays in bounds and moves between moods, the same way every run;
- an office pays spot × index when it owns no GPUs;
- a data center's GPUs cover a young office completely, taking its compute bill to zero;
- the migration.

**Checked in the browser** at iPhone size with a save that has a data center: the Company screen's Compute card (chart, rows, a "Chip shortage" badge). No console errors.

**Checks.** `npm run lint`, all 883 tests and `npm run build` pass. The **determinism snapshot** moved from `0b4f2c7e9da8e8` to `19f47039dbab9d` (intended: compute now follows the price index).

**Next:** C4b. The HQ Treasury floor becomes the Compute floor, the funding market sells GPU lots (rented capacity for a fixed term), and a headroom gauge shows capacity against demand, with an emergency burst option.

### 2026-10-27 — Stage C3c: the last bank machinery goes (v0.1.12)

**What you asked for:** "Finish C3c, roll on with it." This is the last part of C3: clearing out bank features an AI lab has no use for.

**What's gone.**
- **Foreclosed homes.** They came from unpaid mortgages, and the lab has none. The Company → Real estate card now lists only the buildings you own.
- **Government bonds.** The treasury no longer buys bonds with part of its reserves. The HQ Treasury floor loses the Bonds card and the "Bond share" slider, and the balance sheet loses the "Unrealised bond gains" line.
- **Covered bonds.** This funding-market offer needed mortgages as security, so it could never appear any more. Term Interbank is the one market offer now.
- **The HQ "Transfer cash to Treasury" card.** The Loan Desk tab's lending fund button does the same job, so there's now one place to do it. Behind the scenes the command is renamed `topUpLendingFund`.
- **Old bank code.** The savings, term-deposit, mortgage, credit card, wealth, safe-box and FX paths in the office books, the rivals' savings and mortgage price offsets, and about 15 bank-only tuning numbers.
- **The $2M charter floor.** Before, if the company's equity dipped under $2M, the regulator badge jumped to Critical whatever the capital ratio said. Now the badge follows the ratio alone. The capital rules get a full rework in C7.

**Kept on purpose.** The "Compute Allowance" staff benefit still has the internal id `mortgage_disc`, because saves remember benefits by id. Its stepper now says "discount on compute". A few income-statement lines that nothing posts to any more (bond coupons and similar) stay at zero so old weekly records keep their shape.

**Old saves.** Schema 7 → 8. Any foreclosed homes are sold into company cash at their value. Any bonds are sold into treasury reserves at market, and their gain or loss moves into retained earnings so equity doesn't change. Any covered bond loans become Term Interbank loans. A new test builds an old save holding all three, loads it, checks equity is unchanged and plays on 4 weeks.

**Balance.** Basically unchanged, as expected, since a new lab never bought bonds or foreclosed homes. Across 20 cities (median city), every office checkpoint passes. ARR at weeks 26 / 52 / 104 / 156 / 208 / 260 reads $1.5M / $3.4M / $9.8M / $17.0M / $20.5M / $22.9M, payback is 42.5 weeks, and cash stays above zero in every city. Seed 42 steady gives the same six single-city warnings as main, and $1.0B ARR in year 10. Aggressive still dips under zero cash on seed 42 (−$71k at its lowest, a little better than before).

**Checks.** `npm run lint`, all 879 tests and `npm run build` pass. The **determinism snapshot** moved from `12083e8011b7b4` to `0b4f2c7e9da8e8` (intended: without bonds, all reserves earn the reserve rate).

**Next:** C4, compute. Treasury becomes the Compute floor, with GPU lots, a compute price index, a headroom gauge and outages when you outgrow your capacity.

### 2026-10-27 — Stage C3b: compute, AI statements and the lending fund (v0.1.11)

**What you asked for:** "resume your task in the game". This is part 2 of C3: how the money is counted.

**What changed.**
- **Compute is a cost line.** Every plan seat and every million API tokens costs compute to serve. That cost now shows as **Compute** on each office's income statement and the company's, instead of being mixed into "servicing".
- **Office income statements read like a lab's.**
  - Revenue lines: Plans, API, Apps & services, Loan Desk interest, Other income.
  - Expenses start with Compute, then the running costs (staff, rent, marketing and so on).
  - The bank's "deposit funding credit" and "loan funding charge" are gone. They were internal bookkeeping between branches and the treasury, and an AI lab has no deposits to fund.
- **The company income statement** goes Revenue → Compute → **Gross profit** → operating costs → net income.
- **A simpler balance sheet.** Lines a lab doesn't use (deposits, wholesale funding, bonds, foreclosed homes, bond gains) only appear if an old save still has something in them. The Company screen's totals show ARR, the lending fund and Loan Desk loans instead of deposits.
- **The Loan Desk has a lending fund.** Loans are paid from your treasury reserves (a new lab has about $1.4M there), and repayments flow back in. The Loan Desk tab shows how much is in the fund and has an **"Add $250k from company cash"** button. If a loan is bigger than the fund, it can't be approved until you top it up. Before this, lending quietly borrowed from the central bank once the money ran out.
  - I first tried lending straight from company cash. In testing, a manager approving loans lent the lab's cash down to almost zero in six months, so a separate fund is safer.
- **Words.** The office Finance tip now explains the lab's statement. Customer reviews talk about plans, the API, support and the office instead of mortgages and tellers. The Company screen's tips explain revenue and compute, and the lending fund.

**Old saves.** Schema 6 → 7. Old office statement rows are moved onto the new lines, and every past week gets a zero Compute line. Any overnight or central bank borrowing is paid back from reserves, then cash. Equity doesn't move, and a new test checks an old save loads, balances and keeps playing.

**Balance.** Across 20 cities over 6 years (the median city), every office checkpoint passes. ARR at weeks 26 / 52 / 104 / 156 / 208 / 260 reads $1.5M / $3.4M / $9.8M / $17.0M / $20.5M / $23.1M, payback is 42.5 weeks, and cash never goes below zero in any city. Seed 42 steady still reaches $1.0B ARR by year 10. The aggressive strategy dips below zero cash on seed 42 (−$112k at its lowest); it already did on main (−$54k), so this isn't new, and it's the strategy meant to push limits. The balance script's NIM column is now GM (gross margin), which runs about 70%.

**Tests.** Two multi-country tests checked the old funding charge; they now check that a US rate rise moves only New York's Loan Desk rates. A loss-record test and the three-country test top up the lending fund first. One new migration test.

**Checked in the browser** at iPhone size with a week-30 save: the office Finance tab (new lines), the Loan Desk tab (lending fund card and button) and the Company screen (totals, income statement, balance sheet). No console errors.

**Checks.** `npm run lint`, all 885 tests and `npm run build` pass. The **determinism snapshot** moved from `02c9cc6ca6a823` to `12083e8011b7b4` (intended: compute line, lending fund, new review lines).

**Next:** C3c removes the leftover bank machinery (foreclosed homes, bonds, the old deposit and loan book code, the treasury transfer).

### 2026-10-27 — Stage C3a: the AI product catalog (v0.1.10)

**What you asked for:** "go for C3". C3 is the biggest stage, so it's split into three parts that each ship on their own. This is part 1: what your offices sell.

**What changed.**
- **New products.** The bank products are gone. Each office's Products tab has three groups:
  - **Plans:** Free Tier, Plus, Pro, Team and Campus plans, billed per seat each month.
  - **API:** Standard, Batch and Fine-tuning API, priced per million tokens.
  - **Apps:** Code Assistant, Agent Studio, Creative Suite and Priority Support.
  - Some Free Tier users upgrade to Plus each week.
- **ARR is the headline number.** A product's figure is now its **ARR** (annual recurring revenue). For a plan that's seats × price × 12; for usage, it's a year of usage at today's price. Each week an office earns 1/52 of its ARR. ARR now shows on:
  - the product cards, the office's Finance tab and the Sales offices list (you can sort by ARR or Customers);
  - the Products floor trend, which shows ARR and lending.
- **Product cards** say "Price", "New seats" or "New sign-ups" and "Cost per seat" or "Compute cost". The category switch reads Plans / API / Apps so it fits on a phone.
- **What else follows the new products:**
  - **Rivals** set plan and token prices, and the rival screen shows a "Price sheet".
  - **Price wars** now cut rival plan prices.
  - **Incidents:** a bank run's "raise" option cuts your plan prices, and fraud hits the API.
  - **Partnerships** sign staff or student plans that earn ARR.
  - **Buying a rival** brings its customers over as plan seats.
  - **New ideas:** the Products floor offers 16 fresh product templates (Golden Years plan, Enterprise, Realtime API, Voice Companion and more).
  - **The tutorial** now asks you to set the Plus price and turn on the API.
- **Not changed yet (on purpose).** The Loan Desk, the balance sheet, capital tiers and the treasury still work the bank way. C3b and C3c replace them, so some advisor tips still mention deposits.

**Old saves.** Schema 5 → 6. The migration settles each office's old bank books into cash (deposits are paid out of reserves, loans are sold) and starts every office's old customers on Free Tier. Old bank developments, prices and effects are cleared. A new test checks that an old save loads, balances to the cent and keeps playing.

**Balance.** Checked across 20 cities over 6 years (the median city):
- Every office checkpoint passes. ARR at weeks 26 / 52 / 104 / 156 / 208 / 260 reads $1.6M / $3.7M / $10.8M / $17.7M / $20.8M / $23.8M.
- Weekly revenue and income stay inside the old bands.
- Cash never goes below zero in any city.
- Two targets changed, with the reasons in SIMULATION §25:
  - **Payback** is now 44 weeks or less (was 40). A subscription office has to build up seats before it earns, so the median reads 41.5 weeks. Lower churn and faster upgrades didn't move it without one city running out of cash.
  - **The aggressive and stress tier checks** read n/a until C7. A lab with no deposits barely binds on bank capital, so those bank tiers no longer mean much.
- Seed 42 steady reaches $1.0B ARR by year 10 and lists in week 209.

**Tests.** About 55 tests that used bank products were moved to the new products. Bank-only mechanics that no longer apply were narrowed rather than removed (the list is in the PR). The CFO capital and governance tests now use a scenario that suits a lab.

**Known for C3b.** With no deposits, Loan Desk lending is now funded from the central bank window. C3b fixes this when revenue moves to corporate cash and the Loan Desk gets its own funding. Some customer reviews and the Finance tab's first-look tip still mention mortgages and deposits; they'll be reworded with C3b.

**Checked in the browser** at iPhone size: a week-30 save loaded through Load (Products: Plans and API tabs; Finance: ARR), with no console errors.

**Checks.** `npm run lint`, all 884 tests and `npm run build` pass. The **determinism snapshot** moved from `08cc5af209932f` to `02c9cc6ca6a823` (intended: the new catalog).

**Next:** C3b, when you say go.

### 2026-10-26 — Stage C2d2: main offices and per-office prices (v0.1.9)

**What changed.** This finishes C2.
- **Main offices:** you can now lease at most **two** HQ buildings, and the second has to be in **another country** from the first. It adds floors (and desks) for your HQ teams. The Office for lease screen says why when you can't lease one. If an older save already has more offices, it keeps them.
- **Company-wide prices with overrides:** when "Apply rates to all sales offices" is on at HQ, every office uses HQ's prices and lineup, as before. New: each office's Products tab has a **Set prices here** switch. Turn it on and that office keeps its own prices and lineup (it starts from HQ's, so nothing jumps); HQ changes skip it. Turn it off and it follows HQ again.
- **Marketing** already worked this way (brand campaigns at HQ for whole cities or countries, plus each office's own campaigns), so it didn't need changes.
- **Saves:** schema 4 → 5. Old saves have every office following HQ, same as before.

**Checks.** `npm run lint`, all tests (3 new) and `npm run build` pass. Balance results are unchanged (seed 42 steady still shows its old single-seed payback warning). The **determinism snapshot** moved from `0024151388b688` to `08cc5af209932f` (intended: saves now carry the new per-office switch).

**Next:** C3, when you say go.

### 2026-10-26 — Stage C2d1: "sales office" on screen, new map layers (v0.1.8)

**What you asked for:** "go for next pls", stage C2d. I split it in two so each part is small enough to check: this is part 1 (the words and the map). Part 2 (main offices, company-wide prices) comes next.

**What changed.**
- **Words:** everywhere the game said "branch" it now says **sales office** (and "office manager" for the person who runs one). That's about 230 bits of text: panels, news stories, incidents, the tutorial, the advisor tips and error messages. The code underneath still calls them branches, so your saves are untouched.
- **Map layers:** the Layers sheet now has 16 toggles. **Sales Offices** is the old Branches toggle. **Data Centers** is new, so you can hide or show your data centers on their own. **Energy Sites** is new: the remote regional sites (like Athabasca Sands Camp) now have an amber lightning-bolt pin of their own instead of looking like ordinary employers.
- The map key's first row now says "Labs" instead of "Banks", and the takeover screen lists "Labs" for sale.

**Checked in the browser** at iPhone size: the Layers sheet and the map with a data center, no console errors.

**Checks.** `npm run lint`, all tests and `npm run build` pass. No save change, and the determinism snapshot didn't move.

**Next:** C2d2: at most two main offices (the second in another country), and company-wide prices set at HQ with per-office overrides.

### 2026-10-26 — Stage C2c: data centers (v0.1.7)

**What you asked for:** "go on next then", the third part of C2.

**What changed.** You can now build **data centers**, a second kind of building beside your sales offices.
- **Where:** on any free storefront (tap it: there's a new **Build data center** button under Build branch), or at a regional energy site such as Athabasca Sands Camp (open the employer: there's a new **Energy site** section). Energy sites have cheap land and half-price power, and room for 3 data centers each. You build in the city you're in, like branches.
- **Three parts:** a **GPU hall** (how many GPUs it holds, and an 8–16 week fit-out), a **power feed** (how many of those GPUs it can actually run) and **cooling** (how efficient it is, which sets the power bill). The cheapest build is about $5.3M.
- **Running costs:** rent every week, plus a power bill once it's running (about $34k a week for the cheapest one in Calgary).
- **What it does for you now:** your sales office in the same city gets **+0.25 Service stars** (faster answers for customers), and offices within 1,200 km get +0.1. In stage C4 its GPUs will also power your models.
- **Its own screen:** status, GPUs running, PUE, an **Upgrade** button for each part (a bigger hall takes it offline for half its fit-out) and **Close**. It shows on the map with your crest, on the city list, and in a new Data centers list under Branches.
- **Two new milestones:** first data center and three data centers.
- **Saves:** schema 3 → 4. Old saves just start with no data centers.

**Why some choices.** Power is only charged once the hall is running, so you don't pay for idle machines during fit-out. Data centers reuse storefront lots, so they sit on the map just like offices.

**Balance.** The test players (steady, aggressive and stress) now build one data center once they're well off (from year 5). Every strategy target passes and the 20-city median is inside every checkpoint. Seed 42 steady still shows its old single-seed payback warning (42 weeks); the median is 36.5.

**Checked in the browser** at iPhone size: storefront button, build screen, part picker, data-center panel, the map pin and the energy-site section, with no console errors.

**Checks.** `npm run lint`, all tests (9 new for data centers) and `npm run build` pass. The **determinism snapshot** moved from `0130bc2385365b` to `0024151388b688` (intended: saves now carry the data-center table).

**Next:** C2d (main offices, "sales office" on screen, map layers), when you say go.

### 2026-10-26 — Stage C2b: rival sales offices (v0.1.6)

**What changed.** Rival labs now play by the same map rule as you: **one sales office per lab per city**, each with a size (Starter to Flagship).
- **On the map** you'll see one pin per rival per city instead of a cluster of branches. Tapping it shows "a large sales office", for example.
- **Same strength as before.** A rival's Standard office does the business of the two or three branches it replaced. Its deposits, costs, prices and pull on customers all count by size. At the start of a game the rivals have exactly the same quality as before.
- **Rivals grow offices** a size at a time instead of opening branches, and shrink an office after months of losses before they ever close one. The Inference reports both.
- **Mergers and failures:** when one lab buys another, or a failed lab's network is shared out, offices in the same city merge into one bigger office.
- **Buying a rival** gives you their office at its size, with a lease to match.
- **Saves:** schema 2 → 3. Old saves fold each rival's branches in a city into one office.

**Bug caught on the way.** When a new city was generated, rivals were placed before the city's lots were registered. It didn't matter before, but folding branches into one office needs to free the spare lots, so the lots are now registered first.

**Balance.** Every strategy target passes (steady, aggressive, turtle, nohq, stress, idle) and the 20-city median is inside every checkpoint. Seed 42's own first-office payback reads 42 weeks against the 40 target. That is a single-seed reference figure (the target is judged on the median, which is 36.5), caused by rival price weights rounding to four sizes.

**Checks.** `npm run lint`, all 868 tests and `npm run build` pass. The **determinism snapshot** moved from `192038a7c018ae` to `0130bc2385365b` (intended: rivals are now offices).

**Next:** C2c, data centers.

### 2026-10-26 — Stage C2a: one sales office per city (v0.1.5)

**What you asked for:** "C2 is a go". C2 is big, so I split it into four parts (C2a–C2d, see CONVERSION_PLAN). This is the first.

**What changed.**
- **One sales office per city.** You can no longer put several branches in one city. You open one office there and **grow it**: Starter → Standard → Large → Flagship. The new "Office size" card on a branch's Finance tab shows the next size, what it costs (fit-out plus lease deposit) and the new weekly rent, with a **Grow office** button.
- **Bigger office, bigger reach.** Each size reaches more of the city's customers, up to how big the city is. A small city gets nothing from a Flagship, and the game tells you so.
- **HQ load counts office size.** A Standard office counts as two Starters when the game works out how many HQ staff you need.
- **Taking over a rival** folds their branches into your office in that city, which grows it to hold them.
- **Closing an office** moves its customers to your nearest other office: same city first, then the closest city.
- **Milestones** are now First sales office, First Flagship and Five Flagships. The City list says "Large sales office" or "No sales office yet".
- **Saves:** schema 1 → 2. Old saves load with every branch as a Starter office.

**Balance.** Steady on seed 42: 20 cities and an IPO in week 235, with every target met. The median of seeds 1–20 is inside every checkpoint. Aggressive, turtle, nohq, stress and idle all pass. The turtle strategy (deposits only) went into the red once it could grow, so it now stops at a Standard office.

**Checks.** `npm run lint`, all 862 tests and `npm run build` pass. The **determinism snapshot** moved from `0d03bb5a89221d` to `192038a7c018ae`. That change is intended: the scripted test game now grows its office instead of opening a second branch in the same city.

**Next:** C2b.

### 2026-10-26 — The CREO becomes the CIO (v0.1.4)

**What you asked for:** settle the CREO question with a pop-up. You chose "rename, same job" and asked me to look at a new AI-specific executive too.
- **What changed:** the eighth executive is now the **Chief Infrastructure Officer (CIO)**. Same job as before: setting rents and buying buildings. I didn't use "Chief Facilities Officer" because its short form would be CFO, which the finance chief already uses. Behind the scenes the seat keeps its old id, so your saves are untouched.
- **The new AI role:** a **Chief Scientist** as a ninth seat is now in the plan for stage C6. It needs training runs to exist before it has anything to improve, so it can't usefully come earlier.
- **Checked:** lint, tests and build. The determinism snapshot is unchanged (only the title on screen changed).

### 2026-10-26 — Stage C1c: The Weekly Inference (v0.1.3)

**What you asked for:** keep going after C1b.

**What C1c changed.** Text only; ids, numbers and the save shape are untouched.
- **The newspaper is now The Weekly Inference** (decision A10, an invented name). The menu entry, archive, masthead, tutorial and tips say The Inference. Its tab that was Banking is now **AI**.
- **Market indices:** the Ledger Composite and the ten country indices are now the Inference Composite, Inference US Composite and so on.
- **Incident stories** match C1a's incidents: server-room break-ins, heatwaves, API key leaks, and staff who "downed laptops".
- **News stories** say "the lab" where they mean a company (about 50 phrases), and conference stories point to the conference on the map.

**Left for later:** stories about loans, deposits and capital stay bank-flavoured until C3/C4, and the stories on the AI tab are still about rival lenders until C6 brings the benchmark leaderboard.

**Checks.**
- `npm run lint`, all 856 tests and `npm run build` pass.
- **Determinism snapshot** moved from `10973fba7111a6` to `0d03bb5a89221d`. With the text changes in `src/sim` and `src/data` put back, the old hash comes back exactly.

**Next:** C2, main offices, sales offices and data centers.

### 2026-10-26 — Stage C1b: rival labs and "the lab" (v0.1.2)

**What you asked for:** keep going with C1 while C1a merged.

**What C1b changed.** Text only; ids, numbers and the save shape are untouched.
- **Rival names.** All 33 rivals are now AI labs with invented names, for example Harbourline AI, Maple Crown Intelligence, Prairie Open Models, Kingsbury Cognition, Lumière IA, Rheinmark KI and Neva Open Models. The four app-first disruptors keep short brands (Nimbus Labs, Fizz, Volt, Komet). Tide Money became Tidewater AI and Eastgate became Eastgate Intelligence, to stay clear of real company names.
- **New rivals mid-game** take lab suffixes: AI, Labs or Intelligence for big labs; Research, Institute or & Partners for research labs; Collective, Open Models or Open Lab for open-model groups.
- **Map captions** under rival crests drop the new generic words, so "Harbourline AI" still reads "Harbourline".
- **"The bank" → "the lab".** About 200 places where the game means your company now say lab: the title tagline ("Found a lab. Build an empire."), the new-game wizard, executives, M&A, shares, property, the franchise, tutorial tips, goals and error messages. Rival labels say "Rival lab" and "Rival labs".

**Left as bank words on purpose:** money and banking mechanics (bank run, central bank, investment bank, deposits, payroll "needs a bank", a customer review about mortgage rates), branches, and code comments. The newspaper is C1c.

**Checks.**
- `npm run lint`, all 856 tests and `npm run build` pass.
- **Determinism snapshot** moved from `1064ce4d8fffde` to `10973fba7111a6`. With the text changes in `src/sim` and `src/data` put back, the old hash comes back exactly.

### 2026-10-26 — Stage C1a: the first AI words (v0.1.1)

**What you asked for:** start C1, relabelling the systems whose maths already fits.

**I split C1 into three small pull requests** so each one is easy to check on your phone:
- **C1a (this one):** floors, executives, segments, campaigns, benefits, conferences, incidents, the stock sector and map layers.
- **C1b:** fictional rival lab names, and "the bank" becoming "the lab" in everyday text.
- **C1c:** the newspaper's new name and its AI tab.

**What C1a changed.** Only names and text; ids, numbers and save shape are untouched.
- **HQ floors:** IT & Security → **Platform & Security**; Risk & Compliance → **Safety & Alignment**. Products and Treasury keep their names until C3/C4, as the brief says.
- **Executives:** the Chief Risk Officer is now the **Chief Safety Officer (CSO)**, on your team and on rival HQ panels.
- **Segments:** Students, **Developers**, **Consumers**, **Researchers**, **Small shops** (were Students, Young professionals, Families, Retirees, Businesses). Storefront tips and campaign hints match.
- **Campaigns:** Coffee & Live Demos, Hack Nights, Weekend Support, Sign-Up Credits, Green Compute Pledge, Research Newsletter and AI Workshops (Community Sponsors, Social Media and Local Paid Search keep their names).
- **Benefits:** Staff Mortgage Discount → **Compute Allowance**.
- **Conventions → conferences:** every event got an AI or developer name (for example Alpine Inference Forum, Thameside Alignment Summit, Bay Builders Week). The map layer, pin, panel title and tips say Conference.
- **Venture debt → compute credits** in every label (C4 links them to real compute).
- **Incidents:** server-room break-in, API key leak, capability over-claim, safety audit, heatwave, outage rumour and abuse ring replace robbery, ATM skimming, mis-selling, regulator audit, flood, bank run and card fraud. Their effects are unchanged.
- **Stock market:** the Banking sector is now **AI labs**.
- **Map layers:** Banks → **Rival Labs**, Conventions → **Conferences**. Branches, Credit Bureaus and Employers wait for the stages that rebuild them (C2, C4/C6 and C3).
- CONTENT.md and SCREENS.md use the new names.

**Left as bank words on purpose:** money terms (deposits, loans, rates), branches, Loan Desk, Treasury and Products. They change with the stages that rebuild those systems.

**Checks.**
- `npm run lint`, all 856 tests and `npm run build` pass.
- **Determinism snapshot** moved from `1d6d768b9d6ed3` to `1064ce4d8fffde`. Only names changed: with the renamed data files put back, the old hash comes back exactly.

### 2026-10-26 — Stage C0: Frontier Lab gets its own saves (v0.1.0)

**What you asked for:** confirm the design brief's new decisions, then start building.

**The brief.** Your "Decisions locked" section answers all twelve questions. It also replaces campuses with:
- 1–2 main offices worldwide
- one sales office per city (the only way to open a city)
- data centers anywhere

It adds safety upside, aging models and the talent war. I copied the short version into CONVERSION_PLAN §5 and the DESIGN decision log. Where the plan still says "campus", the brief wins. One thing is still open: "CREO" in the brief's section 4.7 is never defined.

**What C0 changed.**
- **Separate saves.** Both games live on `jxstrr0.github.io`, and the browser keeps one storage box per site. Frontier Lab now stores its slots, settings and tutorial flag under its own `frontierlab` names. Vault Street's slots on your iPhone are left alone and won't show up here.
- **Separate offline files.** Each game's service worker deleted every cache named `vaultstreet-…` except its own. With both games on one site, every update of one wiped the other's offline copy. Frontier Lab's caches are now named `frontierlab-…`.
- **Save codes.** Exported codes now start with `FL`. A Vault Street code (`VS…`) gets a clear "that is a Vault Street save code" message instead of loading a bank game.
- **Name.** The browser tab, Home Screen name, app manifest, title-screen and credits wordmarks and the share sheet now say Frontier Lab.
- **Version and saves restart** (your decision A6). The version is v0.1.0 and the save format is schema 1. Vault Street's 37 save-upgrade steps were removed, along with their tests and old save fixtures; no Frontier Lab save could ever need them. The next shape change adds migration 1 → 2.

**Unchanged:** the game itself (still the bank game until C1), and its balance.

**Checks.**
- `npm run lint`, all tests and `npm run build` pass.
- **Determinism snapshot** moved from `1d353966f53ba6` to `1d6d768b9d6ed3`. Only the schema number inside the save changed: putting it back to 38 gives the old hash exactly.

**Next:** stage C1, relabelling the systems whose maths already fits (floors, executives, incidents, the newspaper and so on).

### 2026-10-26 — Frontier Lab setup and conversion plan (docs only)

**What you asked for:**
- set the repo up as a fork of Vault Street
- rename the docs to Frontier Lab
- propose how to turn the bank game into an AI-lab game

You asked for no game code changes.

**Setup.**
- Added the `upstream` remote pointing at `Jxstrr0/VaultStreet`. Right now it is identical to our `main`.
- New **Reference repo** section in CLAUDE.md, in your wording: upstream is read-only, and we only bring changes over when asked.
- **Renamed to Frontier Lab** in CLAUDE.md, README, DESIGN, ROADMAP, DEPLOYMENT and COVER_SCREEN, with the live link `/FrontierLab/`.
  - Two code comments that named the old sub-path were updated too (comments only, nothing that runs).
  - The game itself, its title tag and its text are untouched.
- CLAUDE.md, README, DESIGN and ROADMAP each say a conversion is under way and point to the plan. DESIGN keeps describing the bank game until a stage changes it, so the docs still match the code.

**The plan: new file `docs/CONVERSION_PLAN.md`.** It has the four things you asked for:
1. A new mapping table: every row of the old one, plus the bank-only systems it left out (liquidity, bank runs, bonds, deposit beta, adverse selection, foreclosed homes and others).
2. Every `src/sim` and `src/data` file sorted into: relabel only, constant changes, formula changes, or remove. Most files are relabel only. The real work is in about 30 files, all in the money and treasury layer.
3. Where your plan rubs against the code, each with a fix.
4. Nine conversion stages, C0–C8. The game stays playable after each one.

**The decisions, in plain language.**
- **Saves need their own place first.** Both games live on `jxstrr0.github.io`, and a browser keeps one storage box per site. Today both games use the same save names, so on your iPhone they would see and overwrite each other's slots. Stage C0 is a small fix that gives Frontier Lab its own names. Until then, don't play both on the same phone.
- **The one big mismatch is money.** A bank holds customers' money and lends it out, and half of Vault Street's engine (liquidity, capital ratio, bonds) exists because of that. An AI lab just earns subscription revenue. So that layer turns into a **compute** layer: GPU capacity, GPU lots, waitlists and outages instead of liquidity, funding lots and bank runs. The capital ratio becomes a **safety** ratio. It is the riskiest stage, so it comes after the easy renames.
- **Whole-city catchment needs very little new code.** The existing share formula already counts your own other branches as competitors. With distance switched off, two campuses in one city split one market instead of doubling it.
- **Named businesses go on the spare storefront lots** (about 20–60 per city once campuses need only a few). Rival-coloured awnings already work on those lots. Showing your colours needs one small art change.
- **Your churn question.** I recommend both, timed by each contract's own renewal date rather than one quarterly renewal season:
  - At renewal, rivals bid and the business may leave.
  - Mid-term, a contract only ends if the business fails, more often in recessions, or after a big outage.
  - Four weeks before each renewal you get a "Renewals due" list, so you can offer a discount.
  - Spreading renewals out keeps every week a bit interesting instead of dumping dozens of decisions into one week four times a year.

**Open questions:** listed at the end of the plan (A1–A6). The main ones: the five customer segments, how rival labs are named, and whether bonds and venture debt are removed or reused.

**Checks.** `npm run lint`, all tests and `npm run build` pass. The game code is unchanged, so balance and the determinism snapshot are untouched.

**GitHub Pages.** This repo had no workflow runs yet. If the live link doesn't load after this merges, open the repo's **Settings → Pages** and set **Source: GitHub Actions**. Only you can change that setting.

**Next:** your answers on the plan, then stage C0 (separate saves).

### 2026-10-26 — Procedural startup and rival names (v0.13.3)

**What you asked for:** the first of five new items: startups and rival names from sector and name templates, so pipelines never repeat.

**What changed.**
- **Startup names fit their sector.** A new startup is a word plus a sector suffix (Cobalt Grid, Mosaic Arcade, Umber Space), a coined brand (Quindra, Zandwell) or both (Tremio Shield). Before, any sector could get "Bio" or "Pay".
- **Startup descriptions come from templates.** "{offer} for {customer}", with six of each per sector: "Cold-chain trucking for pharmacies", "Secure backups for local councils". That is 36 per sector, plus the old handwritten lines now and then. A description already showing in your pipeline is drawn again.
- **New banks get new names.** A chartered bank now often gets a generated name: a place-style stem (Ravensford, Maplewater, Fernhaven) with its suffix, or for an app-only bank a coined brand (Naloop, Polwell). Awkward coinages are filtered out.
- Names are still never reused in a save, and none are real companies.

**Your save:** loads as is; nothing in the save format changed. Startups already in a save keep their names.

**Checks.**
- `npm run lint`, all tests and `npm run build` pass. The new `tests/sim/nameGen.test.ts` checks brand length and cleanliness, sector suffixes, variety, and that 150 generated startups never share a name.
- One test needed updating: the convention test now asks about a startup that is still private, since a fair startup can now fail during the fair.
- **Balance:** the 20-seed median is inside every band.
- **Determinism snapshot** updated to `1d353966f53ba6` (intended: generated startups draw names differently).

**Code map.** `src/sim/nameGen.ts`, parts in `src/data/nameParts.ts`, descriptions in `src/data/startupBlurbs.ts`, constants `NAME_GEN` in `src/config/balance.ts`. Used by `src/sim/ventureGen.ts` and `src/sim/rivalCharters.ts`.

**Docs:** CONTENT §15 and §18, DESIGN decision log.

**Next:** the top tier of personal purchases.

### 2026-10-26 — Buybacks and share-for-share deals (v0.13.2, schema v38)

**What you asked for:** the last of the three approved changes: share buybacks and share-for-share mergers, as late-game uses for cash and shares.

**Share buybacks (SIMULATION §19.6a).** A new card on the investment bank's Equity tab once you are listed.
- Buy back up to 10% of your shares at the market price plus 2%, plus a 1% broker's fee. The shares are retired.
- The money leaves cash and retained earnings, like a dividend. Your stake goes up, and profits and votes are shared among fewer shares. The share price gets a lift of 1–4%.
- One buyback a quarter. The public must keep at least 10% of the bank, and your capital must stay Adequate or better afterwards. The card says why when a buyback is blocked.

**Share-for-share deals (§19.8).** Once listed, the M&A offer sheet has a "Paid in your shares" choice: Cash, 25%, 50%, 75% or All.
- The share part is paid in new shares at your market price on closing day. The sheet shows the new shares, the dilution and your stake after.
- Paying in shares saves cash and makes the regulator's capital test easier, since the new shares add capital.
- The trade-offs: the target's board counts the share part at 95% of its value, one deal can add at most 50% new shares, and issuing them knocks 2–6% off your price.
- If you personally own shares in the target, you are paid in the same mix, so part comes back as shares in your own bank.

**Your save (schema v38):** loads as is; the new fields are optional.

**Checks.**
- `npm run lint`, all tests and `npm run build` pass. The new `tests/sim/buybacksShareDeals.test.ts` covers the buyback's books, cap table, price lift, quarterly limit, float cap and capital rule, and a half-share takeover that closes with the balance identity intact.
- Checked at 390×844 in Chromium: the buyback card and the offer sheet's share choice lay out cleanly with no console errors.
- **Balance:** unchanged. Both features are player choices, and the scripted strategies don't use them; the 260-week run is identical apart from the save version.
- **Determinism snapshot** updated to `03f5cbec77b72b`. Only the schema number changed; with it set back to 37 the old snapshot matches.

**Code map.** `src/sim/buybacks.ts`, `src/sim/shareDeals.ts`, the `buyBackShares` command in `src/sim/commands/marketsEquity.ts`, and `stockPct` on `offerMerger`. Constants `BUYBACK` and `SHARE_DEALS` are in `src/config/balance.ts`. The UI is in `src/app/investmentBank/BuybackCard.tsx` and `OfferSheet.tsx`.

**Docs:** SIMULATION §19.6a and §19.8, SCREENS §12, DATA_MODEL §12 (v38), the DESIGN decision log, and the ROADMAP backlog.

**Next:** all six approved ideas are built. Size-based rules on your bank stay off, as you asked.

### 2026-10-26 — A field that stays full: charters, rival mergers, rival ads and tech (v0.13.1, schema v37)

**What you asked for:** the second of the three approved changes, covering new rivals getting chartered, rivals buying each other, and rivals doing their own marketing and tech.

**New charters (SIMULATION §18.7).**
- At each new year, a city that has lost a rival (bought by you, seized, or merged away) has a 35% chance to get a brand-new bank. A full city with lots of empty storefronts has an 8% chance. At most three new banks a year.
- A new bank has an invented name (Copperleaf Mutual, Glenhaven Private, Zephly and so on; CONTENT §15) and starts private with 2–3 branches and $25M of capital, scaled to today's money.
- It starts expanding after a profitable year, like any rival. The Weekly Ledger announces it, and its branch sheet says "A new bank, chartered in {year}".

**Rivals buy each other (§18.8).**
- At each quarter-end, a rival with a profitable year and spare capital may bid for a smaller rival it meets in a city or its home country. It pays book value plus 15–40%, under the same 9% capital rule your deals face.
- If you own shares in the target, you are paid in cash at the deal price. Any loan the target made you moves to the buyer. The target leaves the market, and the paper runs the story.

**Rival ads and tech (§18.9).**
- Rivals run 12-week ad campaigns in cities where you have branches. Their branches there get +0.15 rating, which shows on the rival branch sheet, and the rival pays for the airtime.
- Each year a profitable rival spends 5% of its profit on technology, which improves its app and its products.
- An app-only bank that reaches 20 branches becomes a high-street bank: full expansion speed and high-street prices.

**A problem found while testing, and the fix.**
- Once the last change made rival costs keep pace with the economy, whole networks of healthy rival branches closed during the first long recession. Rivals shrank by half over 25 years, and main has this today.
- A rival's 26-week loss count now pauses while its country is in recession or recovery, so a bank rides out a downturn.
- Seed 42 aggressive at year 25:

| | Active rivals | Rival branches | Rival deposits | Closures | Failures | Charters | Rival mergers |
|---|---|---|---|---|---|---|---|
| Main | 27 | 128 | $49B | 271 | 6 | — | — |
| This change | 54 | 332 | $122B | 92 | 17 | 42 | 4 |

- Your bank is about $106B at year 25 in both runs.

**Your save (schema v37):** loads as is, since every new field is optional. Charters, mergers, ads and tech start at the next year end, quarter-end or month.

**Checks.**
- `npm run lint`, all tests and `npm run build` pass. The new `tests/sim/rivalCompetition.test.ts` covers charters, mergers (including a payout to your shares and the balance identity), campaigns, tech and growing up.
- Three tests needed updating, each for an intended reason. The London rival test now skips a bank chartered later. The lot-cap test counts lots after the city grows. The recession test follows its own bank, since ten years of recession can now topple another rival first.
- **Balance.** The 20-city median is inside every band after one re-base. A first branch that never upgrades now earns $1–3k a week less, because lost rivals are replaced and they advertise. The income floors are now $31k at week 104 (was $33k) and $32k from week 156 (was $35k); SIMULATION §25 has the reason.
  - Seed 42 steady misses week-156 deposits by $0.1M and week-260 income (the one-week default again). Single seeds are for reference.
  - Aggressive is in range everywhere.
- **Determinism snapshot** updated to `079f2df756abbe` (intended; includes main's world-calendar change).

**Code map.** `src/sim/rivalCharters.ts`, `src/sim/rivalMergers.ts`, `src/sim/rivalMarketing.ts` (ads, tech, growing up, `rivalOverall`), names in `src/data/rivalCharters.ts`, constants `RIVAL_CHARTER`, `RIVAL_MERGERS`, `RIVAL_MARKETING`, `RIVAL_TECH` and `RIVAL_CLOSURE.holdPhases` in `src/config/balance.ts`. They are called from `src/sim/rivalAi.ts`; the news is in `src/sim/newsRivals.ts`.

**Docs:** SIMULATION §18.4, §18.5, §18.7–18.9 and §25, CONTENT §15, DATA_MODEL §12 (v37), DESIGN decision log.

**Next:** share buybacks and share-for-share mergers.
### 2026-10-26 — A bigger world in the Ledger: world calendar, commodities, the archive, 26 more stories (v0.13.0, schema v36)
- **Owner's ask:** more world stories and story types, pitched first. From the pitch you picked the world calendar, commodities plus the archive, and about 25 more one-off stories. Running story arcs and a recurring cast weren't picked, so they aren't built.
- **26 more kinds of world story (61 in all):**
  - **Crime and courts:** jewel and museum heists, an art-forgery trial, scam warnings, landmark court rulings, a smuggling bust.
  - **Science:** a new species, a comet, an AI milestone, a dinosaur fossil, a record deep-sea dive, a giant telescope.
  - **Travel and food:** a restaurant with a waiting list, food festivals, a "most liveable city" ranking, a new tallest tower, new flight routes.
  - **Culture:** a bestselling novel, a record-breaking video game, a hit musical, a mystery mural, an orchestra's anniversary.
  - **Odd news:** a record-sized vegetable, an escaped zoo animal, a world-record attempt, a 100-plus birthday, a homing pigeon that came home.
  - Book, game, show and species names are all invented.
- **Commodity prices.** Oil, gold, wheat, coffee and copper prices move every week. They drift up in a boom and down in a downturn (gold the other way), and grow slowly with the world's prices. A big week makes a Markets story with a reason ("Oil jumps 8.0% on a cold snap in the north"). So does a one-year high or low, at most once every two months per commodity. The first issue of each month runs a wrap of all five.
- **From the archive.** Every fourth issue, the paper keeps its lead story for good. Every four weeks it reprints one from 1, 2, 3, 5 or 10 years earlier: your first branch, an election, a zoo escape. Each story is reprinted at most once. These are your save's own headlines, so no two players see the same archive.
- **A world calendar.**
  - **Nations Cup** every four years (2030, 2034…): announced four weeks ahead in a host city, then the hosts' opening game, the group stage, the semi-finals and the final.
  - **World Games** every four years (2028, 2032…): opening ceremony, a star athlete at halfway, a closing medal table.
  - **World Expo** every five years: opens in May, closes six months later.
  - **Every year:** film awards in March, New Year fireworks, a science prize in October and the Grand Sale Weekend in November, which is a record or a flop depending on your home economy.
  - Nations are the game's ten economies, and the host is a random game city.
- **Two small fixes found along the way.** Branch review cards and commodity prices now use their own random numbers. Before, any change to the newspaper also reshuffled which review cards your branches showed. I checked a 260-week game against the last version: apart from review cards, the game state is identical, so none of this changes gameplay. Review cards in your save reshuffle once.
- **Your save (schema v37):** loads as is. Commodities start at their base prices, the archive starts filling from the next issue, and the next fixture on the calendar runs when its week comes round.
- **Code:**
  - New files: `src/sim/newsWorldCalendar.ts`, `newsTournaments.ts`, `newsCommodities.ts`, `newsArchive.ts`.
  - Content: `src/data/worldCalendar.ts`, `commodities.ts`, `newsWorldBeatsMore.ts`, `ledgerTemplatesGlobeMore.ts`, `ledgerTemplatesCalendar.ts`.
  - Dials in `balance.ts`: `NEWS_COMMODITIES`, `NEWS_ARCHIVE`, `NEWS_CALENDAR`, plus new priorities and caps.
  - `newsPrice` and `newsDate` added to `newsFormat.ts`.
  - No new dependencies.
- **Checked:** lint, full test suite (878; new `tests/sim/newsCalendar.test.ts` covers tournament scripts, a six-year run with every fixture, commodity prices near their anchors, archive reprints of real headlines each at most once, and the migration) and build all clean. `npm run balance` has all checkpoints in range. Determinism snapshot `137475fc737d76` → `04e6d86aaed346` (intended: the paper's contents and the new streams). At 390×844 the Ledger renders with no overflow and no console errors.
- **Docs:** SIMULATION §3 streams and §24.1, §24.4–24.6; CONTENT §23; DATA_MODEL §12; DESIGN §5.15 and the decision log.

### 2026-10-26 — Price lists and growing cities (v0.12.1, schema v35)

**What you asked for:** ideas to keep competition alive late in a game. You approved six: new rivals get chartered, rivals buy each other, cities get new lots, rivals do their own marketing and tech, index the catalogue, and share buybacks plus share-for-share mergers. You said no to size-based rules on your bank for now. I'm shipping them as three pull requests; this is the first (catalogue prices and new lots).

**Price lists (SIMULATION §4.6).**
- Every country now has a price list. It starts at 1 and, at each year end, jumps to that country's nominal index (the economy's price level from the last change). Prices on screen therefore hold still for a whole year, like a printed price list, and then step up.
- Charged at the list: branch builds and equipment, equipment upkeep and branch overhead, branch campaigns, brand campaigns and agency packages, lobbying, cars, jets, flights, office floor fit-outs, partnership fees, the rebrand bill after a merger, three incident options (vault upgrade, apology, flood), and a rival branch's weekly running cost.
- Rents follow too: at each review every storefront rent, your branch leases, office listings and leased offices go up by the same step. A lease deposit stays at what you paid.
- Not indexed: vacation homes (they follow house prices), sports clubs, collectibles and startups (they have their own markets), percentage fees, and budgets you set yourself.
- **What it means for your save:** prices and rents stay as they are until your next new year, then catch up in one step. In a long save that step is big (about 4× by year 18), because nothing was indexed before.

**Growing cities (CONTENT §3).** Every two years at the year end, each city you've visited adds 10% of the storefronts it started with, until it has 1.5× more. They are spread across the districts like the originals and show on the map straight away. The Weekly Ledger reports it. Rivals expand into the new corners the same way as any free lot, and so can you.

**Checks.**
- `npm run lint`, all tests and `npm run build` pass. The new `tests/sim/priceLists.test.ts` covers the review, rents, priced builds, cars and fit-outs, the migration, and city growth up to its cap.
- **Balance.** The 20-city median (`--years 5 --seeds 1-20`) is inside every band. Week 260 income reads $35.2k (main read $33.3k, a miss).
  - One band was re-based: week 104 revenue now starts at $80k (was $85k). Main already read $84k there, so the miss predates this change. A year-2 branch is still growing (SIMULATION §25 has the reason).
  - Seed 42 steady is in range except week 260 income. A $206k default lands inside its four-week average; the branch earns about $62k a week on either side.
  - Seed 42 aggressive, 25 years: about $109B of total assets at year 25 (was $116B), with every company check in range.
- **Determinism snapshot** updated to `137475fc737d76` (intended: rents, costs and new lots, on top of main's World desk change).

**Code map.** `src/sim/nominal.ts` (`listLevel`, `listPrice`), `src/sim/priceList.ts` (yearly review), `src/sim/cityGrowth.ts`, `src/sim/citygen.ts` (`rollLot`, shared by generation and growth), year end in `src/sim/engine.ts`, migration 34 in `src/sim/save/migrations.ts`, `CITY_GROWTH` in `src/config/balance.ts`. The map rebuilds its scene when a city's lot count changes (`src/app/map/mapScene.ts`).

**Docs:** SIMULATION §4.6 and §25, CONTENT §3, DATA_MODEL §12 (v35), DESIGN decision log.

**Next:** the rivals pull request (charters, rival-on-rival M&A, rival marketing and tech), then buybacks and share-for-share mergers.
### 2026-10-26 — The Weekly Ledger goes global (v0.12.0, schema v34)
- **Owner's ask:** a deep dive on the news; make it more unique and cover more stories that aren't about you and your bank.
- **What I found.** I printed five years of real issues from a headless game. About half of every paper was routine news about your bank: "Test Bank turns a profit" ran 249 weeks out of 260, the loan tally 245, the capital warning 153, the rate watch 214, and an auction preview 252. The world beyond you was the central banks, one economy line, the index wrap, a currency move, your home league and a poll every six weeks.
- **New World tab and World desk.** Four stories a week from all ten countries, with 35 kinds of story: weather and nature (snowstorms, heatwaves, typhoons in Hong Kong and Japan, monsoon in Singapore, bushfires in Australia, floods, harvests, northern lights, cherry blossom), science and building (rail lines, bridges, satellites, hospital breakthroughs, record clean power, data centres, airports), work and prices (strikes, layoffs, hiring booms, grocery bills, new factories, trade deals, summits, tourism, rents) and everyday life (festivals, marathons, museums, lottery winners, zoo births, a 29-year-late library book, teenage chess grandmasters). Each story fits its country: a recession brings strikes, layoffs and gloomy shoppers; a boom brings hiring and new plants; high inflation brings price stories; the seasons follow the calendar, flipped for Australia. A story type rests for six months in a country before it can return, and never runs twice in one issue. Flavour only: none of it changes the game.
- **Company desk.** When a listed company's shares move unusually in a week (6%+ and more than about twice their normal swing), the Markets tab explains it with a reason that fits the sector ("Vantor Motors slides 8.6% after a safety recall"), quoting the real closing price from the Market screen. About one issue in three also carries corporate news: a new chief executive, a product launch or a new site.
- **Elections everywhere.** Every country's poll now drifts, and every country votes every four years, staggered so there's an election somewhere every few months. The paper announces the campaign six weeks ahead with the latest poll, then reports who won or was re-elected. Flavour only.
- **The Money Column.** Every other week, a short personal-finance column for your home country that follows the economy: "should you fix your mortgage?" after a rate rise, "is your cash shrinking?" when inflation is high, first-time-buyer advice in a hot housing market, a rainy-day fund in a downturn, or an evergreen tip.
- **Sports abroad.** One foreign league a week now gets a proper slot, and every league's champion is reported at year end.
- **Less about you, unless it's news.** Your weekly figures print when something happened (a loss, a swing back to profit, a record week at least 10% above your previous best) or once a month. A "watch" capital warning prints when the tier changes or once a month (Restricted and Critical still every week). Weekly figures, the loan tally, the watch note and the rate watch share at most two slots per issue. Auctions get one slot. Your big moments (new branches, incidents, deals, milestones) are unchanged.
- **In numbers (seed 42, steady, five years):** an issue now holds up to 14 stories (was 12), at least 2 of them from the World desk. Over five years the paper carried about 930 World stories, 190 share-move stories, 12 elections and 130 Money Columns, while routine stories about your bank fell from about half the paper to at most two a week.
- **One gameplay-adjacent fix.** The capital-buffer law votes (the one bill that really changes your capital requirements) used to share the newspaper's random stream, so adding any story reshuffled which bills passed. They now have their own `politics` stream. Your save's future votes reshuffle once; from now on news changes can never touch them. Balance run unchanged (all targets in range).
- **Your save (schema v34):** loads as is. The World desk starts at once; the first election campaign begins on the next issue.
- **Code:** new `src/sim/newsWorldDesk.ts`, `newsCompanyDesk.ts`, `newsElections.ts`, `newsColumn.ts`; content in `src/data/newsWorldBeats.ts`, `ledgerTemplatesGlobe.ts`, `ledgerTemplatesDesk.ts`; dials `NEWS_WORLD`, `NEWS_COMPANY_DESK`, `NEWS_COLUMN`, `NEWS_ELECTIONS`, `NEWS_ROUTINE_EVERY_WEEKS`, `NEWS_RECORD_*` and new priorities and caps in `balance.ts`; a globe icon; the World tab in `LedgerCard.tsx`. No new dependencies.
- **Checked:** lint, full test suite (865; new `tests/sim/newsWorldDesk.test.ts` covers seasons, economy conditions, filled tokens, elections, real share prices and the migration; `news.test.ts` now checks every issue keeps its world stories and caps your routine ones) and build clean. Determinism snapshot `0d4812231c21bf` → `1fde793628947f` (intended: the paper's contents and the politics stream). At 390×844 the World tab renders with no overflow and no console errors.
- **Docs:** SIMULATION §3 streams and §24 (new §24.1–24.3, elections), CONTENT §23, SCREENS §21, DATA_MODEL §12, DESIGN §5.15 and decision log.

### 2026-10-26 — A growing world: rivals that grow, lighter M&A, six more milestones (v0.11.12, schema v33)
- **Owner's ask:** look at how rivals grow and stay competitive, lighten M&A regulation, add six new milestones, and let a save live into the trillion-dollar range and beyond.
- **The problem underneath.** Nothing in the world grew. Every city has a fixed number of storefronts and a fixed pool of customers, a mature branch holds a fixed $40–70M, and rivals opened branches only in cities they already served. So once the 20 cities were full (about year 11) the bank was done growing: $12B of deposits for ever, rivals worth small change, cash piling up. No tuning of goals fixes that; the world has to keep growing.
- **The economy grows (the nominal index, SIMULATION §4.6).** Every country now carries a price-and-wealth level that starts at 1 and compounds at its growth plus inflation plus a 4-point trend: about 9% a year in an expansion, 8% over a cycle, so it doubles about every nine years. Balances per account, every deposit and loan balance, card spend, fee prices, market wages (tellers, HQ departments, managers, executives), rival branch books and the rich list are all quoted at that level. Fixed catalogue prices (builds, equipment, campaigns, rents, servicing) are not, so they get relatively cheaper over a long game. One dial: `NOMINAL_INDEX.trend` in `balance.ts`.
  - **What it does to a long game (seed 42, aggressive, headless):** at year 12 the bank reads $34B of assets (was $13B); year 15 $46B; year 18 $61B, index 4.1. Rivals hold $71B of deposits across 350 branches at year 18 (was $7B across 165, flat). At year 25 the bank alone reads $116B of assets (index 7.4) and the rivals hold another $129B of deposits across 350 branches, so a player who buys them as they grow is well past $200B by then; at the same pace the world's banks together pass a trillion around year 40 and the bank by itself around year 50. The rich list's top fortune ($7.5B at year 18, $15.7B at year 25) now overtakes a founder who just sits on cash around year 21, so "Top of the rich list" has to be defended. Turn `trend` up for faster.
  - **Your save (schema v33):** every country's index starts at 1 today, so balances, wages and rival books begin growing from where they are. Market wages rise about 9% a year from now on: delegated staffing and the COO's pay reviews follow by themselves; if you set wages by hand you'll see "Underpaid" creep in and should raise them now and then.
  - **In real terms the early game is unchanged:** `npm run balance` now deflates the §25 bands by the index and prints the index in its yearly table. Seed 42 steady at year 10: 179 branches, $21B of deposits nominal ($10.2B real, inside the $6–40B band), listed in week 196.
- **Rivals grow and stay competitive (§18.3–18.4).**
  - **A roll per city.** Each month an eligible rival (a year of profit, capital above 11%) rolls to open a branch in every city it serves, not once overall, so a wide network grows faster. Cities keep room for you: rivals stop at 40% of a city's storefronts or when fewer than 20% are free (were 30%/30%).
  - **They enter new cities.** A rival with six or more branches rolls 5% a month to open its first branch in a city it doesn't serve: one in its home country, or any city once it serves three. It picks the city with the most free storefronts, and the Ledger reports the arrival ("Harbourline Bank arrives in Vancouver"). Rivals can only enter cities that exist in your save, so they grow where you have been.
  - **They learn from you.** At each year end, a rival branch in a city you share that rates below your average there lifts each quality coin by 0.1 (to at most 4.6), and the rival's app rating moves 0.1 toward yours. A rival you out-serve closes the gap over the years instead of standing still. In the headless run this costs a first branch the steady script never upgrades about 1.5% of its deposits a year, so two §25 bands moved (below).
  - **A bank you bought or the regulator seized stays gone:** it is no longer seeded into a city you fly to later (it used to come back as a ghost).
- **Lighter M&A regulation (§19.8):** pro-forma capital after a deal may be 9% (was 10.5%, so a deal can leave you in the Watch tier); you may hold up to half a city's deposits after a deal (was 35%), two-thirds after a fast-track lobbying win (was 45%); a rejected offer can be raised after two weeks (was four); and a distressed sale skips the share test altogether, which the offer sheet's share row now says.
- **Six new milestones** (23 in all): Twenty cities, Ten countries, Ten acquisitions, A hundred billion in assets, Ten-billion founder, A trillion in assets. Old saves catch up quietly on load, as before.
- **The rich list** grows with the home country's index as well as its own real growth (now −2% to +5% a year; was a flat 4–8% in a world that didn't grow). An older save just starts from its current level.
- **Balance bands re-based with reasons (SIMULATION §25):** mature deposits $38–70M (was $40–70M), revenue $85k+ and income $35k+ from week 156 (were $95k+ and $38k+): rivals that learn take a little from a first branch that never upgrades (seed 42 reads $40.3M, $88k and $38k real at week 260). Year 2 steady branches 3–8 (was 4–8): a balance sheet that grows with the economy binds capital a little sooner. Everything else on seed 42 meets its band for steady; the three bands were missed by 2–8%, not more.
- **Code:** `NOMINAL_INDEX`, `RIVAL_EXPANSION.entry*`, `RIVAL_LEARNING`, `MERGERS` and `MILESTONE_GOALS` in `balance.ts`; `CountryState.nominal` (macro.ts) with the `nominalIndex` helper (new `src/sim/nominal.ts`); demand, books, staff, hq, payReviews, execSeats and rivals read it; new `src/sim/rivalLearning.ts`; `entryCity`/`enterCity` in `rivalExpansion.ts` with the `RIVAL_CITY_ENTRY` event and Ledger templates; `regulatorChecks` in `acquisitionPlan.ts`; `richList.nominalRef`; migration 32 → 33.
- **Checked:** lint, full test suite (856; new `tests/sim/nominal.test.ts` and `tests/sim/rivalGrowth.test.ts`, a distressed-sale regulator test, the six milestones, the rich list with the index) and build clean. Determinism snapshot `1c9471adab35c5` → `0d4812231c21bf` (intended: every balance now drifts with the index). The Milestones screen at 390×844 lists all 23 goals with no overflow and no console errors.
- **Docs:** SIMULATION §4.6 (new), §6.1, §18.1–18.4, §19.8, §22, §24 (fast-track), §25; DESIGN §5.9, §5.10, §5.18 and decision log; DATA_MODEL §12.
- **Open for the owner:** the scripted strategies never buy rivals, so the headless numbers understate what a player who uses the lighter M&A can reach; `trend` is the speed dial if you want the trillion sooner. Catalogue prices (builds, campaigns, rents) stay fixed while balances grow, so a very long game gets cheaper in real terms; indexing them too is a follow-up if that ever feels off.

### 2026-10-26 — Late-game goals (v0.11.11, schema v32)
- **Owner's ask:** check the later game and make sure there is content to interact with past the few-billion stage.
- **What a 15–20-year headless run showed (seed 42, steady and aggressive):** every city is full by year 10–11 (179 branches, about $12B of deposits), and from there the bank only creeps: deposits flat, equity up about $300M a year, all of it piling up as cash (aggressive: $4.6B of cash and a 43% capital ratio by year 20, ROE down from 44% to 9%). The rivals never scale: the biggest has 17 branches and about $70M of equity against your $1–3B, so buying them is small change. The founder is a billionaire around year 11–12, but the rich list ran from $1.5B to $120B and grew 6% a year, so "Top of the rich list" (the last milestone) could never land: by year 15 the top fortune was $200B against a founder worth $1.3B. Only 9 of 11 milestones were reachable in practice, and nothing new was announced after "Billionaire founder".
- **What changes.**
  - **The rich list now spans $150M–$2B** (was $1.5B–$120B), still 50 fortunes growing 4–8% a year. You enter it around years 8–12 and need a long, strong game to top it (about $5–6B by year 20). Existing saves rescale in place: each fortune keeps its rank; your official rank updates at the next year end as before.
  - **Six new milestones** between the first acquisition and the top of the list: **100 branches**, **Ten cities**, **Ten billion in assets**, **Five acquisitions**, **Club owner** (buy a sports club, bank or personal) and **On the rich list**. 17 goals in all; the Milestones screen lists them in order. Old saves catch up quietly on load, as before. The three with a Ledger story: 100 branches, ten cities, ten billion.
  - **Compact money has a trillions tier** ($2.10T) so headline figures past $1,000B stay short.
- **Still open (design calls for the owner, not made here):** (1) rivals stay small because they only open branches in cities they already serve; letting them expand across their home country would keep competition and M&A alive late on; (2) past year 11 there is no sink for retained earnings besides stocks, property and startups: share buybacks for a listed bank, or deposits that keep growing with the economy, would give the late game a lever; (3) all 20 cities fill at 179 branches, so growth after that is organic only.
- **Code:** `RICH_LIST.fortune` and `MILESTONE_GOALS` in `balance.ts`; `data/milestones.ts`; predicates in `sim/milestones.ts`; migration 31 → 32; `money()` in `format.ts`.
- **Checked:** lint, full test suite (new `tests/sim/migrateV31.test.ts`, three late-game milestone tests, the trillions case) and build clean. Determinism snapshot `1abea5732e311f` → `1c9471adab35c5` (intended: the rich list seeds differently and the schema version is in the hash).
- **Docs:** DESIGN §5.16, §5.18 and decision log, SIMULATION §22, DATA_MODEL §12.

### 2026-10-26 — Monthly results cover the whole month (v0.11.10)
- **Owner's report (screen recording):** monthly results said "January 2041 · 1 week, ending 7 Jan" and "February 2041 · 1 week", so the month's revenue and net income (and the change on last month) were one week's.
- **Why.** A week belongs to the month its last day falls in. The report opened on the first tick after the month changed, but that tick closes a week that (unless the month began exactly on the tick) already ends in the new month. So the report showed just that week, labelled as the new month. It only worked when a game began on the right weekday, which is why the tests missed it.
- **Fix.** The monthly (and quarterly) report now opens on the tick that closes the month's last week and sums every week of it (4 or 5), compared with the full month before. The header date is now the last day covered: it used to show the next day. The quarter-end report (the Ledger's earnings story, EPS and ROE) had the mirror slip: when a tick landed exactly on a quarter's first day, the week that ended the day before was counted in the new quarter. It now stays in the old one.
- **Also worth knowing:** "Revenue" includes the non-cash marks on what the bank holds (stocks, startup stakes, buildings). A week when those fall sharply, such as a quarter's earnings week, can show negative revenue on its own. Summed over a month, it is diluted but still counted.
- **Checked:** lint, full test suite (841; new tests: a game starting on a Thursday reports whole months, and a week ending 31 March stays in Q1) and build clean. Determinism snapshot `0c31d208606976` → `1abea5732e311f` (intended: only the quarter-end fix changes the hash). Balance run: only the week-260 income warning already on main. At 390×844 the monthly report reads "February 2027 · 4 weeks, ending 28 Feb 2027" with no console errors.
- **Docs:** SIMULATION §2 and step 13, SCREENS §21, DESIGN decision log.

### 2026-10-26 — CFO Investing (v0.11.9, schema v31)
- **Owner's ask:** does the Investment department actually invest? It didn't: the floor only finds startups (more analysts, more startups to choose from) and shows your portfolio, as in the original. So the CFO gets two new switches, agreed first with the owner: startups and stocks, for the bank and for you, best scorecard, spread across the market, trim losers, separate caps.
- **Investing: the bank's money / your money.** Every 4 weeks each switch:
  1. sells any stock that has fallen to 75% or less of what was paid for it, and leaves it alone for a year;
  2. buys one stock, spreading money across the market by company size (the biggest company first, then whichever is furthest under its share), so the holdings end up close to the market index;
  3. backs the best-scoring startup on the Investment floor's list (average of the five scores 6 or more) that it doesn't hold yet, by taking one of the round's offers.
  - **Bank:** stocks stay under 5% of total assets and startup stakes under 3%; one stock buy is at most 1% of assets; the capital ratio stays at 12% or more after every buy; 8 weeks of costs stay in cash; never at a restricted tier. The Capital switch still sells the company's stocks if the ratio drops to Watch.
  - **You:** a year of your CEO salary stays aside, and one purchase spends at most a quarter of the rest.
  - Rival banks' shares are never bought or sold by the CFO. The trim applies to every listed stock in the account, including ones you bought yourself.
  - The CFO's profile says what it will buy next and when, or what's holding it back.
- **Your save (schema v31):** if you already have a CFO, both switches arrive **off**. A new hire starts with them on, like every delegation.
- **Code:** `EXEC_DELEGATION.invest*` in `balance.ts`; new `src/sim/execInvesting.ts` (`nextStock`, `nextStartup`, `cfoInvest`), using the same trade and startup commands you use; `InvestNote.tsx` on the CFO's profile; migration 30 → 31.
- **Checked:** lint, full test suite (839, new `tests/sim/cfoInvesting.test.ts`) and build clean. Determinism snapshot `16e44c3f3d5282` → `0c31d208606976` (intended: only the schema version and the new empty `trimmedStocks` field differ; with those reverted the old hash comes back). At 390×844 the profile lines fit with no overflow or console errors; after 8 weeks with both switches on, the CFO had bought 2 stocks for the bank and 2 for you. About 30% of new startups score 6 or more, so a small floor (one startup in view) yields a pick every few months; more analysts show more.
- **Docs:** SIMULATION §17.2, SCREENS §10.1, DATA_MODEL §12, DESIGN decision log.

### 2026-10-26 — CREO occupancy dials and Buying (v0.11.8, schema v30)
- **Owner's ask:** add 80-85-90-95-100 occupancy sliders to the CREO, and let the chief buy property for the bank and for you personally. The rules were agreed first: the dial uses the existing occupancy maths, the bank buys within an asset cap with capital and cash safety, your purchases keep a reserve, and the chief buys the best yield at asking.
- **Occupancy dials.** Under each Rents switch: **80% / 85% / 90% / 95% / 100%** (default 100, which is today's "highest rent that still fills it"). A lower stop sets a higher rent per m² so the building settles at that occupancy. Under the game's occupancy curve that earns *less* in total (90%: about +5% per m² but about 4% less rent revenue, plus more vacancy cost), so the tagline shows the net rent at your stop and the difference from 100%. Changing the dial reprices at once.
- **Buying: the bank's buildings / your own buildings.** Every 4 weeks each switch buys at most one listed building, in any city, at its asking price (the seller always accepts, and no travel is needed). It picks the one with the best yearly net rent ÷ price that the budget allows.
  - **Bank:** buildings stay under 5% of total assets; the capital ratio stays at 12% or more after the purchase; 8 weeks of costs stay in cash; never at a restricted capital tier.
  - **You:** a year of your CEO salary stays aside, and one building costs at most half of the rest.
  - The profile note says what the chief would buy next and when, or what's holding them back. A new building is priced by the chief's Rents straight away when that switch is on.
- **Your save (schema v30):** both dials start at 100%. If you already have a CREO, the two Buying switches arrive **off**, so nothing is bought until you switch them on. A new hire starts with them on, like every delegation.
- **Code:** `EXEC_DELEGATION.occTarget(s)` and `buyEveryWeeks` / `buyAssetCap` / `buyMinCr` / `buyReserveYears` / `buySpareShare` in `balance.ts`; `rentForOccupancy` in `propertyMath.ts`; new `src/sim/execBuying.ts` (`nextPurchase`, `creoBuy`); the purchase itself is shared with your own offers in new `src/sim/propertyBuy.ts`; `setOccupancyTarget` command; `OccupancyDial.tsx` and a buying line in `PropertyNote.tsx`.
- **Checked:** lint, full test suite (831, new `tests/sim/creoBuying.test.ts`) and build clean. Determinism snapshot `1a41be4f7a56d1` → `16e44c3f3d5282` (intended: the hashed state gains the dial targets). Balance run: only the week-260 income warning that was already on main. At 390×844 the dials and buying notes fit with no overflow or console errors; after 8 weeks with the switches on, the chief had bought 2 buildings for the bank and 2 for you.
- **Docs:** SIMULATION §17.2 and §21.2, SCREENS §10.1, DATA_MODEL §12, DESIGN §5 and decision log.

### 2026-10-26 — Bigger save storage (v0.11.7)
- **Owner's ask:** expand save storage.
- **Why it filled.** Saves lived in the browser's localStorage, which allows about 5 MB for the whole site, and every page on jxstrr0.github.io shares it. Measured: a quiet game is ~0.3 MB a slot, but a big 10-year game (~180 branches) is ~2.7 MB, so on iPhone an autosave plus one manual slot of a late game hit "Storage full".
- **What changes.** The saved games now live in **IndexedDB**, the browser's database storage, whose quota is a share of the phone's free space (hundreds of MB or more). The game also asks the browser once to keep its saves when space runs low. The small slot cards (bank name, date, cash, cover) stay in localStorage so the title and Save game screens list them instantly. Still four slots, same export codes.
- **Your saves:** move across by themselves the first time the game touches them, freeing the old space; until then they still load from where they were. Browsers without IndexedDB keep using localStorage as before.
- **Code:** new `src/sim/save/slotData.ts` (the IndexedDB store, the localStorage fallback, the move of older saves and one queue so writes land in order); `saveToSlot`, `writeSlot`, `loadFromSlot` and `deleteSlot` in `storage.ts` now return promises, and their callers wait on them (Exit to title waits for its save so Continue shows it). The autosave's "a newer save already landed" check now runs inside the queue. ESLint now also blocks `indexedDB` in `src/sim/` outside the two save files.
- **Dependency:** `fake-indexeddb` (dev only, for tests; never shipped) stands in for the browser's IndexedDB in `tests/sim/saveIndexedDb.test.ts`.
- **Checked:** lint, full test suite (824, including new IndexedDB tests: a save bigger than localStorage's whole quota fits, older saves move across, writes land in order, a failed card write restores the previous save) and build clean. In Chromium at 390×844: the save sits in IndexedDB with only its card in localStorage, it loads back after a reload and from Continue, with no console errors. No schema change, and the determinism snapshot is unchanged.
- **Docs:** DATA_MODEL §10, DESIGN decision log.

### 2026-10-26 — Market rents follow the cycle, and a Chief Real Estate Officer (v0.11.6, schema v29)
- **Owner's ask:** make market rent track the city, and add a C-suite member who manages property rents, for the bank's buildings and your own. The formulas were agreed first: rents lag the cycle, expertise is pricing power, exact reviews every 4 weeks, rents only (foreclosed homes and buying stay yours).
- **What changes.** A building's market rent used to be fixed at purchase. Now it eases toward **base rent × the country's commercial property index** by 5% a week (half-life about 14 weeks): in a boom the value jumps first and rents catch up over months, so a rent you set last year drifts off market. The stepper's hint says where market rent is heading. A newly bought building starts at today's market rent; your rent is kept inside its 50–160% range as the market moves.
- **The eighth seat: Chief Real Estate Officer (CREO).** Two switches, **Rents: the bank's buildings** and **Rents: your own buildings**, set every covered building to the highest rent that still fills it, at once when switched on and every 4 weeks after. The chief's Expertise is **pricing power**: tenants of a managed building pay up to 10% × expertise/100 over market with no loss of occupancy (a 90-expertise chief gets 9%). The profile shows what they manage and when the next review falls; a managed building says so under its rent stepper. The Executive suite now has 8 desks.
- **Your save (schema v29):** if you have an Executive suite, the CREO's candidates are waiting on the floor. Your buildings keep their current market rent and start drifting toward today's from the next week; nothing jumps.
- **Code:** `REAL_ESTATE.rentEma`, `EXEC_DELEGATION.rentEveryWeeks` / `rentPricingPower` in `balance.ts`; `baseRentFor`, `marketRentNow`, `occupancyTarget(…, pricingPower)`, `bestRent` in `propertyMath.ts`; `rentsManaged` / `rentPricingPower` in `execSeats.ts`; `execDelegationsProperty.ts`; the `creo` seat in `data/executives.ts`; `PropertyNote.tsx`; migration 28 → 29.
- **Checked:** lint, full test suite (new `tests/sim/propertyChief.test.ts`; the occupancy test now reads the eased market rent) and build clean. Determinism snapshot `12f03e8e195ddc` → `1a41be4f7a56d1` (intended: market rents now move with cre). Balance run (10 years, seed 42, steady) unchanged from main: the same single pre-existing warning (week 260 income per week), nothing new. Phone check at 390×844: the eight-seat grid, the CREO's profile and a managed building.
- **Docs:** SIMULATION §17.2 and §21.2, SCREENS §10, §10.1 and §16, CONTENT §9, DATA_MODEL §12, DESIGN §3.1, §5.8.8 and decision log.

### 2026-10-26 — Monthly results, and conventions that last the month (v0.11.5, schema v28)
- **Owner's ask:** a monthly option for the results report, so 2× and 4× play isn't interrupted every week; conventions and the like need to last the month so a monthly reader doesn't miss them.
- **What changes.** Settings → **Results** now offers Weekly / Monthly / Quarterly / Off. A monthly (or quarterly) report rolls its weeks up: revenue, net income and cash flow summed over the period, the change shown against the previous month or quarter, the latest Ledger issue in full and an **Earlier this month** card with the lead headline of each earlier week (the full issues stay in the Ledger archive). A week belongs to the month its last day falls in, so a month is 4 or 5 weeks; the first report after you switch may cover a partial month.
- **Conventions** are now announced **four weeks** ahead and open for **four weeks** (were two and one), so whenever the monthly report lands the next convention is either announced or open. Incidents and expiring loan applications still auto-pause on their own; auctions already show the next sale date on their tab; venture rounds already stay open four weeks.
- **Your save (schema v28):** your results setting stays as it was. Convention runs that haven't ended yet stretch to four weeks, and their exclusive startups' rounds stay open as long.
- **Code:** `resultsDue` in `loop.ts` (weekly / first tick after a month or quarter ends), `isMonthStart` in `calendar.ts`, `src/app/weekly/resultsPeriod.ts` (which weeks and issues a period covers, and its totals), `WeeklyResults.tsx` renders any period, `CONVENTIONS` in `balance.ts`, migration 27 → 28.
- **Checked:** lint, full test suite (new `tests/app/resultsPeriod.test.ts` and `tests/sim/migrateV27.test.ts`; the convention acceptance test retimed) and build clean. Determinism snapshot `1257044853cb38` → `12f03e8e195ddc` (intended: conventions announce and close on different weeks). Phone check at 390×844: the Settings control with four options and a monthly report.
- **Docs:** SIMULATION §2 and §20.8, CONTENT §19, SCREENS §17, §21 and §26, DATA_MODEL settings and §12, DESIGN §5.12, pillars and decision log.

### 2026-10-26 — Fewer offices, more buildings (v0.11.4, schema v27)
- **Owner's ask:** fewer office spaces (you only need a handful), more rental properties, with the high-value ones in the major cities.
- **What changes.** Each city now lists **2 / 2 / 3 / 4** offices for lease (S / M / L / XL) instead of 3 / 5 / 7 / 9. Property buildings go up to **6 / 9 / 12 / 15** per city instead of 4 / 6 / 8 / 10, and their size now depends on the city: up to 5,000 m² in a small city, 16,000 m² (about 20 storeys) in New York or London. Towers over 5,000 m² only stand in the financial, downtown and waterfront districts; buildings elsewhere stay low-rise. Rent per m² was already higher in the big cities, so the biggest values now sit there.
- **Your save (schema v27):** every office you lease stays. Spare "For lease" listings are trimmed down to the new count (lowest numbers kept). Each city you've visited gains new buildings for sale from its own map stream, so nothing already on the map moves; the extra buildings show up at the city's next listings refresh (every 4 weeks).
- **Code:** `OFFICE_LISTINGS.countBySize`, `REAL_ESTATE.buildingsPerCity`, `sqmRangeBySize` and `lowRiseMaxSqm` in `balance.ts`; `listingsByDistrict` (largest remainder) in `hqSites.ts`; `investmentSites.ts` sizes by city and tops up an existing city; migration 26 → 27.
- **Checked:** lint, full test suite (new `tests/sim/migrateV26.test.ts`) and build clean. Determinism snapshot updated to `1257044853cb38` (new games place agencies and buildings differently). The layout-1 digests fixture was regenerated; a side check confirmed that old saves keep every lot and every non-property site exactly where it was.
- **Docs:** SIMULATION §16.1 and §21.5, CONTENT §16, DATA_MODEL §12, DESIGN decision log.

### 2026-10-26 — Risk appetite moves to the Finance floor (v0.11.3)
- **Owner's ask:** move risk appetite to the Finance floor.
- **What changes.** The risk appetite card (the 1–5 dial, its effect on loans and defaults, and the line saying when your CRO or CFO is steering it) now sits on the HQ **Finance** floor, under the capital ratio and liquidity cards, because it is mostly a capital lever. The Products floor no longer shows it. The "How to fix this" capital checklist and the Finance and Products floors' first-look tips now point to the Finance floor.
- **Heads-up:** you now need a Finance floor at HQ to change the dial by hand (before, you needed a Products floor). Your current level carries over, and a seated CRO or CFO keeps steering it either way.
- **Saves:** no change. It's the same setting in a different place.
- **Code:** the card and its wording moved to `src/app/hq/finance/` (`RiskAppetite.tsx`, `riskSelectors.ts`, `finance.css`).
- **Checked:** lint, full test suite and build clean. Determinism snapshot unchanged (UI only).
- **Docs:** SCREENS §10 and §24, DATA_MODEL command table, DESIGN decision log.

### 2026-10-26 — Content trim merged (v0.11.2)
- **Owner's ask:** update pull request #2 (the 2026-10-25 content trim, v0.10.4, entry below) and merge it.
- **Brought up to date.** `main` had moved 29 commits and ten save versions since the trim was written. I merged `main` into the branch and kept both sides. The trim's save migration was written as 14 → 15, but `main` already uses 15–25 for other features, so it now runs last as **25 → 26** (schema v26), with the same steps: dealer deals removed, their fees folded into marketing, held foreclosed homes turned to renting, merged funding types retyped, and the Grand Opening Week package renamed Street Team. The old migration test still walks a v14 save all the way up.
- **One change made while merging: Community Sponsors keeps families.** With today's `main`, moving Community Sponsors from families to businesses pulled the 20-city median of first-year loans/deposits from 77.0% to 73.9%, under the 75% floor. Businesses bring deposits but borrow little. Now it reaches **families and businesses**, with the small Branch lift the trim added, so it's still distinct from Direct Mail (retirees and families, no rating lift). That holds 76.2%, and every 20-city checkpoint passes.
- **Leftovers tidied:** the car dealer's first-look tip (added on `main` after the trim) still mentioned dealer financing; it now says the showroom is personal spending.
- **Balance:** seeds 1–20, steady: all checkpoints in range. Seed 42 across all six strategies matches `main`, except one lumpy week on the steady run's first branch (a single −$188k write-off in week 258 that lands in the week-260 four-week average; the weeks around it match `main` to within $500).
- **Determinism:** snapshot `0d0dc26718fc32` → `1d63a8b8c0bfbf` (intended: the trim changes content).
- **Checked:** full suite, lint and build clean.

### 2026-10-26 — The HR floor hires branch managers (v0.11.1)
- **Owner's ask:** let the HR floor auto-hire managers for branches that don't have one, as the COO already does.
- **What changes.** Once you have an HR floor at HQ, any open branch without a manager gets one at the end of the week: HR picks the candidate in that city with the best total skills (the same pick the COO makes) and hires them at their asking salary. It only fills the seat. Unlike the COO, it doesn't switch on the branch's delegations, so you still decide how hands-off each branch is. A branch still being built waits until it opens. It also covers the week after a rival poaches one of your managers.
- **With a COO too:** the COO's Branch operations runs first that week and hires with delegation switched on, so nothing is hired twice.
- **The switch.** The HR floor has a new **Branch managers** card: "Hire managers for empty branches" (on by default) and a count of branches without a manager. Turn it off if you'd rather choose your managers yourself. Without an HR floor nothing changes: you hire from the branch as before.
- **Saves:** schema v25 adds that switch (`people.hrHiring`). Migration 24 → 25 switches it on for existing games, so your next week-end fills any empty branch if you have an HR floor.
- **Code:** `src/sim/hrHiring.ts` (weekly routine, run right after the executives), the `setHrHiring` command, the card in `src/app/hq/HrFloor.tsx`. The COO's routine now shares the same candidate pick.
- **Determinism:** the snapshot moved `00e970fac92bfd` → `0d0dc26718fc32`. That's intended: the scripted game has an HR floor and HR now fills a vacancy in it. The balance run (`--years 10 --seed 42 --strategy steady`) is identical before and after, and all its checkpoints stay in range.
- **Docs:** SIMULATION §16.11 (new) and §6.5, SCREENS §10 (HR floor), DATA_MODEL v25, DESIGN decision log.
- **Checked:** 6 new tests (the hire and pick, no floor / switch off / branch not yet open, the command, the weekly tick with and without a COO, ties, migration). Full suite, lint and build clean.

### 2026-10-26 — Title screen: "Living skyline" (v0.11.0)
- **Owner's ask:** build design pitch 3, the "Living skyline" cover (spec saved as `docs/COVER_SCREEN.md`).
- **What you'll see.** The top half of the title screen is now a real engraved city, drawn by the same renderer as the in-game map and printed in that city's ink, inside a paper panel with the map's frame rules and the city's name as microprint. It drifts slowly left and right. Under it: a caption, the one-line "VAULT STREET" wordmark, the tagline, Continue / New game, a row of Load · Settings · Credits, and a one-line footer with the version and Check for updates. On a computer or tablet it becomes two columns.
- **Returning player:** the city you were last in, with your bank's flags (and the rivals' flags) on the right rooftops, framed so your nearest branch is in view. The caption reads "{your bank} · {city}" with a dot in your brand ink. **New player:** a different city every launch, starting with Saskatoon and going through all 20 storefront cities, with three showcase flags in Vault Blue.
- **How it stays fast.** The menu appears as quickly as before (about 0.3 s on the production build here); the city fades in once it's printed (about 2 s here at iPhone resolution). The printing code is its own download, so it never delays the menu. The city is printed once into one wide picture, then the old renderer is thrown away; the drift is a CSS animation, so nothing redraws while it moves. The picture is capped at 4 million pixels for iPhone memory. If anything goes wrong, the panel just stays blank paper. The menu never waits for it and there's never an error.
- **How it knows your city without opening the save.** Each save's slot card (the small record the Load screen shows) now also remembers your current city, the game seed, that city's street layout, your start city and rival count, and which lots fly your flag. Cities are generated from the seed, so that's enough to rebuild your city's streets exactly. A test checks this against real played games, including a city flown to later and an old-layout save. This record lives on the slot card, not in the game itself, so **no save format change** (still schema v24). Cards saved before this update show your bank's name with a rotating city until your next autosave fills the record in.
- **Settings respected.** Reduced motion (the phone's setting or the in-game one) stops the drift. The drift pauses when the app is in the background. Leaving the title frees the picture; coming back (Exit to title) prints it again with whatever you just built.
- **Code:** `src/app/title/CoverSkyline.tsx` (panel), `coverPrint.ts` (printing, lazy), `coverCity.ts` (pure choices: city, camera, strip size, label; unit-tested), `src/sim/coverMeta.ts` and `coverWorld.ts` (slot card record and rebuild), numbers in `src/config/cover.ts`. The old rosette lockup and corner ornaments are gone.
- **Docs:** SCREENS §1 rewritten, ART_DIRECTION §2.2 "The cover" added, DESIGN decision log line.
- **Determinism:** unchanged; no sim or balance code changed.
- **Checked** in Chrome at 390×844 (DPR 3) for a new player (Saskatoon, then Calgary on relaunch) and a returning player (three flags, Continue resumes, Exit to title rebuilds), system and in-game reduced motion, 1280×800 two columns and a short landscape phone; no console errors, no sideways scroll. New tests: 12 for the cover choices, 4 for the city rebuild, 3 for slot cards. Full suite (798), lint and build clean.

### 2026-10-26 — Tutorial Part 2: guides for the rest of the game (v0.10.21)
- **Owner's ask:** make sure the tutorial covers everything it needs to, even if it has a second part later in the game for new mechanics.
- **What was missing.** The 7-step tutorial taught the first branch well but never touched branch marketing or the bank layer (corporate cash versus deposits, capital), and nothing after opening week was explained at all: HQ, executives, capital trouble, going public, travel, personal wealth, or any of the map places and HQ floors.
- **Part 1 is now 9 steps.** Two new steps after the business loan: **Run a campaign** (Marketing tab, pick any level; skipped if the manager runs marketing) and **Meet the bank** (tap your cash, top left: the guide explains that deposits aren't spendable, corporate cash pays the bills, and capital limits lending; done when you close the Company summary). The closing card now says the guide will be back as the bank grows.
- **Part 2: guides.** The same manager returns, in the same bar with the brass ring, when a mechanic opens up. One at a time, only while you're on the map, and the clock pauses so you can read:
  - **Headquarters** at the third branch (when HQ requirements start): find an office for lease, move in Finance and HR, then what Coverage means.
  - **The executive suite** once you have one: open HQ, hire into an empty seat, then choose the jobs they run.
  - **Capital is slipping** if the capital tier falls to Watch or worse: the Company summary's list of fixes. Ends early if capital recovers.
  - **Going public** when every IPO rule is met: an investment bank's Equity tab and the IPO card. No pressure to list; ends early if you do.
  - **A second city** when the city you're in is well covered and you've never flown: the travel sheet and the departures board.
  - **Your own fortune** once personal cash reaches $250,000 (`GUIDES.wealthCash` in balance.ts): Menu → Personal wealth.
- **Part 2: first-look tips.** The first time you open each HQ floor (9), each map place (rival branch and HQ, central bank, bureau, agency, employer, university, investment bank, startup, property, convention, lobbying firm, airport, vacation home, car dealer, auction house, sports club), Personal wealth, the Ledger, a branch's Finance tab, the M&A tab, a board meeting or an incident, the guide gives one short explanation with a **Got it** button. Moving on also counts as seen. Popup tips sit at the top so they never cover the choices. A finished guide marks the tips it already said (e.g. the executive guide covers the Executive suite tip).
- **Settings → Tutorial** now has Replay tutorial, a **Guides** switch, and **Show the guides again**.
- **Fix while there:** when the guide bar moved to the top of the screen it covered an open panel's Close button. It now sits just under the panel header.
- **How it's built.** Same pieces as Part 1: the words in `src/data/lessons.ts`, a pure step machine in `src/app/tutorial/lessons.ts` (unit-tested), and `lessonController.ts` to run it. The ring finds targets by `data-tutorial` names; map pins now carry `pin-{kind}` (e.g. `pin-office`). Commands `setLesson`, `finishLesson`, `resetLessons`.
- **Saves:** schema v24. Migration 23 → 24 renumbers an old save's tutorial closing card and "finished" (8 → 10, 9 → 11), switches guides on, and skips the guides an older bank has no need for (it already has an HQ, an executive, a listing, a flight, or that floor). So your current game won't be walked through things you've already done; you'll only see a tip the first time you open a place you hadn't opened since this update.
- **Determinism:** the snapshot moved `000acf5c010cae` → `00e970fac92bfd` only for the new save fields (with `settings.guides`, `flags.lessonsDone` and the version number stripped, the old hash comes back exactly). No sim or balance change.
- **Checked** in Chrome at 390×844: Part 1 steps 8–9 and every guide (HQ, executives, IPO, travel, wealth) played through by tapping the ringed targets, plus floor and incident tips; no console errors. 25 tutorial tests (new: steps 8–9, guide triggers and steps, tips, commands, migration); full suite, lint and build clean.

### 2026-10-26 — Changes now reach `main` through pull requests (workflow rule, docs only)
- **Owner's ask:** go back to creating pull requests and auto-merging them when there is no conflict, as a standing rule.
- **Why.** Several sessions often work at once. Pushing straight to `main` kept colliding on the version number and this file, so two features in a row had to be rebased and renumbered (v0.10.15 became v0.10.17, v0.10.18 became v0.10.19).
- **The rule** (CLAUDE.md, "Branches and pull requests", merged as pull request #4):
  1. Every change goes on its own short branch from the latest `main`.
  2. Claude opens a ready (not draft) pull request to `main`. The Deploy workflow builds and tests it.
  3. Claude turns on GitHub auto-merge (merge commit) straight away, so it lands by itself when the checks pass and the branch is deleted. If GitHub refuses, Claude merges it without asking once it is green and conflict-free.
  4. On a conflict, Claude merges `main` into the branch, bumps the version past whatever landed, re-runs lint, tests and build, and pushes. The owner is asked only when both sides changed the same logic.
  5. A red check is fixed on the branch. Nothing red is merged.
- **Repo settings.** GitHub reported auto-merge as off when pull request #4 opened, so it was merged by hand once green. The owner has since switched on "Allow auto-merge". For auto-merge to wait on CI rather than merge at once, `main` also needs a branch protection rule or ruleset requiring the `build` check (Settings → Rules). Head branches are already deleted on merge.
- `docs/DEPLOYMENT.md` notes that every merge to `main` deploys. No code, sim or save change; determinism snapshot unchanged (`000acf5c010cae`).

### 2026-10-26 — The clock can never run under the weekly results (v0.10.20)
- **Owner's ask:** make 100% sure there is no way time runs while the weekly results (The Weekly Ledger) are showing.
- **What was checked.** The game clock moves in exactly one place, the loop in `src/app/loop.ts` (plus the `?debug` fast-forward, which is not reachable in play). Flights, commands and the tutorial never move the clock. The loop already refused to advance a day while any modal, panel or sheet was open, and the HUD's speed buttons sit under the modal's scrim, so the clock was already held. Two soft spots remained and are closed:
  - **Banked time.** Real time that passed while the results were open stayed in the loop's day accumulator, so the first day after Continue could land instantly. Now any hold (modal, panel, sheet, pause, hidden tab) drops the banked fraction of a day, and a modal opening mid-frame drops it too. Closing the results always costs a full day's worth of real time before the next day, at every speed.
  - **Mid-frame re-check.** A long frame at 4× can cover several days; the hold is now checked before every day inside a frame (not only after one), so nothing can slip past a modal that a day's tick just opened.
- **Code.** `frame()` now just measures time and calls `elapse(ms)`, which is exported so tests can drive the loop without timers. `document.hidden` is guarded for non-browser environments. The frame cap is a named constant (`MAX_FRAME_MS`).
- **Tests.** New `tests/app/loop.test.ts` (7 tests): the results open on the first day of the new week and the clock stops there; a minute of real time at 1×, 2× and 4× moves nothing; stepping the week is refused; the speed setting survives; resuming takes a full day of real time before the next day; panels, sheets and a hidden page hold too; a long frame stops within the frame when the week ends. Removing the hold from the loop makes three of them fail (checked), so they guard it.
- **No sim or save change.** Determinism snapshot unchanged (`000acf5c010cae`). Lint, build and the full suite clean.

### 2026-10-26 — Quant Noir: a hyper-modern branding and look (v0.10.19)
- **Owner's ask:** at least one hyper-futuristic, modern branding and look in the style of a quantitative trading firm.
- **House style: Quant Noir.** A sixth style on New Game. The sign is a graphite slab with the bank's name in lower-case, widely spaced sans, a brand-ink pixel before it and a light strip under it; the lamps are recessed light bars in the brand ink with a soft cone of light; the planters are graphite cubes with clipped green spheres; the door is a frameless glass slab with a glowing seam and a keypad; and instead of a cloth flag a slim light blade pulses on the mast (still, with reduced motion). It dresses all six exteriors (`branch/houseStyleQuant.tsx`; the shared sign fitting moved to `signFit.ts`).
- **Exterior: Lattice Pavilion.** A sixth build option: a thin roof slab floating over a box of smoked glass crossed by a diagrid, the seal hanging in the glazing, a slate mezzanine line, and a light wall in solid brand ink beside the door with a ticker of ivory dashes. Quality 5.0 at $340,000, the Deco Tower's tier, so it is a modern alternative rather than a better buy (`branch/facadesFuture.tsx`, CONTENT §7).
- **Logo shapes and inks.** Three plain geometric shapes, Tile (a sharp square), Pebble (a rounded square) and Octagon, make nine (a full 3 × 3 picker). Four sharper inks, Graphite, Circuit Blue, Ultraviolet and Magenta, make twelve (three rows of four); all keep ivory text at 4.5:1 or better.
- **Nothing existing changes.** A game started without a style, and saves from before styles existed, draw from the five original styles only (`SEEDED_HOUSE_STYLE_IDS`), so seed picks, old saves and the determinism snapshot (`000acf5c010cae`, set by the faces change below) are untouched. No save schema change.
- **Checked** Quant Noir on all six fronts and every style on the Lattice Pavilion at 390×844, plus the New Game pickers, with no console errors; 757 tests, lint and build clean.

### 2026-10-26 — More detailed faces and a grouped portrait creator (v0.10.18)
- **Owner's ask:** update the profile picture creator and the faces: same art style, more detail.
- **Faces, redrawn.** Every portrait in the game (founder, managers, candidates, executives, startup and venture CEOs, advisors, review cards) is still an engraved banknote plate, with much more in it:
  - **Eyes** have whites, an inked iris with a pupil and a tiny catchlight, a heavier upper lid with a lash flick, a faint lower lid, and a shadow under the brow on the dark side.
  - **Brows** are little strips of hair strokes, tapering outward.
  - **Nose** has a shaded bridge, wings and nostrils. **Lips** have a cupid's bow, a shaded lower lip and a chin shadow.
  - **Hair** keeps its hatching and gains sparser strand lines over it. **Ears** show the inner curve.
  - The head has extra shade under the jaw and at the temple, the neck a tendon line, and the whole plate sits on ruled lines that get denser toward the frame, like a real banknote vignette.
  - **Attire:** the suit has a knotted, cross-hatched tie, a shaded lapel, buttons, a pocket square and sleeve seams; the blouse soft folds and a pendant; the sweater a cross-knit texture with a shirt collar; the turtleneck fold lines.
  - Tiny plates (the advisor bar, review cards) keep the stronger shapes and drop the fine marks so they stay readable at 28–40 px.
- **Four new parts in the creator**, so you can shape the face itself:
  - **Eyes:** Almond, Round, Hooded, Upturned. **Brows:** Soft arch, Straight, Bold. **Mouth:** Smile, Composed, Grin (teeth showing). **Age:** Fresh, Seasoned (smile lines, a forehead line, faint crow's feet), Veteran (deeper lines, pouches, hollow cheeks, neck lines and silver hair).
  - **Glasses** gains a fourth option, Half-rim.
- **The creator itself** is split into **Face** (head shape, eyes, brows, mouth, age, skin tone) and **Style** (hair, facial hair, glasses, attire), each row shows where you are (e.g. 3/4), the preview is bigger, and a **Shuffle** button deals a random face to start from. Same picker in Settings → Edit founder avatar.
- **How everyone else got a face.** New people don't draw the four new parts from the people RNG: they hash them from the parts they already have (`faceDetail` in `src/sim/people.ts`). That way the candidate pools and everything downstream for every seed are exactly as before, verified by stripping the new fields from the 260-week run and recovering the old hash. The determinism snapshot still moves, `12dd4c303e05ab` → `000acf5c010cae`, only for the new fields, the schema number and the fourth glasses option.
- **Existing saves:** schema v23 (migration 22 → 23) walks the save and gives every face the same hashed detail a new game would; your founder gets the defaults (almond eyes, soft arch, smile, fresh), which is exactly how they drew before.
- **Files:** the face lives in `src/art/portraitFace.ts` (eyes, brows, nose, mouth, age lines) and `src/art/portraitTrim.ts` (ears, glasses); `portraits.ts` assembles, `portraitAttire.ts` dresses.
- **Checked** the Founder step at 390×844 (top, after Shuffle, scrolled to Style) with no console errors, plus 24 seeded faces and every part option rendered at 120 px and 36 px.  757 tests (new: every generated person has detail in range, detail derives from the other parts and varies, migration 20 → 21 keeps the founder and gives everyone else their face; settings command accepts the new parts and still refuses `shade`), lint, typecheck and build clean.
### 2026-10-26 — Colour on the branch fronts (v0.10.17)
- **Owner's ask:** make the exterior of the branches incorporate a little more colour.
- **Material washes.** Every branch front (the hero on the branch panel, the Build branch preview and the New Game style picker) now has a pale second printing under its hatching, the way the map's tint underprint works: terracotta on the Heritage Brick walls, warm limestone on the Classic Columns, the Deco tower and the stone dressings, a cool wash on all the glazing, slate on roof slabs, fascias and the Modern Glass spandrels, verdigris on the Deco setbacks, and leaf green on the planting in every house style's planters. The brand ink joins in on the building itself: the awning stripes of the Plain Storefront, the pediment of the Classic Columns, the canopy of the Modern Glass front and the spandrels and crown of the Deco tower. The Deco sunburst over the door is brass now.
- **Kept it an engraving.** Washes sit at about a third strength (`.art-wash`, 32%; the awning stripes at 50%), always under the ink hatching and outlines, so the fronts still read as banknote plates and the city ink still rules the linework. The six colours are tokens (`--wash-*` in `tokens.css`, listed in ART_DIRECTION §1.1); `Face` takes an optional `wash` and a small `Wash` component lays colour on its own.
- **No sim or save change.** Determinism snapshot unchanged (`000acf5c010cae`).
- **Checked** all 25 house style × exterior pairs at 390×844 with no console errors; 753 tests, lint and build clean.
### 2026-10-26 — No double-tap zoom or text selection on buttons (v0.10.16)
- **Owner's ask:** on the iPhone home-screen app, stop double-tap zooming and stop button text getting highlighted while holding a button down.
- `base.css` now sets `touch-action: manipulation` on the page (this turns off double-tap zoom but keeps pinch zoom for accessibility) plus `user-select: none` and `-webkit-touch-callout: none`, so a long press no longer selects text or opens the iOS copy/look-up menu. Text boxes (names, amounts, save codes) stay selectable so you can still edit and copy them. CSS only.

### 2026-10-25 — Branch counts on Growth cities (v0.10.15)
- **Owner's ask:** show how many branches you already have in each city on the COO's Growth cities list.
- Each city's hint now starts with your count there, e.g. "3 branches. Next: 622 Lantern Road, €320K" (or the reason nothing can be built). Branches being built count; closed ones don't, matching the city coverage check. UI only, no state or save change; SCREENS §10.1 updated.

### 2026-10-25 — Reorder the HQ tabs (v0.10.14)
- **Owner's ask:** be able to reorder the HQ tabs.
- **Tab order.** The Office sheet (the Office button at the top of HQ) gains a **Tab order** card: the floors you have, in the order their tabs run along the bottom bar, each with ▲ ▼ arrows (44 px round buttons) that move it past its neighbour, and a **Reset order** button once anything has moved. Moves skip departments you have no floor for, and a floor you add later slots in where the usual order puts it. Arrows rather than dragging: the tab bar already scrolls sideways under a thumb, so a drag there would fight it.
- **Saved with the game.** `settings.hqTabOrder` (schema v22; migration 21 → 22 sets an empty list, which means the usual order). Two commands, `moveHqTab` and `resetHqTabOrder`; `setSettings` also validates the list (each department at most once). The HQ panel reads the order through one shared helper (`src/sim/hqTabs.ts`), and the tab labels and icons moved to `tabIcons.ts` so the Office sheet can show the same icons.
- **Determinism:** the snapshot moved `1ca6909f9fa30a` → `12dd4c303e05ab` for the new settings field only (verified by stripping it).
- **Checked** the Office sheet at 390×844: moving a floor reorders the bottom tabs at once, Reset restores the usual order, no console errors. New tests: default order, moves skip missing floors and stop at the ends, unbuilt departments keep their place, refusals and reset, setting validation, migration 21 → 22.

### 2026-10-25 — Delegation dials (v0.10.13)
- **Owner's ask:** keep simple delegations as yes/no switches, and give the ones with a target a stepped slider (HR benefits morale 70 / 80 / 90, pay reviews quarterly or annual, brand campaigns' awareness 50 / 60…) with a small tagline under it showing the company impact ("+6% cost, 5 morale").
- **Dials.** A new stepped-slider control (`StepSlider`: a rail with a few named stops, each a 44 px tap target, the chosen one lit in brass) sits under three switches on the executive profiles:
  - COO · **HR benefits → Morale target** 70 / 80 / 90. Tagline: the extra weekly benefits cost, its share of payroll against the 8% budget, and the morale it should reach ("Benefits +$1.2K/wk (3.4% of payroll, budget 8%) · morale 68 → about 80"), noting when the budget stops short.
  - COO · **Pay reviews → Review cadence** Quarterly | Annual, with the pay premium stepper moved under it. Tagline: reviews a year, how far pay can lag the market between reviews (0.8% quarterly, 3% annual, from the 3%-a-year market drift), and what the next review would add to annual pay across executives and managers.
  - CMO · **Brand campaigns → Awareness target** 40 / 50 / 60 / 70%. Tagline: the change in weekly campaign spend and its share of revenue against the 3% budget, how many branch cities get pushed, and the change in new-customer flow once awareness sits at the target.
- **Honest estimates.** The taglines come from `src/sim/execPolicy.ts`, which walks the delegations' own rules (the same benefit-step scoring, the same campaign budget check) on a copy of the state, so what they show is what the switch will do. The benefits routine was refactored to share that step logic without mutating state; its behaviour is unchanged (verified below).
- **State and saves.** `executives.moraleTarget`, `executives.brandTarget` and `executives.payReviewCadence` (schema v21; migration 20 → 21 sets 70, 50% and quarterly, exactly what the switches always did). Three new commands set them, accepting only the dial's stops. The CMO's branch guidance band now sits around the dialled target too. `PAY_REVIEW.everyWeeks` became `PAY_REVIEW.cadences` (13 / 52 weeks) with `defaultCadence`.
- **Copy.** The HR benefits, Pay reviews, Brand campaigns and CMO guidance descriptions now refer to "your target" and "as often as you choose"; the manager card's "Your COO reviews this pay once a quarter" follows the cadence.
- **Housekeeping.** Prettier reflowed nine one-line `shape=` props from the logo-shape commit that had slipped past the formatter; no code change.
- **Determinism:** the snapshot moved `0c8122394b4893` → `1ca6909f9fa30a` for the three new state fields only; stripping them from the final state reproduces the old hash, so the benefits refactor changed nothing.
- **Checked** the COO and CMO sheets at 390×844: stops are 44×62 px, taps change the stored targets, taglines update per stop, no console errors. New tests: dial commands accept only the stops, defaults, the routines read the dials (benefits, brand, 13- vs 52-week reviews), estimates are pure and move the right way, migration 20 → 21.

### 2026-10-25 — Logo shapes on the start page (v0.10.12)
- **Owner's ask:** different logo shapes for the bank on the start page.
- **Logo shape.** Step 1 of New Game has a new **Logo shape** row between the monogram and the brand ink: six chips, each a small medallion in that shape with your monogram and ink, so you see the choice before you make it. The shapes are **Coin** (the classic round medallion), **Shield**, **Lozenge** (a diamond), **Hexagon**, **Plaque** (a square with cut corners) and **Rosette** (a scalloped wax seal). The big preview at the top and the confirm step use it.
- **One outline everywhere.** A single function (`src/art/logoShapes.ts`) draws the outline, so the medallion in the top bar and on every panel, the seal on each branch front, the plaque over the counter inside, the mark over an owned building's door and your own stock card all share the shape. Map pins keep their crest, and rivals keep the round medallion; a branch still converting from a rival wears the old round seal until it is done.
- **Existing saves:** schema v20 (migration 19 → 20) sets `round`, so an older bank looks exactly as it did. The slot cards record the shape too.
- **Stronger hiring pools (owner's ask: slightly more very good candidates).** Branch manager skills now roll from normal(62, 16) instead of normal(60, 15) (MANAGER_SKILL), so about one candidate skill in eight is 80+ rather than one in eleven, with the share of weak rolls about the same. Executive skills roll in 35–93 instead of 35–90 (EXECUTIVES.skillRange), so about one in five is 80+ rather than one in six. The graduate program bonus and the clamps are unchanged.
- **Balance:** the 20-seed 5-year steady panel and all four 10-year strategies on seed 42 stay in range. The determinism snapshot moved twice: `0c2a99c12fc3fb` → `1bdfb320d06bb3` for the new `meta.logoShape` field (verified by stripping it), then → `0c8122394b4893` for the manager skill change, which is intended.
- **Checked** all six shapes on the New Game step and on a branch's front and Inside views at 390×844, with no console errors. 738 tests (new: shape stored, round default, migration 19 → 20, every outline closes), lint, typecheck and build clean.

### 2026-10-25 — House styles for branch fronts, cheaper rerolls (v0.10.11)
- **Owner's asks:** make staff rerolls 25% cheaper per reroll; do the building exterior too, stylized per company, with the style chosen at the start of the game.
- **Rerolls:** the first paid reroll now costs 7.5% of the role's market pay instead of 10%, so every reroll is 25% cheaper (a Calgary manager about $5,300 then $10,600; a first executive about $13,200). It still doubles until the free 4-weekly list.
- **House style.** Step 1 of New Game has a new **House style** choice under the brand ink, with a live storefront showing your name and colours:
  - **Old Exchange:** gilt letters on a dark fascia, carriage lanterns, box trees, a brand-ink panelled door.
  - **Jazz Age:** a stepped sign in capitals with chevrons, globe lamps, tall urns, a glazed door with brass bands and a sunburst, a swallowtail flag.
  - **Clean Line:** slim lower-case letters with a brand-ink tile, light bars, a trough of grasses, a glass door, a hanging banner.
  - **Market Street:** a rounded painted sign, hanging lanterns that sway, pots of flowers, a brand-ink door with a wreath, a pennant.
  - **Civic Stone:** capitals cut into a stone band, sconces (lamp standards on the Classic Columns steps), classical urns, a dark bronze door.
  - It dresses all five exterior options. Your full bank name is on every branch's sign, so your branches look like yours and nobody else's.
- **Livelier fronts:** two passers-by stroll the pavement and the flag stirs. Motion stops with reduced motion.
- **Existing saves:** schema v19 (migration 18 → 19) picks a style from the game's seed. Quick Start does the same.
- **Balance:** no change. The determinism snapshot moved `03b9402390e27e` → `0c2a99c12fc3fb` only because the save gained `meta.houseStyle`; with it removed the hash matches exactly.
- **Checked** every style on every exterior at 390×844 and the New Game step, with no console errors. 734 tests (new: style stored, seed default, migration 18 → 19), lint, typecheck and build clean.

### 2026-10-25 — Livelier HQ floors and a branch Inside view (v0.10.10)
- **Owner's ask:** upgrade the office and branch interior art: same style, more alive, higher quality.
- **HQ floors, redrawn.** Same engraved isometric look, much more in the room:
  - A plank floor (carpet in the Executive suite), skirting and cornice, wall tops inked like an architect's cut, windows that throw pale daylight across the floor, a clock and a door.
  - Workers sit at glowing screens with their own hairstyles and desk clutter, still tinted by team mood, with empty desks dashed.
  - Each department furnishes its own floor. Finance has cabinets and certificates, HR a water cooler and pinboard, Products a whiteboard, Treasury and IT a live ticker (IT adds blinking storage bays), Marketing posters and an easel, Risk a safe and a chart, and the Executive suite books, a sofa, a painting and a huddle table.
  - Busy floors have someone walking the aisle with a folder and two colleagues chatting at the back.
- **New: a branch Inside view.** An "Inside" pill on the branch picture switches to the banking hall, drawn from what you built:
  - the teller line's own shape (glazed counter, express counter, pods or concierge desks)
  - the lobby's floor and its glass advisor offices
  - the vault door in its style next to a safe-deposit wall
  - the ATMs, and your monogram over the counter
  - It fills with your real staff (tellers, then advisors, then a greeter), tinted by morale, and a queue as long as the wait, with someone always walking in. During fit-out there's a ladder and boxes.
  - The build screen has the same switch, so you can see the hall your parts make before you pay.
- **Motion is gentle** (breathing, typing, flickering screens, swaying plants, a turning clock hand) and switches off with reduced motion, from the phone or the in-game setting.
- **How it's built:** a shared isometric kit in `src/app/components/` (`isoKit`, `isoRoom`, `isoPeople`, `isoProps`, `isoWall`, `interior.css`) used by the HQ floor (`hq/OfficeInterior.tsx`, `hq/officeDecor.tsx`) and the branch hall (`branch/BranchInterior.tsx`, `interiorParts.tsx`, `interiorWall.tsx`, `BranchHero.tsx`). Art only: no game state, save or balance change.
- **Checked** at 390×844 for every department and five branch fit-outs, plus fit-out and the build preview, with no console errors. 731 tests, lint, typecheck and build clean.

### 2026-10-25 — Branch guidance from the COO, CMO and CPO (v0.10.9)
- **Owner's ask:** give the other C-suite seats a branch guidance delegation where it fits how they work, so managers stay independent and their skill still matters, but they get helpful steering from above.
- **COO, Branch guidance: staffing.** Every 4 weeks it looks at staff morale in branches whose manager runs staffing. Below 65 it tells managers to pay up to 6% more and staff up to 15% more; above 82 it lets them trim. The manager's People skill still sets their base wage.
- **CMO, Branch guidance: marketing.** It watches brand awareness in the cities where managers run marketing. Under 40% it pushes them to value campaigns up to 60% more, so they buy more of them; above 60% they ease off. Managers still pick which campaigns pay.
- **CPO, Branch guidance: lineup.** It watches the products rating where managers run products. Under 3★ it has them cut fees (up to 9%) and carry more products; at 4★ or better they charge a little more. Product skill still decides how close each manager prices.
- **The CTO gets none.** Digital projects are HQ work with no branch decision to steer.
- **Each profile shows what its executive is telling managers right now**, like the CFO's and CRO's note already did.
- **Tried in a live game:** a year with one delegated branch, switches on vs off. Morale ended at 40 vs 33, revenue about 3% higher, and the balance sheet stayed balanced throughout.
- **Existing saves:** schema v18 (migration 17 → 18). Executives already in a seat start with the new switch off, so nothing changes until you turn it on. New hires come with it on.
- **Balance:** the 10-year runs (steady, aggressive and turtle) stay inside every target; those scripted runs don't hire executives. The determinism snapshot moved `06e4a3cf5f24d3` → `03b9402390e27e` only because the save gained the new fields; with them removed the hash matches the old one exactly.
- **Tests:** 731 (each new part moving up and down with its reading and changing the manager's wages, prices or campaign value; switching off; no reading with no delegated branch; migration 17 → 18).

### 2026-10-25 — Quarterly pay reviews (v0.10.8)
- **Owner's ask:** the COO's Pay reviews should run every quarter, not once a year.
- **What changed.** `PAY_REVIEW.everyWeeks` is now 13 (was 52). With the switch on, every executive and branch manager is reset to market pay plus your premium four times a year, so pay tracks the market more closely and rarely drifts into the "underpaid" poaching zone. It still also runs at once when you switch it on or change the premium. The wording on the COO card, the pay policy note and the manager card now says "once a quarter".
- **Existing saves:** no shape change, so no migration; the next review comes 13 weeks after the last one.
- **Balance:** the 10-year steady run stays inside every target. Determinism snapshot unchanged (the scripted run doesn't use Pay reviews).
- **Tests:** 726 pass. Lint, typecheck and build clean.

### 2026-10-25 — Pay to reroll manager and executive candidates (v0.10.7)
- **Owner's ask:** a paid reroll for branch manager and C-suite applications.
- **How it works.** Both hire sheets end with a "New candidates · $fee" button. A recruiter deals a fresh list for 10% of the role's market pay (about $7,100 for a Calgary manager, about $17,600 for a first executive). Each further reroll before the free refresh doubles the fee. The free list every 4 weeks still comes on time and resets the fee. Executive rerolls only touch the seat you're hiring for.
- **What changed.** Closing the manager sheet no longer deals a free new list, since that would make the paid button pointless. The tutorial guide still stays on the list until your first manager.
- **Where the money goes.** Manager fees count as manager pay and executive fees as executive pay on the income statement.
- **Existing saves:** schema v17 (migration 16 → 17) adds the reroll counts, starting at zero.
- **Balance:** no change. The determinism snapshot moved `18e729fd965135` → `06e4a3cf5f24d3` only because two empty fields joined the save; with them removed the hash matches the old one exactly.
- **Tests:** 726 (paid manager reroll with the guide kept, doubling, reset and not-enough-cash; executive reroll touching one seat only; migration 16 → 17). Lint, typecheck and build clean. Clicked both sheets at 390×844 with no console errors.

### 2026-10-25 — Moscow and St Petersburg (v0.10.6)
- **Owner's ask:** add Moscow as a start city and a city in general, with a huge, high-density urban presence; add St Petersburg too.
- **A new country, Russia.** Its central bank is the Bank of Russia, at 6% (higher than anywhere else; neutral 5%). Savers earn more and loans pay more there. The ruble is the most volatile currency at the investment banks. Five original rival banks are based there (Volga State Bank and Birchcrest Bank, both listed, plus Komet, Ambermark Private and Neva Savings Union). There's also a lobbying firm, an auction house (Sokolov & Lind), a stock exchange, an ice hockey league and political parties for the Ledger.
- **Moscow** is an extra-large city (the biggest grid, 84 tiles), with a river, a big park, cream-stone blocks and a new landmark: a stepped stone tower with a needle spire. **St Petersburg** is a large canal city with a church of onion domes. Both show under the **Europe** tab on New Game, with low wages and modest rents.
- **"High density" is a real mechanic.** Cities have a new `density` setting (default 1). Moscow is 1.35 and St Petersburg 1.15: every storefront sees that much more foot traffic, the city's pool of possible customers is that much bigger, and the advice for how many branches a city supports rises with it (Moscow about 16, Tokyo 12).
- **Why Russia's inflation target is 2%, not the real 4%.** The game's economy model centres every country's inflation near 2%. With a 4% target the central bank kept cutting to the floor, which made loans boom past deposits. At 2% the rate holds around 6–7.5%.
- **Keeping old worlds the same.** Russia rolls its economy and currency from its own random streams. Adding it doesn't change when Canada or the US hit recessions in existing seeds (the first try did, and a 10-year test run lost its recession).
- **Existing saves:** schema v16 (migration 15 → 16) adds Russia's economy and currency. You can fly to Moscow and St Petersburg from any save.
- **Balance:** the 10-year runs (steady, aggressive and turtle; seed 42, Calgary) stay inside every target. Starting in Moscow lands inside the first-branch bands, with revenue a little above them thanks to the high rates. St Petersburg runs lean, like Saskatoon and Montréal. The determinism snapshot moved `1744ec22a99c2a` → `18e729fd965135` (Russia joins the news, currency and rival rolls).
- **Tests:** 724 (new: a Moscow start with Russian rivals and denser lots, a year in Moscow with balanced books, flying to St Petersburg, Russia's own streams and migration 15 → 16). Lint, typecheck and build clean. Checked both maps at 390×844 with no console errors.

### 2026-10-25 — CFO + CRO branch guidance, COO pay reviews, managers can be poached (v0.10.5)
- **Owner's asks:** (A) let the CFO and CRO jointly change how branch managers handle products and risk; (B) a C-suite toggle that pays executives and branch managers market ± a percentage you set, rising every year, so they're harder to poach.
- **A. Branch guidance.** The CFO and the CRO each have a new switch, "Branch guidance: funding" and "Branch guidance: lending". Every 4 weeks the CFO nudges the deposit rates of managers you've delegated "Products & rates" to: up when liquidity is under target, down when it's well above. The CRO nudges their loan rates and Loan Desk approvals: dearer and stricter when capital is under 12% or losses run high, a little looser when both are healthy. Steps are 0.10 pp; deposits never go above the funding cost and loans never below it. Their profiles show the guidance in force. With a switch off, that half goes back to neutral.
- **B. Pay reviews.** The COO has a new "Pay reviews" switch and a **Pay premium over market** stepper (−10% to +30%, default +5%). Once a year, and right away when you switch it on or change the premium, every executive and branch manager is set to market pay plus the premium. Manager market pay now rises 3% a year with their time at the bank, so fixed pay drifts behind.
- **Poaching.** To make pay matter, rival banks can now poach branch managers: rarely at market pay, three times as often under 90% of market, half as often at 110% or more. You get a toast, the branch's delegations come back to you, and the COO's Branch operations (if on) hires a replacement. Executives paid 110%+ of market are now half as likely to resign. The manager card shows market pay and whether they're underpaid.
- **Existing saves:** schema v15 (migration 14 → 15). Your current CFO, CRO and COO get the new switches **off**, so nothing changes until you flip them; "Where to look" will count them as switched-off delegations. New hires start with them on.
- **Balance:** the 10-year runs (steady, aggressive, turtle; seed 42) stay inside every target. The balance bot now rehires poached managers, as an owner would. The determinism snapshot moved `009a66bf5840b5` → `1744ec22a99c2a` (new fields and manager poaching).
- **Tests:** 717 (guidance steps, caps and reset; prices and approvals move; migration 14 → 15; market pay and tenure; poaching odds and hand-back; pay reviews and the premium range; the well-paid resignation factor). Lint, typecheck and build clean. Checked at 390×844: the COO's premium stepper, the CRO's guidance readout and an underpaid manager's card, with no console errors.

### 2026-10-25 — Developer payment, bigger starting cash, real currency conversion (v0.10.4)
- **Owner's asks:** (A) a $10,000,000 payment in a developer settings toggle; (B) raise the starting cash a little; (C) make the currencies worth the same as each other instead of 1:1.
- **A. Developer tools.** Settings has a new **Developer** section. Switch on "Developer tools" (remembered on this device only, not in your save) and, inside a game, a button adds $10,000,000 to company cash. It counts as money the owner put in (paid-in capital), so the books still balance and no shares are issued. Command: `devPayment` in `src/sim/commands/dev.ts`; amount `DEV_PAYMENT` in `balance.ts`.
- **B. Starting cash** is up about 20%: $600K / **$900K** (default) / $1.2M / $1.5M (was $500K / $750K / $1M / $1.25M). The 10-year balance run still lands inside every target.
- **C. Currencies.** Before, picking ¥ just put a ¥ in front of the same number, so ¥750K was the same as $750K. Now each symbol has a fixed exchange rate ($ 1, C$ 1.35, £ 0.80, € 0.90, ¥ 150) and every amount converts: the starting cash reads $900K, C$1.22M, £720K, €810K or ¥135M, all the same value. This covers the top bar, panels, statements, news, incidents, and anything you type (wages, prices, dividends, offers, currency trades), which is typed in your currency and converted back. Yen shows no cents. The game's own numbers are unchanged; only what you see converts. The rates live in `src/data/settingsOptions.ts`.
- **Save format:** unchanged (no new state). The determinism snapshot moved `0f42b6c195480e` → `009a66bf5840b5` only because of the bigger starting cash: with the old $750K it reproduces the old hash.
- **Tests:** 706 (currency conversion and typed money, the developer payment keeps the books balanced). Lint, typecheck and balance clean. Checked at 390×844 with ¥ selected: the button reads "Add ¥1.50B to company cash", cash went $900K → $10.9M, no console errors.
- **Not converted:** a few plain-sentence refusal messages from commands (e.g. "You need $332,000") still print in dollars.
### 2026-10-25 — Content trim: less overlap, same game (v0.10.4)
- **Owner's asks** (after a content audit for bloat): 1 fix foreclosed homes, 2–3 keep risk appetite on HQ with both CFO and CRO able to move it, 4 and 5 fix the overlapping campaigns and agency package, 6 universities stay, 7 currencies stay, 8 remove the dealer financing screen, 9 merge funding types to four, 10 the consumer loans as I see fit.
- **1. Foreclosed homes lose Hold.** Hold and Rent carried the same 6% cost, and only Rent earned anything, so Hold was never the right choice. The card now offers **Rent / Sell all**, and new pools start renting.
- **2–3. Risk appetite.** It stays one dial on the HQ Products floor. The CRO's switch still tunes it up and down. The CFO's Capital switch now steps it down while capital is weak *even with a CRO seated* (before, the CFO stood aside). The two take turns, 2 weeks apart in the 4-week cycle, so the dial never moves twice in one week; in a capital squeeze it can come down every 2 weeks. The card now says who is steering it ("Your CRO tunes this every 4 weeks, and your CFO steps it down while capital is under 10.5%. You can still set it yourself.").
- **4. Campaigns.** Still ten. Paperless Pledge now lifts the **Products** rating (it repeated Free Lobby Coffee's Branch lift). Community Sponsors now reaches **businesses** with a small Branch lift (it repeated Direct Mail's families). Direct Mail keeps retirees and families. My first try (Direct Mail on retirees only, plus extra new deposits) pulled first-year loans/deposits down to 69.9% across 20 cities, under the 75% floor, so I dropped it.
- **5. Agencies.** Northwind & Pike's two-week package is renamed **Street Team** (was "Grand Opening Week", which read like a new branch's own opening boost). Same price and effect; dropping it would have left that agency with nothing to sell.
- **8. Dealer financing is gone.** The car dealer is just the showroom now. Running deals end when a save loads; the fees they charged move into the marketing line, so past statements keep the same totals.
- **9. Funding types: six to four.** Brokered Deposits merged into **Term Interbank** (26–104 weeks, $2–50M, +0.50%, repayable early) and Senior Bond into **Covered Bond** (3–10 years, $25–500M, +0.85%, still needs mortgage cover). Overnight and the central bank window are unchanged. Existing lots and offers convert on load.
- **10. Line of Credit stays.** On a closer look it is the only revolving credit business customers take, so it isn't a duplicate of Personal Loan or Credit Card. Changing it would only have moved the balance numbers.
- **Not touched:** the audit's item 3 (popups with only an OK button, such as Dividend due, that pause the game). Your reply's "3" read as part of the risk-appetite answer, so I left those popups alone; say the word if you want them turned into toasts.
- **Save format:** schema v15 with migration 14 → 15 when written; renumbered to v26 / 25 → 26 when merged on 2026-10-26 (all of the above, `tests/sim/migrateV14.test.ts`).
- **Determinism snapshot** `0f42b6c195480e` → `05ae9fae13ba53` (intended: rented REO, the campaign retune and the funding mix all change play).
- **Balance:** `npm run balance` (seed 42, all six strategies, 10 years) shows the same warnings as before the change: steady's week-52 income (now 17.1k against $20k, was 1.6k) and aggressive's year-3 assets vs steady. Across seeds 1–20, every first- and second-year band passes (week 52 loans/deposits 75.1%, was 77.6%).
- **Tests:** 704, lint, typecheck and build clean. One test changed meaning: the CFO-capital test's no-CFO bank still fails, but now by insolvency before takeover (the retuned campaigns leave it about $50k shorter of cash, past its credit line), so it accepts either kind of failure. Checked at 390×844 in a browser: the risk appetite card with both executives seated, the dealer's showroom without tabs, the foreclosed homes card with Rent / Sell all. No console errors.
- **Docs:** DESIGN §3.1, §5.11 and seven decision-log entries; SIMULATION §13.6, §17.2, §21.3; CONTENT §8, §11, §12, §14; SCREENS §10, §16, §19; DATA_MODEL v15; ROADMAP Stage 9; ART_DIRECTION pins.

### 2026-10-25 — CFO share sales on their own switch; the build sheet remembers your fit-out (v0.10.3)
- **Owner's asks:** (A) a separate CFO toggle for private offerings and share sales; (B) the build sheet should remember the last branch's parts instead of resetting the vault, lobby and the rest.
- **A. Share sales.** The CFO's old Capital switch did two things: protect the ratio (sell company stocks, trim risk appetite) and sell new shares, which dilutes your stake. They are now two switches. **Capital** keeps the first part. **Share sales** sells new shares when the bank falls to Restricted or Critical (under 8%), sized to get back to 12%: a private placement while you're private, a secondary offering once listed. The CFO never launches your IPO; that stays your decision. Your current CFO keeps doing exactly what they did (Share sales starts matching their Capital switch); new hires start with both on, as every delegation does.
- **B. Last fit-out.** The build sheet now opens with the parts of the last branch you built. Before your first build it still picks the mid build if you can afford it, then basic. The COO's Expansion builds the same fit-out. Only your own builds change it; the COO's don't. Existing saves start from your newest branch's parts.
- **Save format:** schema v14 (`company.lastBuild`, the CFO's `shares` toggle) with migration 13 → 14. The determinism snapshot moved `09b8b0090c6bba` → `0f42b6c195480e` only because of the new fields: removing them reproduces the old hash, so play is unchanged.
- **Tests:** 703 (CFO with Share sales off sells stocks but never shares; the last-build memory; migration 13 → 14). Lint, typecheck and build clean. Checked at 390×844: built a branch with a Fortress Vault, and the next build sheet opened with the same five parts; the CFO's profile shows the four switches. No console errors.
- **Docs:** SIMULATION §17.2 table and §17.4, SCREENS §4, DATA_MODEL v14, DESIGN decision log (two entries).

### 2026-10-25 — Cash and liquidity are easier to keep in hand early (v0.10.2)
- **Owner's note:** "the cash float seems hard to keep under control early game", meaning both the Cash figure in the top bar and the liquidity ratio.
- **What was happening.** A trace of a fresh $750k game: one mid branch leaves $411k and the bank loses money for its first 8 weeks, so cash bottoms at $374k in week 8 and then climbs. A second branch opened in week 2 takes cash to about $0 for six weeks. Nothing on screen said what the bank costs to run each week or how long cash would last. Separately, the liquidity ratio slid from 23% at the end of year one to 14% in year three as loans outgrew deposits: Treasury only defended the 10% minimum, so the ratio sat under the 15% target for years and the only early lever was the one-way transfer, which drains corporate cash.
- **Cash cover.** The bank's running costs a week and the weeks of them cash would pay for now show on the Company screen (a Cash card under the capital meter), and the build sheet shows "Cash after build" and the cover it would leave, in red with a warning line under 8 weeks (`ATTENTION.cashCoverWeeks`). "Where to look" flags cash under 8 weeks of costs as Watch and cash below zero as Urgent. It is the same measure the COO uses for their expansion reserve, now in `src/sim/cashCover.ts`. Building is never blocked by it; you asked to keep paying attention.
- **Liquidity holds its target.** With auto-funding on (the default), Treasury now borrows overnight each week to keep the ratio at your target, within the overnight limit; the central bank window still covers only what the 10% minimum lacks. With auto-funding off nothing is borrowed, as before. The Company screen's liquidity card shows the Treasury gauge's status, any overnight borrowing and whether auto-funding is holding the target. "Where to look" now flags a lending freeze, a ratio under the minimum, or a ratio under target only when auto-funding is off. Cost: a small interest drag (borrowing at about policy + 0.2% to hold reserves earning policy − 0.5%); the steady 10-year balance run stays inside every target, with the same pre-existing week-52 income warning as before.
- **Determinism snapshot** `0c95376ab09fe5` → `09b8b0090c6bba` (the treasury change; intended). No save format change.
- **Tests:** 700 (3 Treasury target tests, 1 attention test, 1 cash-cover test). Lint, typecheck and build clean. Checked at 390×844 in a browser: the Company cash and liquidity cards, the build sheet with 37 weeks of cover and with 7 weeks (red, warning line), and the Watch item at 4 weeks of cover. No console errors.
- **Docs:** SIMULATION §13.5, SCREENS §4 and §24, DESIGN decision log (two entries).

### 2026-10-25 — Sheets scroll properly on iPhone (v0.10.1)
- **Fixed (owner's recording):** on the COO's profile, opened from the HQ Executive floor, scrolling stopped working partway and the sheet's own title disappeared. On iPhone, a sheet opened from inside a screen was being drawn inside that screen's scrolling area. It got clipped under the screen's header and tab bar, and two scroll areas fought over each swipe.
- Every sheet, confirm and popup now opens in a layer of its own at the top of the app, outside any scrolling screen. Their scroll areas also stop at their ends instead of dragging whatever is behind them. Nothing changes in how they look.
- **Code:** `src/app/components/Overlays.tsx` (the layer, mounted last in `App.tsx`); `Sheet` and `Modal` in `Panel.tsx` render through it. CSS drops the deprecated `-webkit-overflow-scrolling` from panel content and adds `overscroll-behavior: contain` to panel, sheet and modal content.
- Checked in a browser at 390×844: the COO sheet mounts in the new layer, its header stays fixed while the content scrolls to the bottom, the HQ screen behind does not move, the Fire confirm stacks on top, and Cancel then Escape close them in order. 695 tests pass, no console errors. The iPhone behaviour itself can only be confirmed on your phone.

### 2026-10-25 — Run the top of the bank (v0.10.0)
- **Done (owner's ask):** four changes so you can run the top of the bank and leave the branches to hired staff.
  1. **COO Expansion.** A new switch on the COO's profile. Each week they may open one branch for you in a city you have marked for growth: the growth city with the most room, the busiest free storefront that isn't on top of one of yours, your usual fit-out (your newest branch's build, else the mid or basic reference build), at most one every 4 weeks, and only while 8 weeks of running costs stay in cash. **Growth cities** sit under the switch: every city you have visited, each with a toggle and an **Open now** button that has the COO build there at once (needing only the cash for the build). Switching Expansion on with nothing marked starts with the cities you already have branches in. You still cannot build where you are not; the COO can, because they travel for you.
  2. **Seats remember their toggles, and hires start with everything on.** No automatic rehiring (owner's call). But every candidate now comes with all delegations on, and when an executive leaves, the seat keeps their toggles for the next hire, so a poaching never silently switches the bank back to manual.
  3. **COO Company troubles.** With it on, the COO settles company and city cases (data breach, card fraud, regulator audit, price war, information notices) the way a trusted branch manager settles branch cases: lowest expected cost, judged in weeks of company revenue, with a little error that shrinks with their Expertise. Bank runs, the emergency rescue and poached executives are marked `yours` and always reach you. The toast says what the COO decided.
  4. **Where to look.** A new card at the top of Menu → Company listing the three things that most need you, worst first (Urgent / Watch / Note), each a tap to the right screen: capital tier, open cases, liquidity under target, expiring loan applications, branches losing money for 4 weeks, ratings under 2.5, understaffing, loan losses over the 1.2% ceiling, morale under 50, branches without a manager, empty executive seats, switched-off delegations, and cities where few people know you. "All clear" when nothing qualifies.
- **Not done (owner's call):** no faster speed or "play to quarter end", and no automatic replacement of poached executives.
- **Code:** `src/sim/execDelegationsGrowth.ts` (expansion plan and routine), `src/sim/attention.ts` (the ranking), `commands/executives.ts` gains `setGrowthCity` and `cooOpenBranch`, `buildBranch` takes `via: 'coo'` for a build away from where you are, `incidents.ts` gains `executiveChoice` and `troublesDelegatedToCoo`. New constants under `EXEC_DELEGATION` (expansion*, troublesError) and `ATTENTION` in balance.ts. UI: `src/app/company/WhereToLook.tsx`, `src/app/executive/GrowthCities.tsx`.
- **Saves:** schema v13 (`executives.remembered`, `growthCities`, `lastExpansionWeek`); migration 12 → 13 adds them and switches waiting candidates' delegations on.
- **Determinism snapshot** updated to `0c95376ab09fe5`: the scripted run never hires an executive, and with the new fields and the schema number removed from the serialized state the old hash `0d4e27c63a2b9f` comes back exactly, so the sim's behaviour is unchanged. Tests: 8 new (seat memory, migration, expansion routine and commands, company troubles, attention ranking).

### 2026-10-25 — The Weekly Ledger (v0.9.8)
- **Done (owner's ask):** the newspaper is now called **The Weekly Ledger**. It already came out once a week (one issue per weekly close, numbered by week, shown in the weekly results and kept under Menu → The Ledger); only the name said Daily. Nothing about its timing changed.
- The rename covers the masthead, the archive screen, the tutorial line, the lobbying warning and every mention in the design docs. Older entries in this log keep the old name as written at the time.
- Checked the masthead at 390×844: it still fits on one line. 683 tests pass and the determinism snapshot is unchanged (the name was never part of saved story text).

### 2026-10-25 — Time passes only on the map (v0.9.7)
- **Fixed (owner's recording):** the clock kept running while a branch, HQ or menu screen was open, so the weekly results and the board meeting popped up on top of whatever you were reading. Now any open panel, sheet (Menu, Layers, Travel) or popup holds the clock. Nothing changes about your speed setting: close the screen and play carries on at the same speed. The incident and board prompts that queue behind the weekly results also wait until you are back on the map.
- On desktop, where panels open as a side drawer over the map, the date pill reads paused while the drawer is open.
- **Code:** one rule, `clockHeld()` in `src/app/store.ts`, read by the loop (`src/app/loop.ts`) and the HUD. New test `tests/app/clockHeld.test.ts`.
- Checked in a browser at 390×844: with a branch panel open for two seconds at 4× the day did not move; it resumed on close. 683 tests pass, no console errors.

### 2026-10-25 — A CFO who steers capital back to safety (v0.9.6)
- **Done (owner's ask):** the CFO has a new **Capital** switch on their profile (Executive floor → tap the CFO). With it on, they watch the capital ratio every week and act when it slips:
  - **Watch or worse (under 10.5%):** sells the stocks the company holds and turns risk appetite down a step every 4 weeks (unless your CRO already runs risk appetite).
  - **Restricted or Critical (under 8%), or equity under $2M:** sells new shares through the cheapest investment bank, just enough to get back to 12% (more if the regulator has added a buffer). While private this is a private placement, so the usual limits apply: 3 rounds, 26 weeks apart, up to 25% each. Once listed it's a secondary offering.
  - Above 10.5% the CFO leaves your capital alone.
- **Checked that it works:** a bank knocked down to 3.5% with the CFO on climbs back to Adequate (about 11%) in roughly 28 weeks and reaches Strong within a year. The same bank without a CFO stalls at 4.6% and is taken over by the regulator. Both are now tests (`tests/sim/cfoCapital.test.ts`).
- **Worth knowing:** a bank in deep trouble is valued low, so one share sale may not be enough on its own. The CFO raises as much as allowed and lets profits and the next round do the rest.
- The "How to fix this" checklist now ends with a tip to seat a CFO and switch on Capital.
- **Code:** `src/sim/execDelegationsCapital.ts` (new), the `capital` delegation in `src/data/executives.ts`, and `cfoTargetCr`/`cfoRaiseStep` in `EXEC_DELEGATION`. Older saves need no migration: existing CFOs simply have the new switch off.
- 681 tests pass and the determinism snapshot is unchanged. Checked the CFO profile at 390×844 with no console errors.

### 2026-10-25 — The capital warning says how to fix it (v0.9.5)
- **Done (owner's ask):** when your capital ratio is low, the game now tells you what to do about it.
  - **The Daily Ledger story** ("Thin cushion at …", "Regulator puts … on watch") now ends with the fixes: sell new shares through an investment bank, sell the stocks the bank holds, or turn risk appetite down.
  - **Company summary and HQ Finance floor:** at Watch, Restricted or Critical, a "How to fix this" checklist appears under the capital meter. It lists four steps in order: sell new shares (Private placement while private, Secondary offering once listed), sell company stocks and startup stakes, lower risk appetite, and hold off on branches, property and dividends. At Critical it adds a red line about the emergency rescue offer.
- **Code:** the wording lives in `src/data/capitalFixes.ts`; the checklist is `src/app/company/CapitalFixes.tsx`; the news story gets a new `{fix}` token in `src/sim/newsWeek.ts`.
- **Checked** at 390×844 with a Critical bank: the checklist shows under the meter with no console errors. New test `tests/sim/capitalFixNews.test.ts`; all 676 tests pass and the determinism snapshot is unchanged.

### 2026-10-25 — Fresh manager candidates on reopen (v0.9.4)
- **Done (owner's ask):** closing the "Hire a manager" sheet without hiring now deals a new set of candidates, so reopening it shows new people. The sheet's footer now says "Not keen on anyone? Close this and reopen it to see new candidates." instead of a countdown.
- **The tutorial guide stays:** until you hire your first manager, the first candidate is your guide (the tutorial says "I'm on the list too"), so they stay on the list and only the other two change.
- **Code:** new command `rerollManagerCandidates` in `src/sim/commands/staff.ts` (deterministic, from the `people` stream). The hire sheet calls it when it closes without a hire.
- **Checked** at 390×844: opened and closed the sheet three times and got new names each time, with the guide kept. Added a test; all 674 tests pass and the determinism snapshot is unchanged.

### 2026-10-25 — Your places in your brand colour (v0.9.3)
- **Done (owner's ask):** everything you own on the map is now drawn in your brand colour, each with its own icon:
  - branches: your crest with your monogram (as before);
  - HQ: your crest with an office icon and the small crown;
  - property you own: your crest with a building icon (was a teal "Owned" tag);
  - vacation homes: your crest with a villa icon (was an "Owned" tag);
  - clubs you own: your crest with a trophy (was the stadium seal with a tick).
  - "Selling" and "Rebuilding" show as a note under the crest. Your places sit on top of other pins and group with your branches at the far zoom.
- **Not changed:** partners (employers, universities, car dealers) keep their own colour with the small brand tick, because you partner with them rather than own them.
- **Code:** `owned` on map pins (`src/app/map/pins.ts`), `pinShape` and `ownedGlyph` in `markers.ts`, and an `icon` option on `Crest`.
- **Checked** at 390×844 with a branch, HQ, property, vacation home and partner in Calgary. No console errors; tests pass.

### 2026-10-25 — Version number 0.9.2
- **Done:** bumped to **v0.9.2** (`package.json`) for the new Check for updates button on the title screen.

### 2026-10-25 — Check for updates button
- **Done (owner's ask):** the title screen has a **Check for updates** button under the version number. It asks the site for a newer version. If there is one, it downloads it and the game reloads into it. If not, a message says "You have the latest version". With no connection it says so.
- **Why:** the home-screen app on iPhone is often resumed rather than reopened, so a new version could wait until you swiped the app away. Now you can pull it in with one tap. It's only on the title screen, where no game is loaded, so nothing can be lost.
- **Code:** `checkForUpdate()` in `src/app/pwa/register.ts`; the button in `src/app/title/TitleScreen.tsx`.
- **Checked** at 390×844: the button fits (44 px tall) with Continue showing, and the page doesn't scroll. With no new version it shows the "latest" message. After a simulated new deploy, it reloaded once into the new version. No console errors; tests and lint pass.

### 2026-10-25 — Version number 0.9.1
- **Done:** bumped to **v0.9.1** (`package.json`) so the title screen shows a new number for the HQ clean-up, calmer map symbols and the new bottom tabs, which had shipped under 0.9.0. Patch bumps (0.9.x) mark polish builds before 1.0.0.

### 2026-10-25 — Bottom tabs easier to use and read
- **Done (owner's ask):** the bottom tab bars on panels (HQ floors, branch, investment bank and the rest) were hard to read and use. On the HQ, the floor you were on could sit off screen with nothing showing the bar scrolled.
  - The current tab now sits in a brass pill with bold brass text, instead of only a thin line above it.
  - The bar scrolls the current tab to the middle whenever you change tab, so it is never hidden.
  - When some tabs are hidden, that side fades out under a chevron (‹ or ›). Tap the chevron to page that way, or swipe as before.
  - Bigger labels and icons (HQ labels 12 → 13 px, icons 22 → 24 px) and taller tabs (56–62 px).
  - The five branch tabs still fit on one screen at 390 px. With Large text, branch labels wrap onto two lines as before.
- **Code:** the bar is now its own component, `src/app/components/PanelTabs.tsx`, used by every Panel. Added `chevronLeft` and `chevronRight` icons.
- **Checked** at 390×844: the HQ on its first, middle and last floors, chevron paging, the branch panel, and Large text. No console errors; all 672 tests pass, lint and types clean.

### 2026-10-25 — HQ and map symbols clean-up
- **Owner's picks (popups):** an icon floor bar and an Office sheet for the HQ; one pin size, words only at close zoom, compact office tags and quieter open-spot dots for the map. Not picked, so not done: tidier executive cards, a shorter HQ illustration, smaller rival crests.
- **HQ:**
  - The cramped row of words at the bottom is now an icon over a short label for each floor, scrolling sideways. Five new icons: ledger (Finance), card (Products), screen (IT), briefcase (Executive) and plus (Add floor).
  - The address, floor list, rent and the Release floor / Release office buttons left the bottom of every floor. They're now in an **Office** sheet from the button in the HQ header. The release confirms work as before.
- **Map:**
  - Crests, round badges, tags and seals now share one footprint (about 28 px), so nothing shouts over the rest. Seals went from 40 to 32 px and crests from 30 × 34 to 26 × 30.
  - Text under pins ("Sale wk 4", "Converting", bank names) and the words on tags ("For lease") show only at close zoom. Office tags are compact glyph tags until then.
  - Open branch spots are small brass dots on the roof; the "$" coin appears at close zoom. They keep their full tap target.
- **Checked** at 390×844 in the browser: HQ floors, the Office sheet and its release confirm, and the map at far, normal and close zoom. No console errors; all 672 tests pass, lint and types clean. Added a `?debug` helper, `__vs.importSave(code)`, to open a saved game code for screenshots.

### 2026-10-25 — Recap no longer see-through when it opens
- **Done:** when the week ended with a panel open, the weekly recap faded in over it and both showed through each other for a moment (the owner's screen recording). The backdrop's fade was fading the recap too. Now only the dark backdrop fades, and every bottom sheet and pop-up slides up as a solid card. Checked at 390×844: no see-through frames, no console errors, all 672 tests pass.

### 2026-10-25 — Version number 0.9.0
- **Done:** the title screen read v0.0.1, left over from Stage 0. It now reads **v0.9.0** (set in `package.json`; the title screen and new saves read it from there). All ten stages are built, so this is the pre-launch build; **1.0.0** is for launch, once the owner's iPhone check and tuning pass are done.
- **Next:** bump the version with each release from here (`npm version <x.y.z> --no-git-tag-version`).

### 2026-10-25 — Audit: everything built, gaps closed
- **Stage / step:** post-launch audit (owner: "make sure everything is built and nothing has been missed … report issues to me before fixing"). Every system in DESIGN §3.1 was already in the game except milestones. The audit found a handful of rule gaps and loose ends, reported them, and the owner chose yes or no on each in popups.
- **Weekly recap holds time:** time already stopped while the recap was open. The HUD now shows that too: the play icon, with no speed, until you tap Continue.
- **Sim fixes (owner said yes):**
  - **Milestones:** 11 goals, from first branch to top of the rich list, on a new Milestones screen in the menu. Each one toasts when you reach it, and the big ones make a Ledger story. Older saves fill in milestones already reached, without news.
  - **Loan Desk rules:**
    - Managers deciding loans by delegation now respect the Critical capital tier and the funding freeze. Before, only the player was stopped.
    - At the Restricted tier, half as many applications arrive.
    - A staffed Risk floor makes every branch's risk estimate sharper.
    - A deciding manager's Ethics shifts their approval line: below 60 they take riskier loans, above it they're stricter.
  - **Insolvency:** the game isn't lost while an undrawn credit line could cover the cash hole.
  - **Rivals:** each rival now has a CFO, COO and CRO under the CEO (shown on their HQ panel). Resignation news can name any of them.
  - **Regional employers:** split into oil sands, iron mine and shale field.
  - **Stadium naming rights:** now makes a Ledger story.
- **Screens (owner said yes):**
  - **Weekly recap:** Revenue and Net income read "Delayed" while the Finance floor is short.
  - **Menu:** Portfolio and Milestones entries.
  - **Wealth:** stock cards have a Trade button.
  - **Storefront:** an area mini-map showing streets, water, parks, rival and own branches, and the competition radius.
  - **M&A:** cards show the same market stats as the Market tab.
  - **Loan Desk strip:** applications this week, approved, declined, approval rate, balance, and loans defaulted last week (count and amount).
  - **Treasury floor:** partnership cards and sliders for the two policies.
  - **IT floor:** a 26-week app-rating trend, yearly breach odds, and a warning when the CTO seat is empty.
  - **HQ:** staff figures on every floor coloured by morale, with outlines for open seats.
  - **Branch Products tab:** the real house-model rosette and a Manage models button.
- **Saves:**
  - Each slot now stores a checksum, so a damaged slot is refused instead of half-loading.
  - When browser storage is full, the message says "Storage full — export your save" and has an Export save button.
  - Key names are unchanged, so every existing save still loads.
- **Clean-up:**
  - Removed stale "later stage" text, the unused placeholder floor and placeholder renderer, and the unused `polish` flag (Stage 10 needs no flag).
  - Fixed the one build warning by splitting the credits link out of the credits screen.
- **Kept as is (owner said no), logged in DESIGN §7:** HUD long-press and plane icon, convention networking as flavour. Also logged: save key names, the 50 ms clock timer, the one-column Ledger on phones, and no credit-bureau tier.
- **Saves:** schema **v12**. Migration 11 → 12 adds desk arrivals, rival benches and the milestone catch-up. See DATA_MODEL §12.
- **Determinism snapshot:** `1bef8d65d74559` → `0d4e27c63a2b9f`. This is an intended change: new rival bench draws, Loan Desk rules, milestones and the snapshot's app rating.
- **Balance:**
  - The 20-seed median panel (`--years 5 --seeds 1-20 --strategy steady`) is all in range. For example, week 52 income is $27.1k/week (target $20–40k) and week 260 income is $40.0k (target $38–70k).
  - Seed 42 over 10 years meets every steady target: 153 branches and $10.2B assets in year 10.
  - Seed 42's single week-52 income reading is $1.6k. It was already below the band before this session ($11.5k), because one city and one week is noisy (a default lands that week). The median is the judge.
- **Checks:**
  - tsc, ESLint, Prettier and all tests pass. New tests: save slots (checksum, damaged slot, storage full), milestones, HQ floor extras, Loan Desk strip, M&A cards and the storefront area map.
  - The build has no warnings.
  - Checked at 390×844: the clock holds on day 7 while the recap is open and the HUD reads paused. Also checked the Milestones and Portfolio panels, the rival bench, and a save and load with checksum. No console errors.
- **Dependencies:** none added.

### 2026-10-25 — Start in any city
- **Stage / step:** post-launch feature (owner: "I'd also like to be able to start in any city").
- **Done:**
  - New Game's city step lists all 18 cities with storefronts (the three regional sites stay travel-only). Region tabs (Canada / U.S. / Europe / Asia-Pacific) keep the list short on a phone; it opens on the chosen city's region.
  - Each card now shows the country (Paris, Frankfurt and Amsterdam say France, Germany and the Netherlands rather than "Eurozone"), and each new city has its own one-line flavour.
  - The intro explains that the start city's country becomes the bank's home: the central bank you borrow from, the taxes you pay and the exchange you list on.
  - Fixed a style clash: the city list's header class (`city-head`) was also styling the New Game city cards and stacking their titles. The city list now uses `citylist-head`.
- **Checks:**
  - New `tests/app/startCities.test.ts` covers every start city: its region tab, flavour line and country name, and that a new game starts at home there.
  - A 10-year steady run from each of the 18 cities finishes without errors. Results differ by city, as they already did between Saskatoon and New York; the balance bands still use Calgary.
  - Checked at 390×844: the region tabs, the London card and a London start with the tutorial, with no console errors.
- **Saves:** no change. `meta.homeCityId` already records the start city.
- **Dependencies:** none added.

### 2026-10-25 — Fewer storefronts, scaled to the competition
- **Stage / step:** post-launch balance (owner: "quality vs quantity: better branches or more of them are two distinct expansion plans, so locations should feel slightly scarce and scale with the number of competitors").
- **Done:**
  - **Lots per city** = a base for the city size plus room for each rival bank (CONTENT §3). With the usual rivals: Saskatoon 20 (was 36), Calgary 32 (was 56), Toronto 44 (was 80), New York 62 (was 110). Fewer rivals means fewer lots, and more rivals means more: Calgary has 23 with 1 rival and 40 with 5.
  - At the start about three times the advised branch count is free, and rivals take more as they grow. Downtown corners often go to rivals first.
  - **Both expansion plans work** (5 years, 3 seeds, after build costs):
    - Calgary: 7 premium branches net $71M; 10 basic net $73M.
    - Toronto: 7 premium net $70M; 10 basic net $74M.
    - Saskatoon: 5 premium net $36M; 10 basic net $40M.
    - Mid builds sit a little ahead as the middle path.
  - The map is cleaner, with fewer open-lot coins.
- **Checks:**
  - tsc, eslint, prettier, 643 tests and the build all pass.
  - Two tests assumed lots that rivals now often hold, so they were adjusted:
    - A partnership test builds on any free lot instead of downtown.
    - A rate test allows 5%, since new deposits that week also earn the hike.
  - **Determinism:** the snapshot changed on purpose, from `1d8a4c9537a73c` to `1bef8d65d74559`.
  - **Balance:**
    - The 20-seed panel is in range, and every strategy passes.
    - Steady seed 42's first branch misses week 52 ($11.5k) and week 260 ($17k) income. That's one city's average lot; the median panel is the judge.
  - **Target change** (SIMULATION §25): week 104 for the first branch is now $85k+ revenue and $33k+ income (was $95k / $38k), because in a tighter city rivals stand closer and year 2 ramps a little slower. From week 156 the band is unchanged.
- **Saves:** cities already on the map keep their lots. Cities you visit for the first time get the new counts.
- **Dependencies:** none added.


### 2026-10-25 — A city tops out at 5–12 branches
- **Stage / step:** post-launch balance (owner request: "most banks don't have 30 branches per city, they have 5–12 or so, depending on city size"). Also logged the owner's call that branch equipment stays fixed after the build.
- **Problem:** every branch brought in its own lot's foot traffic, and a second branch nearby mostly took customers from the city's other banks. In a test, a small city kept paying for about 30 branches and a medium one for about 40.
- **Done:**
  - **One customer pool per city** (SIMULATION §9.2). Each city has a pool of people who might bank with you: 32,000 for a small city, 38,000 medium, 50,000 large, 72,000 extra large. As your branches there fill it up, every branch in that city gets fewer new prospects. A lone first branch hardly notices.
  - **Result** (test: N branches on the best lots, 5 years, 3 seeds). Total profit levels off at about **5 branches in Saskatoon**, **7–9 in Calgary**, **9–12 in Toronto** and **12–15 in New York**. Past that, a new branch adds little or loses money.
  - **You can see it.** The "Available location" panel has a "Your bank in {city}" card ("4 of about 5" branches and a Market reached bar). The advisor warns you when the city is well covered. The city list shows the same line.
  - **Scripted test players** stop at the advised count and fly on. A 10-year steady game now ends with 153 branches spread across 18 cities, where before it had 210 branches in 5 cities. Profit and equity are a little higher.
- **Checks:**
  - tsc, eslint, prettier, 643 tests and the build all pass. New `tests/sim/cityMarket.test.ts`.
  - The recession test now reads loan defaults only while the bank is still in Canada, because it now goes abroad by year 5.
  - **Determinism:** the snapshot changed on purpose, from `078a7f43a079dc` to `1d8a4c9537a73c`.
  - **Balance:**
    - The 20-seed panel is all in range.
    - Turtle, aggressive, stress and nohq pass.
    - Steady seed 42 misses one check: the first branch's week-208 income is $27k (one bad week; weeks 104–156 and 260 are fine at $53k). The median panel is the judge, as before.
  - **Targets changed** (SIMULATION §25): the first branch now levels off once the home city fills, so the higher week-208+ band ($110k revenue / $45k income) became one band from week 104 ($95k+ / $38k+).
  - Screenshot of the storefront panel at 390×844; no console errors.
- **Saves:** no format change. Reach is worked out from your customers, so existing games pick it up. A city that already holds lots of branches will see new customers slow down there.
- **Dependencies:** none added.


### 2026-10-25 — Clearer map icons and a look of its own for every city
- **Stage / step:** post-launch polish (owner request: "unique icon visual clarity, easier to determine what's what" and "each city more unique and detailed", plus "maybe adding some unique colour to the icons")
- **Done:**
  - **Map pins have a shape language.** A shield (crest) is a bank: yours filled with your colour, rivals in theirs, head offices with a small crown. A small "$" coin is an open branch location. A round medallion is a place you deal with. A price tag is something to rent or buy. A larger scalloped seal is a landmark (central bank, airport, stadium).
  - **Every type of place has its own colour.** For example, credit bureaus are teal, marketing agencies vermilion, lobbying firms plum and auction houses red, and so on for all 15 types. The same colour marks that type on the map, in the Layers sheet and in panel headers. Contrast is tested.
  - **Bolder, distinct icons.** Look-alike glyphs were redrawn: the credit bureau is a score dial, the lobbying firm a podium, the convention a lanyard badge, and vacation homes a palm on an island.
  - **Clusters say what's inside.** At the far zoom only similar things group together. A group shows a small stack of the real pins with a count, and open locations shrink to a quiet "$ ×3". The old carpet of identical navy number circles is gone.
  - **Captions and a legend.** Zoom in close and places are labelled ("Credit bureau"), with rival branches showing the bank's name. The Layers sheet opens with a key to the five shapes, and each row shows the pins it toggles.
  - **Every city has its own geography:**
    - **Water:** rivers with arched bridges (London, Paris, Calgary, Saskatoon, Montréal, Frankfurt), New York between two rivers, lakes (Toronto, Chicago, Zürich), harbours (Vancouver, Sydney, Hong Kong), bays (San Francisco, Singapore), Amsterdam's canal rings and Tokyo's islands. Boats and piers sit on open water.
    - **Layout:** each city arranges its districts differently, and New York and Montréal get a big central park.
    - **Streets:** tree-lined avenues and plazas with fountains.
  - **Every city has its own architecture:**
    - **14 local styles,** for example London's brick terraces with chimney stacks, Paris's mansard blocks with dormers, Amsterdam's gabled canal houses, Frankfurt's half-timbered rows and Tokyo's dense small houses and pencil towers. Each style comes with its own suburban houses, towers and trees.
    - **18 signature landmarks,** all generic shapes with no real names: a giant wheel, an iron lattice tower, a tall broadcast tower, a shell-roofed harbour hall, suspension-bridge towers, a red-and-white lattice mast, and more.
    - **A pale second ink per city,** like a banknote's underprint, on roofs, lawns and trees. Parks get paths with a fountain, pond, bandstand or statue.
  - **Your saves are safe.** Cities you've already played keep their exact map, so no branch moves (save format version 11). New games, and cities you first fly to from now on, use the new looks.
- **How it was built:** three engineers in parallel (pins, geography, architecture), merged and checked together.
- **Checks:**
  - tsc, eslint, prettier, 641 tests and the build all pass.
  - Screenshots at 390×844 of all 18 cities and the 3 regional sites show no console errors.
  - **Determinism:** the snapshot changed on purpose, from `18c44acb4c1d33` to `078a7f43a079dc`, because lots sit on the new layouts. Layout-1 maps are checked against fingerprints recorded before the change, and a real v10 save migrates with its cities unchanged.
  - **Balance:** turtle, aggressive and stress pass all targets, and the 20-city median passes every first-branch target. Steady seed 42 passes everything except week-260 first-branch revenue: $151.0k against a $150k ceiling, a slightly lucky single city. Per the earlier decision, the 20-city median is the judge, so no numbers changed.
- **Performance:**
  - Pin updates per frame are unchanged (under 1 ms on average).
  - The richer buildings take about 20–30% longer to paint for New York and London, and about 40% longer for Tokyo's dense houses. Painting is still spread across frames within the 6 ms budget, so panning stays smooth, but a fresh view fills in a little more slowly.
- **Dependencies:** none added.
- **Known issues:**
  - Amsterdam's narrow canals, and Saskatoon's and Frankfurt's rivers, are subtle at the start zoom.
  - The three "glass" cities (Vancouver, Toronto, Hong Kong) share building fabric; only the skyline, water and landmark tell them apart.
  - The Chicago twin-mast tower is the least distinctive landmark at the far zoom, and the Amsterdam station can read as a church.
  - Two neighbouring "For lease" tags can still overlap at zoom 1.
  - Steady seed 42 is $1k over one ceiling (see Balance).
  - Add to Home Screen still needs a test on a real iPhone.

### 2026-10-25 — Stage 10 known issues fixed
- **Stage / step:** 10 — polish after launch
- **Done:**
  - **Updates on iPhone:** a new version no longer waits for a second launch. If you're on the title screen, the game reloads into the new version as soon as it has downloaded. Mid-game, a message says it will load when you quit to the title. Reopening the app from the background also checks for a new version.
  - **Top bar:** play, pause and Menu use the engraved icon set instead of text characters.
  - **HQ:** a new HQ with no floors shows its empty room as the picture at the top.
  - **Wide screens:** with a panel open at 900 px and wider, the top and bottom bars move left to sit beside it, so the date, speed controls and Menu stay visible.
  - **Balance across cities:** I ran 20 different cities. The median city's first branch meets every target. Single cities vary by 30–40% because some maps have weaker "average" lots (seeds 7, 8 and 16) and some stronger (14 and 17). That's the map, not a bug. `npm run balance -- --years 5 --seeds 1-20` now checks the targets against the median city. One band changed, with the reason in SIMULATION §25: a branch's earnings keep growing with its deposits through years 2–3, so the full mature target applies from week 208. Weeks 104–156 now ask for at least $95k revenue and $38k income a week.
- **Checks:**
  - Seed 42 meets every target for steady, turtle, aggressive and stress.
  - The 20-city median meets every first-branch target.
  - The game's own numbers didn't change, so the determinism snapshot is the same (`18c44acb4c1d33`).
- **Dependencies:** none added.
- **Known issues:**
  - Add to Home Screen still needs a test on a real iPhone.
  - Carried over from Stage 9 and earlier (see below).

### 2026-10-25 — Stage 10 built: art, tutorial, sound, PWA, balance
- **Stage / step:** 10 — Art pass, onboarding, polish, launch
- **Done:**
  - **Tutorial:** seven short steps led by your first branch manager: tap a storefront, build a branch, set the savings rate, hire, read the first weekly results, turn on Personal Loans, approve a business loan. A brass ring shows where to tap. You can skip it from the advisor bar and replay it from Settings.
  - **Art pass:**
    - an engraved picture at the top of every building panel;
    - banknote-style portraits for every person;
    - small pictures for products and campaigns;
    - one matching icon set;
    - certificate-style cards with corner rosettes;
    - restyled charts (tap a bar to see its value);
    - a restyled Daily Ledger;
    - weekly results that slide in and land with a "press".
  - **Sound** (off by default; Settings → Sound): coin, paper, stamp and latch sounds.
  - **Credits** screen, opened from the title screen and from Settings.
  - **Install and offline:**
    - you can add the game to your Home Screen, and it opens full screen with its own icon;
    - after the first visit it works offline;
    - updates arrive on the next launch.
  - **Speed:** the title screen loads first and the other screens load in the background. The weekly autosave no longer causes a short freeze.
  - **Accessibility:**
    - better contrast and larger tap targets;
    - labels for screen readers;
    - keyboard focus moves into and out of panels;
    - reduced motion swaps movement for fades;
    - layout fixes at large text sizes.
  - **Balance:** the balance report now checks every scripted strategy (steady, turtle, aggressive, stress) against its own targets. Seed 42 meets all of them.
- **How it was built:** I did the balance pass while three helper agents built the tutorial/sound/credits, the install/offline/speed/accessibility work, and the art pass in parallel. I merged them, fixed the overlaps (the panel header and the loop both changed in two branches), and played it at phone size.
- **Acceptance:**
  - Lighthouse mobile scores on the final build: performance 98, accessibility 100, best practices 100, SEO 100. The target was at least 90.
  - The tutorial took a scripted new player under 5 minutes, reading every line at a slow 180 words a minute (36 taps, no console errors). The target was under 10 minutes.
  - Balance targets are met for all four strategies.
  - 581 tests pass.
- **Determinism snapshot:** unchanged (`18c44acb4c1d33`). The tutorial only adds an optional flag, so saves stay at version 10 and older saves load as they are.
- **Dependencies:** none added. Lighthouse and axe were run with `npx` only and are not in package.json.
- **Next:**
  - The owner's testing and tuning pass.
  - Add the Vault Street card to Kelbo.Website in a separate session in that repo.
  - On iPhone:
    - start a new game and follow the tutorial;
    - turn on Sound in Settings;
    - Share → Add to Home Screen, open it from the icon, then try it in airplane mode.
- **Known issues:** the five listed at launch were fixed the same day (see the entry above). Carried over from Stage 9 and earlier (see below).

### 2026-10-24 — Stage 9 built: personal empire
- **Stage / step:** 9 — Personal empire
- **Done:**
  - **Personal Wealth** (Menu → Personal wealth): your profile and salary, total net worth with its weekly change, a chart (cash, stocks, real estate, other), and every holding with cost and gain. A rich list chip opens the full list of 50 fortunes; you're ranked each year end.
  - **Vacation homes** on the map (12, from a $1.6M lake cabin near Saskatoon to a $35M Côte d'Azur villa): make an offer (85–100% of asking), rebuild to raise the value (25% of value, 8 weeks, +20%), sell any time. Values follow that country's house prices.
  - **Car dealers** in every medium and large city: buy any of 7 fictional cars (the 1962 classic gains value, the rest lose it). The **Dealer financing** tab signs a 3-year deal ($120k a year, paid by the bank) that brings 25% more car-loan customers to your branches in that city.
  - **Auction houses** (London and New York, Toronto and Chicago, Tokyo and Hong Kong): a sale every 4 weeks with 3–5 lots. Set a maximum bid; the winner pays the clearing price plus 12%. Some lots are fakes: appraise (1% fee, a week) to find out — a fake gets a red FAKE stamp and is worth $0. Appraised genuine pieces can be consigned to the next sale.
  - **Sports clubs** (10, playing at each city's stadium): buy one personally or as the bank. Club, Kit, Squad, Transfers and Finance tabs; a 40-game season; sign and release stars when the transfer window is open. Put your bank on the shirt to raise brand awareness across that country (you give up the outside sponsor's money).
  - **Insider trading:** trading your own bank's shares in the 2 weeks before a quarter-end has a 15% chance of a probe (settle, or fight it 50/50).
  - Saves move to version 10; a real Stage 8 save (with a jet and a New York branch) is kept as a test and loads and plays on.
- **How it was built:** I laid the foundation (save format, data, map buildings, net worth, a club on the bank's books, empty hooks), then three helper agents built homes/cars/wealth/rich list/insider trading, auctions, and sports clubs in parallel. I merged them and played it at phone size: bought a classic car and the Calgary Bighorns, turned on the shirt deal, flew to New York and won an auction lot.
- **Fixed along the way:** an occasional "Hook can only be invoked from render methods" error when map pins updated during a render.
- **Balance:** the scripted players don't buy personal assets, so the balance report is unchanged in kind (books balance; 3 warnings, all known). 540 tests pass, including the three Stage 9 acceptance checks: net worth ties out week after week; a counterfeit can be bought and discovered; kit sponsorship raises brand awareness in that country and nowhere else.
- **Determinism snapshot:** `1563c839eb89fa` → `18c44acb4c1d33`. Intended: new state, the rich list, clubs and auctions now run every week.
- **Dependencies:** none added.
- **Next:** Stage 10 when the owner says go. Owner iPhone check for Stage 9 when convenient: open Personal wealth, buy the Bow Valley Ranch (Calgary) and rebuild it, buy a car, sign dealer financing with an open branch, fly to New York and bid at Marlowe & Finch, buy a club from its stadium pin and put your bank on the shirt.
- **Known issues:**
  - Personal cash can go below zero from upkeep, a personally owned club's losses or an insider fine (flagged on the Wealth screen).
  - The incident modal labels the insider probe with the bank's name and shows "No cost" on both options (the option text gives the fine).
  - At far zoom Toronto's two stadium pins merge into one cluster (tap to split).
  - A consignment added while a sale's lots are on view can repeat an item in that sale.
  - Carried over from Stage 8 and earlier (see below).

### 2026-10-24 — Stage 8 built: multi-city and travel
- **Stage / step:** 8 — Multi-city and travel
- **Done:**
  - **Airports everywhere.** Every city map (and three small regional sites: Fort McMurray, Pilbara, Midland) has an airport pin. The departures board lists every destination nearest first, with distance (km or mi), "New" for places you haven't been, and how many branches you have there. A region filter keeps it one-handed.
  - **Travel is never blocked.** Flights inside the weekly 24,140 km are free. Past that, a one-way ticket ($80k × the city's cost level) comes from your personal cash; if you can't cover it, the bank pays the rest as a travel expense.
  - **Flight animation:** a plane follows a dotted arc across a world map (tap to skip), then the new city loads with a welcome toast. Tap the city pill at the bottom of the map for a Travel sheet: Go to the airport, and Fly now if you own a jet.
  - **New cities are built when you first land**, the same in a given save whenever you arrive: storefronts, rival banks, offices, bureaus, the investment bank, buildings for sale, employers and the university.
  - **Play everywhere at once.** Everything you own in every city runs every week. Each country runs its own economy and central bank, and your branches there earn on that country's rates. The Branches list groups branches by country and opens any of them from anywhere.
  - **HQ prices per country:** with "Apply rates to all branches" on, the Products floor shows a country picker (with that country's central bank rate), because Japan's 0.75% and the US's 4.5% can't share one rate sheet.
  - **HQ brand campaigns** can target any city you've reached; agency packages need you in that agency's city.
  - **Private jet:** buy a Corvid 600 (6,000 km range) or an Albatross 8000 (anywhere) with personal cash; jet flights are free. Upkeep comes from personal cash, and you can sell it.
  - Your start city is your bank's home: its central bank lends to you, taxes you and lists your shares.
  - Saves move to version 9; a real Stage 7 save (listed, HQ prices on, a building, a yen position) is kept as a test, loads, flies and plays on.
- **How it was built:** I laid the foundation (save format, city generation, travel and jet rules, per-country prices, distances), then two helper agents built the airport, flights and jet screens, and the multi-city audit (rivals priced per country, regional employer deals, news, campaigns, strategies). I merged them and played it at phone size: Calgary → New York → London, a branch in each.
- **Fixed along the way:** rivals in two countries now price each country off its own central bank; HQ coverage no longer stalls at 88% with a full building (a second building is leased); a weekly loan scan that slowed big banks is about 7× faster.
- **Balance:** the scripted steady player now moves on to other Canadian cities once Calgary is full, which removes the old 52-branch cap: year 10 ends at 167–223 branches and $7–10B of assets (target 60–200 and $8–40B; slightly outside on two seeds — noted for the tuning pass). Everything before the first flight is unchanged. 477 tests pass, including both Stage 8 acceptance checks: branches in three countries run a year with balanced books, and raising one country's rate moves only that country's branch margins.
- **Determinism snapshot:** `09f58c873bc838` → `1563c839eb89fa`. Intended: new save fields (home city, travel, the travel line).
- **Dependencies:** none added.
- **Next:** Stage 9 (personal empire). Owner iPhone check for Stage 8 when convenient: tap the city pill → Go to the airport, fly free somewhere, fly far enough to pay a fare, open a branch abroad, try the Products floor country picker with Apply-to-all on, and visit Fort McMurray.
- **Known issues:**
  - The CPO's "best bureau model" delegation only looks at bureaus in the city you're standing in.
  - "Fast-track a merger review" is global rather than per country.
  - No Ledger story yet for a first branch in a new country.
  - Toasts can draw over confirm sheets; on desktop the drawer covers the date pill.
  - The world map's continents are deliberately rough.
  - Carried over: a private building can push personal cash below zero (jet upkeep can too); rare startup IPOs; flavour-only networking cards; first-branch checkpoints at weeks 156/260; high ROE.

### 2026-10-24 — Stage 7 built: investments and real estate
- **Stage / step:** 7 — Investments and real estate
- **Done:**
  - **Investment floor** (add it to your HQ): your portfolio for the company or for you personally, with a chart of stocks, startups, buildings, venture debt and currencies, a full list of holdings, and a carousel of startups that are raising money. More analysts find more startups (1 plus 1 per 4 staff, up to 8).
  - **Startups:** 20 to start, more appear over time. Each grows or shrinks every quarter, raises new rounds (up or down), and can fail, be bought out, or list on the stock market. A startup's screen shows its profile, its strengths (pentagon), quarterly results, the two offer lots of the current round (invest as the company or privately), its funding history and shareholders. You can also lend to it (venture debt): up to 10% of its value, repaid weekly over 3 years, and mostly lost if it fails.
  - **Conventions:** a yearly calendar. Each is announced in the Daily Ledger two weeks ahead, appears on the map, and is open for one week with 3–6 startups you can only back there. Calgary's is the Foothills Founders Fair in mid-July.
  - **Real estate:** each city has buildings; some go up for sale every 4 weeks ("For sale" pins). Make an offer as the company or privately. Once you own one, set the rent: higher rent loses tenants, lower rent fills it. The screen shows weekly rent, upkeep, empty-space cost and return (about 9% at 85% full, like the original). Put it up for sale any time.
  - **Foreclosed homes:** homes from defaulted mortgages now follow house prices. On the Company screen, hold them, rent them out, or sell them all at 90% of value.
  - **Lobbying firms:** pay for a campaign to ease your capital requirement for a year, fast-track your next takeover, or kill a pending capital-requirement bill. Each can fail, and each can be exposed in the paper (a fine and a hit to your brand).
  - **Currencies (owner request):** a simple "country up or down" bet on any foreign currency, at any investment bank (Market tab → Currencies), as the company or privately. Currencies move with each country's growth, interest rate and business cycle.
  - **Starting currency (owner request, already live):** choose $, C$, £, € or ¥ when you start a game.
  - Everything the bank owns appears on its balance sheet and counts toward its capital requirement; the bank can't buy startups or buildings while its capital is Restricted or worse. Saves move to version 8; a real Stage 6 save (listed, with foreclosed homes) is kept as a test and loads and plays on.
- **Owner decisions recorded:** you'll be able to travel to any city at any time and run everything everywhere at once (Stage 8): flights inside the weekly allowance are free, longer ones cost a fare, never blocked. Currencies are an investment only; the bank's books stay in one currency.
- **How it was built:** I laid the foundation (save format, map buildings, balance-sheet lines, data tables, empty hooks) and built currencies myself; two helper agents built startups and conventions, and real estate, foreclosed homes and lobbying, in parallel. I merged them, added the capital-tier rule for buildings and the Investment floor's advisor line, and played it all at phone size.
- **Balance:** the scripted strategies don't invest yet, so the balance report is unchanged from Stage 6 (same 4 warnings as before, all pre-existing). 429 tests pass, including both Stage 7 acceptance checks: portfolio values tie out to the balance sheet and capital requirement every week (through rounds, failures, buyouts, listings, purchases, rent changes, sales and all foreclosed-home modes), and the Foothills Founders Fair appears on schedule with startups that can only be bought there, that week.
- **Determinism snapshot:** `08b65f0864d155` → `09f58c873bc838`. Intended: new state (startups, conventions, buildings, currencies) and foreclosed homes now carry costs and follow house prices.
- **Dependencies:** none added.
- **Next:** the owner checks Stage 7 on iPhone: add an Investment floor at HQ and hire a few analysts, open a startup and invest (company or private), try venture debt, buy a "For sale" building and change its rent, open a lobbying firm, try a currency at the investment bank, and watch for the Foothills Founders Fair in July (week 28).
- **Known issues:**
  - A privately owned building whose costs exceed its rent can push personal cash below zero.
  - IPOs of startups are rare (about one per 10 years without your money), because they need $50M of quarterly revenue, as specified.
  - The convention's networking cards are flavour only.
  - Carried over: first-branch checkpoints at weeks 156 and 260, high ROE in the steady run, Calgary's ~52-branch lot cap.

### 2026-10-24 — Stage 6 built: governance and capital markets
- **Stage / step:** 6 — Governance and capital markets
- **Done:**
  - **Investment banks** on the map (chart medallion, Investment Banks layer; Calgary's is Ashgrove Capital). Three tabs:
    - **Market:** 16 listed companies in five sectors plus the listed rival banks, with prices that move each week with the economy, quarterly earnings and dividends, 52-week ranges, P/E and top shareholders, and the "Ledger Composite" index. Trade from the company (corporate cash) or privately (your personal cash).
    - **Equity:** while private, sell up to 25% of the bank to an investment fund (3 rounds, 26 weeks apart) and launch the IPO once you qualify (the checklist shows each rule); it lists at the next quarter-end with a first-day pop. Once public, issue more shares (secondary offering).
    - **M&A:** buy a rival bank. You offer a price per share; next week the regulator checks your capital after the deal and that you'd hold no more than 35% of a city's deposits, then the rival's board accepts or refuses depending on the premium. Failed rivals are sold off cheap for 8 weeks. Bought branches become yours at once (with a manager kept on) and switch to your brand over 8 weeks; on the map they keep the old colours with a progress ring until then.
  - **Your share price:** a private valuation from book value and profitability; once public, a market price that follows earnings, dividends and incidents (a data breach hurts far more than a robbery). The Company screen shows it with your stake, the top shareholders and your personal money.
  - **Executive floor:** hire a COO, CFO, CPO, CMO, CTO and CRO. Each makes their departments stronger (or weaker, if they're not very good) and can run things for you: hiring branch managers, staff benefits, liquidity, dividends proposals, pricing, new products, the underwriting model, brand campaigns, digital projects, risk appetite and Loan Desk decisions. Set their pay, give stock options or shares that vest over 4 years, or fire them. Underpaid executives without unvested shares get poached (you can counter-offer).
  - **Board meeting** once a quarter (the game reminds you): propose a dividend and your own salary; shareholders vote, and outsiders judge whether it's reasonable. While you own most of the bank it always passes. The regulator limits dividends when capital is weak. Your CEO salary ($120k a year to start) and your share of dividends go into your personal cash.
  - New Ledger stories for all of it; saves move to version 7 (a real Stage 5 save is kept as a test and loads and plays on).
- **How it was built:** I laid the foundation (save format, data tables, map buildings, the share register, balance sheet lines, empty hooks), then three helper agents built executives and the board, the stock market and fundraising, and takeovers in parallel. I merged them, wired the Employee Stock Plan's loyalty bonus between two of them, and played the whole thing at phone size.
- **Balance:**
  - Steady now raises money once privately when capital gets tight and lists in years 5–6 (weeks 222, 248 and 261 on seeds 42, 7 and 99), keeping 60% of the bank. The IPO money takes it from 7 to about 44 branches in year 5.
  - Turtle (deposits only) ends year 5 at 27% of steady's equity (target under 40%). Aggressive hits the Restricted tier; stress survives its forced recession without going Critical.
  - 370 tests pass, including the three Stage 6 acceptance checks: an IPO in years 3–6 of a steady run; a public bank's price falls after a data breach and moves with earnings; and after buying a rival the books balance every week while its branches convert in 8 weeks.
- **Determinism snapshot:** `1c47c86155686e` → `08b65f0864d155`. Intended: the new state, the weekly CEO salary, the CTO seat's effect on breach odds and the moving private valuation.
- **Dependencies:** none added.
- **Next:** the owner checks Stage 6 on iPhone: open the investment bank and look through the three tabs, buy a few shares privately, lease an office with an Executive floor and hire someone, hold a board meeting, and (with enough cash) make an offer for a small rival and watch its branches convert.
- **Known issues:**
  - The first-branch checkpoints still read seed 42's recession at week 156 and miss at week 260 (deposits a little high, income $42k vs $45–70k); a cross-seed calibration is open.
  - ROE runs well above the 8–18% target in the steady run (20–60%); it did before Stage 6 too, because a young bank's equity is small next to its branch profits. To look at in a calibration pass.
  - Wealth advice still follows each country's own market return rather than the new index.
  - When the CRO decides Loan Desk applications, branch screens don't say so.
  - Calgary still runs out of locations at about 52 branches (more cities arrive in Stage 8).

### 2026-10-24 — Stage 5 built: competition, macro and news
- **Stage / step:** 5 — Competition, macro and news
- **Done:**
  - **Rivals come alive.** They grow new branches toward a mature size, open new ones on good free locations once they've had a profitable year, and close branches that lose money for half a year. Their books feel the economy: thin-capital banks (disruptors especially) can fail in a deep recession; regulators hold the network for 8 weeks, then other rivals take the branches. Buying a failed network yourself comes with Stage 6.
  - **Price wars.** Lead a city's savings rates (Rates rating 4.0 or better) for 8 weeks and rivals start raising theirs. You get a case asking whether to match.
  - **Rival screens.** Tap a rival branch for its ratings, customer reviews and its rate sheet next to yours (green where you're the better deal, red where not). Rival head offices (Banks layer) show the bank's overview, offer business loans and a line of credit you can actually take; it's company debt, paid from corporate cash.
  - **Every country's economy and central bank** runs now (nine of them), even before you can open there.
  - **The Daily Ledger** is a real weekly paper built from what happened: rate decisions, rival openings and results, your loans and profits, house prices, markets, politics (fictional parties; a passed "capital buffer" really does raise your capital requirements for a year) and fictional sports leagues. Tabs Top / Banking / Business / Markets / Politics / Sports, and an archive of 52 issues under Menu → The Ledger.
  - **Central bank screen:** tap the domed building for the policy rate, last and next meeting, the economy, a yield curve (it inverts before downturns) and, at home, emergency borrowing.
  - **Incidents:** robbery, ATM skimming, data breach, mis-selling, viral complaint, branch flood, card fraud, staff walkout, bank runs, regulator audits and letters, price wars, big defaults, and the emergency rescue offer before a regulator takeover. Each is a case with 2–3 choices and their costs. Branch managers can handle branch cases for you ("Branch troubles"); undecided cases take the worst option after 4 weeks. Waiting cases show as an "N cases" chip under the date and a red dot on the branch pin.
  - **Employers and universities** (Employers / Universities layers): sign a 7-year payroll deal and the staff bring deposits that grow over two years; keep the deal healthy (good host branch, competitive account) or the employer walks. Universities also offer student accounts and a graduate program that sharpens manager candidates and speeds hiring.
  - More review lines (4 per rating and mood); rival branches show reviews too.
  - Saves move to version 6; a real Stage 4 save is kept as a test and loads and plays on.
- **How it was built:** I laid the foundation (save format, map buildings, every country's economy, an event catalog, stubs). Four helper agents then built rivals, the Ledger with the central bank, incidents, and partnerships in parallel; I merged them, joined them up (price wars raise their case; incident press stories reach the paper) and fixed what showed up in play.
- **Balance:**
  - Recessions now hurt loan books: the credit cycle is steeper, so seed 42's year-2/3 recession books 1.6% losses (target 1.2–2.5%) against 0.8–0.9% in good years. New acceptance test.
  - Reserves earn 0.5% below the policy rate (a deposit-facility rate), so a deposits-only bank falls well behind a lender.
  - 259 tests pass, including both Stage 5 acceptance checks: 3 years of Ledger issues with 6–12 stories, correct numbers and no repeated wording for the same subject in back-to-back weeks; and a 10-year run with a recession and clearly higher defaults.
- **Fixed along the way:** event toasts could repeat or go missing because they tracked a position in an event log that drops old weeks; they now remember the last event shown.
- **Determinism snapshot:** `0831e6b2f8796e` → `1c47c86155686e`. Intended: every country simulated, rival AI, news, incidents and the two balance changes above.
- **Dependencies:** none added.
- **Next:** the owner checks Stage 5 on iPhone: watch a few weekly papers (tabs and the archive), tap the central bank dome, a rival branch and a rival head office (try a small loan), sign an employer once you can afford it, and answer an incident.
- **Known issues:**
  - The first-branch checkpoints are tuned on seed 42 only. On seed 42, week 156 now falls just after a recession (revenue about $90k a week against $110–150k), recovering by week 208. Other seeds (7, 99) already missed them in Stage 4 because of weaker starting lots; a cross-seed calibration is open.
  - The deposits-only `turtle` strategy ends year 5 at about 45% of steady's equity (target under 40%); its equity swings with bond values because it holds so many bonds.
  - Steady tops out at about 52 branches in Calgary by year 8 (year-10 target 60–200) because the city runs out of locations; other cities arrive in Stage 8.
  - A payroll deal costs $330k–$920k in Calgary, so it's a mid-game move.
  - Partnership deposits count in company totals but don't credit the host branch's own P&L; the quarterly partnership review isn't built; winning an employer doesn't shrink the rival's books.
  - Rival networks can't be bought yet (Stage 6); executive, dividend and insider incidents wait for Stages 6 and 9.
  - Toasts sit over the bottom of modals.

### 2026-10-24 — Stage 4: Products floor simulation
- **Stage / step:** 4 — HQ and operations depth (Products floor, simulation only; the screens are a separate step)
- **Done:**
  - Product development: pick a type (18 templates from CONTENT §6), a price tier, 4–48 weeks and a weekly budget (from $5,000). The star odds table follows SIMULATION §16.6 and matches the reference numbers (27/42/26/5/0 at the cheapest setting). Each week pays for the progress made; at the end the stars are rolled and a new product appears in the catalog.
  - Developed products work like any other: their own prices, toggles and books at each branch, built from the base product plus the template (e.g. Senior Saver = savings with more retiree interest). They start switched off. Deleting one moves its customers onto the base product.
  - Digital projects (IT floor needed): Mobile App 2.0 lifts the app rating; Instant Decisions makes the house model faster. Each runs once.
  - Underwriting models: buy a credit bureau's package, commission a custom mix hosted by a bureau, or build your own on the Products floor (sliders over five data inputs; Internal History unlocks at 5,000 loans). Switching models blends old into new over two weeks.
  - Company lineup: "Apply rates to all branches" lets HQ set prices and the lineup for every branch.
  - 111 tests (new: odds vs the doc, a development turning into a product that gains customers, digital projects, deleting, custom model maths, the Internal History gate, the switching blend, the company lineup, and a save round-trip with all of it).
- **Determinism snapshot:** unchanged (`08b4ee1bc7e8a3`). The scripted game doesn't use the Products floor, and the new state fields are only written once you use them. The 5-year balance report is identical.
- **Dependencies:** none added.
- **Next:** the Products floor and Credit bureau screens (SCREENS §10, §13).

### 2026-10-24 — Map pins: "$" for open locations, "For lease" for offices
- **Done:** at the owner's request, open branch locations now show a plain "$" coin (a little smaller than branch pins, and smaller still when zoomed out) instead of the "For lease" tag. The "For lease" tag now marks buildings you rent: office buildings, with a small office icon. The list view, the Layers filter ("Available only") and the storefront panel ("Available location") use the same wording. Credit bureaus and agencies keep their icon medallions, and so will investment banks when Stage 6 adds them.
- **Next:** unchanged: the owner's iPhone check of Stage 4.

### 2026-10-24 — Stage 4 built: HQ and operations
- **Stage / step:** 4 — HQ and operations depth
- **Done:**
  - **Offices:** every city has 3–9 office buildings for lease (mostly in the financial district), plus credit bureaus and marketing agencies, all on the map with their own pins and layers. Leasing takes the whole building; each floor holds one department and is fitted out when a team moves in. Floors and whole offices can be released.
  - **Departments:** Finance, HR, Products, Treasury, Marketing, IT and Risk. Each hires toward a target you set, pays a salary you set, and has skill, morale and coverage (staff versus what your bank's size needs).
  - **Founder mode:** with 1–2 branches nothing is required; requirements phase in from 3 to 6 branches. Short departments hurt: HR slows hiring and lowers morale, Risk raises defaults and regulator fines and blurs loan estimates, Treasury makes funding dearer and the market thinner, Marketing weakens every campaign, IT drags the app rating, Products slows developments and raises model costs, and Finance delays your statements.
  - **HR benefits:** nine benefits with costs and effects on morale, hiring, quits, skill growth and reputation.
  - **Products floor:** your house underwriting model with Manage models (sliders that always total 100%), risk appetite, the company product lineup with "Apply rates to all branches", and new product development with the live star-odds table. Developed products are real products at your branches.
  - **Credit bureaus:** buy a bureau's packaged model or commission your own mix there.
  - **Treasury floor:** liquidity gauge and policy, government bonds (they lose value when rates rise), a funding market that refreshes every two weeks, your funding lots (they mature on schedule), and the central bank window.
  - **Marketing floor and agencies:** brand campaigns by city or country, and agency packages.
  - **IT floor:** the app rating and digital projects (Mobile App 2.0, Instant Decisions).
  - **Risk floor:** loss rates by product, model performance, and the quarterly regulator review.
  - Saves move to version 5; your Stage 3 save is kept as a test fixture and loads and plays on.
- **How it was built:** I wrote the foundation (data shape, save migration, offices, departments, coverage and benefits). Two helper agents then built the Products and the Treasury/Marketing/Risk simulation in parallel, and three more built the screens. I reviewed and merged everything and tuned the balance.
- **Balance:** a bank without an HQ was coming out ahead, so per-branch HQ requirements were cut about 40% and the Risk shortfall penalty raised. Now `steady` (which leases its first office at 4 branches) ends year 6 with about $72M equity against `nohq`'s $63M, and `nohq` runs loan losses near 2%. Both steady and stress stay inside their targets apart from the pre-existing 74.9% loans-to-deposits at week 104.
- **Determinism snapshot:** `0acda65581fd17` → `08b4ee1bc7e8a3` (HQ state added; the script leases an office at week 80) → `1ecdcf158cfecb` (risk records and regulator reviews) → `0831e6b2f8796e` (requirement tuning). All intended.
- **Next:** the owner checks Stage 4 on iPhone: lease an office from the Offices layer, add floors, try the Products, Treasury and Marketing floors, and visit the Northscore bureau and the agency in Calgary.
- **Known issues:**
  - HQ coverage refreshes on the weekly tick, so a staffing change shows next week.
  - The app rating keeps no history yet, so IT shows the current rating and its target rather than a trend.
  - Predicted and actual default rates match closely for pooled books (defaults are booked at the expected rate); they drift apart through the credit cycle, Risk shortfalls and Loan Desk loans.
  - The deposits-only `turtle` strategy reaches about 45% of steady's year-5 equity (target under 40%); left for Stage 5 tuning.
  - Executive and Investment floors show "arrives later" cards (Stages 6 and 7).

### 2026-10-24 — Next week button
- **Done:** a ▶| button in the date pill (top right) jumps to the end of the current week, shows the weekly results and pauses, so you can play week by week instead of watching days tick by. It runs through the same simulation steps as normal play, so nothing about the numbers changes. When paused, the pill now shows just the date (the ▶ button already says it's paused).
- **Next:** Stage 4.

### 2026-10-24 — Stage 3 built: the engraved city map
- **Stage / step:** 3 — The city map (Banknote Deco v1)
- **Done:**
  - Street grid and shoreline (`src/sim/cityLayout.ts`): a street every 4th row and column, a wavy shore in water cities. Storefront lots now snap to tiles facing a street. Schema v4 moves older saves' lots onto the grid.
  - The drawable city (`src/art/citygen.ts`): streets, water, parks, filler buildings by district, and four landmarks (central bank, clock tower quad, stadium, airport; scenery for now). Seeded from the save, so a city looks the same every session.
  - The engraved renderer (`src/art/`): city-ink linework, three hatch densities, paper with a guilloche wave and a microprint ring with the city name, water with wave lines, quays and piers, stippled parks with spiral trees, and building styles for all seven districts. Storefronts have glazed ground floors; your branches fly a brand-ink flag and rival branches have striped awnings in their ink.
  - The map view (`src/app/map/`): drag to pan with a fling glide, pinch and double-tap to zoom, wheel zoom on desktop. Pins for your branches, rivals and storefronts for lease open their panels; a drag that starts on a pin pans instead. Zoomed out, pins group into numbered clusters. The Layers sheet (bottom-left button) has All, Branches, a "For lease only" filter and the old list as "List view"; choices are saved.
  - 97 tests (new: street layout and lot snapping, city map generation, projection, chunk maths, painter order, the chunk cache budget, camera, pins, clustering, layers).
- **How it was built:** I wrote the layout, city generator, projection and the renderer contract; two helper agents then built the renderer and the map view in parallel against that contract, and I reviewed, fixed small style slips (all-caps tags, drop shadows) and merged.
- **Performance:** in Chrome at iPhone size with the CPU slowed 4×, panning over painted map costs under 1 ms a frame (3 ms worst); panning fast into unpainted parts of New York (the biggest city) averages 13 ms with a 33 ms worst. Pin updates take 0.1–0.8 ms for 110 pins.
- **Determinism snapshot:** `1b00e5e0304fc5` → `0acda65581fd17`. Intended: lots moved onto street frontage. The balance report stays inside every target.
- **Next:** the owner checks Stage 3 on iPhone: smooth panning in a big city (try New York or Tokyo), every pin tappable, layer toggles staying put, sharp on the retina screen. Stage 2's check can happen in the same session.
- **Known issues:**
  - Tested only in Chrome's phone emulation; WebKit isn't available here, so iPhone Safari is untested (pinch blocking, text-size handling).
  - Fast zoom-out into an unpainted area briefly shows plain paper before the art fills in.
  - Neighbouring "For lease" tags can overlap at zoom 1; the top one wins the tap.
  - The camera doesn't allow for the desktop panel covering the right side of the map.
  - Waterfront buildings are all glass towers (no warehouses yet).

### 2026-10-24 — Stage 2 gaps closed
- **Stage / step:** 2 — Playable loop in plain UI (finishing touches before the owner's check)
- **Done:**
  - Loan Desk counts now live in the game state (schema v3, migration 2 → 3), so "Declined" and the approval rate survive a reload and include decisions your manager makes.
  - Branch history keeps 52 weeks, so the Finance tab's "Year" view is a real year.
  - Typing a price: tapping a rate now shows "3.25" (not "0.0325") and typed numbers are always read as percents; fees show whole money.
  - The advisor bar cycles through every applicable hint on tap (counter shows 1/3 and so on), including a reminder when loan applications are waiting.
  - The capital ratio reads "100%+" with a short explanation while the bank has almost no loans.
  - 55 tests (new: Loan Desk tally and the 2 → 3 migration; rate and ratio formatting).
- **Determinism snapshot:** `1a6f96ddc5855e` → `1b00e5e0304fc5`. Intended: saves now carry the desk tally and up to 52 weeks of branch history. No formula changed; nothing in the sim reads further back than last week's branch P&L.
- **Next:** the owner's Stage 2 check on iPhone (two game years, move a save code Safari → Chrome). Then Stage 3.
- **Known issues:** no hero vignettes, portraits or area mini-map yet (art stages).

### 2026-10-24 — Stage 2 built
- **Stage / step:** 2 — Playable loop in plain UI
- **Done:**
  - Game loop at 1×/2×/4× with pause, weekly auto-pause for results (every week, quarter or off), auto-pause for expiring loan applications, autosave every week, and toasts for branch openings and central bank decisions.
  - Game over: insolvency (4 weeks of negative cash) and regulator takeover (13 weeks below a 4.5% capital ratio), shown as a Daily Ledger front page.
  - HUD (cash, date and speed, city, menu) and the menu sheet.
  - New Game wizard in 5 steps: bank (name, monogram, ink), founder (name, avatar parts), start city, game options (difficulty, 1–5 competitors, starting cash), confirm (seed, start date). Plus a quick start.
  - City list in place of the map: districts → lots with rent, traffic and occupant; rival info sheet.
  - Storefront panel and the build flow (five part pickers, cost summary, Build).
  - Branch panel with all five tabs: Service (reviews, staff, manager, hiring, delegation), Products (lineup with prices, margins and toggles), Loan Desk (applications with rosettes, approve/decline, active loans), Marketing (campaign levels), Finance (statement, chart, rename, close).
  - Weekly results with The Daily Ledger, Company summary (capital meter, statements), Branches list.
  - Saves: autosave plus 3 slots, export/import save codes (copy, share, paste); settings (currency, units, weekly results, speed, auto-pause, reduced motion, text size, founder avatar).
  - Sim additions: `closeBranch`/`closeQuote`, `setSettings`, `setFounderAvatar`, game-over checks, deterministic math.
  - 51 tests. Playwright walkthroughs at 390×844 and 1280×800 with no console errors: wizard → build → 7 weeks at 4× → every tab; save → exit → load round-trips exactly.
- **How it was built:** I wrote the foundation (store, loop, saves, components, HUD), then four helper agents built the screens in parallel, each in its own folder, and I reviewed and merged them.
- **Decisions** (also in DESIGN §7): products show as a vertical list rather than a carousel so every toggle and price is visible on a phone; the product margin ring is revenue kept after funding cost, servicing and expected loss; save storage lives in `src/sim/save/storage.ts` (the only module allowed to touch browser storage).
- **Next:** the owner plays a two-game-year run on iPhone and moves a save code between iPhone Safari and desktop Chrome (Stage 2 acceptance). Then Stage 3, the engraved city map.
- **Known issues (at the time; all but the art fixed in the next entry):**
  - Loan Desk "declined" and "approval rate" were counted by the screen only.
  - Branch history kept 26 weeks.
  - The capital ratio read in the hundreds of percent before any loans existed.
  - No hero vignettes, portraits or area mini-map yet (art stages); the advisor bar didn't cycle hints on tap.
  - Typing into a rate stepper edited the raw value rather than the display value.

### 2026-10-24 — Cross-engine determinism fix
- CI failed the determinism snapshot since Stage 1: `Math.pow` with a fractional exponent returns different bits on Node 24 (CI) than Node 22 (local), and browsers can differ the same way.
- Added `src/sim/detmath.ts` (exp, log, pow, cos, tanh from basic arithmetic), switched the sim to it, and banned the Math versions and `**` in `src/sim` via ESLint. The snapshot now matches on both Node versions; the balance report is unchanged.

### 2026-10-24 — New Game options (Stage 1 addendum)
- **Stage / step:** 1 addendum, before Stage 2
- **Done:**
  - Difficulty (Easy, Normal, Hard, Expert) as its own setting: prospects, rival quality, rival rates and loan default rates scale by level (`DIFFICULTY` in balance.ts).
  - Competitors: 1–5 rival banks per city; rival branch totals scale with the count.
  - Starting cash: $500k, $750k, $1M or $1.25M.
  - Schema v2 with a 1 → 2 migration; `npm run balance` takes `--difficulty`, `--competitors` and `--cash`; 4 new tests (37 total).
- **Decisions:** the owner asked for difficulties, a 1–5 competitor option and a small range of starting cash. Start cities no longer set the difficulty.
- **Balance report:** Normal, 3 competitors and $750k reproduce the old run exactly (the old hash matches once the new fields are stripped); the snapshot changed only because saves now carry the new fields. Year-1 deposits (steady, Calgary): Easy $104M, Normal $95M, Hard $73M, Expert $51M; 1 competitor $125M, 5 competitors $47M.
- **Next:** Stage 2.

### 2026-10-24 — Stage 1 complete
- **Date:** 2026-10-24
- **Stage / step:** 1 — Simulation core (headless)
- **Done:**
  - Content tables in `src/data/` (countries, cities, districts, segments and affinity, products, build options, campaigns, rivals, Loan Desk sectors, names, reviews, bureau models) and every tuning constant in `src/config/balance.ts`.
  - `src/sim/`: seeded sfc32 RNG streams, calendar, `newGame`, city lot generation (a list of lots with district values, no art), macro and the central bank rule for the home country, FTP and market reference prices, rivals as price sheets that follow FTP with deposit beta.
  - Per-branch pipeline in the documented tick order: staff and capacity, awareness and campaigns, ratings and review cards, demand and share, books (deposits, GICs, amortizing loans, revolving credit, wealth, safe boxes, FX), the Loan Desk with individual business loans, and the branch P&L.
  - Company layer: treasury (reserves, bonds with mark-to-market, automatic overnight and window funding, freeze), statements with tax and loss carry-forward, the balance sheet, capital ratio and tiers, quarter-end reports.
  - Delegated managers (staffing, products and rates, marketing, loan approvals).
  - Commands for building, products and prices, staff, wages, campaigns, managers, delegation, risk appetite, Loan Desk decisions and treasury transfers. Each returns `{ ok }` or `{ ok: false, reason }`.
  - Saves: JSON serialize, migrations, required-keys check, checksum, and `VS1:` export codes (lz-string).
  - `npm run balance` with the idle, steady, turtle, aggressive and stress strategies, a yearly table and first-branch checkpoints.
  - 33 tests: RNG, formula worked examples, macro units, commands, the balance identity and cash-flow reconciliation every week, determinism and save round trips.
- **Decisions** (also in DESIGN §7):
  - **Your call:** keep CONTENT's fee levels, so a mature branch earns about $45–70k a week (closer to the original's store economics). SIMULATION §25 targets updated.
  - Calibration: catchment 1.0, prospect rate 0.040, saturation exponent 2.8, gentler price elasticity (PF_RATE_STEP 0.01), smaller deposit, wealth and business-loan sizes, mortgage approval 0.48. Each change is noted where the number lives in the docs.
  - `buildBranch` leases and builds in one step; new branches open with deposits on and other lending off; one rate sheet per rival bank; overnight limit shrinks with the capital tier.
- **Balance report** (seed 42, Calgary, steady, 5 years): every first-branch checkpoint is in range. First branch: $339k to build, income positive from week 8, $38M deposits and 3,624 customers at week 52, loans 76–81% of deposits from week 52 on, $47–63k a week of income from week 104, payback 36 weeks after opening. Company: 3 → 28 branches over five years, capital Watch in years 1–2 then Adequate, NIM 4.0–4.4%, loan losses 0.7–0.9%.
  - Other strategies at year 5: idle $45M deposits, $72M loans (its prices go stale as rates rise); aggressive 36 branches at Watch; stress (recession at week 156) stays Adequate; turtle 47 branches with no loans.
- **Next:** Stage 2 — game loop with speeds and auto-pause, HUD, New Game wizard, a city-list view of lots, storefront and build flows, the five-tab branch panel, weekly results, saves, settings.
- **Known issues:**
  - Company-level targets need the HQ costs of Stage 4: ROE is 55–85% (target 8–18%) because there are no head-office salaries yet.
  - Turtle (no lending) out-expands steady because nothing limits its growth but cash, and its corporate cash dips below zero briefly after a build. Revisit once insolvency (Stage 2) and HQ costs (Stage 4) exist.
  - One city holds 47 free storefronts, so branch counts stop there until more cities open (Stage 8).
  - Results vary a lot between seeds because each seed's "average lot" differs; the targets are checked on seed 42.

### 2026-10-24 — Stage 0 complete
- **Date:** 2026-10-24
- **Stage / step:** 0 — Scaffold and deploy
- **Done:**
  - Added all design docs to the repo (README and CLAUDE.md at the root, the rest in `docs/`).
  - Vite 8 + TypeScript (strict) + Preact + @preact/signals project, ESLint + Prettier, Vitest with sample tests.
  - `tokens.css` with the Banknote Deco palette, type scale and safe-area insets; Bodoni Moda and Public Sans bundled via @fontsource.
  - Title screen: engraved "Vault Street" wordmark over a procedural guilloche rosette (`src/art/guilloche.ts`), disabled New game / Continue, version string, "A Longlight Interactive game".
  - `src/config/balance.ts` with one `FEATURES` flag per roadmap stage.
  - GitHub Actions workflow: lint, test and build on every push and pull request; deploy to Pages on pushes to `main`.
  - Checked at 390×844 and 1280×800 in Chromium, served from a `/VaultStreet/` sub-path: fonts load, no console errors.
- **Decisions** (also in DESIGN §7):
  - Code goes straight to `main` (owner's choice); every push must be green.
  - Toolchain: Preact 10.29 rather than the 3-week-old Preact 11; TypeScript 6.0 because typescript-eslint doesn't support TypeScript 7 yet.
  - An ESLint rule blocks `Math.random`, `Date.now`, `window`, `document` and `localStorage` inside `src/sim/`, enforcing the pure-simulation rule automatically.
- **Doc ambiguities noticed** (none blocking; resolve as each stage arrives):
  - SCREENS §1 lists Continue / New Game / Load / Settings on the title; ROADMAP Stage 0 asks only for disabled New Game / Continue. Stage 0 shows those two; Load and Settings come with saves in Stage 2.
  - DEPLOYMENT's workflow runs only on `main`; it now also runs checks (without deploying) on pull requests.
- **Next:** Stage 1 — headless simulation core.
- **Known issues:** The owner must set Settings → Pages → Source to "GitHub Actions" once, or the deploy job fails.

### Template
- **Date:**
- **Stage / step:**
- **Done:**
- **Decisions** (also add to DESIGN §7):
- **Balance report** (if the sim changed): key numbers vs targets
- **Next:**
- **Known issues:**

---

## Known issues
(none yet)

## Dependency log
| Package | Why | Added |
|---|---|---|
| preact, @preact/signals | UI | Stage 0 |
| @fontsource/bodoni-moda, @fontsource/public-sans | Bundled fonts | Stage 0 |
| lz-string | Save export codes | Stage 1 |
| tsx | Runs `scripts/balance.ts` (dev only) | Stage 1 |
| vite, @preact/preset-vite, typescript, vitest | Build, types and tests (dev only) | Stage 0 |
| eslint, @eslint/js, typescript-eslint, eslint-config-prettier, globals, prettier | Lint and format (dev only) | Stage 0 |
| @types/node | Types for config and scripts (dev only) | Stage 0 |
