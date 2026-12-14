# Debarashmi Roy · Design Portfolio

Static site: open `index.html`, or publish it with GitHub Pages.

## Publish on GitHub Pages
1. Create a new repository on GitHub and upload everything in this folder (keep the `assets/` and `js/` folders as they are).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Pages
- `index.html` (home)
- `resume.html`
- Case studies: `ai-interviews.html`, `candidate-onboarding.html`, `test-reporting.html`, `ai-assessment-creation.html`, `access-management-system.html`, `trainer-management-system.html`, `live-chat-experience.html`

## Notes
- `js/dc-lite.js` renders each page's template; React 18 (MIT licence) is included in `js/`.
- Fonts load from Google Fonts.
- To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.
