/**
 * DemoAudioProvider.js
 * ------------------------------------------------------------------
 * A silent, timer-based provider used only for development testing.
 * It never touches a real audio file — it simply simulates "a track
 * playing" for a short fixed duration, then fires the same onEnded
 * event a real provider would, so the entire state machine (A1→A10,
 * flip, B1→B10, completion, replay mode) can be exercised end to end
 * without any copyrighted or placeholder audio files.
 *
 * Enable it from js/app.js:
 *   const CONFIG = { provider: "local", demoMode: true };
 *
 * This is a development switch only. It is never exposed in the
 * recipient-facing UI — there is no visible control for it anywhere.
 */
class DemoAudioProvider extends AudioProvider {
  constructor(durationSeconds) {
    super();
    this._duration = durationSeconds || 4;
    this._elapsed = 0;
    this._timer = null;
    this._tickStartedAt = 0;
    this._playing = false;
  }

  async loadTrack(track) {
    this._stopTimer();
    this._currentTrack = track;
    this._elapsed = 0;
    this._playing = false;
    this._emitStateChange("idle");
  }

  async play() {
    if (this._playing) return;
    this._playing = true;
    this._tickStartedAt = Date.now();
    this._emitStateChange("playing");
    const remaining = Math.max(0.1, this._duration - this._elapsed) * 1000;
    this._timer = setTimeout(() => {
      this._elapsed = this._duration;
      this._playing = false;
      this._emitStateChange("paused");
      this._emitEnded();
    }, remaining);
  }

  pause() {
    if (!this._playing) return;
    this._playing = false;
    this._elapsed += (Date.now() - this._tickStartedAt) / 1000;
    this._stopTimer();
    this._emitStateChange("paused");
  }

  getCurrentTime() {
    if (!this._playing) return this._elapsed;
    return this._elapsed + (Date.now() - this._tickStartedAt) / 1000;
  }

  seekTo(seconds) {
    this._elapsed = Math.min(seconds, this._duration);
  }

  destroy() {
    this._stopTimer();
  }

  _stopTimer() {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }
}
