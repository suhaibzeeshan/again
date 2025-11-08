# Deployment Guide

This project is ready to deploy to Netlify and includes GitHub CI to validate builds.

## Netlify (recommended)

- Connect your GitHub repository to Netlify.
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
- Node version: Node `18` is configured in `netlify.toml`.
- SPA redirects: handled via `netlify.toml`.

## GitHub CI

- Workflow: `.github/workflows/ci.yml`
- Runs on pushes/PRs to `main`, installs dependencies, lints, and builds.

## Environment Variables

- Copy `.env.example` to `.env` and fill in your Supabase project values:

```
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-key"
```

## GitHub Pages (optional)

If you want to use GitHub Pages, you’ll need to configure a Pages deploy workflow and set Vite `base` to your repository path (e.g. `/your-repo-name/`). Netlify is simpler for SPAs and custom domains.