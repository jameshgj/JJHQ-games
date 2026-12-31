# Peregrine: who does what, on which model

## James's rule, in his words (sent to this chat on 30 Dec 2026, 15:23 and again, complete, at 15:36)

> HOW MODELS SHOULD WORK (James's rule for all my Claude chats, 30 Dec 2026)
>
> Goal: the right model at the right time, lowest token use, and I shouldn't have to ask or switch anything myself.
>
> ROLES
> - Main chat: stays on the model and effort I've set. It plans, briefs helpers, checks results and talks to me. Don't ask me to change it unless there is truly no other way.
> - Fable is the CEO. Consult it on the approach, on taste or likeness, and on big go/no-go moments. Use a short, fresh brief, not the whole chat. Not for routine work.
> - Sonnet does most of the building: code, scripts, searches, tests.
> - Opus checks the work, and takes over a build when Sonnet can't get there.
> - Haiku does summaries and simple notes.
>
> AT THE START
> Ask Fable for a short table: each step, who builds it and at what effort, who checks it, and what they look at. Save it in the project's notes and follow it without being asked.
>
> WHEN TO STEP UP
> - 1st miss: retry once at the same level, with notes.
> - 2nd miss: raise the effort one notch, or if it's already high, move to a stronger model.
> - 3rd miss: stop and ask me one plain question. No 4th round.
> - Once a step passes, go back down to the cheaper setting.
>
> TOKENS
> - Before a big job, give me a rough token estimate and wait for my yes.
> - Run one helper at a time unless speed really matters.
> - Pause and re-plan if one job passes about 300,000 tokens, or the agreed budget is reached.
> - Keep my replies short. Long chats cost more every time.
>
> STAY ON BRIEF
> - Do the job in the brief and nothing else. If something else looks worth doing, note it for me; don't build it.
> - If the brief is unclear, ask one plain question before spending tokens.
> - Only message me when I have something to do: a result to look at, a question, or a yes you need.

(The first sending, at 15:23, stopped after the heading "STAY ON BRIEF"; he sent the whole rule again at 15:36.)

### His update of 30 Dec 2026, 16:51: helpers in parallel

> UPDATE to HOW MODELS SHOULD WORK (James, 30 Dec 2026): helpers in parallel
>
> This replaces the line "Run one helper at a time unless speed really matters":
>
> - Run helpers in parallel when their jobs don't depend on each other. It costs about the same tokens and finishes sooner.
> - Run one at a time when a job needs another's result first, or when both would change the same files.
> - Check the early job before building much on top of it, so a miss doesn't mean redoing the rest.
> - Final tests run alone, with nothing else loading the machine.
> - Don't have a helper wait by polling. Start it when its inputs exist.

## How it reads for this chat

- The main chat here runs on the model and effort James set, which is the top model. So the consult on approach, taste and go or no-go happens in the main chat itself, and no second top-model helper is started for it.
- The saving this chat can make is in its own steps: each one re-reads a long chat. Routine watching of a long run goes to the cheapest helper, and the main chat keeps to planning, briefing, judging and talking to James.
- When the rule arrived, round 5 was in its last stretch with an Opus builder (at work since the morning) and a Sonnet tester. Both were cut back to what only they could finish and left to end, since starting colder helpers would have cost more. The table holds from the next job on.

## The table (written by the main chat, which is the top model here)

| Step | Builds (model, effort) | Checks | What the checker looks at |
|---|---|---|---|
| 1. James's verdict into a plan; the design; the briefs | main chat | none | his words, `BRIEF.md`, the study in `reference/` |
| 2. Web research and reference pictures | main chat (web reading is only allowed there: command centre rule 8) | none | sources, screenshots |
| 3. Game code and its tests (`game/`, `tests/`) | Sonnet, medium; high for engine, shader, collision and camera work | Opus, medium | the diff, the guards' logs (`tests/README.md` lists the guards), four stills |
| 4. Messy-player checks against `game/TOUCH.md` | Sonnet, medium; never the helper that built the page | main chat | each failing line: is the page wrong or the spec |
| 5. Long runs on the Mac (messy suite, random play, flight scan, frame cost, phone-sized pictures) | a script (`accept5.sh` on the Mac); Haiku, low, watches a long run and sums it up | main chat | the summary, the fails, two pictures |
| 6. Board of stills, clip and clip sheet | Sonnet, low (the scripts exist) | main chat | look, pace and whether it answers his last verdict; a clip is judged as a sheet of frames |
| 7. Go or no-go before a hand-over | main chat | none | steps 3 to 6 against his last verdict |
| 8. Notes, summaries, the memory line | Haiku, low, drafts them | main chat | the diff |
| 9. His private page | main chat (only it holds that tool) | none | a hash compare of the files |

Stepping up, as his rule has it: after a first miss the same helper tries once more with notes; after a second, one notch more effort, or Opus where the effort is already high; after a third, the work stops and James gets one plain question. A step that has passed goes back to the cheaper setting.

Tokens: a big job (a round of building, a new level, a new kind of enemy: anything likely to pass about 300,000 tokens in helpers) gets a rough estimate and his yes first. Helpers run side by side when their jobs do not depend on each other and do not change the same files; the early job is checked before much is built on it; final tests run alone, with nothing else loading the machine (here and on the Mac, which other chats use too); no helper waits by polling. A job that passes about 300,000 tokens, or its agreed budget, is paused and planned again. A helper's token count is read from the usage its report carries. Replies to James stay short.

Stay on brief: a helper does the job in its brief and nothing else, and so does the main chat with James's brief. Anything else that looks worth doing is written under "Noted for James, not built" in `BRIEF.md`. An unclear brief gets one plain question before tokens are spent. James is messaged only when he has something to do: a result to look at, a question, or a yes that is needed.
