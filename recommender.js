/**
 * Smart Mix & Match Recommendation Engine for 31 Dec NYE DJ Player.
 *
 * Pattern:
 * 1. Multi-factor weighted scoring (Region/Language 40%, Mood/Genre 35%, Crowd/Age 25%).
 * 2. Energy-Arc Sequencing: Opener -> Build -> NYE Peak -> Sing-Along -> Encore.
 * 3. Diversity Guard: Prevents back-to-back tracks from the same artist.
 */

const TRACK_CATALOG = [
  // INDIA — MARATHI (Lavani / Halgi / DJ Party)
  {
    id: "r6tU3GvJ5so",
    title: "Chandra",
    artist: "Shreya Ghoshal & Ajay-Atul",
    region: "india_marathi",
    lang: "Marathi",
    crowds: ["marathi_community", "family", "friends20s", "lounge30s"],
    moods: ["desi_dhol", "dance", "banger"],
    bpm: 124,
    energy: 9,
    trending: true,
    peakStart: 22,
    peakEnd: 88
  },
  {
    id: "mW67u_hWiSo",
    title: "Apsara Aali",
    artist: "Bela Shende & Ajay-Atul",
    region: "india_marathi",
    lang: "Marathi",
    crowds: ["marathi_community", "family", "lounge30s", "friends20s"],
    moods: ["desi_dhol", "dance", "throwback"],
    bpm: 120,
    energy: 8,
    peakStart: 20,
    peakEnd: 85
  },
  {
    id: "u6rKhw7nFbE",
    title: "Dolby Walya",
    artist: "Ajay-Atul & Earl Edgar",
    region: "india_marathi",
    lang: "Marathi",
    crowds: ["marathi_community", "friends20s", "genz", "family"],
    moods: ["banger", "desi_dhol", "dance"],
    bpm: 130,
    energy: 10,
    trending: true,
    peakStart: 22,
    peakEnd: 88
  },
  {
    id: "fvWl5e0vYW8",
    title: "Shantabai",
    artist: "Sanjay Londhe",
    region: "india_marathi",
    lang: "Marathi",
    crowds: ["marathi_community", "friends20s", "genz", "family"],
    moods: ["banger", "desi_dhol", "dance"],
    bpm: 132,
    energy: 10,
    peakStart: 18,
    peakEnd: 84
  },

  // INDIA — SOUTH (Tamil / Telugu / Pan-India)
  {
    id: "KUN5Uf9mObQ",
    title: "Arabic Kuthu",
    artist: "Anirudh Ravichander & Jonita Gandhi",
    region: "india_south",
    lang: "Tamil",
    crowds: ["south_community", "genz", "friends20s", "family"],
    moods: ["banger", "dance", "desi_dhol"],
    bpm: 126,
    energy: 10,
    trending: true,
    peakStart: 20,
    peakEnd: 85
  },
  {
    id: "x6Q7c9RyMzk",
    title: "Rowdy Baby",
    artist: "Dhanush & Dhee",
    region: "india_south",
    lang: "Tamil",
    crowds: ["south_community", "friends20s", "family", "genz"],
    moods: ["dance", "banger"],
    bpm: 125,
    energy: 9,
    peakStart: 22,
    peakEnd: 86
  },
  {
    id: "vxzfsBDx590",
    title: "Vaathi Coming",
    artist: "Anirudh Ravichander",
    region: "india_south",
    lang: "Tamil",
    crowds: ["south_community", "genz", "friends20s"],
    moods: ["banger", "desi_dhol"],
    bpm: 130,
    energy: 10,
    peakStart: 18,
    peakEnd: 82
  },

  // INDIA (Hindi / Punjabi / English)
  {
    id: "k4yXQkG2s1E",
    title: "Kala Chashma",
    artist: "Badshah & Neha Kakkar",
    region: "india",
    lang: "Hindi / Punjabi",
    crowds: ["friends20s", "family", "genz"],
    moods: ["banger", "dance"],
    bpm: 126,
    energy: 9,
    peakStart: 28,
    peakEnd: 92,
    lyrics: [
      [0, "Tenu kala chashma jachda ae..."],
      [14, "Jachda ae gore mukhde te..."],
      [28, "Mundaya sun sun ke tere dukhde ve..."],
      [42, "Tenu kala chashma jachda ae!"]
    ]
  },
  {
    id: "jCEdTq3j-0U",
    title: "Gallan Goodiyaan",
    artist: "Dil Dhadakne Do Cast",
    region: "india",
    lang: "Hindi",
    crowds: ["family", "friends20s", "lounge30s"],
    moods: ["dance", "family"],
    bpm: 124,
    energy: 8,
    lyrics: [
      [0, "Main daalun taal pe bhangra..."],
      [15, "Tu bhi gidda paa le..."],
      [30, "Aaja nachle, sabko saath le!"]
    ]
  },
  {
    id: "VNs_cCtdbPc",
    title: "Brown Munde",
    artist: "AP Dhillon",
    region: "india_punjabi",
    lang: "Punjabi",
    crowds: ["genz", "friends20s"],
    moods: ["banger", "chill"],
    bpm: 128,
    energy: 8,
    lyrics: [
      [0, "Oh, brown munde!"],
      [15, "Desi hip-hop groove taking over..."],
      [35, "Turn up the bass for midnight!"]
    ]
  },
  {
    id: "II2EO3Nw4m0",
    title: "Badtameez Dil",
    artist: "Benny Dayal",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "family", "genz"],
    moods: ["dance", "banger"],
    bpm: 130,
    energy: 9,
    peakStart: 20,
    peakEnd: 85,
    lyrics: [
      [0, "Badtameez dil, badtameez dil..."],
      [15, "Maane na, maane na!"],
      [30, "Peak party energy on the dancefloor"]
    ]
  },
  {
    id: "PQmDUEv939A",
    title: "Chaiyya Chaiyya",
    artist: "Sukhwinder Singh",
    region: "india",
    lang: "Hindi",
    crowds: ["family", "lounge30s", "friends20s"],
    moods: ["throwback", "dance"],
    bpm: 118,
    energy: 7,
    lyrics: [
      [0, "Chal chaiyya chaiyya chaiyya..."],
      [18, "90s classic rhythm rolling in..."],
      [35, "Sing along with the whole room!"]
    ]
  },
  {
    id: "NTHz9ephYTw",
    title: "Kar Gayi Chull",
    artist: "Badshah & Fazilpuria",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "genz", "family"],
    moods: ["banger", "dance"],
    bpm: 124,
    energy: 9,
    lyrics: [
      [0, "Arre ladki beautiful kar gayi chull..."],
      [18, "31 Dec house party anthem!"],
      [35, "Hands in the air!"]
    ]
  },
  {
    id: "udra3Mfw2oo",
    title: "London Thumakda",
    artist: "Labh Janjua & Neha Kakkar",
    region: "india",
    lang: "Hindi / Punjabi",
    crowds: ["family", "friends20s", "lounge30s"],
    moods: ["dance", "throwback"],
    bpm: 128,
    energy: 9,
    lyrics: [
      [0, "Lathe di chadar utte saleti rang mahiya..."],
      [18, "Ho London thumakda!"],
      [35, "Everyone on the floor!"]
    ]
  },
  {
    id: "Wd2B8OAotU8",
    title: "Nashe Si Chadh Gayi",
    artist: "Arijit Singh",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "genz", "lounge30s"],
    moods: ["banger", "dance", "chill"],
    bpm: 122,
    energy: 8,
    lyrics: [
      [0, "Nashe si chadh gayi oye..."],
      [18, "Kudi nashe si chadh gayi!"]
    ]
  },
  {
    id: "qFkNATtc3mc",
    title: "Ghungroo",
    artist: "Arijit Singh & Shilpa Rao",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "lounge30s", "family"],
    moods: ["chill", "dance"],
    bpm: 120,
    energy: 8,
    lyrics: [
      [0, "Main toh ainvayi ainvayi lut gaya..."],
      [18, "Toot gaye ghungroo!"]
    ]
  },
  {
    id: "5y0t9hUYjzs",
    title: "31 December Party Night Songs Remix",
    artist: "PVT MAD MUSIC",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "family", "genz", "marathi_community", "punjabi_community"],
    moods: ["banger", "dance", "desi_dhol"],
    bpm: 128,
    energy: 10,
    trending: true,
    peakStart: 12,
    peakEnd: 180
  },
  {
    id: "Z6NMJ1ig9gw",
    title: "New Year Party Dance Anthems 2027",
    artist: "KEDROCK · T-Series",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "family", "genz", "marathi_community", "punjabi_community"],
    moods: ["banger", "dance", "desi_dhol"],
    bpm: 128,
    energy: 10,
    trending: true,
    peakStart: 15,
    peakEnd: 180
  },
  {
    id: "k3ijQJjUbTs",
    title: "Soulmate",
    artist: "Badshah & Arijit Singh",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "genz", "family", "lounge30s"],
    moods: ["dance", "chill", "banger"],
    bpm: 116,
    energy: 8,
    trending: true,
    peakStart: 20,
    peakEnd: 82
  },
  {
    id: "GvXDq-P1NB8",
    title: "Akhiyaan Gulaab",
    artist: "Mitraz",
    region: "india",
    lang: "Hindi",
    crowds: ["genz", "friends20s", "family"],
    moods: ["dance", "chill"],
    bpm: 118,
    energy: 8,
    trending: true,
    peakStart: 16,
    peakEnd: 78
  },
  {
    id: "AFTIVN8rRbI",
    title: "Sajni",
    artist: "Arijit Singh",
    region: "india",
    lang: "Hindi",
    crowds: ["family", "lounge30s", "friends20s"],
    moods: ["chill"],
    bpm: 102,
    energy: 6,
    trending: true
  },
  {
    id: "gJLVTKhTnog",
    title: "Husn",
    artist: "Anuv Jain",
    region: "india",
    lang: "Hindi",
    crowds: ["genz", "lounge30s", "friends20s"],
    moods: ["chill"],
    bpm: 98,
    energy: 6,
    trending: true
  },
  {
    id: "LK7-_dgAVQE",
    title: "Tauba Tauba",
    artist: "Karan Aujla",
    region: "india_punjabi",
    lang: "Punjabi / Hindi",
    crowds: ["friends20s", "genz", "family", "punjabi_community"],
    moods: ["banger", "dance"],
    bpm: 126,
    energy: 10,
    trending: true,
    peakStart: 22,
    peakEnd: 82
  },
  {
    id: "hxMNYkLN7tI",
    title: "Aaj Ki Raat",
    artist: "Madhubanti Bagchi & Divya Kumar",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "genz", "family", "marathi_community"],
    moods: ["banger", "dance"],
    bpm: 124,
    energy: 9,
    trending: true
  },
  {
    id: "zqHUMF9syFA",
    title: "Jhoome Jo Pathaan",
    artist: "Arijit Singh & Sukriti Kakar",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "family", "genz"],
    moods: ["banger", "dance"],
    bpm: 128,
    energy: 9,
    trending: true
  },
  {
    id: "huxhqphtDrM",
    title: "Besharam Rang",
    artist: "Shilpa Rao & Caralisa Monteiro",
    region: "india",
    lang: "Hindi",
    crowds: ["friends20s", "lounge30s", "genz"],
    moods: ["chill", "dance"],
    bpm: 118,
    energy: 8
  },
  {
    id: "Bi7sSC046dk",
    title: "Chaleya",
    artist: "Arijit Singh & Shilpa Rao",
    region: "india",
    lang: "Hindi",
    crowds: ["family", "friends20s", "lounge30s"],
    moods: ["dance", "chill"],
    bpm: 116,
    energy: 8
  },
  {
    id: "5Eqb_-j3FDA",
    title: "Pasoori",
    artist: "Ali Sethi & Shae Gill",
    region: "india_punjabi",
    lang: "Punjabi / Urdu",
    crowds: ["friends20s", "lounge30s", "family"],
    moods: ["chill", "dance"],
    bpm: 114,
    energy: 7
  },
  {
    id: "X7WXHhokylc",
    title: "Tere Vaaste",
    artist: "Varun Jain & Sachin-Jigar",
    region: "india",
    lang: "Hindi",
    crowds: ["family", "friends20s", "genz"],
    moods: ["dance", "chill"],
    bpm: 118,
    energy: 7
  },
  {
    id: "BddP6PYo2gs",
    title: "Kesariya",
    artist: "Arijit Singh",
    region: "india",
    lang: "Hindi",
    crowds: ["family", "lounge30s", "friends20s"],
    moods: ["chill"],
    bpm: 112,
    energy: 6,
    lyrics: [
      [0, "Kesariya tera ishq hai piya..."],
      [20, "Rang jaaun jo main haath lagaaun"]
    ]
  },

  // GLOBAL / USA / UK
  {
    id: "KEG7b851Ric",
    title: "Taste",
    artist: "Sabrina Carpenter",
    region: "global",
    lang: "English",
    crowds: ["genz", "friends20s"],
    moods: ["dance", "banger"],
    bpm: 113,
    energy: 8,
    trending: true
  },
  {
    id: "eVli-tstM5E",
    title: "Espresso",
    artist: "Sabrina Carpenter",
    region: "global",
    lang: "English",
    crowds: ["genz", "friends20s", "family"],
    moods: ["dance", "chill"],
    bpm: 104,
    energy: 8,
    trending: true
  },
  {
    id: "WcIcVapfqXw",
    title: "Calm Down",
    artist: "Rema & Selena Gomez",
    region: "global",
    lang: "English",
    crowds: ["friends20s", "genz", "family", "lounge30s"],
    moods: ["chill", "dance"],
    bpm: 107,
    energy: 8,
    trending: true
  },
  {
    id: "kPa7bsKwL-c",
    title: "Die With A Smile",
    artist: "Lady Gaga & Bruno Mars",
    region: "global",
    lang: "English",
    crowds: ["lounge30s", "family", "friends20s"],
    moods: ["chill"],
    bpm: 100,
    energy: 6
  },
  {
    id: "4NRXx6U8ABQ",
    title: "Blinding Lights",
    artist: "The Weeknd",
    region: "global",
    lang: "English",
    crowds: ["friends20s", "genz", "family", "lounge30s"],
    moods: ["dance", "banger"],
    bpm: 128,
    energy: 9,
    peakStart: 25,
    peakEnd: 90,
    lyrics: [
      [0, "I've been tryna call..."],
      [14, "I've been on my own for long enough..."],
      [28, "Ooh, I'm blinded by the lights!"],
      [45, "No, I can't sleep until I feel your touch"]
    ]
  },
  {
    id: "JRfuAukYTKg",
    title: "Titanium",
    artist: "David Guetta ft. Sia",
    region: "global",
    lang: "English",
    crowds: ["friends20s", "genz", "lounge30s"],
    moods: ["banger", "throwback"],
    bpm: 126,
    energy: 10,
    peakStart: 45,
    peakEnd: 110,
    lyrics: [
      [0, "You shout it out, but I can't hear a word you say..."],
      [18, "I'm bulletproof, nothing to lose..."],
      [32, "Fire away, fire away — I am titanium!"]
    ]
  },
  {
    id: "TUVcZfQe-Kw",
    title: "Levitating",
    artist: "Dua Lipa",
    region: "global",
    lang: "English",
    crowds: ["friends20s", "genz", "family"],
    moods: ["dance", "chill"],
    bpm: 122,
    energy: 8,
    lyrics: [
      [0, "If you wanna run away with me, I know a galaxy..."],
      [18, "You want me, I want you, baby..."],
      [32, "I'm levitating!"]
    ]
  },
  {
    id: "OPf0YbXqDm0",
    title: "Uptown Funk",
    artist: "Mark Ronson ft. Bruno Mars",
    region: "global",
    lang: "English",
    crowds: ["family", "lounge30s", "friends20s"],
    moods: ["dance", "throwback"],
    bpm: 115,
    energy: 8,
    lyrics: [
      [0, "This hit, that ice cold..."],
      [16, "Don't believe me just watch!"],
      [32, "Uptown funk you up!"]
    ]
  },
  {
    id: "FGBhQbmPwH8",
    title: "One More Time",
    artist: "Daft Punk",
    region: "europe",
    lang: "English",
    crowds: ["friends20s", "lounge30s", "genz"],
    moods: ["chill", "throwback", "banger"],
    bpm: 123,
    energy: 8,
    lyrics: [
      [0, "One more time, we're gonna celebrate!"],
      [20, "Oh yeah, all right, don't stop the dancing!"]
    ]
  },

  // LATIN AMERICA / SPAIN
  {
    id: "NUsoVlDFqZg",
    title: "Bailando",
    artist: "Enrique Iglesias",
    region: "latam",
    lang: "Spanish",
    crowds: ["friends20s", "family", "lounge30s"],
    moods: ["dance", "banger"],
    bpm: 120,
    energy: 9,
    trending: true
  },
  {
    id: "kJQP7kiw5Fk",
    title: "Despacito",
    artist: "Luis Fonsi & Daddy Yankee",
    region: "latam",
    lang: "Spanish",
    crowds: ["family", "friends20s", "lounge30s"],
    moods: ["dance", "chill"],
    bpm: 118,
    energy: 7,
    lyrics: [
      [0, "Sí, sabes que ya llevo un rato mirándote..."],
      [20, "Despacito... quiero respirar tu cuello despacito!"]
    ]
  },

  // EUROPE
  {
    id: "IcrbM1l_BoI",
    title: "Wake Me Up",
    artist: "Avicii",
    region: "europe",
    lang: "English",
    crowds: ["friends20s", "family", "lounge30s"],
    moods: ["banger", "dance", "throwback"],
    bpm: 124,
    energy: 9,
    lyrics: [
      [0, "Feeling my way through the darkness..."],
      [18, "So wake me up when it's all over!"]
    ]
  },
  {
    id: "6Ejga4kJUts",
    title: "Freed From Desire",
    artist: "Gala",
    region: "europe",
    lang: "English",
    crowds: ["friends20s", "lounge30s"],
    moods: ["throwback", "banger"],
    bpm: 128,
    energy: 9,
    lyrics: [
      [0, "My love has got no money, he's got his strong beliefs..."],
      [18, "Freed from desire, mind and senses purified!"]
    ]
  },

  // EAST ASIA
  {
    id: "yMmY4rL93EQ",
    title: "APT.",
    artist: "ROSÉ & Bruno Mars",
    region: "eastasia",
    lang: "English / Korean",
    crowds: ["genz", "friends20s", "family"],
    moods: ["banger", "dance"],
    bpm: 149,
    energy: 10
  },
  {
    id: "gdZLi9oWNZg",
    title: "Dynamite",
    artist: "BTS",
    region: "eastasia",
    lang: "English / Korean",
    crowds: ["family", "genz", "friends20s"],
    moods: ["dance", "chill"],
    bpm: 114,
    energy: 8,
    lyrics: [
      [0, "Cos ah ah I'm in the stars tonight..."],
      [18, "Shining through the city with a little funk and soul!"]
    ]
  },
  {
    id: "9bZkp7q19f0",
    title: "Gangnam Style",
    artist: "PSY",
    region: "eastasia",
    lang: "Korean",
    crowds: ["family", "friends20s", "genz"],
    moods: ["banger", "throwback"],
    bpm: 132,
    energy: 10,
    lyrics: [
      [0, "Oppa Gangnam Style!"],
      [18, "Eh, sexy lady!"]
    ]
  }
];

