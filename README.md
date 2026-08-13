# Çiçeğim Kasetçilik

A one-person, one-cassette website. No build tools required — it's plain HTML, CSS and JavaScript, made to run locally and deploy to GitHub Pages.

This README assumes no prior web development experience.

---

## 1. Running it locally

Because the site loads several `.js` files with `<script src="...">`, most browsers are happiest if it's served over a local address rather than opened directly as a `file://` path (double-clicking `index.html` will *mostly* work, but a local server avoids occasional browser quirks and matches how it'll behave once deployed).

**Easiest option — Python (already installed on most Macs/Linux, and on Windows if you've installed Python):**

```bash
cd cicegim-kasetcilik
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

**Alternative — VS Code:** install the "Live Server" extension, right-click `index.html`, choose "Open with Live Server."

**Alternative — just double-click `index.html`:** this works for a quick look, but test the real thing with a local server before you rely on it (and definitely test it on your phone, since that's how Banu will experience it).

---

## 2. Project structure

```
index.html                     the whole page's structure (cassette SVG, controls, track list)
css/style.css                  all styling
js/tracks.js                   the two track lists (Side A / Side B) — edit song data here
js/state.js                    remembers progress in localStorage; the state machine
js/audio/AudioProvider.js      the shared interface every playback method follows
js/audio/LocalAudioProvider.js plays plain audio files via <audio> (dev/testing)
js/audio/DemoAudioProvider.js  silent, timer-based provider for testing the full flow without any audio files (see section 7)
js/audio/YouTubeAudioProvider.js plays via the YouTube IFrame Player API
js/app.js                      wires everything together; CONFIG.provider lives at the top
assets/audio/side-a/           put local Side A audio files here (optional, for LocalAudioProvider)
assets/audio/side-b/           put local Side B audio files here (optional, for LocalAudioProvider)
```

---

## 3. Where the track list is configured

Open **`js/tracks.js`**. Both sides are plain arrays (`TRACKS.sideA`, `TRACKS.sideB`), already filled in with the correct song order, artists, and titles. Each track looks like this:

```js
{ id: "A3", side: "A", order: 3, artist: "Aşkın Nur Yengi", title: "Nazlanma",
  originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/03-nazlanma.mp3" }
```

- `title` / `originalTitle`: for the Greek Side B tracks, `title` holds the original Greek script and `originalTitle` holds the Latin transliteration, shown smaller underneath. You can leave these as they are.
- `provider`: currently `"local"` for every track — see section 5 below for switching to YouTube.
- `providerId`: only used by the YouTube provider (see section 5).
- `url`: only used by the local provider (see section 4).

You generally don't need to touch the song order, artist names, or titles — they're already set. You *will* need to fill in either `url` (local files) or `providerId` (YouTube) before real playback works.

---

## 4. How LocalAudioProvider works

`LocalAudioProvider` just wraps a normal HTML5 `<audio>` element. It's meant for:

- development and testing the full flow without needing YouTube set up
- royalty-free tracks, or audio files you personally have the rights to use

**To use it:** drop audio files into `assets/audio/side-a/` and `assets/audio/side-b/`, matching the filenames already referenced in `js/tracks.js` (there's a `README.txt` in each folder listing the exact expected names). Keep `CONFIG.provider = "local"` in `js/app.js` (it's the default).

Until you add real files, the site still works end-to-end — tapping PLAY will simply fail quietly (you'll see a warning in the browser console), which is enough to test every other part of the experience: the flip, the track list, the completion state, etc.

**Important:** this repository does not, and should not, ship with copyrighted commercial MP3s.

---

## 5. How the YouTube provider works

`YouTubeAudioProvider` uses the official YouTube IFrame Player API. It keeps the actual video player visible and correctly sized (never hidden, shrunk, or covered) inside the "Now Playing" area beneath the cassette — YouTube's usage terms require this, and hiding it would also just break unpredictably across browsers.

**To switch to it:**

1. Open **`js/app.js`** and change the top of the file:
   ```js
   const CONFIG = {
     provider: "youtube" // was "local"
   };
   ```
2. Open **`js/tracks.js`** and for each track, fill in `providerId` with the YouTube video ID — the 11-character code from a URL like `https://www.youtube.com/watch?v=XXXXXXXXXXX`. You can leave `provider: "local"` on the track objects; the global `CONFIG.provider` in `app.js` decides which system is used.

No video IDs are pre-filled — you'll need to find/insert the correct official or licensed video for each of the 20 songs yourself.

**Mobile playback restrictions to know about:**

- Mobile Safari and Chrome block audio/video from starting on page load without a tap — this site already respects that (nothing plays until PLAY or KASETİ ÇEVİR is tapped).
- After a track ends, the site automatically loads and plays the next one. Browsers generally allow this because it's a continuation of a session the person already started with a tap — but if a particular browser blocks it anyway, the next track will simply sit loaded and paused, waiting for another tap on PLAY.

---

## 6. How localStorage state works

Progress is saved under a few small keys (all prefixed `ck_`) in the browser's `localStorage`:

- current side (`A`/`B`) and track number
- whether Side A has been completed
- whether the cassette has been flipped
- whether the whole cassette has been completed
- an approximate playback position, saved every few seconds while playing

If she closes the browser mid-song and scans the QR code again later, the site picks roughly back up where she left off — she is never forced to listen to all 20 songs in one sitting.

Once both sides are finished once, `cassetteCompleted` is set permanently, and every future visit opens straight into **Owned / Replay Mode**: all 20 tracks become tappable, and she can freely flip between sides.

---

## 7. Demo mode — testing the full flow without any audio files

**This delivered copy already has `demoMode: true` set**, so you can test the whole thing immediately — no audio files needed. Open `js/app.js` to see it:

```js
const CONFIG = {
  provider: "local",
  demoMode: true,       // already on in this copy — see below
  demoTrackSeconds: 4   // each "track" just runs silently for this many seconds
};
```

With `demoMode: true`, tapping PLAY doesn't touch any audio file — each track simply "plays" silently for `demoTrackSeconds` and then advances, exactly as a real track would when it ends. This is only a code-level setting: there's no button or toggle for it anywhere in the interface, and it isn't something a recipient could ever discover or turn on by accident.

**To switch to production (real audio) mode, change exactly one line in `js/app.js`:**

```js
demoMode: true,   // change this to:
demoMode: false,
```

That's the only edit required — everything else in the file stays the same.

## 8. Resetting the cassette during development

There is intentionally no visible "reset" button — this state is meant to look and feel like something she owns, not a demo she can reset. For your own testing, open the browser's developer console on the page and run:

```js
__resetCassette()
```

then reload the page. This clears all saved progress so you can walk through the first-listen experience again from the start.

---

## 9. Deploying to GitHub Pages

1. Create a new GitHub repository (public or private — Pages works with both, private repos need GitHub Pro/Team/Enterprise for Pages).
2. Push this whole folder's contents to the repository's `main` branch (the `index.html` file should sit at the repository root, not inside a subfolder).
3. In the repository, go to **Settings → Pages**.
4. Under "Build and deployment," set **Source** to "Deploy from a branch," pick branch `main` and folder `/ (root)`, then save.
5. Wait a minute or two, then refresh that same Settings → Pages screen — it will show the live URL, something like:
   ```
   https://<your-username>.github.io/<repository-name>/
   ```

## 10. Turning the URL into a QR code

Once you have that GitHub Pages URL, use any QR code generator (for example [qr-code-generator.com](https://www.qr-code-generator.com/) or the "Insert → QR Code" feature many phones' camera/note apps have) — paste the URL in, download the resulting image, and that's what goes inside the letter.

Test the QR code yourself on a phone before printing it: scan it, and confirm the site opens correctly in both Safari and Chrome.

---

## A note on Heilbronn, 2026

## Open item: Side B, track 3 artist attribution

`js/tracks.js` currently credits track B3 ("Σ' Αγαπώ Γιατί Είσαι Ωραία" / "S' Agapo Giati Eisai Oraia") to **"Rebetiko Society."** I could not confirm this as an actual credited performer of the song anywhere — not on Discogs, Bandcamp, Spotify, or YouTube. The song itself is a well-known traditional piece recorded by many different artists (Petros Gaitanos, Panos Fotakos, Sofia Poulopoulou, Yiannis Parios & George Dalaras, Alkistis Protopsalti, Glykeria, and others), but none of those match "Rebetiko Society" as a name.

The entry is left in place exactly as given so the site keeps working, but it's flagged with a comment directly above it in `js/tracks.js` and should be treated as unconfirmed. If you have a link (YouTube, Spotify, a CD/compilation name) to the specific recording you meant, that would let me pin down the real artist credit and fix this properly.


This detail no longer appears anywhere on the visible page — it lives only as an HTML comment at the very top of `index.html`'s `<body>`, for your own reference. If you'd like it visible again in some small way, that's a one-line edit; it's left out of the rendered page on purpose, per the current design direction.

## A note on the audio files

None of the actual song audio is included in this project. You'll need to either license/host files you have rights to for the local provider, or link to official YouTube uploads for the YouTube provider. Consider your own local copyright rules before distributing or hosting audio publicly.
