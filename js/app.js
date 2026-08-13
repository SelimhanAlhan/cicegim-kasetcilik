/**
 * app.js
 * ------------------------------------------------------------------
 * Wires together tracks.js (data), state.js (state machine +
 * persistence) and an AudioProvider (playback) with the DOM.
 *
 * CONFIG.provider: "local" | "youtube"
 *   Which playback system real tracks use.
 *
 * CONFIG.demoMode: true | false
 *   Development-only switch. When true and provider is "local", a
 *   silent DemoAudioProvider is used instead of real audio files —
 *   each "track" just runs for CONFIG.demoTrackSeconds and then
 *   fires the same ended event a real file would, so you can walk
 *   through the entire A1→A10→flip→B1→B10→completion→replay flow
 *   in well under a minute. This is never exposed in the UI; it is
 *   only a code-level setting for testing. Set it back to false
 *   before sending the site to anyone.
 */
const CONFIG = {
  provider: "local",     // "local" | "youtube"
  demoMode: false,        // true = silent fast-forward testing, see above — SET TO false BEFORE SENDING
  /*demoTrackSeconds: 4    // duration of each simulated track in demo mode*/
};

(function () {
  "use strict";

  let provider = null;
  let currentLoadedTrackId = null;
  let playButtonState = "paused"; // "playing" | "paused"

  // ---- DOM refs -----------------------------------------------------
  const flipWrap = document.getElementById("cassette-flip-wrap");
  const playButton = document.getElementById("play-button");
  const playIcon = document.getElementById("play-button-icon");
  const playCaption = document.getElementById("play-button-caption");
  const nowPlayingArea = document.getElementById("now-playing");
  const sideEndedBlock = document.getElementById("side-ended");
  const flipButton = document.getElementById("flip-button");
  const ownedControls = document.getElementById("owned-controls");
  const ownedFlipButton = document.getElementById("owned-flip-button");
  const transport = document.querySelector(".transport");
  const sideHeading = document.getElementById("side-heading");
  const trackListEl = document.getElementById("track-list");

  const reelIds = {
    A: ["reelLeftA", "reelRightA"],
    B: ["reelLeftB", "reelRightB"]
  };

  // ---- Provider setup -------------------------------------------------
  function createProvider() {
    if (CONFIG.provider === "youtube") {
      nowPlayingArea.hidden = false;
      return new YouTubeAudioProvider("now-playing");
    }
    if (CONFIG.demoMode) {
      // eslint-disable-next-line no-console
      console.info(
        "[Çiçeğim Kasetçilik] Demo mode is ON — playback is simulated and silent. " +
        "Set CONFIG.demoMode = false in js/app.js before sending this to anyone."
      );
      return new DemoAudioProvider(CONFIG.demoTrackSeconds);
    }
    return new LocalAudioProvider();
  }

  function initProvider() {
    provider = createProvider();
    provider.onEnded(handleTrackEnded);
    provider.onStateChange(handleStateChange);
  }

  // ---- Rendering ------------------------------------------------------
  function render(options) {
    const opts = options || {};
    const state = StateManager.load();
    const mode = StateManager.getMode(state);

    // Cassette orientation
    const shouldShowBack = state.side === "B";
    flipWrap.classList.toggle("is-flipped", shouldShowBack);

    // Transport / side-ended / owned controls visibility
    const isSideEnded = mode === "SIDE_A_ENDED";
    transport.hidden = isSideEnded;
    sideEndedBlock.hidden = !isSideEnded;
    ownedControls.hidden = mode !== "OWNED";

    if (isSideEnded) {
      pauseReelsVisually();
    }

    renderTrackList(state, mode, opts.animateListSwap);
  }

  function renderTrackList(state, mode, animateSwap) {
    const list = TrackUtils.getSide(state.side);
    const isOwned = mode === "OWNED";

    sideHeading.innerHTML = state.side === "A"
      ? `<span class="tracklist-heading__eyebrow">A Yüzü</span>Söyleyebildiklerim`
      : `<span class="tracklist-heading__eyebrow">B Yüzü</span>Söyleyemediklerim`;

    function paint() {
      trackListEl.innerHTML = "";

      list.forEach(track => {
        const li = document.createElement("li");
        li.className = "track";
        if (track.order === state.trackOrder) li.classList.add("track--active");

        const orderStr = String(track.order).padStart(2, "0");

        const inner = document.createElement(isOwned ? "button" : "div");
        inner.className = "track__row";
        if (isOwned) {
          inner.type = "button";
          inner.addEventListener("click", () => selectTrack(track.order));
        }

        const mainLine = document.createElement("span");
        mainLine.className = "track__line-main";

        const marker = document.createElement("span");
        marker.className = "track__marker";
        marker.textContent = track.order === state.trackOrder ? "▸" : "";
        marker.setAttribute("aria-hidden", "true");
        mainLine.appendChild(marker);

        const number = document.createElement("span");
        number.className = "track__number";
        number.textContent = orderStr;
        mainLine.appendChild(number);

        const artistTitle = document.createElement("span");
        artistTitle.className = "track__artist-title";

        const artistSpan = document.createElement("span");
        artistSpan.className = "track__artist";
        artistSpan.textContent = track.artist;
        artistTitle.appendChild(artistSpan);

        const sep = document.createElement("span");
        sep.className = "track__sep";
        sep.textContent = "—";
        artistTitle.appendChild(sep);

        const titleSpan = document.createElement("span");
        titleSpan.className = "track__title-text";
        titleSpan.textContent = track.title;
        artistTitle.appendChild(titleSpan);

        mainLine.appendChild(artistTitle);
        inner.appendChild(mainLine);

        if (track.originalTitle) {
          const sub = document.createElement("span");
          sub.className = "track__sub";
          sub.textContent = track.originalTitle;
          inner.appendChild(sub);
        }

        li.appendChild(inner);
        trackListEl.appendChild(li);
      });
    }

    if (animateSwap) {
      trackListEl.classList.add("is-swapping");
      setTimeout(() => {
        paint();
        trackListEl.classList.remove("is-swapping");
      }, 260);
    } else {
      paint();
    }
  }

  function setReelSpin(side, spinning) {
    reelIds[side].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("is-spinning", spinning);
    });
  }

  function pauseReelsVisually() {
    setReelSpin("A", false);
    setReelSpin("B", false);
  }

  function updatePlayButtonUI(isPlaying) {
    playIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    playCaption.textContent = isPlaying ? "PAUSE" : "PLAY";
    playButton.setAttribute("aria-pressed", String(isPlaying));
    playButton.setAttribute("aria-label", isPlaying ? "Duraklat" : "Oynat");
    playButton.classList.toggle("is-playing", isPlaying);
  }

  // ---- Audio provider callbacks ---------------------------------------
  function handleStateChange(audioState) {
    const state = StateManager.load();
    const isPlaying = audioState === "playing";
    playButtonState = isPlaying ? "playing" : "paused";
    updatePlayButtonUI(isPlaying);
    setReelSpin(state.side, isPlaying);
  }

  function handleTrackEnded() {
    const state = StateManager.load();
    const mode = StateManager.getMode(state);

    if (mode === "FIRST_LISTEN_SIDE_A") {
      if (state.trackOrder >= 10) {
        provider.pause();
        StateManager.save({ sideACompleted: true, playbackPosition: 0 });
        currentLoadedTrackId = null;
        render();
      } else {
        advanceAndAutoplay(state.trackOrder + 1);
      }
      return;
    }

    if (mode === "FIRST_LISTEN_SIDE_B") {
      if (state.trackOrder >= 10) {
        provider.pause();
        StateManager.save({ cassetteCompleted: true, playbackPosition: 0 });
        currentLoadedTrackId = null;
        render();
      } else {
        advanceAndAutoplay(state.trackOrder + 1);
      }
      return;
    }

    // OWNED mode: let it end quietly, no forced sequence.
    render();
  }

  function advanceAndAutoplay(nextOrder) {
    StateManager.save({ trackOrder: nextOrder, playbackPosition: 0 });
    currentLoadedTrackId = null;
    render();
    loadCurrentTrack(false).then(() => provider.play());
  }

  // ---- Track loading / selection --------------------------------------
  async function loadCurrentTrack(applySavedSeek) {
    const state = StateManager.load();
    const track = TrackUtils.getTrack(state.side, state.trackOrder);
    if (!track) return;
    if (currentLoadedTrackId === track.id) return;

    await provider.loadTrack(track);
    currentLoadedTrackId = track.id;

    if (applySavedSeek && state.playbackPosition > 0) {
      provider.seekTo(state.playbackPosition);
    }
  }

  function selectTrack(order) {
    const state = StateManager.load();
    if (StateManager.getMode(state) !== "OWNED") return;
    if (order === state.trackOrder && playButtonState === "playing") return;

    StateManager.save({ trackOrder: order, playbackPosition: 0 });
    currentLoadedTrackId = null;
    render();
    loadCurrentTrack(false).then(() => provider.play());
  }

  // ---- Cassette flip ----------------------------------------------------
  function flipFromSideEnded() {
    StateManager.save({ side: "B", flipped: true, trackOrder: 1, playbackPosition: 0 });
    currentLoadedTrackId = null;
    render({ animateListSwap: true });
    // Direct consequence of this tap, safe to attempt playback.
    loadCurrentTrack(false).then(() => provider.play());
  }

  function flipInOwnedMode() {
    const state = StateManager.load();
    const newSide = state.side === "A" ? "B" : "A";
    provider.pause();
    StateManager.save({ side: newSide, trackOrder: 1, playbackPosition: 0 });
    currentLoadedTrackId = null;
    render({ animateListSwap: true });
  }

  // ---- Event wiring -----------------------------------------------------
  playButton.addEventListener("click", async () => {
    const state = StateManager.load();
    const mode = StateManager.getMode(state);
    if (mode === "SIDE_A_ENDED") return;

    if (playButtonState === "playing") {
      provider.pause();
      return;
    }

    await loadCurrentTrack(true);
    await provider.play();
  });

  flipButton.addEventListener("click", flipFromSideEnded);
  ownedFlipButton.addEventListener("click", flipInOwnedMode);

  // Tapping the cassette itself also flips sides, but only once it's hers.
  flipWrap.addEventListener("click", () => {
    const state = StateManager.load();
    if (StateManager.getMode(state) === "OWNED") flipInOwnedMode();
  });

  // Periodically remember roughly where she stopped.
  setInterval(() => {
    if (playButtonState !== "playing" || !provider) return;
    const t = provider.getCurrentTime();
    if (t > 0) StateManager.save({ playbackPosition: t });
  }, 4000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && playButtonState === "playing" && provider) {
      const t = provider.getCurrentTime();
      if (t > 0) StateManager.save({ playbackPosition: t });
    }
  });

  // ---- Boot ---------------------------------------------------------------
  function boot() {
    initProvider();
    render();
    // No autoplay: we deliberately do not call loadCurrentTrack()/play()
    // here. Playback begins only after a tap on PLAY or KASETİ ÇEVİR.
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
