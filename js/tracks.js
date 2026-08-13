/**
 * tracks.js
 * ------------------------------------------------------------------
 * All track metadata lives here. Nothing about playback or UI is
 * decided in this file — it only describes what the cassette contains.
 *
 * Each track has:
 *   id            unique string, e.g. "A1"
 *   side          "A" | "B"
 *   order         1-based position on that side
 *   artist        artist name
 *   title         display title (Turkish side: Turkish title,
 *                 Greek side: original Greek title where available)
 *   originalTitle optional secondary title (Latin transliteration
 *                 for Greek tracks). Shown smaller, underneath.
 *   provider      "local" | "youtube" — which AudioProvider to use
 *   providerId    YouTube video ID (leave "" until you add one)
 *   url           local audio file path, used by LocalAudioProvider
 *
 * To insert real YouTube video IDs later:
 *   1. Set provider: "youtube" on the track (or switch the global
 *      CONFIG.provider in app.js to "youtube" for all tracks)
 *   2. Fill in providerId: "XXXXXXXXXXX" (the 11-character video ID
 *      from a youtube.com/watch?v=XXXXXXXXXXX URL)
 *
 * To use local audio files for development:
 *   1. Drop mp3/m4a files into /assets/audio/side-a/ and
 *      /assets/audio/side-b/
 *   2. Point "url" at the matching file
 *   3. Leave CONFIG.provider as "local" in app.js
 */

const TRACKS = {
  sideA: [
    { id: "A1",  side: "A", order: 1,  artist: "Mirkelam",           title: "Tavla",                           originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/01-tavla.mp3" },
    { id: "A2",  side: "A", order: 2,  artist: "Kenan Doğulu",       title: "Aşk Kokusu",                      originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/02-ask-kokusu.mp3" },
    { id: "A3",  side: "A", order: 3,  artist: "Aşkın Nur Yengi",    title: "Nazlanma",                        originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/03-nazlanma.mp3" },
    { id: "A4",  side: "A", order: 4,  artist: "Mustafa Sandal",     title: "Bu Kız Beni Görmeli",             originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/04-bu-kiz-beni-gormeli.mp3" },
    { id: "A5",  side: "A", order: 5,  artist: "Sezen Aksu",         title: "Seni Yerler",                     originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/05-seni-yerler.mp3" },
    { id: "A6",  side: "A", order: 6,  artist: "Reyhan Karaca",      title: "Sevdik Sevdalandık",              originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/06-sevdik-sevdalandik.mp3" },
    { id: "A7",  side: "A", order: 7,  artist: "Bendeniz",           title: "Müjdeler Ver",                    originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/07-mujdeler-ver.mp3" },
    { id: "A8",  side: "A", order: 8,  artist: "Harun Kolçak",       title: "İstersen",                        originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/08-istersen.mp3" },
    { id: "A9",  side: "A", order: 9,  artist: "Kayahan",            title: "Seninle Her Şeye Varım Ben",      originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/09-seninle-her-seye-varim-ben.mp3" },
    { id: "A10", side: "A", order: 10, artist: "Ege",                title: "Delice Bir Sevda",                originalTitle: "", provider: "local", providerId: "", url: "assets/audio/side-a/10-delice-bir-sevda.mp3" }
  ],
  sideB: [
    { id: "B1",  side: "B", order: 1,  artist: "Marinella & George Dalaras", title: "Δεν Ξέρω Πόσο Σ' Αγαπώ",   originalTitle: "Den Xero Poso S' Agapo",            provider: "local", providerId: "", url: "assets/audio/side-b/01-den-xero-poso-s-agapo.mp3" },
    { id: "B2",  side: "B", order: 2,  artist: "The Olympians",              title: "Ο Τρόπος",                 originalTitle: "O Tropos",                          provider: "local", providerId: "", url: "assets/audio/side-b/02-o-tropos.mp3" },
    // NOTE (unverified — see project notes): no group named exactly "Rebetiko
    // Society" could be confirmed as a credited performer of this song via
    // Discogs, Bandcamp, Spotify, or YouTube. The artist name below is kept
    // as provided, pending a source link or corrected attribution. Do not
    // treat this credit as confirmed.
    { id: "B3",  side: "B", order: 3,  artist: "Rebetiko Society",           title: "Σ' Αγαπώ Γιατί Είσαι Ωραία", originalTitle: "S' Agapo Giati Eisai Oraia",      provider: "local", providerId: "", url: "assets/audio/side-b/03-s-agapo-giati-eisai-oraia.mp3" },
    { id: "B4",  side: "B", order: 4,  artist: "Marinella",                  title: "Σταλιά Σταλιά",            originalTitle: "Stalia Stalia",                     provider: "local", providerId: "", url: "assets/audio/side-b/04-stalia-stalia.mp3" },
    { id: "B5",  side: "B", order: 5,  artist: "Eleftheria Arvanitaki",      title: "Θέλω Κοντά Σου Να Μείνω",  originalTitle: "Thelo Konta Sou Na Meino",          provider: "local", providerId: "", url: "assets/audio/side-b/05-thelo-konta-sou-na-meino.mp3" },
    { id: "B6",  side: "B", order: 6,  artist: "Stratos Dionysiou",          title: "Με Σκότωσε Γιατί Την Αγαπούσα", originalTitle: "Me Skotose Giati Tin Agapousa",  provider: "local", providerId: "", url: "assets/audio/side-b/06-me-skotose-giati-tin-agapousa.mp3" },
    { id: "B7",  side: "B", order: 7,  artist: "Glykeria",                   title: "Δεν Έχω Πολλά",            originalTitle: "Den Echo Polla",                    provider: "local", providerId: "", url: "assets/audio/side-b/07-den-echo-polla.mp3" },
    { id: "B8",  side: "B", order: 8,  artist: "Dimitris Mitropanos",        title: "Σ' Αναζητώ Στη Σαλονίκη",  originalTitle: "S' Anazito Sti Saloniki",           provider: "local", providerId: "", url: "assets/audio/side-b/08-s-anazito-sti-saloniki.mp3" },
    { id: "B9",  side: "B", order: 9,  artist: "Kaiti Garbi",                title: "Εσένα Μόνο",               originalTitle: "Esena Mono",                        provider: "local", providerId: "", url: "assets/audio/side-b/09-esena-mono.mp3" },
    { id: "B10", side: "B", order: 10, artist: "Dimitris Mitropanos",        title: "Αν Μ' Αγαπάς",             originalTitle: "An M' Agapas",                      provider: "local", providerId: "", url: "assets/audio/side-b/10-an-m-agapas.mp3" }
  ]
};

// Small helpers used across the app
const TrackUtils = {
  getSide(sideLetter) {
    return sideLetter === "A" ? TRACKS.sideA : TRACKS.sideB;
  },
  getTrack(sideLetter, order) {
    const list = TrackUtils.getSide(sideLetter);
    return list.find(t => t.order === order) || null;
  },
  getById(id) {
    return [...TRACKS.sideA, ...TRACKS.sideB].find(t => t.id === id) || null;
  }
};
