# Deployment

Kern is a static Vite single-page application. No API keys or environment variables are required.

## Local verification

```bash
npm ci
npm test
npm run build
npm run preview
```

## GitHub Desktop

Add the project directory through File → Add local repository. If the directory is not already a Git repository, initialise it once with `git init` from that directory. Review Changes, enter a commit summary and commit. For a new remote, choose Publish repository; for an existing remote, choose Push origin. Publish only this project, not a parent folder containing unrelated files.

The .gitignore excludes dependencies, build output, environment files, internal design working files and personal preparation/continuity notes. The repository root should contain package.json, src and public.

## Vercel

Import the GitHub repository and use:

| Setting               | Value                                                    |
| --------------------- | -------------------------------------------------------- |
| Framework             | Vite                                                     |
| Root                  | Repository root, or exact app subdirectory in a monorepo |
| Install command       | npm ci                                                   |
| Build command         | npm run build                                            |
| Output                | dist                                                     |
| Node                  | Supported Node 22.12+ release                            |
| Environment variables | None                                                     |

The vercel.json SPA rewrite permits direct dashboard links. The same configuration supplies security headers and allowlists the official Fontshare stylesheet/font hosts. Repository-integrated deployments can rebuild automatically after pushes to the production branch.

## Post-deployment checks

1. Open the landing page and /dashboard/users directly, then refresh.
2. Confirm fonts, icons, charts and the browser console.
3. Add, edit and remove a fictional subscriber; verify custom prices, filters and persistence.
4. Check phone cards, navigation, theme, setup and CSV export.
5. Inspect response headers for the configured security policy.

Local data belongs to each browser/origin and does not migrate automatically to a new deployment domain. Use fictional data only.

References: [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite) and [GitHub Desktop](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop).
