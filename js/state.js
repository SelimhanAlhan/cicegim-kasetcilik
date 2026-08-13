/**
 * state.js
 * ------------------------------------------------------------------
 * A tiny state machine + localStorage persistence layer for the
 * cassette. Nothing here touches the DOM or audio directly — app.js
 * reads/writes this state and reacts to it.
 *
 * States (conceptually):
 *   FIRST_LISTEN_SIDE_A   -> sequential playback of Side A, no skipping
 *   SIDE_A_ENDED          -> A10 finished, waiting for "KASETİ ÇEVİR"
 *   FIRST_LISTEN_SIDE_B   -> sequential playback of Side B, no skipping
 *   COMPLETED / OWNED     -> free replay, both sides selectable one at a time
 *
 * Persisted keys (all namespaced under "ck_"):
 *   ck_side              "A" | "B"
 *   ck_trackOrder        1-10, current track's order on the active side
 *   ck_sideACompleted    "true" | "false"
 *   ck_flipped           "true" | "false"
 *   ck_cassetteCompleted "true" | "false"
 *   ck_playbackPosition  approximate seconds into current track
 */

const STORAGE_PREFIX = "ck_";

const StateManager = (function () {
  function key(name) {
    return STORAGE_PREFIX + name;
  }

  function readBool(name, fallback) {
    const raw = localStorage.getItem(key(name));
    if (raw === null) return fallback;
    return raw === "true";
  }

  function readString(name, fallback) {
    const raw = localStorage.getItem(key(name));
    return raw === null ? fallback : raw;
  }

  function readNumber(name, fallback) {
    const raw = localStorage.getItem(key(name));
    if (raw === null) return fallback;
    const n = parseFloat(raw);
    return Number.isNaN(n) ? fallback : n;
  }

  function load() {
    return {
      side: readString("side", "A"),
      trackOrder: readNumber("trackOrder", 1),
      sideACompleted: readBool("sideACompleted", false),
      flipped: readBool("flipped", false),
      cassetteCompleted: readBool("cassetteCompleted", false),
      playbackPosition: readNumber("playbackPosition", 0)
    };
  }

  function save(partialState) {
    const current = load();
    const next = Object.assign({}, current, partialState);
    localStorage.setItem(key("side"), next.side);
    localStorage.setItem(key("trackOrder"), String(next.trackOrder));
    localStorage.setItem(key("sideACompleted"), String(next.sideACompleted));
    localStorage.setItem(key("flipped"), String(next.flipped));
    localStorage.setItem(key("cassetteCompleted"), String(next.cassetteCompleted));
    localStorage.setItem(key("playbackPosition"), String(next.playbackPosition));
    return next;
  }

  function reset() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(STORAGE_PREFIX))
      .forEach(k => localStorage.removeItem(k));
    // eslint-disable-next-line no-console
    console.log("[Çiçeğim Kasetçilik] Cassette state reset. Reload the page.");
  }

  // Derives which "screen" of the experience we're in from raw state.
  function getMode(s) {
    if (s.cassetteCompleted) return "OWNED";
    if (s.side === "A" && !s.sideACompleted) return "FIRST_LISTEN_SIDE_A";
    if (s.side === "A" && s.sideACompleted && !s.flipped) return "SIDE_A_ENDED";
    return "FIRST_LISTEN_SIDE_B";
  }

  // Developer-only console helper, never surfaced in the UI.
  window.__resetCassette = reset;

  return { load, save, reset, getMode };
})();
