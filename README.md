# MyAudio

A personal audio library. GitHub Pages hosts the site; Supabase keeps the audio and its details private.

## First-time setup
1. Create a free project at supabase.com.
2. SQL Editor: paste `supabase/setup.sql` and run it.
3. Authentication > Users > Add user > Create new user. Email `owner@myaudio.local`, your own password,
   and "Auto Confirm User" ticked. This password is your login.
4. Put the Project URL and the **publishable** key in `config.json`. These two are safe to publish.
   Never put a secret or service_role key there.
5. On your PC, install Node.js 22 or newer, then run `npm install` and `npm run upload`.
6. Commit and push. On GitHub: Settings > Pages > Source: **GitHub Actions**.

Only changes to the site itself need a push. Audio and details do not.

## Add audio from the PC
1. Copy audio or video files into `audio/`.
   Name a file `Artist - Title.m4a` to set the artist.
2. `npm run upload`. It runs `npm run sync` first, which converts the files and updates `tracks.json`.

Moving to another PC? Copy `tracks.json` along with `audio/`. Without it, `npm run upload` adds a second copy
of audio that is already online.

To change a title, artist, tags or description before uploading, run `npm run sync` by itself,
edit `tracks.json`, then run `npm run upload`.

Audio over 50 MB is uploaded as a smaller copy. After uploading, change details on the website:
`npm run upload` only adds new audio, it never changes or deletes what is online.

## Add audio from the web page
Open Upload. Files can be up to 50 MB.

## Free plan limits
1 GB of audio, 50 MB per file. A project pauses after a week without use; open it on supabase.com to resume it.

## Conversion to M4A
Run `npm install` once (it downloads ffmpeg into this folder). `npm run sync` converts every audio or
video file in `audio/` to M4A and moves the original to `originals/`, which git ignores.
Delete that folder when you no longer need the originals. The web Upload page does not convert.

## Local preview
`npm install` once, then `npm run dev` and open the address it prints.

## Source code
- `src/pages/`: one file per page.
- `src/components/`: parts shared by the pages, such as the player and the audio list.
- `src/styles/`: all the CSS. Colours, fonts and sizes are in `theme.css`.
- `src/hooks/` and `src/lib/`: the player, Supabase, search and sorting.
- `scripts/`: the `sync` and `upload` commands.
- `supabase/`: the database setup.

## Privacy
Without the password nobody can see the list or open the audio. `audio/` and `tracks.json` stay off GitHub.
