# TheBetCeo Football

The sixth TheBetCeo engine. Today it is only a **price recorder**: it stores the football prices of SportyBet, ESPN (DraftKings) and Cloudbet and the score after 90 minutes.
After eight weeks the numbers say whether the engine itself is worth building. It makes no prediction and places no bet.

- `worker/` the server: puts away what both bookmakers show, every five minutes
- `tools/` the hourly job (one file per game day, results), the weekly report, and one look at the sources
- `index.html` the status page: is it recording, how much is stored, the newest weekly report
- `tests/` run before every deploy

Three secrets are needed under Settings, Secrets and variables, Actions: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDBET_API_KEY`.
Never write a key in a file, a note or a commit: this repository is public.
