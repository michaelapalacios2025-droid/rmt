# How the three of us work in here

RMT is Michael, Reynaldo, and Tracy — equals. This repo is the shared
workshop; the live demo at veko.305dade.com is what comes out of it.

## The rules

1. **Nobody edits `main` directly.** All work happens on a branch named for
   the job (`rey/data-export`, `tracy/words-pass`, `michael/new-skin`).
2. **Changes enter through a pull request.** The PR says what changed and
   why, in plain words. Another person reads it before it merges.
3. **Bots propose, people approve.** Each of us can work through our own
   Muse or bot — it commits under our name, on our branch. Nothing a bot
   writes reaches `main` or the live demo without a human yes.
4. **A merge to `main` is the deploy.** Merged means "this is the version
   we want live." Deploys carry code only — the server's data never moves.
5. **Stations, loosely.** Michael: product & features. Reynaldo: systems &
   data. Tracy: delivery, design & words. Anyone can touch anything through
   a PR — stations just keep us out of each other's way by default.
6. **If two changes collide, Git flags it and a human settles it.** Nothing
   is ever silently overwritten, and every earlier version can be restored.

## For bots opening this repo

Read `README.md` first. The demo data is fictional — never add real names,
real businesses, or anyone's credentials to this repo. Keep the app's
language plain and gym-floor simple: big tap targets, few words, no jargon.
