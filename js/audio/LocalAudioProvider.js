/**
 * LocalAudioProvider.js
 * ------------------------------------------------------------------
 * Plays audio using a plain HTML5 <audio> element. Intended for
 * development, testing, and any tracks you have the rights to host
 * as local files (place them under /assets/audio/side-a and
 * /assets/audio/side-b, see tracks.js for expected paths).
 *
 * This file does NOT ship with any copyrighted MP3s. Until you add
 * your own audio files, play() will simply fail quietly (the app
 * still walks through the correct states so you can test the flow).
 */
class LocalAudioProvider extends AudioProvider {
  constructor() {
    super();
    this._audio = new Audio();
    this._audio.preload = "auto";
    this._currentTrack = null;

    this._audio.addEventListener("ended", () => this._emitEnded());
    this._audio.addEventListener("playing", () => this._emitStateChange("playing"));
    this._audio.addEventListener("pause", () => this._emitStateChange("paused"));
    this._audio.addEventListener("waiting", () => this._emitStateChange("loading"));
  }

  async loadTrack(track) {
    this._currentTrack = track;
    this._emitStateChange("loading");
    this._audio.src = track.url;
    this._audio.load();
  }

  async play() {
    try {
      await this._audio.play();
    } catch (err) {
      // Most commonly: file missing (dev placeholder) or autoplay
      // blocked because play() wasn't a direct result of a user tap.
      // eslint-disable-next-line no-console
      console.warn("[LocalAudioProvider] play() could not start:", err.message);
      this._emitStateChange("idle");
    }
  }

  pause() {
    this._audio.pause();
  }

  getCurrentTime() {
    return this._audio.currentTime || 0;
  }

  seekTo(seconds) {
    try {
      this._audio.currentTime = seconds;
    } catch (err) {
      // Ignore — seeking before metadata is loaded can throw.
    }
  }

  destroy() {
    this._audio.pause();
    this._audio.src = "";
  }
}
