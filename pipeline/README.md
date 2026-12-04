# fileshare pipeline (local Jenkins)

Job **fileshare** in the local Jenkins (http://127.0.0.1:8080). Nothing triggers it by itself: open the job and press **Build Now**.
It publishes to https://fileshare.nocod.dev. It builds `main` as it is on GitHub, so commit and push first.

| Stage | What it does | If it fails |
|---|---|---|
| Checkout | empties the workspace and checks out `main` | check that `git ls-remote` works for this repo without a prompt |
| Install | `npm ci` |  |
| Test | no tests yet: `smoke.js` starts the server and asks for the page | nothing is deployed |
| Deploy | `gcloud run deploy fileshare --source .` (project `nocode-512210`, `asia-south1`) | the old version stays live |
| Verify | `verify.js`: the live `/api/version` must match the files just built | the deploy ran; look at the Cloud Run revisions |

Needs, on this PC: Node, Git and gcloud on the PATH, and Jenkins running as the Windows user who is signed in to gcloud and GitHub.

Setting up: the job and the Jenkins sign-in task are made by the scripts in `SchoolLearning/pipeline/` (outside this repo).
By hand instead: New Item > Pipeline > "Pipeline script from SCM" > Git, this repo's URL, branch `*/main`, script path `pipeline/Jenkinsfile`.

`pipeline/` is listed in `.gcloudignore`, so it is not uploaded with the app.