// Merge verified EXTRA_TRACKS from catalog-data.js if loaded (deduplicated by ID)
if (typeof EXTRA_TRACKS !== 'undefined' && Array.isArray(EXTRA_TRACKS)) {
  const existingIds = new Set(TRACK_CATALOG.map((t) => t.id));
  EXTRA_TRACKS.forEach((t) => {
    if (!existingIds.has(t.id)) {
      TRACK_CATALOG.push(t);
      existingIds.add(t.id);
    }
  });
}

function recommendPlaylist({ region, crowd, mood }) {
  // Special Fusion Mode: Interleave Marathi + Hindi + Punjabi + English famous hits (fully randomized each session)
  if (region === 'india_fusion') {
    const scoreTrack = (t) => {
      const s = (t.trending ? (mood === 'banger' ? 32 : 18) : 0) + (t.moods.includes(mood) ? 16 : 0) + (t.crowds.includes(crowd) ? 10 : 0) + Math.random() * 32;
      return { ...t, score: s };
    };
    const marathi = TRACK_CATALOG.filter((t) => t.region === 'india_marathi').map(scoreTrack).sort((a, b) => b.score - a.score);
    const punjabi = TRACK_CATALOG.filter((t) => t.region === 'india_punjabi' || t.lang.includes('Punjabi')).map(scoreTrack).sort((a, b) => b.score - a.score);
    const hindi = TRACK_CATALOG.filter((t) => t.region === 'india' && !t.lang.includes('Punjabi')).map(scoreTrack).sort((a, b) => b.score - a.score);
    const english = TRACK_CATALOG.filter((t) => t.region === 'global' || t.lang === 'English' || t.id === 'yMmY4rL93EQ').map(scoreTrack).sort((a, b) => b.score - a.score);

    const fusion = [];
    const seen = new Set();
    const buckets = [marathi, hindi, punjabi, english];
    // Shuffle language bucket order so each Fusion session starts with a fresh language & track
    for (let i = buckets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [buckets[i], buckets[j]] = [buckets[j], buckets[i]];
    }
    for (let round = 0; round < 10 && fusion.length < 36; round++) {
      for (const bucket of buckets) {
        const next = bucket.find((t) => !seen.has(t.id));
        if (next) {
          seen.add(next.id);
          fusion.push(next);
        }
      }
    }
    return fusion;
  }

  const isIndiaRegion = region.startsWith('india');

  // 1. Filter by region (india includes all Indian sub-regions: Marathi, Hindi, Punjabi, South)
  let pool = TRACK_CATALOG.filter((t) => {
    if (region === 'india') return t.region.startsWith('india');
    if (isIndiaRegion) return t.region === region || t.region === 'india';
    return t.region === region;
  });

  // Supplement with global crossover hits if a sub-region has fewer than 10 tracks
  if (pool.length < 10) {
    const existingIds = new Set(pool.map((t) => t.id));
    const extras = TRACK_CATALOG.filter((t) => t.region === 'global' && !existingIds.has(t.id));
    pool = [...pool, ...extras];
  }

  const scored = pool.map((track) => {
    let score = 0;
    if (track.region === region) score += 55;
    else if (isIndiaRegion && track.region.startsWith('india')) score += 35;

    if (track.moods.includes(mood)) score += 30;
    else if (mood === 'banger' && track.energy >= 8) score += 12;

    if (track.crowds.includes(crowd)) score += 25;
    if (track.trending) score += (mood === 'banger' ? 32 : 18); // Prioritize 2025/2026 latest hits

    // Strong DJ shuffle jitter so ANY playlist starts with a fresh randomized order
    score += Math.random() * 38;
    return { ...track, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 32);

  // Guarantee at least 3 latest trending songs are present in the playlist
  const trendingPool = pool.filter((t) => t.trending && !top.some((x) => x.id === t.id));
  const currentTrendingCount = top.filter((t) => t.trending).length;
  for (let i = 0; i < Math.max(0, 3 - currentTrendingCount) && trendingPool.length > 0; i++) {
    top[top.length - 1 - i] = { ...trendingPool[i], score: 90 };
  }

  // Diversity Guard: avoid back-to-back same artist while keeping #1 exact match first
  for (let i = 1; i < top.length - 1; i++) {
    if (top[i].artist === top[i - 1].artist) {
      const swapIdx = top.findIndex((t, idx) => idx > i && t.artist !== top[i - 1].artist);
      if (swapIdx !== -1) {
        [top[i], top[swapIdx]] = [top[swapIdx], top[i]];
      }
    }
  }

  return top;
}
