/**
 * YouTubeAudioProvider.js
 * ------------------------------------------------------------------
 * Wraps the official YouTube IFrame Player API. This does NOT try to
 * turn YouTube into an invisible audio backend — the player stays
 * visible, correctly sized, and unobscured, inside the "Now Playing"
 * area (#now-playing in index.html). That area is styled to sit
 * quietly within the cassette aesthetic, but the actual iframe is
 * never hidden, shrunk to 1px, or covered.
 *
 * To use this provider:
 *   1. In tracks.js, set provider: "youtube" and providerId: "<id>"
 *      on each track (the 11-character ID from a YouTube URL).
 *   2. In app.js, set CONFIG.provider = "youtube".
 *
 * Playback restrictions to be aware of (see README for more detail):
 *   - Mobile Safari/Chrome generally block autoplay with sound unless
 *     triggered directly by a user gesture (a tap). This provider's
 *     play() should only ever be called from inside a click/tap
 *     handler, exactly like LocalAudioProvider.
 *   - "Autoplay next track" after one track ends is allowed by
 *     browsers because the ended -> loadTrack -> play chain still
 *     originates from the user's initial tap that started playback.
 *     If a browser blocks it anyway, the UI simply shows the paused
 *     state and next track loaded, waiting for another tap.
 */
class YouTubeAudioProvider extends AudioProvider {
  constructor(containerId) {
    super();
    this._containerId = containerId;
    this._player = null;
    this._ready = null; // Promise that resolves once the YT API + player exist
    this._pendingTrack = null;
    this._ready = this._init();
  }

  _init() {
    return new Promise(resolve => {
      const create = () => {
        this._player = new YT.Player(this._containerId, {
          height: "203",
          width: "360",
          playerVars: {
            playsinline: 1,
            rel: 0,
            modestbranding: 1
          },
          events: {
            onReady: () => resolve(),
            onStateChange: e => this._handleStateChange(e)
          }
        });
      };

      if (window.YT && window.YT.Player) {
        create();
        return;
      }

      // Load the IFrame API script once.
      if (!document.getElementById("youtube-iframe-api")) {
        const tag = document.createElement("script");
        tag.id = "youtube-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }

      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof previous === "function") previous();
        create();
      };
    });
  }

  _handleStateChange(e) {
    if (!window.YT) return;
    switch (e.data) {
      case YT.PlayerState.ENDED:
        this._emitEnded();
        break;
      case YT.PlayerState.PLAYING:
        this._emitStateChange("playing");
        break;
      case YT.PlayerState.PAUSED:
        this._emitStateChange("paused");
        break;
      case YT.PlayerState.BUFFERING:
        this._emitStateChange("loading");
        break;
    }
  }

  async loadTrack(track) {
    await this._ready;
    if (!track.providerId) {
      // eslint-disable-next-line no-console
      console.warn(`[YouTubeAudioProvider] No providerId set for ${track.id} yet.`);
      this._emitStateChange("idle");
      return;
    }
    this._pendingTrack = track;
    this._emitStateChange("loading");
    this._player.cueVideoById(track.providerId);
  }

  async play() {
    await this._ready;
    if (!this._pendingTrack || !this._pendingTrack.providerId) return;
    this._player.playVideo();
  }

  pause() {
    if (this._player && this._player.pauseVideo) this._player.pauseVideo();
  }

  getCurrentTime() {
    return this._player && this._player.getCurrentTime ? this._player.getCurrentTime() : 0;
  }

  seekTo(seconds) {
    if (this._player && this._player.seekTo) this._player.seekTo(seconds, true);
  }

  destroy() {
    if (this._player && this._player.destroy) this._player.destroy();
  }
}
