# Doom Prep

A catch-up site for Avengers: Doomsday: countdown, watch order with posters, spoiler recap, and a day-by-day watch plan.

## Files

- `index.html`: the whole site
- `api/posters.js`: a tiny Vercel function that fetches posters and backdrops from TMDB (keeps your key off the page)

## Deploy

1. Get a free TMDB key: sign up at themoviedb.org → Settings → API → request an API key (pick "Personal/Developer", non-commercial). Copy the **API Read Access Token** (the long one).
2. Push this folder to a GitHub repo.
3. On vercel.com: Add New → Project → import the repo. No framework, no build settings needed.
4. In the project's Settings → Environment Variables add `TMDB_TOKEN` = your token, then redeploy.

Or with the CLI: `npx vercel`, then `npx vercel env add TMDB_TOKEN`, then `npx vercel --prod`.

## Local preview

`npx vercel dev` (after `npx vercel env pull`) runs the site and the image function together. Opening `index.html` directly works too, just without images.

## Editing

The watch list is the `T` array near the top of the script in `index.html`:
`[title, year, "F" or "S", minutes, "E"/"R"/"O" tier, why it matters]`.
Recap cards are the `STORY` array. The release time is `RELEASE`.
