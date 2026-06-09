# AIcore Radio MP3 Jukebox

A retro cyberpunk AIcore music website that plays a playlist of your MP3 files.

## Add MP3s

1. Put `.mp3` files in `public/music/`.
2. Open `src/playlist.js`.
3. Add each song like this:

```js
{
  title: "Song Name",
  artist: "AIcore",
  src: "/music/song-file-name.mp3",
  mood: "punk / cyber / robot ego"
}
```

The `src` must match the exact file name in `public/music`.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

Push this folder to GitHub, then import the repo into Vercel.

Build command: `npm run build`

Output folder: `dist`

## Notes

- No database needed.
- MP3s in `public/music` are public files.
- For a huge library later, use cloud storage plus database metadata.
