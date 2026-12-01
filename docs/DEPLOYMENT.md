# Push to GitHub and deploy on Vercel

Publish only the `landing page task` project folder, not the parent Exams folder or personal documents. No secrets or environment variables are needed.

## 1. Final local check

```powershell
cd "C:\Users\hp\Desktop\Exams\landing page task"
npm ci
npm test
npm run build
npm run preview
```

Open the preview URL, add/edit/delete a fictional subscriber and refresh. Stop the preview with Ctrl+C when done.

## 2. Publish with GitHub Desktop

The project currently has no local Git repository. Initialise it once in PowerShell; everything after this can be done in GitHub Desktop. This command creates only local Git metadata, not a remote repository or deployment.

```powershell
cd "C:\Users\hp\Desktop\Exams\landing page task"
git init
```

1. Open GitHub Desktop and sign in to your account.
2. Choose **File → Add local repository**.
3. Select exactly `C:\Users\hp\Desktop\Exams\landing page task`, then **Add repository**. Do not select the parent Exams folder.
4. Inspect the **Changes** list. It should contain the source, public assets, package files, configuration and project docs. It should exclude `node_modules`, `dist`, `.superdesign`, `.env` and `INTERVIEW_PREP_PRIVATE.md` through .gitignore.
5. In Summary, enter `Build Kern landing page and subscriber dashboard`, then click **Commit to [your branch]**. If GitHub Desktop already created an initial commit, commit only the remaining changes.
6. Click **Publish repository**. Use a repository name such as `kern-assessment`.
7. For straightforward reviewer access, uncheck **Keep this code private**, unless the company specifically requested a private repository. If private, arrange reviewer access.
8. Click **Publish Repository**, then **Repository → View on GitHub**. Confirm package.json and src appear at the repository root.
9. Copy the repository URL for submission. There is no need to create a separate empty repository on the GitHub website first when using Desktop's Publish action.

For later updates: review Changes → write a summary → Commit → Push origin. Vercel will build new commits automatically when the repository integration is enabled.

If Desktop says the path is not a Git repository, confirm that the one-time git init ran inside the exact project folder. Do not accidentally create a new empty project folder and publish that instead.

## 3. Import in Vercel

1. Sign in to Vercel and import your GitHub repository.
2. Framework preset: **Vite**.
3. Root directory: repository root if you pushed this project as its own repository. If you deliberately pushed a larger repository, select the exact app subdirectory.
4. Install command: `npm ci`.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Select a supported Node version **22.12+** (for example Node 24). No environment variables are needed.
8. Deploy and copy the resulting URL.

The included `vercel.json` uses Vercel's documented SPA rewrite so direct dashboard routes return the app. It also supplies security headers. Clash Display loads from the official Fontshare API/CDN; the remaining fonts are included in the build.

## 4. Verify the public deployment

- Load `/` and `/dashboard/users` directly, then refresh each.
- Confirm headings load, SVG logo appears, chart renders and there are no browser console errors.
- Check phone width, mobile navigation, table scrolling and light/dark appearance.
- Add/edit/delete a fictional record; confirm refresh persistence.
- Test setup, pricing toggle, FAQ, filters and CSV export.
- Inspect response headers in browser DevTools for the configured security headers.
- Check once in a fresh browser profile: local development data is not transferred to the deployed origin.

## 5. Submit

Send the repository URL and the live deployment URL through the company's requested submission channel. Include `/dashboard` as a direct demo entry if useful. Explain that it is a frontend mock-data assessment with browser-local persistence.

Official references: [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite), [GitHub Desktop: add local repository](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-a-repository-from-your-local-computer-to-github-desktop?platform=windows) and [GitHub Desktop: publish repository](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop).
