# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/92dc0c12-c831-4ed8-9ab7-0f875920f45d

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/92dc0c12-c831-4ed8-9ab7-0f875920f45d) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with .

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Environment setup

Configure environment variables to connect your Supabase project and KIE.ai:

- Create a `.env` file in the project root with:

```
VITE_SUPABASE_URL="https://<your-project-ref>.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="<your-anon-key>"
```

- In Supabase Dashboard (Project Settings → API), copy the URL and anon key.

- In Supabase Functions (Edge Functions env vars), add:

```
KIE_AI_API_KEY=<your-kie-ai-api-key>
```

## Storage policies for thumbnails

Thumbnails use the uploaded source image from the `video-uploads` bucket. Ensure the bucket exists and is publicly readable or the app will fallback to signed URLs:

- Run the migration to create bucket and policies:

```
supabase db push
```

This applies `supabase/migrations/20251107135000_add_video_uploads_bucket.sql`.

## Troubleshooting

- If history thumbnails don’t show, verify:
  - Your `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` match your project.
  - The `video-uploads` bucket exists and is public, or signed URL fallback works.
  - `KIE_AI_API_KEY` is set in Edge Functions env vars.
  - You are authenticated in the app; history is filtered by user ID.

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/92dc0c12-c831-4ed8-9ab7-0f875920f45d) and click on Share -> Publish.

## I want to use a custom domain - is that possible?

We don't support custom domains (yet). If you want to deploy your project under your own domain then we recommend using Netlify. Visit our docs for more details: [Custom domains](https://docs.lovable.dev/tips-tricks/custom-domain/)
