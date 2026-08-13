/**
 * AudioProvider.js
 * ------------------------------------------------------------------
 * Abstract-ish base class. Concrete providers (LocalAudioProvider,
 * YouTubeAudioProvider) implement these methods. The rest of the app
 * (app.js) only ever talks to "the current provider" through this
 * shape, so the provider can be swapped without touching the UI.
 *
 * Methods a provider must implement:
 *   loadTrack(track)        -> Promise<void>   prepares a track, does not play it
 *   play()                  -> Promise<void>
 *   pause()                 -> void
 *   getCurrentTime()        -> number (seconds)
 *   seekTo(seconds)         -> void
 *   destroy()                -> void            cleanup, e.g. remove DOM nodes
 *
 * Events a provider must emit via the callbacks below:
 *   onEnded(fn)              track finished playing naturally
 *   onStateChange(fn)        fn("playing" | "paused" | "loading" | "idle")
 */
class AudioProvider {
  constructor() {
    if (new.target === AudioProvider) {
      throw new Error("AudioProvider is abstract, use a concrete provider.");
    }
    this._endedCallbacks = [];
    this._stateCallbacks = [];
  }

  onEnded(fn) {
    this._endedCallbacks.push(fn);
  }

  onStateChange(fn) {
    this._stateCallbacks.push(fn);
  }

  _emitEnded() {
    this._endedCallbacks.forEach(fn => fn());
  }

  _emitStateChange(state) {
    this._stateCallbacks.forEach(fn => fn(state));
  }

  // Concrete providers must override all of these.
  async loadTrack(_track) { throw new Error("loadTrack() not implemented"); }
  async play() { throw new Error("play() not implemented"); }
  pause() { throw new Error("pause() not implemented"); }
  getCurrentTime() { return 0; }
  seekTo(_seconds) { /* optional to implement */ }
  destroy() { /* optional to implement */ }
}
