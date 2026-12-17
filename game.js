/**
 * Gold Miner Fishing Quiz — Full Playable Engine & Plug-in Controller (Step 3)
 * - Decoupled data via questions.json / initGame(config) / window.postMessage
 * - Sprite-sheet animation support for PIC/ assets with automatic white-bg keying
 * - All UI text and comments in English for future translation support
 */
(function (global) {
  "use strict";

  const OPTION_META = {
    A: { color: "#EF4444", dark: "#B91C1C", fishKey: "fishA", speciesId: "sebarau" },
    B: { color: "#F97316", dark: "#C2410C", fishKey: "fishB", speciesId: "tilapia" },
    C: { color: "#10B981", dark: "#047857", fishKey: "fishC", speciesId: "patin" },
    D: { color: "#EAB308", dark: "#A16207", fishKey: "fishD", speciesId: "haruan" }
  };

  // 12-Boat Upgrade Ladder (doubled pricing for engaging multi-round progression!)
  const SHOP_BOATS = [
    {
      id: "wood",
      name: "Wooden Boat",
      price: 0,
      perkLabel: "Classic Starter",
      desc: "Reliable wooden rowboat for lake & sea fishing.",
      speedMult: 1.0,
      coinMult: 1.0,
      shinyBonus: 0,
      imgKey: "boat",
      frontKey: "boatFront",
      imgSrc: "PIC/boats/boat-wooden-v1.png",
      scaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      frontCutY: null
    },
    {
      id: "bamboo",
      name: "Bamboo Raft",
      price: 160,
      perkLabel: "+10% Boat Speed",
      desc: "Light handcrafted bamboo raft with a cozy wooden stool.",
      speedMult: 1.1,
      coinMult: 1.0,
      shinyBonus: 0,
      imgKey: "boat_bamboo",
      imgSrc: "PIC/boats/boat-bamboo-raft-v1.png",
      scaleMult: 1.05,
      offsetX: 10,
      offsetY: 15,
      frontCutY: null
    },
    {
      id: "banana",
      name: "Banana Boat",
      price: 300,
      perkLabel: "+18% Boat Speed",
      desc: "Bouncy bright-yellow inflatable banana cruiser!",
      speedMult: 1.18,
      coinMult: 1.0,
      shinyBonus: 0,
      imgKey: "boat_banana",
      imgSrc: "PIC/boats/boat-banana-v1.png",
      scaleMult: 1.06,
      offsetX: 4,
      offsetY: 10,
      frontCutY: null
    },
    {
      id: "speedboat",
      name: "Turbo Speedboat",
      price: 520,
      perkLabel: "+30% Boat Speed",
      desc: "Sail much faster to chase fishes & treasure chests!",
      speedMult: 1.3,
      coinMult: 1.0,
      shinyBonus: 0,
      imgKey: "boat_speedboat",
      imgSrc: "PIC/boats/boat-speedboat-v1.png",
      scaleMult: 1.06,
      offsetX: 4,
      offsetY: -5,
      frontCutY: 0.53
    },
    {
      id: "steamboat",
      name: "Paddle Steamboat",
      price: 760,
      perkLabel: "+15% Speed · +15% 🪙",
      desc: "Classic red-and-gold river paddle steamer.",
      speedMult: 1.15,
      coinMult: 1.15,
      shinyBonus: 0,
      imgKey: "boat_steamboat",
      imgSrc: "PIC/boats/boat-steamboat-v1.png",
      scaleMult: 1.24,
      offsetX: -32,
      offsetY: -28,
      frontCutY: 0.62
    },
    {
      id: "pearl",
      name: "Pearl Shell",
      price: 1040,
      perkLabel: "+20% 🪙 · ✨ +8% Shiny",
      desc: "Iridescent giant pearl shell blessed with Shiny luck!",
      speedMult: 1.15,
      coinMult: 1.2,
      shinyBonus: 0.08,
      imgKey: "boat_pearl",
      imgSrc: "PIC/boats/boat-pearl-shell-v1.png",
      scaleMult: 1.2,
      offsetX: -14,
      offsetY: -24,
      frontCutY: 0.54
    },
    {
      id: "viking",
      name: "Viking Longship",
      price: 1360,
      perkLabel: "+25% Speed · +20% 🪙",
      desc: "Carved dragon-prow longship lined with warrior shields!",
      speedMult: 1.25,
      coinMult: 1.2,
      shinyBonus: 0.04,
      imgKey: "boat_viking",
      imgSrc: "PIC/boats/boat-viking-longship-v1.png",
      scaleMult: 1.28,
      offsetX: -16,
      offsetY: -32,
      frontCutY: 0.62
    },
    {
      id: "pirate",
      name: "Pirate Galleon",
      price: 1700,
      perkLabel: "+18% Speed · +32% 🪙",
      desc: "Plunder 32% extra coins from every catch & chest!",
      speedMult: 1.18,
      coinMult: 1.32,
      shinyBonus: 0.05,
      imgKey: "boat_pirate",
      imgSrc: "PIC/boats/boat-pirate-v1.png",
      scaleMult: 1.28,
      offsetX: -28,
      offsetY: -32,
      frontCutY: 0.64
    },
    {
      id: "ice",
      name: "Ice Crystal Boat",
      price: 2100,
      perkLabel: "+25% Spd · +25% 🪙 · ✨+10%",
      desc: "Mystic glacial crystal skiff radiating frosty fortune!",
      speedMult: 1.25,
      coinMult: 1.25,
      shinyBonus: 0.1,
      imgKey: "boat_ice",
      imgSrc: "PIC/boats/boat-ice-crystal-v1.png",
      scaleMult: 1.14,
      offsetX: 2,
      offsetY: -20,
      frontCutY: 0.48
    },
    {
      id: "space",
      name: "Space Hovercraft",
      price: 2600,
      perkLabel: "+42% Boat Speed · +25% 🪙",
      desc: "Fastest futuristic neon hovercraft on the ocean!",
      speedMult: 1.42,
      coinMult: 1.25,
      shinyBonus: 0.08,
      imgKey: "boat_space",
      imgSrc: "PIC/boats/boat-space-hover-v1.png",
      scaleMult: 1.2,
      offsetX: 0,
      offsetY: -24,
      frontCutY: 0.51
    },
    {
      id: "dragon",
      name: "Golden Dragon",
      price: 3300,
      perkLabel: "+30% Spd · +35% 🪙 · ✨+15%",
      desc: "Majestic golden dragon boat brimming with treasure luck!",
      speedMult: 1.3,
      coinMult: 1.35,
      shinyBonus: 0.15,
      imgKey: "boat_dragon",
      imgSrc: "PIC/boats/boat-golden-dragon-v1.png",
      scaleMult: 1.28,
      offsetX: -14,
      offsetY: -32,
      frontCutY: 0.6
    },
    {
      id: "palace",
      name: "Imperial Dragon Palace",
      price: 4400,
      perkLabel: "+38% Spd · +50% 🪙 · ✨+20%",
      desc: "Ultimate mythic royal dragon vessel with grand pavilion!",
      speedMult: 1.38,
      coinMult: 1.5,
      shinyBonus: 0.2,
      imgKey: "boat_palace",
      imgSrc: "PIC/boats/boat-golden-dragon-v2.png",
      scaleMult: 1.38,
      offsetX: -22,
      offsetY: -42,
      frontCutY: 0.65
    }
  ];

  const SHOP_RODS = [
    {
      id: "classic",
      name: "Bamboo Rod",
      price: 0,
      perkLabel: "Classic Starter",
      desc: "Balanced casting and reeling speed.",
      extendMult: 1.0,
      retractMult: 1.0,
      coinBonus: 0,
      filter: "none",
      lineColor: "rgba(248, 250, 252, 0.95)",
      hookColor: "#E2E8F0",
      imgSrc: "PIC/rods/fishing-rod-v1.png"
    },
    {
      id: "frost",
      name: "Frost-Tech Rod",
      price: 150,
      perkLabel: "+15% Reel Speed",
      desc: "Icy cyan carbon rod that reels in catches faster.",
      extendMult: 1.06,
      retractMult: 1.15,
      coinBonus: 0,
      filter: "hue-rotate(165deg) saturate(1.7) brightness(1.1)",
      lineColor: "#7DD3FC",
      hookColor: "#38BDF8",
      imgSrc: "PIC/rods/fishing-rod-v1.png"
    },
    {
      id: "blaze",
      name: "Blaze Flame Rod",
      price: 320,
      perkLabel: "+25% Reel · +15% Cast",
      desc: "Fiery turbo rod built for rapid-fire speed runs!",
      extendMult: 1.15,
      retractMult: 1.25,
      coinBonus: 2,
      filter: "hue-rotate(-28deg) saturate(2.1) brightness(1.06)",
      lineColor: "#FDBA74",
      hookColor: "#FB923C",
      imgSrc: "PIC/rods/fishing-rod-v1.png"
    },
    {
      id: "royal",
      name: "Royal Gold Rod",
      price: 550,
      perkLabel: "+32% Reel · +5 🪙/Catch",
      desc: "Radiant golden rod that awards bonus coins every catch!",
      extendMult: 1.2,
      retractMult: 1.32,
      coinBonus: 5,
      filter: "sepia(0.9) saturate(2.5) hue-rotate(8deg) brightness(1.15)",
      lineColor: "#FEF08A",
      hookColor: "#FACC15",
      imgSrc: "PIC/rods/fishing-rod-v1.png"
    }
  ];

  const FISHPEDIA_SPECIES = [
    { id: "sebarau", name: "Sebarau", sheet: "PIC/fish/sebarau-swim-v1/sebarau-swim-sheet.png", minKg: 1.2, maxKg: 5.8, source: "Option A Fish" },
    { id: "tilapia", name: "Tilapia", sheet: "PIC/fish/tilapia-swim-v1/tilapia-swim-sheet.png", minKg: 0.8, maxKg: 3.6, source: "Option B Fish" },
    { id: "patin", name: "Patin", sheet: "PIC/fish/patin-swim-v1/patin-swim-sheet.png", minKg: 2.0, maxKg: 8.5, source: "Option C Fish" },
    { id: "haruan", name: "Haruan", sheet: "PIC/fish/haruan-swim-v1/haruan-swim-sheet.png", minKg: 1.0, maxKg: 4.5, source: "Option D Fish" },
    { id: "toman", name: "Giant Toman", sheet: "PIC/fish/toman-swim-v1/toman-swim-sheet.png", minKg: 4.5, maxKg: 14.0, source: "✨ Mystery Fish" },
    { id: "catfish", name: "River Catfish", sheet: "PIC/fish/catfish-swim-v1/catfish-swim-sheet.png", minKg: 2.5, maxKg: 11.0, source: "✨ Mystery Fish" },
    { id: "shark", name: "Reef Shark", sheet: "PIC/fish/shark-swim-v1/shark-swim-sheet.png?v=2", minKg: 18.0, maxKg: 65.0, source: "✨ Mystery Fish" },
    { id: "manta", name: "Manta Ray", sheet: "PIC/fish/manta-swim-v1/manta-swim-sheet.png", minKg: 25.0, maxKg: 95.0, source: "✨ Mystery Fish" }
  ];

  // Fallback embedded copy of SEJ 10 questions so file:// double-click also works
  const FALLBACK_CONFIG = {
    subject: "SEJ (Sejarah)",
    title: "Tamadun India, China & Islam",
    questionCount: 10,
    questions: [
      {
        id: "sej_01",
        question:
          "Apabila berakhirnya Tamadun Indus, berlaku perubahan dalam perkembangan Tamadun India. Pusat perkembangan Tamadun India beralih ke",
        options: {
          A: "Lembah Indus",
          B: "Lembah Ganges",
          C: "Sungai Godaveri",
          D: "Sungai Mahanadi"
        },
        answer: "B",
        explanation:
          "After the decline of the Indus Civilization, the center of Indian Civilization shifted to the fertile Ganges Valley (Lembah Ganges)."
      },
      {
        id: "sej_02",
        question:
          "Istilah berikut berkaitan dengan kerajaan Tamadun India.\n· Mahajanapada\nIstilah tersebut merujuk kepada kerajaan ______",
        options: {
          A: "Lama",
          B: "Kecil",
          C: "Besar",
          D: "baharu"
        },
        answer: "C",
        explanation:
          "In Indian Civilization, Janapada refers to small kingdoms, whereas Mahajanapada refers to large kingdoms (kerajaan besar)."
      },
      {
        id: "sej_03",
        question: "Pada zaman Dinasti Qin, Pendidikan memberi penekanan kepada",
        options: {
          A: "nilai moral",
          B: "keagamaan",
          C: "kemahiran teknikal",
          D: "pemahaman undang-undang"
        },
        answer: "C",
        explanation:
          "During the Qin Dynasty, education emphasized practical and technical skills (kemahiran teknikal) to support state administration and warfare."
      },
      {
        id: "sej_04",
        question:
          "Apakah kerajaan yang muncul sebagai kuasa penting di timur laut India antara tahun 540 SM hingga 490 SM?",
        options: {
          A: "Gupta",
          B: "Magadha",
          C: "Maurya",
          D: "Nanda"
        },
        answer: "B",
        explanation:
          "Magadha emerged as a major power in northeastern India between 540 BCE and 490 BCE."
      },
      {
        id: "sej_05",
        question: "Apakah sumbangan penting Maharaja Shi Huangdi terhadap China?",
        options: {
          A: "Mengasaskan Dinasti Han",
          B: "Menyatukan China",
          C: "Membuka Laluan Sutera",
          D: "Mencipta kertas"
        },
        answer: "B",
        explanation:
          "Emperor Shi Huangdi unified the warring states of China under one centralized Qin Dynasty."
      },
      {
        id: "sej_06",
        question:
          "Apakah maksud perkataan “jahala” yang menjadi asal perkataan Jahiliah?",
        options: {
          A: "Berani",
          B: "Jahil",
          C: "Bijaksana",
          D: "Mulia"
        },
        answer: "B",
        explanation:
          "The Arabic word 'jahala' means ignorant or lacking knowledge/guidance (jahil)."
      },
      {
        id: "sej_07",
        question:
          "Apakah sistem masyarakat yang diamalkan oleh masyarakat Arab sebelum kedatangan Islam?",
        options: {
          A: "Sistem feudal",
          B: "Sistem demokrasi",
          C: "Sistem kabilah",
          D: "Sistem kesultanan"
        },
        answer: "C",
        explanation:
          "Pre-Islamic Arab society practiced the tribal/clan system (sistem kabilah)."
      },
      {
        id: "sej_08",
        question:
          "Siapakah yang mengetuai sesebuah kabilah dalam masyarakat Arab Jahiliah?",
        options: {
          A: "Khalifah",
          B: "Syeikh",
          C: "Imam",
          D: "Gabenor"
        },
        answer: "B",
        explanation: "Each tribe (kabilah) was led by a chief known as a Syeikh."
      },
      {
        id: "sej_09",
        question:
          "Apakah agama yang diamalkan oleh masyarakat Arab Jahiliah yang menyembah berhala?",
        options: {
          A: "Majusi",
          B: "Yahudi",
          C: "Nasrani",
          D: "Wathani"
        },
        answer: "D",
        explanation:
          "Wathani refers to the idol-worshipping religion practiced by pre-Islamic Arabs."
      },
      {
        id: "sej_10",
        question: "Apakah seni bina masjid yang terawal dihasilkan oleh Tamadun Islam?",
        options: {
          A: "Masjid Madinah",
          B: "Masjid Haram",
          C: "Masjid Kaherah",
          D: "Masjid Quba’"
        },
        answer: "D",
        explanation: "Masjid Quba' is the earliest mosque built in Islamic Civilization."
      }
    ]
  };

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  /**
   * Hybrid Audio Engine:
   * - Supports custom .mp3 overrides in AUDIO/ via AUDIO/audio-config.json (zero 404s)
   * - Built-in Tropical Island Marimba BGM (Normal & Frenzy tempos) + full fishing/power-up SFX
   */
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.unlocked = false;

      // Custom .mp3 overrides loaded from AUDIO/audio-config.json
      this.customFiles = {};
      this.customBgmEl = null;
      this.customBgmSrc = "";
      this.customReelEl = null;
      this.customTickEl = null;

      // Built-in procedural BGM scheduler state
      this.bgmRunning = false;
      this.bgmMode = "normal"; // "normal" | "frenzy"
      this.bgmFrozen = false;
      this.bgmTimer = null;
      this.bgmStep = 0;

      // Built-in procedural reeling click state
      this.reelTimer = null;

      this._loadCustomConfig();
    }

    _loadCustomConfig() {
      fetch("AUDIO/audio-config.json")
        .then((res) => (res.ok ? res.json() : {}))
        .then((cfg) => {
          if (!cfg || typeof cfg !== "object") return;
          Object.keys(cfg).forEach((key) => {
            if (key.startsWith("_") || !cfg[key]) return;
            this.customFiles[key] = `AUDIO/${cfg[key]}`;
          });
        })
        .catch(() => {});
    }

    _ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    /** Called on first user gesture (click / keypress) to satisfy browser autoplay policy. */
    unlock() {
      this.unlocked = true;
      this._ensureContext();
      if (this.bgmRunning && !this.muted) {
        this._startBgmPlayback();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this._pauseBgmPlayback();
        this.stopReel();
      } else if (this.bgmRunning && this.unlocked) {
        this._startBgmPlayback();
      }
      return this.muted;
    }

    _playCustomSfx(key, volume = 0.7) {
      if (this.muted || !this.customFiles[key]) return false;
      try {
        const audio = new Audio(this.customFiles[key]);
        audio.volume = volume;
        audio.play().catch(() => {});
        return true;
      } catch (e) {
        return false;
      }
    }

    _tone({ freq, endFreq = null, type = "sine", duration = 0.14, gain = 0.12, delay = 0 }) {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      vol.gain.setValueAtTime(0.0001, now);
      vol.gain.linearRampToValueAtTime(gain, now + 0.012);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.025);
    }

    _noise({ duration = 0.25, freqStart = 600, freqEnd = 220, q = 1.2, gain = 0.09, delay = 0 }) {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const sr = ctx.sampleRate;
      const buf = ctx.createBuffer(1, Math.max(1, Math.floor(sr * duration)), sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      const now = ctx.currentTime + delay;
      filter.frequency.setValueAtTime(freqStart, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      filter.Q.value = q;

      const vol = ctx.createGain();
      vol.gain.setValueAtTime(0.0001, now);
      vol.gain.linearRampToValueAtTime(gain, now + Math.min(0.04, duration * 0.25));
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(vol);
      vol.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    /* ================= Background Music (Sunny Island Marimba Loop) ================= */

    startBgm(mode = "normal") {
      this.bgmMode = mode;
      this.bgmRunning = true;
      if (this.unlocked && !this.muted) {
        this._startBgmPlayback();
      }
    }

    setBgmMode(mode) {
      if (this.bgmMode === mode) return;
      this.bgmMode = mode;
      if (this.bgmRunning && this.unlocked && !this.muted) {
        if (this.customBgmEl) {
          this._syncCustomBgmRate();
        } else {
          this._startBgmPlayback();
        }
      }
    }

    setBgmFrozen(frozen) {
      if (this.bgmFrozen === Boolean(frozen)) return;
      this.bgmFrozen = Boolean(frozen);
      if (this.bgmRunning && this.unlocked && !this.muted) {
        if (this.customBgmEl) {
          this._syncCustomBgmRate();
        } else {
          this._startBgmPlayback();
        }
      }
    }

    _syncCustomBgmRate() {
      if (!this.customBgmEl) return;
      const baseRate = this.bgmMode === "frenzy" && !this.customFiles.bgmFrenzy ? 1.14 : 1.0;
      this.customBgmEl.playbackRate = this.bgmFrozen ? baseRate * 0.82 : baseRate;
      this.customBgmEl.volume = this.bgmFrozen ? 0.16 : 0.28;
    }

    stopBgm() {
      this.bgmRunning = false;
      this._pauseBgmPlayback();
    }

    /** Pause BGM without resetting playback position so resume continues seamlessly. */
    pauseBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.customBgmEl && !this.customBgmEl.paused) {
        this.customBgmEl.pause();
      }
    }

    /** Resume BGM from the exact timestamp where pauseBgm() stopped it. */
    resumeBgm() {
      if (this.muted || !this.bgmRunning) return;
      if (this.customBgmEl) {
        this._syncCustomBgmRate();
        if (this.customBgmEl.paused) this.customBgmEl.play().catch(() => {});
        return;
      }
      this._startBgmPlayback();
    }

    _pauseBgmPlayback() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.customBgmEl) {
        this.customBgmEl.pause();
        this.customBgmEl = null;
        this.customBgmSrc = "";
      }
    }

    _startBgmPlayback() {
      if (this.muted || !this.bgmRunning) return;

      // Prefer custom AUDIO/bgm-frenzy.mp3 or AUDIO/bgm-normal.mp3 if configured
      const customKey =
        this.bgmMode === "frenzy" && this.customFiles.bgmFrenzy ? "bgmFrenzy" : "bgmNormal";
      const targetSrc = this.customFiles[customKey];
      if (targetSrc) {
        // Keep playing seamlessly if the same track is already active
        if (this.customBgmEl && this.customBgmSrc === targetSrc) {
          this._syncCustomBgmRate();
          if (this.customBgmEl.paused) this.customBgmEl.play().catch(() => {});
          return;
        }
        this._pauseBgmPlayback();
        try {
          const el = new Audio(targetSrc);
          el.loop = true;
          this.customBgmEl = el;
          this.customBgmSrc = targetSrc;
          this._syncCustomBgmRate();
          el.play().catch(() => {});
          return;
        } catch (e) {}
      }
      this._pauseBgmPlayback();

      // Built-in Sunny Tropical Marimba & Bass Loop (C major pentatonic)
      const melodyNormal = [
        523.25, 0, 659.25, 587.33, 659.25, 0, 783.99, 0,
        880.0, 783.99, 659.25, 0, 587.33, 659.25, 523.25, 0,
        659.25, 0, 783.99, 880.0, 1046.5, 0, 880.0, 783.99,
        659.25, 587.33, 523.25, 0, 587.33, 0, 523.25, 0
      ];
      const bassNormal = [
        130.81, 0, 0, 0, 196.0, 0, 0, 0,
        174.61, 0, 0, 0, 196.0, 0, 0, 0,
        130.81, 0, 0, 0, 164.81, 0, 0, 0,
        174.61, 0, 196.0, 0, 130.81, 0, 196.0, 0
      ];

      const baseBpm = this.bgmMode === "frenzy" ? 142 : 112;
      const bpm = this.bgmFrozen ? Math.round(baseBpm * 0.72) : baseBpm;
      const stepMs = Math.round((60 / bpm / 2) * 1000); // eighth-note pulse

      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.bgmRunning) return;
        const idx = this.bgmStep % melodyNormal.length;
        const note = melodyNormal[idx];
        const bass = bassNormal[idx];

        // Soft marimba lead
        if (note > 0) {
          this._tone({
            freq: note,
            type: "sine",
            duration: this.bgmFrozen ? 0.28 : 0.19,
            gain: this.bgmFrozen ? 0.025 : 0.038
          });
          // Gentle wooden overtone
          this._tone({
            freq: note * 2,
            type: "triangle",
            duration: 0.08,
            gain: 0.011
          });
        }
        // Warm island bass pulse
        if (bass > 0) {
          this._tone({
            freq: bass,
            type: "triangle",
            duration: 0.24,
            gain: 0.042
          });
        }
        // Subtle shaker on off-beats
        if (idx % 2 === 1 && !this.bgmFrozen) {
          this._noise({
            duration: 0.035,
            freqStart: 5200,
            freqEnd: 3800,
            q: 2.5,
            gain: this.bgmMode === "frenzy" ? 0.015 : 0.009
          });
        }
        this.bgmStep += 1;
      }, stepMs);
    }

    /* ================= Reeling Loop (Fishing Reel Clicks) ================= */

    startReel(heavy = false) {
      this.stopReel();
      if (this.muted) return;
      if (this.customFiles.reel) {
        try {
          const el = new Audio(this.customFiles.reel);
          el.loop = true;
          el.volume = 0.45;
          el.playbackRate = heavy ? 0.72 : 1.1;
          el.play().catch(() => {});
          this.customReelEl = el;
          return;
        } catch (e) {}
      }

      const intervalMs = heavy ? 135 : 78;
      const click = () => {
        if (this.muted) return;
        this._tone({
          freq: heavy ? 460 : 880,
          endFreq: heavy ? 220 : 520,
          type: "triangle",
          duration: 0.028,
          gain: heavy ? 0.055 : 0.045
        });
      };
      click();
      this.reelTimer = setInterval(click, intervalMs);
    }

    stopReel() {
      if (this.reelTimer) {
        clearInterval(this.reelTimer);
        this.reelTimer = null;
      }
      if (this.customReelEl) {
        this.customReelEl.pause();
        this.customReelEl = null;
      }
    }

    /* ================= Gameplay & Power-Up SFX ================= */

    playLaunch() {
      if (this._playCustomSfx("cast", 0.65)) return;
      // Rod whoosh + water plop
      this._noise({ duration: 0.16, freqStart: 1200, freqEnd: 340, q: 1.5, gain: 0.08 });
      this._tone({ freq: 520, endFreq: 210, type: "triangle", duration: 0.12, gain: 0.07 });
      this._tone({ freq: 260, endFreq: 480, type: "sine", duration: 0.09, gain: 0.09, delay: 0.11 });
    }

    playHookHit() {
      if (this._playCustomSfx("hookHit", 0.7)) return;
      // Crisp bite pop + splash
      this._tone({ freq: 310, endFreq: 620, type: "sine", duration: 0.09, gain: 0.12 });
      this._noise({ duration: 0.09, freqStart: 950, freqEnd: 420, q: 1.4, gain: 0.06, delay: 0.02 });
    }

    playObstacle() {
      if (this._playCustomSfx("seaweed", 0.65)) return;
      // Soggy heavy drag thud
      this._tone({ freq: 165, endFreq: 95, type: "triangle", duration: 0.2, gain: 0.1 });
      this._noise({ duration: 0.18, freqStart: 360, freqEnd: 160, q: 1.0, gain: 0.07 });
    }

    playCorrect() {
      if (this._playCustomSfx("correct", 0.75)) return;
      // Bright celebratory arpeggio + coin sparkle
      this._tone({ freq: 523.25, type: "triangle", duration: 0.13, gain: 0.13, delay: 0 });
      this._tone({ freq: 659.25, type: "triangle", duration: 0.13, gain: 0.13, delay: 0.07 });
      this._tone({ freq: 783.99, type: "triangle", duration: 0.16, gain: 0.15, delay: 0.14 });
      this._tone({ freq: 1046.5, type: "sine", duration: 0.26, gain: 0.14, delay: 0.21 });
      this._tone({ freq: 1567.98, type: "sine", duration: 0.18, gain: 0.08, delay: 0.28 });
    }

    playCombo(combo = 2) {
      if (this._playCustomSfx("combo", 0.85)) return;
      // Escalating dazzling fanfare chord (pitch rises slightly with higher combo streaks!)
      const pitchBoost = Math.pow(1.06, Math.min(combo - 2, 6));
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((f, idx) => {
        this._tone({
          freq: f * pitchBoost,
          type: idx % 2 === 0 ? "triangle" : "sine",
          duration: 0.22,
          gain: 0.13,
          delay: idx * 0.055
        });
      });
    }

    playWrong() {
      if (this._playCustomSfx("wrong", 0.7)) return;
      // Gentle cartoon descending "uh-oh"
      this._tone({ freq: 290, endFreq: 210, type: "triangle", duration: 0.15, gain: 0.11, delay: 0 });
      this._tone({ freq: 210, endFreq: 135, type: "sawtooth", duration: 0.22, gain: 0.075, delay: 0.13 });
    }

    playChest() {
      if (this._playCustomSfx("chest", 0.75)) return;
      // Magical time-recovery chime
      [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
        this._tone({ freq: f, type: "sine", duration: 0.16, gain: 0.11, delay: idx * 0.065 });
      });
    }

    playStarfish() {
      if (this._playCustomSfx("starfish", 0.75)) return;
      // Sparkling high-score stars
      [880, 1108.73, 1318.51, 1760].forEach((f, idx) => {
        this._tone({ freq: f, type: "triangle", duration: 0.15, gain: 0.1, delay: idx * 0.055 });
      });
    }

    playPowerupCollect() {
      if (this._playCustomSfx("powerupCollect", 0.7)) return;
      // Crisp "ding-dong!" pickup into inventory
      this._tone({ freq: 659.25, type: "sine", duration: 0.11, gain: 0.12, delay: 0 });
      this._tone({ freq: 987.77, type: "sine", duration: 0.2, gain: 0.13, delay: 0.08 });
    }

    playFreezeFish() {
      if (this._playCustomSfx("freezeFish", 0.75)) return;
      // Icy crystal crackle + shimmering freeze chord
      this._noise({ duration: 0.22, freqStart: 4200, freqEnd: 1600, q: 2.2, gain: 0.09 });
      [1318.5, 1567.98, 2093.0].forEach((f, idx) => {
        this._tone({ freq: f, type: "sine", duration: 0.34, gain: 0.09, delay: idx * 0.045 });
      });
    }

    playFreezeTime() {
      if (this._playCustomSfx("freezeTime", 0.75)) return;
      // Stopwatch tick slowing to a halt + ethereal ice chime
      this._tone({ freq: 920, type: "triangle", duration: 0.04, gain: 0.09, delay: 0 });
      this._tone({ freq: 720, type: "triangle", duration: 0.05, gain: 0.08, delay: 0.09 });
      this._tone({ freq: 1046.5, endFreq: 523.25, type: "sine", duration: 0.42, gain: 0.11, delay: 0.16 });
      this._tone({ freq: 1567.98, type: "sine", duration: 0.38, gain: 0.07, delay: 0.2 });
    }

    playAimLine() {
      if (this._playCustomSfx("aimLine", 0.75)) return;
      // Crisp precision target-lock beep-ding
      this._tone({ freq: 740, type: "sine", duration: 0.08, gain: 0.1, delay: 0 });
      this._tone({ freq: 1108.73, type: "triangle", duration: 0.16, gain: 0.12, delay: 0.07 });
    }

    playFrenzyStart() {
      if (this._playCustomSfx("frenzyStart", 0.75)) return;
      // Exciting 3-note fanfare alert
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        this._tone({ freq: f, type: "sawtooth", duration: 0.12, gain: 0.065, delay: idx * 0.075 });
      });
    }

    playCountdownTick() {
      if (this.muted) return;
      if (this.customFiles.countdownTick) {
        // Prevent overlapping if the tick clip is longer than 1 second
        if (this.customTickEl) {
          this.customTickEl.pause();
          this.customTickEl.currentTime = 0;
        }
        try {
          const el = new Audio(this.customFiles.countdownTick);
          el.volume = 0.5;
          el.play().catch(() => {});
          this.customTickEl = el;
          return;
        } catch (e) {}
      }
      this._tone({ freq: 880, type: "sine", duration: 0.05, gain: 0.06 });
    }

    playFinish() {
      this.stopBgm();
      this.stopReel();
      if (this.customTickEl) {
        this.customTickEl.pause();
        this.customTickEl = null;
      }
      if (this._playCustomSfx("finish", 0.8)) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
        this._tone({ freq: n, type: "triangle", duration: 0.24, gain: 0.13, delay: idx * 0.09 });
      });
    }

    playWave() {
      if (this._playCustomSfx("wave", 0.7)) return;
      this._noise({ duration: 0.72, freqStart: 260, freqEnd: 920, q: 1.4, gain: 0.1 });
      this._noise({ duration: 0.45, freqStart: 880, freqEnd: 220, q: 1.2, gain: 0.08, delay: 0.3 });
    }
  }

  /* ================= Sprite geometry (measured from PIC/ assets) ================= */

  // Fishing rods (2172x724). Grip = cork handle point held by the angler's hands.
  const ROD_GRIP = { x: 270, y: 340 };
  const ROD_TIPS = {
    straight: { x: 2108, y: 218 },
    light: { x: 2118, y: 338 },
    strong: { x: 1968, y: 618 }
  };

  // Angler: seated idle image (1536x1024) and 3x3 animation sheets (400x402 per frame).
  // Layout values are tuned at a reference scale S = 1 (water surface at y = 133px).
  const ANGLER = {
    seatedScale: 0.14,
    frameScale: 0.3904,
    // Offset from seated-image origin to sheet-frame origin (keeps poses aligned)
    frameOffset: { x: 23.09, y: -6.13 },
    // Seated-image origin relative to the rod grip point
    seatedFromGrip: { x: -135, y: -58 },
    sheetCols: 3,
    sheetRows: 3,
    frameW: 400,
    frameH: 402,
    fps: 12,
    startFrame: 2
  };

  // The boat is drawn in two layers: the full boat behind the angler, then
  // boat-wooden-v1-front.png (front gunwale + hull only) in front of the angler's legs,
  // so the angler sits INSIDE the boat.
  const BOAT = { scale: 0.104, fromGrip: { x: -155, y: 3 } };
  const ROD = { scale: 0.12, gripAboveSurface: 44 };

  // Sun position in background-lake-v1.png (1536x1024)
  const SUN = { x: 1385, y: 68 };

  // Fish sheets: 4 columns x 3 rows, 384x362 per frame, sprites face LEFT.
  const FISH = {
    cols: 4,
    rows: 3,
    frameW: 384,
    frameH: 362,
    frames: 12,
    fps: 12,
    // Cream badge circle offset from frame center (left-facing), as frame ratios
    badgeOffset: { x: 13 / 384, y: -16 / 362 }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /**
   * Asset loader. All sprites are already transparent PNGs, so no pixel access is needed
   * (works with file:// too). Large images are pre-downscaled once for smooth rendering.
   */
  class AssetManager {
    constructor() {
      this.images = {};
      this.dims = {};
      this.loaded = false;
    }

    loadAll(onProgress) {
      const manifest = {
        background: { src: "PIC/background-lake-v1.png" },
        boat: { src: "PIC/boats/boat-wooden-v1.png", maxW: 700 },
        boatFront: { src: "PIC/boats/boat-wooden-v1-front.png", maxW: 700 },
        rodStraight: { src: "PIC/rods/fishing-rod-v1.png", maxW: 900 },
        rodLight: { src: "PIC/rods/fishing-rod-bend-light-v1.png", maxW: 900 },
        rodStrong: { src: "PIC/rods/fishing-rod-bend-strong-v1.png", maxW: 900 },
        anglerSeated: { src: "PIC/angler/angler-seated-v1.png", maxW: 800 },
        anglerCelebrate: { src: "PIC/angler/angler-celebrate-sheet-v1.png" },
        anglerSad: { src: "PIC/angler/angler-sad-sheet-v1.png" },
        fishA: { src: "PIC/fish/sebarau-swim-v1/sebarau-swim-sheet.png", maxW: 1024 },
        fishB: { src: "PIC/fish/tilapia-swim-v1/tilapia-swim-sheet.png", maxW: 1024 },
        fishC: { src: "PIC/fish/patin-swim-v1/patin-swim-sheet.png", maxW: 1024 },
        fishD: { src: "PIC/fish/haruan-swim-v1/haruan-swim-sheet.png", maxW: 1024 },
        fishToman: { src: "PIC/fish/toman-swim-v1/toman-swim-sheet.png", maxW: 1024 },
        fishCatfish: { src: "PIC/fish/catfish-swim-v1/catfish-swim-sheet.png", maxW: 1024 },
        fishShark: { src: "PIC/fish/shark-swim-v1/shark-swim-sheet.png?v=2", maxW: 1024 },
        fishManta: { src: "PIC/fish/manta-swim-v1/manta-swim-sheet.png", maxW: 1024 },
        seaweedSheet: { src: "PIC/seaweed-sway-v2/seaweed-sway-sheet.png", maxW: 1024 },
        starfishSheet: { src: "PIC/starfish-twitch-v1/starfish-twitch-sheet.png", maxW: 1024 },
        chest: { src: "PIC/treasure-chest-closed-v1.png", maxW: 256 },
        itemFreezeFish: { src: "PIC/item-freeze-fish.png", maxW: 256 },
        itemFreezeTime: { src: "PIC/item-freeze-time.png", maxW: 256 },
        itemAim: { src: "PIC/item-aim-anchor.png", maxW: 256 }
      };

      const keys = Object.keys(manifest);
      const total = keys.length;
      let done = 0;

      const report = () => {
        done += 1;
        if (typeof onProgress === "function") {
          onProgress(done / total);
        }
      };

      const promises = keys.map((key) => {
        const entry = manifest[key];
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            this.dims[key] = { w: img.width, h: img.height };
            this.images[key] = entry.maxW ? this._downscale(img, entry.maxW) : img;
            report();
            resolve();
          };
          img.onerror = () => {
            console.warn(`[AssetManager] Could not load ${entry.src}`);
            report();
            resolve();
          };
          img.src = entry.src;
        });
      });

      return Promise.all(promises).then(() => {
        this.loaded = true;
      });
    }

    /** Lazily loads & caches a shop boat sprite on demand so startup stays fast. */
    ensureBoatImage(boatCfg) {
      if (!boatCfg || !boatCfg.imgKey || !boatCfg.imgSrc) return;
      const key = boatCfg.imgKey;
      if (this.images[key] || this._loadingKeys && this._loadingKeys[key]) return;
      if (!this._loadingKeys) this._loadingKeys = {};
      this._loadingKeys[key] = true;
      const img = new Image();
      img.onload = () => {
        this.dims[key] = { w: img.width, h: img.height };
        this.images[key] = this._downscale(img, 760);
        delete this._loadingKeys[key];
      };
      img.onerror = () => {
        delete this._loadingKeys[key];
      };
      img.src = boatCfg.imgSrc;
    }

    /** Step-halving downscale for high-quality sprites (drawImage only, no pixel reads). */
    _downscale(img, maxW) {
      if (img.width <= maxW) return img;
      let src = img;
      let w = img.width;
      let h = img.height;
      while (w / 2 >= maxW) {
        w = Math.round(w / 2);
        h = Math.round(h / 2);
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const cx = c.getContext("2d");
        cx.imageSmoothingQuality = "high";
        cx.drawImage(src, 0, 0, w, h);
        src = c;
      }
      if (w !== maxW) {
        const nh = Math.round(h * (maxW / w));
        const c = document.createElement("canvas");
        c.width = maxW;
        c.height = nh;
        const cx = c.getContext("2d");
        cx.imageSmoothingQuality = "high";
        cx.drawImage(src, 0, 0, maxW, nh);
        src = c;
      }
      return src;
    }
  }

  /**
   * Natural sunlight / underwater lighting (Canvas 2D only, no external assets):
   *  A. Caustics   – two drifting layers of a procedural Voronoi light-net texture
   *  B. Soft beams – a pre-rendered soft-edged light shaft, few beams, irregular & slow
   *  C. Cloud shadow – a soft dark patch drifting across; dims the sun when it passes
   *  D. Surface sparkles – short random glints on the water line
   */
  class LightingFX {
    constructor() {
      this.t = 0;
      this.light = 1; // 0..1, drops when the cloud passes under the sun
      this.causticTex = this._buildCausticTexture(256, 22);
      this.beamTex = this._buildBeamTexture();
      this.glowTex = this._buildGlowTexture();
      this.buffer = document.createElement("canvas");
      this.bctx = this.buffer.getContext("2d");
      this._causticTick = 0;
      this.beams = this._makeBeams();
      this.sparkles = [];
      for (let i = 0; i < 26; i++) this.sparkles.push(this._makeSparkle());
      this.cloud = null;
      this.cloudGap = 0;
      this._spawnCloud(1000, true);
    }

    /** Tileable Voronoi "cell edge" texture = the classic caustic light net. */
    _buildCausticTexture(size, count) {
      const pts = [];
      for (let i = 0; i < count; i++) pts.push([Math.random() * size, Math.random() * size]);
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const cx = c.getContext("2d");
      const img = cx.createImageData(size, size);
      const d = img.data;
      const edge = size * 0.05;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          let f1 = 1e9;
          let f2 = 1e9;
          for (let i = 0; i < count; i++) {
            let dx = Math.abs(x - pts[i][0]);
            let dy = Math.abs(y - pts[i][1]);
            if (dx > size / 2) dx = size - dx; // wrap → seamless tiling
            if (dy > size / 2) dy = size - dy;
            const dist = dx * dx + dy * dy;
            if (dist < f1) {
              f2 = f1;
              f1 = dist;
            } else if (dist < f2) {
              f2 = dist;
            }
          }
          const e = Math.sqrt(f2) - Math.sqrt(f1);
          let v = 1 - Math.min(1, e / edge);
          v = v * v * v;
          const p = (y * size + x) * 4;
          d[p] = 255;
          d[p + 1] = 255;
          d[p + 2] = 255;
          d[p + 3] = Math.round(v * 255);
        }
      }
      cx.putImageData(img, 0, 0);
      return c;
    }

    /** One soft light shaft: blurry sides, fades in under the surface and out with depth. */
    _buildBeamTexture() {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 512;
      const cx = c.getContext("2d");
      const hg = cx.createLinearGradient(0, 0, 128, 0);
      hg.addColorStop(0, "rgba(255,255,255,0)");
      hg.addColorStop(0.18, "rgba(255,255,255,0.08)");
      hg.addColorStop(0.35, "rgba(255,255,255,0.45)");
      hg.addColorStop(0.5, "rgba(255,255,255,1)");
      hg.addColorStop(0.65, "rgba(255,255,255,0.45)");
      hg.addColorStop(0.82, "rgba(255,255,255,0.08)");
      hg.addColorStop(1, "rgba(255,255,255,0)");
      cx.fillStyle = hg;
      cx.fillRect(0, 0, 128, 512);
      cx.globalCompositeOperation = "destination-in";
      const vg = cx.createLinearGradient(0, 0, 0, 512);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(0.07, "rgba(0,0,0,1)");
      vg.addColorStop(0.45, "rgba(0,0,0,0.55)");
      vg.addColorStop(1, "rgba(0,0,0,0)");
      cx.fillStyle = vg;
      cx.fillRect(0, 0, 128, 512);
      return c;
    }

    /** Pre-rendered soft radial glow sprite (reused for sparkles without per-frame gradient allocation). */
    _buildGlowTexture() {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const cx = c.getContext("2d");
      const g = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.45, "rgba(255,255,255,0.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      cx.fillStyle = g;
      cx.fillRect(0, 0, 64, 64);
      return c;
    }

    _makeBeams() {
      const bases = [0.1, 0.36, 0.6, 0.84];
      return bases.map((b) => ({
        x: b + (Math.random() - 0.5) * 0.08,
        width: 110 + Math.random() * 140,
        alpha: 0.05 + Math.random() * 0.06,
        period: 7 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        drift: 0.04 + Math.random() * 0.05,
        amp: 0.025 + Math.random() * 0.035
      }));
    }

    _makeSparkle() {
      return {
        x: Math.random(),
        dy: (Math.random() - 0.5) * 6,
        speed: 1.2 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        size: 1.5 + Math.random() * 2,
        wasOn: false
      };
    }

    _spawnCloud(w, initial) {
      const width = w * (0.6 + Math.random() * 0.5);
      this.cloud = {
        width,
        x: initial ? w * (0.1 + Math.random() * 0.4) : -width * 0.6,
        speed: w / (22 + Math.random() * 12),
        darkness: 0.16 + Math.random() * 0.1
      };
    }

    update(dt, w, h, s, sunX) {
      this.t += dt;

      // C. Cloud shadow drifting left → right, then a short clear-sky gap
      if (this.cloud) {
        this.cloud.x += this.cloud.speed * dt;
        if (this.cloud.x - this.cloud.width * 0.6 > w) {
          this.cloud = null;
          this.cloudGap = 3 + Math.random() * 5;
        }
      } else {
        this.cloudGap -= dt;
        if (this.cloudGap <= 0) this._spawnCloud(w, false);
      }

      // The cloud itself is up-right of its shadow; when it covers the sun, light drops
      let target = 1;
      if (this.cloud) {
        const cloudSkyX = this.cloud.x + (h - s) * 0.3;
        const k = (cloudSkyX - sunX) / (this.cloud.width * 0.45);
        target = 1 - 0.7 * Math.exp(-k * k) * (this.cloud.darkness / 0.26);
      }
      this.light += (target - this.light) * Math.min(1, dt * 1.5);

      // D. Re-place sparkles after each glint
      for (const sp of this.sparkles) {
        const on = Math.sin(this.t * sp.speed + sp.phase) > 0;
        if (sp.wasOn && !on) {
          sp.x = Math.random();
          sp.dy = (Math.random() - 0.5) * 6;
        }
        sp.wasOn = on;
      }
    }

    draw(ctx, w, h, s, sunX, sunY, bgScale) {
      const L = this.light;
      this._drawSunGlow(ctx, sunX, sunY, bgScale, L);
      this._drawCloudShadow(ctx, w, h, s);
      this._drawCaustics(ctx, w, h, s, L);
      this._drawBeams(ctx, w, h, s, L);
      this._drawSparkles(ctx, w, s, L);
    }

    _drawSunGlow(ctx, sunX, sunY, bgScale, L) {
      const r = (110 + 60 * L) * bgScale * 1.5;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, r);
      g.addColorStop(0, `rgba(255, 238, 180, ${0.1 + 0.3 * L})`);
      g.addColorStop(0.35, `rgba(255, 215, 130, ${0.04 + 0.12 * L})`);
      g.addColorStop(1, "rgba(255, 200, 100, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(sunX - r, sunY - r, r * 2, r * 2);
      ctx.restore();
    }

    _drawCloudShadow(ctx, w, h, s) {
      const c = this.cloud;
      if (!c) return;
      const cy = s + (h - s) * 0.45;
      const rx = c.width / 2;
      const ry = h * 0.75;
      ctx.save();
      ctx.translate(c.x, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(8, 22, 48, ${c.darkness})`);
      g.addColorStop(0.55, `rgba(8, 22, 48, ${c.darkness * 0.6})`);
      g.addColorStop(1, "rgba(8, 22, 48, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }

    _drawCaustics(ctx, w, h, s, L) {
      const depth = (h - s) * 0.6;
      // Use a 1/4-resolution buffer (4x fewer pixels) and refresh every other frame for silky 60fps fullscreen
      const bw = Math.max(1, Math.min(480, Math.ceil(w / 4)));
      const bh = Math.max(1, Math.min(220, Math.ceil(depth / 4)));
      const sizeChanged = this.buffer.width !== bw || this.buffer.height !== bh;
      if (sizeChanged) {
        this.buffer.width = bw;
        this.buffer.height = bh;
      }

      this._causticTick = (this._causticTick + 1) % 2;
      if (sizeChanged || this._causticTick === 0) {
        const b = this.bctx;
        const t = this.t;
        const tile = this.causticTex.width;
        if (!this.pattern) this.pattern = b.createPattern(this.causticTex, "repeat");

        b.setTransform(1, 0, 0, 1, 0, 0);
        b.globalCompositeOperation = "source-over";
        b.globalAlpha = 1;
        b.clearRect(0, 0, bw, bh);

        // Two layers drifting in different directions; where they cross it gets brighter
        const layers = [
          { sx: 0.35, sy: 0.19, vx: 3.5, vy: 1.25, a: 0.55 },
          { sx: 0.48, sy: 0.25, vx: -2.5, vy: 1.75, a: 0.5 }
        ];
        b.globalCompositeOperation = "lighter";
        for (const ly of layers) {
          const tw = tile * ly.sx;
          const th = tile * ly.sy;
          const ox = ((t * ly.vx) % tw + tw) % tw;
          const oy = ((t * ly.vy) % th + th) % th;
          b.save();
          b.globalAlpha = ly.a;
          b.translate(ox - tw, oy - th);
          b.scale(ly.sx, ly.sy);
          b.fillStyle = this.pattern;
          b.fillRect(0, 0, (bw + tw * 2) / ly.sx, (bh + th * 2) / ly.sy);
          b.restore();
        }

        // Tint + fade out with depth
        b.globalAlpha = 1;
        b.globalCompositeOperation = "source-in";
        b.fillStyle = "rgb(215, 255, 245)";
        b.fillRect(0, 0, bw, bh);
        b.globalCompositeOperation = "destination-in";
        const fade = b.createLinearGradient(0, 0, 0, bh);
        fade.addColorStop(0, "rgba(0,0,0,0.2)");
        fade.addColorStop(0.12, "rgba(0,0,0,1)");
        fade.addColorStop(0.5, "rgba(0,0,0,0.45)");
        fade.addColorStop(1, "rgba(0,0,0,0)");
        b.fillStyle = fade;
        b.fillRect(0, 0, bw, bh);
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.1 + 0.2 * L;
      ctx.drawImage(this.buffer, 0, s, w, depth);
      ctx.restore();
    }

    _drawBeams(ctx, w, h, s, L) {
      const t = this.t;
      const len = (h - s) * 1.3;
      const scale = clamp(w / 1000, 0.6, 1.6);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const b of this.beams) {
        const x = b.x * w + Math.sin(t * b.drift + b.phase) * b.amp * w;
        const breathe = 0.55 + 0.45 * Math.sin((t * Math.PI * 2) / b.period + b.phase);
        ctx.globalAlpha = b.alpha * breathe * (0.25 + 0.75 * L);
        ctx.save();
        ctx.translate(x, s - 6);
        ctx.rotate(0.3); // slant away from the sun (top-right)
        const bw = b.width * scale;
        ctx.drawImage(this.beamTex, -bw / 2, 0, bw, len);
        ctx.restore();
      }
      ctx.restore();
    }

    _drawSparkles(ctx, w, s, L) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const sp of this.sparkles) {
        const v = Math.sin(this.t * sp.speed + sp.phase);
        if (v <= 0) continue;
        const k = Math.pow(v, 10) * (0.3 + 0.7 * L);
        if (k < 0.03) continue;
        const x = sp.x * w;
        const y = s + sp.dy;
        const r = sp.size * (1 + k * 2);
        ctx.globalAlpha = 0.9 * k;
        ctx.drawImage(this.glowTex, x - r * 3, y - r * 3, r * 6, r * 6);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * k})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - r * 2.5, y);
        ctx.lineTo(x + r * 2.5, y);
        ctx.moveTo(x, y - r * 1.5);
        ctx.lineTo(x, y + r * 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  /**
   * Canvas 2D Fishing Game Engine
   */
  class FishingGameEngine {
    constructor(canvas, assets, callbacks, sound) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.assets = assets;
      this.callbacks = callbacks || {};
      this.sound = sound;

      this.width = 960;
      this.height = 540;
      this.dpr = 1;
      this.surfaceY = 133;
      this.bgScale = 1;
      this.layout = null;

      this.state = "IDLE"; // IDLE | PLAYING | TRANSITION | FINISHED
      this.rafId = null;
      this.lastTime = 0;
      this.elapsedTime = 0;
      this.bob = 0;
      this.rodAngle = 0;
      this.rodBend = "straight";
      this.bodyLean = 0;
      this.bodyOffsetY = 0;
      this.boatTilt = 0;
      this.boatOffsetX = 0;
      this.boatVx = 0;
      this.boatMoveDir = 0;
      this.boatWakeTimer = 0;
      this.comboLevel = 0;
      this.equippedBoat = SHOP_BOATS[0];
      this.equippedRod = SHOP_RODS[0];
      this.mysteryFish = null;
      this.reelBattle = null;
      this.screenShake = 0;
      this.currentQuestionIndex = 0;

      // Angler animation: null (idle, holding rod) or { type: 'celebrate'|'sad', t, duration }
      this.anglerAnim = null;

      this.hook = {
        originX: 480,
        originY: 85,
        angle: 0,
        swingDir: 1,
        swingSpeed: 0.95,
        maxAngle: Math.PI * 0.4,
        length: 70,
        baseLength: 70,
        state: "SWINGING", // SWINGING | EXTENDING | RETRACTING
        extendSpeed: 560,
        retractSpeed: 640,
        caughtItem: null
      };

      this.fishes = [];
      this.obstacles = [];
      this.bonuses = [];
      this.powerupItems = [];
      this.particles = [];
      this.floatingTexts = [];
      this.bubbles = [];

      this.paused = false;
      this.freezeTimer = 0;
      this.timeFreezeTimer = 0;
      this.timeFreezeDuration = 8;
      this.aimTimer = 0;
      this.celebration = null;
      this.persistentCombo = { count: 0, state: "HIDDEN", pulseT: 0, breakT: 0 };
      this.waveTransition = null;
      this.currentQuestion = null;

      this.lighting = new LightingFX();
      this.bgCache = document.createElement("canvas");
      this._bgCachedKey = "";
      this.foamSprite = this._buildFoamSprite();
      this._initBubbles();
      this.resize();
      if (typeof ResizeObserver !== "undefined" && this.canvas.parentElement) {
        this._resizeObserver = new ResizeObserver(() => this.resize());
        this._resizeObserver.observe(this.canvas.parentElement);
      }
    }

    _buildFoamSprite() {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const cx = c.getContext("2d");
      const g = cx.createRadialGradient(32, 32, 4, 32, 32, 32);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.58, "rgba(224, 242, 254, 0.65)");
      g.addColorStop(1, "rgba(224, 242, 254, 0)");
      cx.fillStyle = g;
      cx.fillRect(0, 0, 64, 64);
      return c;
    }

    _initBubbles() {
      this.bubbles = [];
      for (let i = 0; i < 24; i++) {
        this.bubbles.push({
          x: Math.random(),
          y: 0.28 + Math.random() * 0.68,
          r: 2 + Math.random() * 3.8,
          speed: 0.02 + Math.random() * 0.032,
          wobble: Math.random() * Math.PI * 2
        });
      }
      // Lively colorful background minnow schools across depths (purely atmospheric, non-catchable)
      const buildSchool = (x, y, dir, speed, scale, bodyColor, finColor, alpha, count) => {
        const offsets = [];
        for (let i = 0; i < count; i++) {
          const col = Math.floor(i / 2);
          const row = i % 2 === 0 ? -1 : 1;
          offsets.push({
            dx: -dir * (col * 24 + (i % 3) * 8),
            dy: row * (8 + (col % 2) * 9) + (i === 0 ? 0 : (Math.sin(i * 2.1) * 6)),
            phase: i * 0.9,
            size: 0.85 + (i % 3) * 0.14
          });
        }
        return { x, y, dir, speed, scale, bodyColor, finColor, alpha, offsets };
      };

      this.ambientSchools = [
        buildSchool(0.12, 0.24, 1, 0.028, 1.05, "#FDE047", "#F59E0B", 0.68, 7),  // Golden minnows
        buildSchool(0.46, 0.38, -1, 0.023, 0.95, "#FB7185", "#FECDD3", 0.62, 6), // Coral-pink minnows
        buildSchool(0.76, 0.54, 1, 0.031, 1.0, "#38BDF8", "#BAE6FD", 0.65, 8),   // Neon-cyan tetras
        buildSchool(0.26, 0.68, -1, 0.020, 0.92, "#34D399", "#A7F3D0", 0.58, 7), // Mint-green minnows
        buildSchool(0.88, 0.80, -1, 0.018, 0.88, "#C084FC", "#E9D5FF", 0.54, 6), // Lavender deep minnows
        buildSchool(0.62, 0.28, 1, 0.025, 0.86, "#FDBA74", "#FED7AA", 0.60, 6)   // Peach-orange fry
      ];
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const nextW = Math.max(320, Math.floor(rect.width));
      const nextH = Math.max(260, Math.floor(rect.height));
      // Smart DPR cap: keeps crisp visuals while preventing 4K/fullscreen GPU fill-rate drops
      const rawDpr = global.devicePixelRatio || 1;
      const capDpr = nextW > 1100 ? 1.25 : 1.5;
      const nextDpr = Math.min(rawDpr, capDpr, 1920 / nextW);

      // Avoid reallocating the canvas backing store when dimensions haven't changed
      if (
        this.layout &&
        nextW === this.width &&
        nextH === this.height &&
        Math.abs(nextDpr - this.dpr) < 0.01
      ) {
        return;
      }

      this.width = nextW;
      this.height = nextH;
      this.dpr = nextDpr;

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._bgCachedKey = "";

      this._computeLayout();

      // Re-fit fish lanes after resize
      const lanes = this._laneMetrics();
      this.fishes.forEach((fish) => {
        fish.baseY = lanes.top + lanes.height * (fish.laneIndex + 0.5);
        fish.x = clamp(fish.x, fish.drawW / 2, this.width - fish.drawW / 2);
      });
    }

    _computeLayout() {
      // Fit the full lake scene (sky + water + sandy seabed + corner rocks) into the canvas
      // so the seabed is never cropped off on wide desktop viewports.
      // Water line in background-lake-v1.png is at y = 205 / 1024 (~20%).
      this.bgScaleX = this.width / 1536;
      this.bgScaleY = this.height / 1024;
      this.bgScale = this.bgScaleY;
      this.surfaceY = Math.round(this.height * (205 / 1024));

      const S = clamp(this.surfaceY / 133, 0.55, 1.35);
      const rodScale = ROD.scale * S;
      const tip = ROD_TIPS.straight;

      // Place the group so the straight rod tip sits at the horizontal center of the screen
      const grip = {
        x: this.width / 2 - (tip.x - ROD_GRIP.x) * rodScale,
        y: this.surfaceY - ROD.gripAboveSurface * S
      };

      this.layout = {
        S,
        grip,
        rodScale,
        seated: {
          x: grip.x + ANGLER.seatedFromGrip.x * S,
          y: grip.y + ANGLER.seatedFromGrip.y * S,
          scale: ANGLER.seatedScale * S
        },
        // Pivot around the angler's hip/seat inside the boat so body + rod lean together
        bodyPivot: {
          x: grip.x + (ANGLER.seatedFromGrip.x + 620 * ANGLER.seatedScale) * S,
          y: grip.y + (ANGLER.seatedFromGrip.y + 700 * ANGLER.seatedScale) * S
        },
        frameScale: ANGLER.frameScale * S,
        boat: {
          x: grip.x + BOAT.fromGrip.x * S,
          y: grip.y + BOAT.fromGrip.y * S,
          scale: BOAT.scale * S
        }
      };

      this.hook.baseLength = 45 * S;
      if (this.hook.state === "SWINGING") this.hook.length = this.hook.baseLength;
      this._updateHookOrigin();
    }

    _laneMetrics() {
      const top = this.surfaceY + 36;
      const bottom = this.height - 26;
      const height = Math.max(40, (bottom - top) / 4);
      return { top, bottom, height };
    }

    getSurfaceY() {
      return this.surfaceY;
    }

    /** Which rod sprite to show (computed every frame in _updateRodMotion). */
    _rodState() {
      return this.rodBend || "straight";
    }

    /**
     * Exaggerated cartoon angler + rod + boat motion:
     * - swinging: gentle sway following the hook
     * - casting (EXTENDING): body & rod plunge forward/downward, bow dips
     * - reeling (RETRACTING): body & rod yank strongly backward/upward, boat pitches back
     * - celebrate/sad: smoothly returns upright
     */
    _updateRodMotion(dt) {
      const hook = this.hook;
      const item = hook.caughtItem;
      const t = this.elapsedTime;
      const S = this.layout ? this.layout.S : 1;
      let bend = "straight";
      let targetRod = 0;
      let targetBody = 0;
      let targetOffsetY = 0;
      let targetBoat = 0;
      let followRate = 11;

      if (this.isAnglerBusy()) {
        // Smoothly settle upright while celebrating or sad
        followRate = 10;
      } else if (hook.state === "SWINGING") {
        targetBody = -hook.angle * 0.08;
        targetRod = -hook.angle * 0.09;
        targetBoat = -hook.angle * 0.015;
        followRate = 10;
      } else if (hook.state === "EXTENDING") {
        // Exaggerated forward/downward plunge when casting
        targetBody = 0.34;
        targetOffsetY = 8 * S;
        targetRod = 0.16;
        targetBoat = 0.06;
        followRate = 16;
      } else if (hook.state === "REEL_BATTLE") {
        // Dramatic tug-of-war battle: rod bent to the max, angler straining back with rapid tugs!
        const tug = Math.sin(t * 26);
        const pop = this.reelBattle ? this.reelBattle.tapPop : 0;
        bend = "strong";
        targetBody = -0.44 - pop * 0.1 + tug * 0.05;
        targetOffsetY = (-8 - pop * 3 + tug * 2) * S;
        targetRod = -0.1 + tug * 0.04;
        targetBoat = -0.075 - pop * 0.02 + tug * 0.014;
        followRate = 20;
      } else if (hook.state === "RETRACTING") {
        if (!item) {
          // Missed cast: quick lean back to recover
          targetBody = -0.14;
          targetOffsetY = -2 * S;
          targetRod = -0.06;
          targetBoat = -0.02;
          followRate = 12;
        } else if (item.kind === "fish") {
          // Exaggerated backward/upward heave with rhythmic fish-fighting tugs
          const tug = Math.sin(t * 14);
          bend = tug > -0.2 ? "strong" : "light";
          targetBody = -0.34 + tug * 0.08;
          targetOffsetY = (-7 + tug * 3) * S;
          targetRod = -0.08 + tug * 0.05;
          targetBoat = -0.055 + tug * 0.018;
          followRate = 14;
        } else if (item.kind === "obstacle") {
          // Heavy strain: deep lean back + tense shake
          const shake = Math.sin(t * 28);
          bend = "strong";
          targetBody = -0.4 + shake * 0.025;
          targetOffsetY = (-5 + shake * 1.5) * S;
          targetRod = -0.04 + shake * 0.018;
          targetBoat = -0.07 + shake * 0.008;
          followRate = 12;
        } else {
          // Bonus chest/star: lively upward pull
          bend = "light";
          targetBody = -0.24;
          targetOffsetY = -5 * S;
          targetRod = -0.06;
          targetBoat = -0.04;
          followRate = 14;
        }
      }

      const k = Math.min(1, dt * followRate);
      this.rodBend = bend;
      this.rodAngle += (targetRod - this.rodAngle) * k;
      this.bodyLean += (targetBody - this.bodyLean) * k;
      this.bodyOffsetY += (targetOffsetY - this.bodyOffsetY) * k;
      const moveTilt = clamp(-this.boatVx * 0.00018, -0.05, 0.05);
      this.boatTilt += (targetBoat + moveTilt - this.boatTilt) * Math.min(1, dt * 8);
    }

    setBoatMoveDir(dir) {
      this.boatMoveDir = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    }

    resetBoatPosition() {
      this.boatOffsetX = 0;
      this.boatVx = 0;
      this.boatMoveDir = 0;
    }

    setComboLevel(combo) {
      this.comboLevel = Math.max(0, Number(combo) || 0);
    }

    setEquipment(boatCfg, rodCfg) {
      this.equippedBoat = boatCfg || SHOP_BOATS[0];
      this.equippedRod = rodCfg || SHOP_RODS[0];
      if (this.assets && this.assets.ensureBoatImage) {
        this.assets.ensureBoatImage(this.equippedBoat);
      }
    }

    /** Eliminates up to 2 alive wrong answer fishes (for Mystery Box 50/50 reward). */
    eliminateWrongFishes(correctLetter, maxCount = 2) {
      const wrongAlive = shuffleArray(
        this.fishes.filter((f) => f.alive && !f.isDecoy && f.letter !== correctLetter && this.hook.caughtItem !== f)
      );
      const removed = [];
      for (let i = 0; i < Math.min(maxCount, wrongAlive.length); i++) {
        const fish = wrongAlive[i];
        fish.alive = false;
        removed.push(fish.letter);
        const burstColor = (OPTION_META[fish.letter] && OPTION_META[fish.letter].color) || "#94A3B8";
        this._spawnBurst(fish.x, fish.y, burstColor, 16);
        this.addFloatingText(fish.x, fish.y - 12, `50/50 Removed ${fish.letter}!`, "#FEF08A");
      }
      return removed;
    }

    triggerMysteryCelebration(title, sub) {
      this.celebration = {
        t: 0,
        duration: 1.35,
        points: 0,
        combo: 0,
        isCombo: false,
        title,
        sub,
        gradTop: "#FFFFFF",
        gradMid: "#FEF08A",
        gradBot: "#F59E0B",
        stroke: "#78350F",
        ringColor: "rgba(250, 204, 21, 0.95)",
        rayColor: "rgba(254, 240, 138, 0.78)"
      };
      this._spawnBurst(this.width * 0.5, this.height * 0.45, "#FACC15", 26);
    }

    _rodTip() {
      const L = this.layout;
      const t = ROD_TIPS[this._rodState()];
      const rx = (t.x - ROD_GRIP.x) * L.rodScale;
      const ry = (t.y - ROD_GRIP.y) * L.rodScale;

      // 1) Rotate rod tip around the grip by rodAngle
      const ra = this.rodAngle || 0;
      const rx1 = rx * Math.cos(ra) - ry * Math.sin(ra);
      const ry1 = rx * Math.sin(ra) + ry * Math.cos(ra);

      // 2) Add grip offset from bodyPivot, then rotate together by bodyLean
      const px = L.grip.x - L.bodyPivot.x + rx1;
      const py = L.grip.y - L.bodyPivot.y + ry1;
      const ba = this.bodyLean || 0;
      const px2 = px * Math.cos(ba) - py * Math.sin(ba);
      const py2 = px * Math.sin(ba) + py * Math.cos(ba);

      return {
        x: L.bodyPivot.x + (this.boatOffsetX || 0) + px2,
        y: L.bodyPivot.y + this.bob + (this.bodyOffsetY || 0) + py2
      };
    }

    _updateHookOrigin() {
      if (!this.layout) return;
      const tip = this._rodTip();
      this.hook.originX = tip.x;
      this.hook.originY = tip.y;
    }

    isAnglerBusy() {
      return this.anglerAnim !== null;
    }

    playAnglerAnim(type) {
      const duration = type === "celebrate" ? 1.25 : 1.3;
      this.anglerAnim = { type, t: 0, duration };
    }

    startLoop() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.lastTime = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _sampleUnderwaterPos(placed, minDist, lanes) {
      const marginX = 76;
      const minY = lanes.top + 18;
      const maxY = Math.max(minY + 40, lanes.bottom - 26);
      const spanX = Math.max(80, this.width - marginX * 2);

      for (let attempt = 0; attempt < 24; attempt++) {
        const x = marginX + Math.random() * spanX;
        const y = minY + Math.random() * (maxY - minY);
        let ok = true;
        for (const p of placed) {
          const dx = x - p.x;
          const dy = y - p.y;
          if (dx * dx + dy * dy < minDist * minDist) {
            ok = false;
            break;
          }
        }
        if (ok) return { x, y };
      }
      return {
        x: marginX + Math.random() * spanX,
        y: minY + Math.random() * (maxY - minY)
      };
    }

    setPaused(paused) {
      this.paused = Boolean(paused);
    }

    resetCombo() {
      this.persistentCombo = { count: 0, state: "HIDDEN", pulseT: 0, breakT: 0 };
    }

    breakCombo() {
      if (this.persistentCombo && this.persistentCombo.state === "ACTIVE" && this.persistentCombo.count >= 2) {
        this.persistentCombo.state = "BREAKING";
        this.persistentCombo.breakT = 0;
      } else {
        this.resetCombo();
      }
    }

    _comboDockPos(w) {
      return {
        x: clamp(w * 0.02, 16, 26),
        y: 34
      };
    }

    loadQuestion(question, isFrenzy = false, questionIndex = 0, totalQuestions = 10) {
      this.currentQuestion = question;
      this.currentQuestionIndex = questionIndex;
      this.isFrenzy = Boolean(isFrenzy);
      this.state = "PLAYING";
      this.anglerAnim = null;
      this.reelBattle = null;
      this.screenShake = 0;

      // Progressive hook swing speed: starts comfortable (0.95 rad/s) and caps at 1.55 rad/s in late stages
      const progress = totalQuestions > 1 ? clamp(questionIndex / (totalQuestions - 1), 0, 1) : 1;
      this.hook.swingSpeed = clamp(0.95 + Math.min(1, progress / 0.72) * 0.6, 0.95, 1.55);

      this.hook.state = "SWINGING";
      this.hook.length = this.hook.baseLength;
      this.hook.caughtItem = null;

      // Shuffle 4 swim lanes for the 4 A/B/C/D option fish
      const laneOrder = shuffleArray([0, 1, 2, 3]);
      const letters = ["A", "B", "C", "D"];
      const lanes = this._laneMetrics();
      const drawW = clamp(lanes.height * 1.48, 86, 152);
      const drawH = drawW * (FISH.frameH / FISH.frameW);
      const margin = drawW * 0.72;

      // Differentiated natural species sizes so sleek fish feel full & predators stand out!
      const answerScales = {
        A: 1.22, // Sebarau (medium-large sleek)
        B: 1.08, // Tilapia (plump & tall)
        C: 1.20, // Patin (medium-large silver)
        D: 1.34  // Haruan (long slender body)
      };

      const makeFish = (letter, laneIndex, isDecoy, xOverride = null, speciesMeta = null) => {
        const baseY = lanes.top + lanes.height * (laneIndex + 0.5);
        const dir = Math.random() < 0.5 ? 1 : -1;
        const speedBoost = speciesMeta ? speciesMeta.speedBoost : 0;
        const sizeScale = speciesMeta ? speciesMeta.sizeScale : (answerScales[letter] || 1);
        const fDrawW = drawW * sizeScale;
        const fDrawH = drawH * sizeScale;
        const speed = (isDecoy ? 92 : 78) + speedBoost + Math.random() * (isFrenzy ? 62 : 52);
        const x =
          xOverride !== null
            ? xOverride
            : margin + Math.random() * Math.max(60, this.width - margin * 2);

        return {
          kind: "fish",
          letter,
          isDecoy,
          fishKey: speciesMeta ? speciesMeta.fishKey : OPTION_META[letter].fishKey,
          speciesName: speciesMeta ? speciesMeta.name : letter,
          penalty: speciesMeta ? speciesMeta.penalty : 10,
          laneIndex,
          x,
          y: baseY,
          baseY,
          vx: speed * dir,
          dir,
          drawW: fDrawW,
          drawH: fDrawH,
          radius: Math.min(fDrawW * 0.28, 56),
          hangOffset: Math.min(fDrawW * 0.34, 72),
          waveAmp: 5 + Math.random() * 5,
          waveFreq: 1.8 + Math.random() * 1.2,
          wavePhase: Math.random() * Math.PI * 2,
          animTime: Math.random() * FISH.frames,
          alive: true
        };
      };

      // 4 real option fish (A: Sebarau, B: Tilapia, C: Patin, D: Haruan) with upright A/B/C/D badges
      this.fishes = letters.map((letter, idx) => makeFish(letter, laneOrder[idx], false));

      // Unlettered predator/decoy species (Giant Shark, Giant Manta Ray, Toman, Catfish):
      // Q1-Q3: 1 Giant (Shark or Manta Ray alternating) + 1 medium predator (Toman or Catfish)
      // Q4+ Frenzy Mode: ALL 4 predators together (Giant Shark + Giant Manta Ray + Toman + Catfish -> 8 unique species!)
      const giantShark = { fishKey: "fishShark", name: "Shark", penalty: 20, speedBoost: 28, sizeScale: 1.78 };
      const giantManta = { fishKey: "fishManta", name: "Manta Ray", penalty: 15, speedBoost: -6, sizeScale: 1.88 };
      const toman = { fishKey: "fishToman", name: "Toman", penalty: 15, speedBoost: 16, sizeScale: 1.38 };
      const catfish = { fishKey: "fishCatfish", name: "Catfish", penalty: 10, speedBoost: 0, sizeScale: 1.28 };

      const decoyRoster = this.isFrenzy
        ? [giantShark, giantManta, toman, catfish]
        : [
            questionIndex % 2 === 0 ? giantShark : giantManta,
            questionIndex % 2 === 0 ? catfish : toman
          ];

      const decoyLanes = shuffleArray([0, 1, 2, 3]);
      decoyRoster.forEach((species, idx) => {
        const laneIndex = decoyLanes[idx % decoyLanes.length];
        const sibling = this.fishes.find((f) => f.laneIndex === laneIndex);
        let xPos;
        if (sibling && sibling.x < this.width * 0.5) {
          xPos = this.width * 0.55 + Math.random() * Math.max(40, this.width * 0.45 - margin);
        } else {
          xPos = margin + Math.random() * Math.max(40, this.width * 0.45 - margin);
        }
        this.fishes.push(makeFish(null, laneIndex, true, xPos, species));
      });

      // Spawn ✨ Mystery Golden Fish across all 8 species — size directly signals difficulty!
      // Q1-Q2: Easy small golden fish; Q3+: alternating Easy / Medium / Hard (Giant Golden Shark & Manta Ray!)
      this.mysteryFish = null;
      const shouldSpawnMystery =
        questionIndex === 0 || questionIndex === 1 || questionIndex % 2 === 1 || Math.random() < 0.85;
      if (shouldSpawnMystery) {
        const easyPool = [
          { fishKey: "fishB", speciesId: "tilapia", name: "Golden Tilapia", sizeScale: 1.02, tier: "EASY", tapsRequired: 10, pullBackRate: 0.08, maxDuration: 5.5, baseCoins: 50, speed: 102 },
          { fishKey: "fishA", speciesId: "sebarau", name: "Golden Sebarau", sizeScale: 1.08, tier: "EASY", tapsRequired: 10, pullBackRate: 0.08, maxDuration: 5.5, baseCoins: 50, speed: 108 }
        ];
        const mediumPool = [
          { fishKey: "fishC", speciesId: "patin", name: "Golden Patin", sizeScale: 1.24, tier: "MEDIUM", tapsRequired: 15, pullBackRate: 0.15, maxDuration: 5.8, baseCoins: 80, speed: 112 },
          { fishKey: "fishD", speciesId: "haruan", name: "Golden Haruan", sizeScale: 1.32, tier: "MEDIUM", tapsRequired: 16, pullBackRate: 0.16, maxDuration: 5.8, baseCoins: 80, speed: 114 },
          { fishKey: "fishCatfish", speciesId: "catfish", name: "Golden Catfish", sizeScale: 1.30, tier: "MEDIUM", tapsRequired: 16, pullBackRate: 0.16, maxDuration: 5.8, baseCoins: 80, speed: 110 },
          { fishKey: "fishToman", speciesId: "toman", name: "Golden Toman", sizeScale: 1.38, tier: "MEDIUM", tapsRequired: 16, pullBackRate: 0.17, maxDuration: 5.8, baseCoins: 85, speed: 120 }
        ];
        const hardPool = [
          { fishKey: "fishShark", speciesId: "shark", name: "Golden Shark", sizeScale: 1.72, tier: "HARD", tapsRequired: 22, pullBackRate: 0.24, maxDuration: 6.2, baseCoins: 120, speed: 122 },
          { fishKey: "fishManta", speciesId: "manta", name: "Golden Manta Ray", sizeScale: 1.82, tier: "HARD", tapsRequired: 22, pullBackRate: 0.24, maxDuration: 6.2, baseCoins: 120, speed: 102 }
        ];

        const qNum = questionIndex + 1;
        let chosenPool = easyPool;
        if (qNum <= 2 || qNum === 4 || qNum === 8) {
          chosenPool = easyPool;
        } else if (qNum === 3 || qNum === 6) {
          chosenPool = mediumPool;
        } else {
          // Q5, Q7, Q9, Q10+: Giant Golden Shark / Golden Manta Ray!
          chosenPool = hardPool;
        }

        const spec = chosenPool[Math.floor(Math.random() * chosenPool.length)];
        const mLane = Math.floor(Math.random() * 4);
        const mDir = Math.random() < 0.5 ? 1 : -1;
        const mW = drawW * spec.sizeScale;
        const mH = drawH * spec.sizeScale;
        this.mysteryFish = {
          kind: "mysteryFish",
          fishKey: spec.fishKey,
          speciesId: spec.speciesId,
          speciesName: spec.name,
          tier: spec.tier,
          tapsRequired: spec.tapsRequired,
          pullBackRate: spec.pullBackRate,
          maxDuration: spec.maxDuration,
          baseCoins: spec.baseCoins,
          x: mDir > 0 ? margin : this.width - margin,
          y: lanes.top + lanes.height * (mLane + 0.5),
          baseY: lanes.top + lanes.height * (mLane + 0.5),
          vx: (spec.speed + Math.random() * 20) * mDir,
          dir: mDir,
          drawW: mW,
          drawH: mH,
          radius: Math.min(mW * 0.32, 56),
          hangOffset: Math.min(mW * 0.34, 70),
          waveAmp: 7,
          waveFreq: 2.3,
          wavePhase: Math.random() * Math.PI * 2,
          animTime: 0,
          alive: true
        };
      }

      const placed = [];
      const wideExtra = this.width >= 1000 ? 1 : 0;

      // Spawn 2-3 (3-4 on wide screens) seaweed obstacles (heavy drag ~1.5-2s delay, no score penalty)
      this.obstacles = [];
      const seaweedCount = 2 + wideExtra + Math.floor(Math.random() * 2);
      for (let i = 0; i < seaweedCount; i++) {
        const pos = this._sampleUnderwaterPos(placed, 78, lanes);
        placed.push(pos);
        this.obstacles.push({
          kind: "obstacle",
          subType: "seaweed",
          x: pos.x,
          y: pos.y,
          radius: 25,
          hangOffset: 20,
          retractMultiplier: 0.25,
          alive: true
        });
      }

      // Spawn 2-3 (3-4 on wide screens) treasure chests (+20s) + 1-2 (2-3 on wide) starfish (+150 pts)
      this.bonuses = [];
      const chestCount = 2 + wideExtra + Math.floor(Math.random() * 2);
      for (let i = 0; i < chestCount; i++) {
        const pos = this._sampleUnderwaterPos(placed, 78, lanes);
        placed.push(pos);
        this.bonuses.push({
          kind: "bonus",
          subType: "chest",
          x: pos.x,
          y: pos.y,
          radius: 22,
          hangOffset: 18,
          retractMultiplier: 1.4,
          alive: true
        });
      }

      const starfishCount = 1 + wideExtra + Math.floor(Math.random() * 2);
      for (let i = 0; i < starfishCount; i++) {
        const pos = this._sampleUnderwaterPos(placed, 74, lanes);
        placed.push(pos);
        this.bonuses.push({
          kind: "bonus",
          subType: "starfish",
          x: pos.x,
          y: pos.y,
          radius: 21,
          hangOffset: 18,
          retractMultiplier: 1.45,
          alive: true
        });
      }

      // Spawn 1 random collectible power-up icon per question (ice cube, frozen stopwatch, or anchor)
      this.powerupItems = [];
      const powerupTypes = ["freezeFish", "freezeTime", "aim"];
      const chosenType = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
      const pPos = this._sampleUnderwaterPos(placed, 74, lanes);
      placed.push(pPos);
      this.powerupItems.push({
        kind: "powerup",
        subType: chosenType,
        x: pPos.x,
        y: pPos.y,
        radius: 22,
        hangOffset: 18,
        retractMultiplier: 1.45,
        alive: true
      });
    }

    launchHook() {
      if (this.state !== "PLAYING") return false;
      if (this.hook.state === "REEL_BATTLE" && this.reelBattle) {
        return this.mashReelBattle();
      }
      if (this.hook.state !== "SWINGING") return false;
      if (this.isAnglerBusy() || this.waveTransition) return false;
      this.hook.state = "EXTENDING";
      this.sound && this.sound.playLaunch();
      return true;
    }

    /** Starts a Tug-of-War Reeling Battle scaled directly to the hooked Golden Fish's size/tier (Easy / Medium / Hard)! */
    _startReelBattle(fish) {
      const tapsRequired = fish.tapsRequired || 10;
      const pullBackRate = fish.pullBackRate || 0.08;
      const maxDuration = fish.maxDuration || 5.5;
      const tierLabel = fish.tier || "EASY";

      const rodMult = (this.equippedRod && this.equippedRod.retractMult) || 1;
      const tapGain = (0.72 / tapsRequired) * rodMult;

      this.reelBattle = {
        fish,
        startLength: Math.max(this.hook.length, this.hook.baseLength + 80),
        progress: 0.32,
        tapGain,
        pullBackRate,
        t: 0,
        maxDuration,
        taps: 0,
        tapPop: 0,
        tierLabel
      };
      this.hook.caughtItem = fish;
      this.hook.state = "REEL_BATTLE";
      this.screenShake = 5;
      this.sound && this.sound.playHookHit();
      this.sound && this.sound.startReel(true);
    }

    mashReelBattle() {
      const b = this.reelBattle;
      if (!b || this.hook.state !== "REEL_BATTLE") return false;
      b.taps += 1;
      b.progress = Math.min(1, b.progress + b.tapGain);
      if (b.progress >= 1) b.won = true;
      b.tapPop = 1;
      this.screenShake = 6;

      // Splash burst around the thrashing golden fish on every tap!
      const fx = b.fish.x;
      const fy = b.fish.y;
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 140;
        this.particles.push({
          x: fx,
          y: fy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          r: 2.5 + Math.random() * 3,
          color: i % 2 === 0 ? "#FEF08A" : "#E0F2FE",
          life: 0.28 + Math.random() * 0.16,
          maxLife: 0.44,
          gravity: 260,
          shape: i % 3 === 0 ? "star" : "dot"
        });
      }
      return true;
    }

    /**
     * Realistic multi-layered rolling ocean wave transition across the canvas.
     * Fires `onMidpoint()` at peak coverage so the next question & fish swap seamlessly behind the surf.
     */
    triggerWaveTransition(onMidpoint) {
      const foamClusters = [];
      for (let i = 0; i < 64; i++) {
        foamClusters.push({
          edge: i < 42 ? "lead" : "trail",
          ry: Math.random(), // 0..1 along canvas height
          offsetX: (Math.random() - 0.35) * 48,
          r: 8 + Math.random() * 20,
          alpha: 0.45 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }

      const swirlStreaks = [];
      for (let i = 0; i < 24; i++) {
        swirlStreaks.push({
          rx: 0.08 + Math.random() * 0.84,
          ry: Math.random(),
          len: 55 + Math.random() * 110,
          thick: 2 + Math.random() * 4.5,
          alpha: 0.12 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2
        });
      }

      const sprayDrops = [];
      for (let i = 0; i < 46; i++) {
        sprayDrops.push({
          ry: Math.random(),
          ahead: 14 + Math.random() * 85,
          vy: (Math.random() - 0.5) * 90,
          r: 1.8 + Math.random() * 4.2,
          alpha: 0.45 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.waveTransition = {
        t: 0,
        duration: 0.92,
        swapped: false,
        onMidpoint: typeof onMidpoint === "function" ? onMidpoint : null,
        foamClusters,
        swirlStreaks,
        sprayDrops
      };
      this.sound && this.sound.playWave();
    }

    activateFreezeFish(duration = 5) {
      this.freezeTimer = Math.max(this.freezeTimer, duration);
      this.sound && this.sound.playFreezeFish();
      this._triggerPowerupBanner({
        title: "FISH FROZEN!",
        sub: `ALL FISH PAUSED ${duration}s`,
        gradTop: "#FFFFFF",
        gradMid: "#7DD3FC",
        gradBot: "#0284C7",
        stroke: "#0C4A6E",
        ringColor: "rgba(56, 189, 248, 0.9)",
        rayColor: "rgba(186, 230, 253, 0.55)",
        particleColors: ["#FFFFFF", "#E0F2FE", "#7DD3FC", "#38BDF8"]
      });
    }

    activateFreezeTime(duration = 8) {
      this.timeFreezeDuration = duration;
      this.timeFreezeTimer = Math.max(this.timeFreezeTimer, duration);
      this.sound && this.sound.playFreezeTime();
      this._triggerPowerupBanner({
        title: "TIME FROZEN!",
        sub: `TIMER PAUSED ${duration}s`,
        gradTop: "#FFFFFF",
        gradMid: "#67E8F9",
        gradBot: "#0891B2",
        stroke: "#164E63",
        ringColor: "rgba(34, 211, 238, 0.9)",
        rayColor: "rgba(165, 243, 252, 0.55)",
        particleColors: ["#FFFFFF", "#CFFAFE", "#67E8F9", "#22D3EE"]
      });
    }

    activateAim(duration = 8) {
      this.aimTimer = Math.max(this.aimTimer, duration);
      this.sound && this.sound.playAimLine();
      this._triggerPowerupBanner({
        title: "AIM LINE ON!",
        sub: `PRECISION GUIDE ${duration}s`,
        gradTop: "#FEF9C3",
        gradMid: "#FACC15",
        gradBot: "#EA580C",
        stroke: "#7C2D12",
        ringColor: "rgba(250, 204, 21, 0.9)",
        rayColor: "rgba(254, 240, 138, 0.55)",
        particleColors: ["#FEF08A", "#FACC15", "#F97316", "#FFFFFF"]
      });
    }

    _triggerPowerupBanner(style) {
      this.celebration = {
        t: 0,
        duration: 1.15,
        title: style.title,
        sub: style.sub,
        gradTop: style.gradTop,
        gradMid: style.gradMid,
        gradBot: style.gradBot,
        stroke: style.stroke,
        ringColor: style.ringColor,
        rayColor: style.rayColor
      };

      const cx = this.width * 0.5;
      const cy = this.surfaceY + (this.height - this.surfaceY) * 0.44;
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.25;
        const speed = 150 + Math.random() * 290;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 6 + Math.random() * 5,
          color: style.particleColors[i % style.particleColors.length],
          life: 0.75 + Math.random() * 0.35,
          maxLife: 1.1,
          gravity: 120,
          drag: 0.95,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 10,
          shape: "star"
        });
      }
    }

    activateEliminateWrong() {
      if (!this.currentQuestion || this.state !== "PLAYING") return [];
      const candidates = this.fishes.filter(
        (f) =>
          f.alive &&
          !f.isDecoy &&
          f.letter !== this.currentQuestion.answer &&
          this.hook.caughtItem !== f
      );
      if (candidates.length === 0) return [];

      const countToRemove = candidates.length >= 2 ? 2 : 1;
      const toRemove = shuffleArray(candidates).slice(0, countToRemove);
      const removedLetters = [];

      toRemove.forEach((fish) => {
        fish.alive = false;
        removedLetters.push(fish.letter);
        const burstColor = (OPTION_META[fish.letter] && OPTION_META[fish.letter].color) || "#94A3B8";
        this._spawnBurst(fish.x, fish.y, burstColor, 14);
        this.addFloatingText(fish.x, fish.y - 12, `Removed ${fish.letter}`, "#E2E8F0");
      });

      this.sound && this.sound.playPowerup();
      return removedLetters;
    }

    removeFish(target) {
      const fish =
        typeof target === "string"
          ? this.fishes.find((f) => !f.isDecoy && f.letter === target)
          : target;
      if (fish && fish.alive) {
        fish.alive = false;
        const burstColor = (OPTION_META[fish.letter] && OPTION_META[fish.letter].color) || "#38BDF8";
        this._spawnBurst(fish.x, fish.y, burstColor, 16);
      }
    }

    spawnSuccessCoins(x, y) {
      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.25;
        const speed = 90 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          r: 5 + Math.random() * 4,
          color: i % 2 === 0 ? "#FBBF24" : "#FEF08A",
          life: 0.85,
          maxLife: 0.85,
          gravity: 340,
          isCoin: true
        });
      }
    }

    /**
     * Big 3-layer correct-answer celebration (escalates into a dazzling Combo or NEW RECORD spectacle)
     */
    triggerCorrectCelebration(points, combo, isRecordBreak = false) {
      const isCombo = combo >= 2;
      const tierLabel = isRecordBreak
        ? "🏆 NEW RECORD!"
        : combo >= 5
          ? `UNSTOPPABLE x${combo}!`
          : combo >= 3
            ? `SUPER COMBO x${combo}!`
            : isCombo
              ? `COMBO x${combo}!`
              : "CORRECT!";

      // Hide previous docked combo while the new upgraded combo bursts in center & flies back to dock
      if (isCombo && this.persistentCombo) {
        this.persistentCombo.state = "HIDDEN";
      }

      this.celebration = {
        t: 0,
        duration: isRecordBreak ? 1.45 : isCombo ? 1.38 : 1.15,
        points,
        combo,
        isCombo,
        isRecordBreak,
        docked: false,
        title: tierLabel,
        sub: isRecordBreak
          ? `✨ 2× RECORD BONUS!  +${points} PTS!`
          : isCombo
            ? `🔥 CORRECT!  +${points} PTS!`
            : `+${points} PTS!`,
        gradTop: isRecordBreak || isCombo ? "#FFFFFF" : "#FEF08A",
        gradMid: isRecordBreak ? "#FDE047" : isCombo ? "#FACC15" : "#4ADE80",
        gradBot: isRecordBreak ? "#F97316" : isCombo ? "#FF2A85" : "#10B981",
        stroke: isRecordBreak ? "#78350F" : isCombo ? "#701A75" : "#064E3B",
        ringColor: isRecordBreak
          ? "rgba(250, 204, 21, 0.96)"
          : isCombo
            ? "rgba(255, 42, 133, 0.95)"
            : "rgba(74, 222, 128, 0.85)",
        rayColor: isRecordBreak || isCombo ? "rgba(250, 204, 21, 0.78)" : "rgba(254, 240, 138, 0.55)"
      };

      const palette = isCombo
        ? ["#FF2A85", "#FACC15", "#FF7A00", "#00F5D4", "#A855F7", "#FFFFFF", "#4ADE80"]
        : ["#FACC15", "#4ADE80", "#38BDF8", "#FB7185", "#F97316", "#A78BFA", "#FFFFFF"];
      const w = this.width;
      const h = this.height;

      const emitCannon = (ox, oy, baseAngle, spread, count) => {
        for (let i = 0; i < count; i++) {
          const angle = baseAngle + (Math.random() - 0.5) * spread;
          const speed = (isCombo ? 300 : 260) + Math.random() * 360;
          const isStar = Math.random() < (isCombo ? 0.48 : 0.32);
          this.particles.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: isStar ? 8 + Math.random() * 6 : 5 + Math.random() * 4,
            w: 9 + Math.random() * 7,
            h: 4 + Math.random() * 4,
            color: palette[Math.floor(Math.random() * palette.length)],
            life: 1.1 + Math.random() * 0.45,
            maxLife: 1.55,
            gravity: 400,
            drag: 0.965,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 15,
            tilt: Math.random() * Math.PI * 2,
            tiltSpeed: 6 + Math.random() * 6,
            shape: isStar ? "star" : "confetti"
          });
        }
      };

      // Left & right side confetti cannons + center radial star burst (extra lavish on Combo!)
      emitCannon(w * 0.08, h * 0.72, -Math.PI * 0.34, 0.8, isCombo ? 38 : 26);
      emitCannon(w * 0.92, h * 0.72, -Math.PI * 0.66, 0.8, isCombo ? 38 : 26);
      emitCannon(w * 0.5, h * 0.46, -Math.PI * 0.5, Math.PI * 2, isCombo ? 36 : 22);
    }

    _spawnBurst(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 3 + Math.random() * 3.5,
          color,
          life: 0.55 + Math.random() * 0.2,
          maxLife: 0.75,
          gravity: 160,
          isCoin: false
        });
      }
    }

    addFloatingText(x, y, text, color = "#FFFFFF") {
      this.floatingTexts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
    }

    _hookDir() {
      return { x: Math.sin(this.hook.angle), y: Math.cos(this.hook.angle) };
    }

    _getHookTip() {
      const d = this._hookDir();
      return {
        x: this.hook.originX + d.x * this.hook.length,
        y: this.hook.originY + d.y * this.hook.length
      };
    }

    update(dt) {
      if (this.paused) return;
      this.elapsedTime += dt;
      this.bob = Math.sin(this.elapsedTime * 2.2) * 2;
      this.lighting.update(dt, this.width, this.height, this.surfaceY, this._sunScreenPos().x);

      if (this.freezeTimer > 0) this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      if (this.timeFreezeTimer > 0) this.timeFreezeTimer = Math.max(0, this.timeFreezeTimer - dt);
      if (this.aimTimer > 0) this.aimTimer = Math.max(0, this.aimTimer - dt);

      if (this.anglerAnim) {
        this.anglerAnim.t += dt;
        if (this.anglerAnim.t >= this.anglerAnim.duration) {
          this.anglerAnim = null;
        }
      }

      if (this.callbacks.onBuffTick) {
        this.callbacks.onBuffTick({
          freezeFishRemaining: this.freezeTimer,
          freezeTimeRemaining: this.timeFreezeTimer,
          aimRemaining: this.aimTimer
        });
      }

      if (this.ambientSchools) {
        for (const sc of this.ambientSchools) {
          sc.x += sc.dir * sc.speed * dt;
          if (sc.dir > 0 && sc.x > 1.15) sc.x = -0.15;
          if (sc.dir < 0 && sc.x < -0.15) sc.x = 1.15;
        }
      }

      this._drawAmbientReady = true;
      const surfaceRatio = this.surfaceY / this.height;
      for (const b of this.bubbles) {
        b.y -= b.speed * dt;
        b.wobble += dt * 2.2;
        if (b.y < surfaceRatio + 0.04) {
          b.y = 0.96;
          b.x = Math.random();
        }
      }

      if (this.celebration) {
        this.celebration.t += dt;
        if (this.celebration.t >= this.celebration.duration) {
          if (this.celebration.isCombo && this.celebration.combo >= 2) {
            this.persistentCombo = {
              count: this.celebration.combo,
              state: "ACTIVE",
              pulseT: 0.42,
              breakT: 0
            };
          }
          this.celebration = null;
        }
      }

      if (this.persistentCombo) {
        if (this.persistentCombo.state === "ACTIVE" && this.persistentCombo.pulseT > 0) {
          this.persistentCombo.pulseT = Math.max(0, this.persistentCombo.pulseT - dt);
        } else if (this.persistentCombo.state === "BREAKING") {
          this.persistentCombo.breakT += dt;
          if (this.persistentCombo.breakT >= 0.38) {
            this.resetCombo();
          }
        }
      }

      if (this.waveTransition) {
        this.waveTransition.t += dt;
        const p = this.waveTransition.t / this.waveTransition.duration;
        if (!this.waveTransition.swapped && p >= 0.46) {
          this.waveTransition.swapped = true;
          if (this.waveTransition.onMidpoint) {
            this.waveTransition.onMidpoint();
          }
        }
        if (p >= 1) {
          this.waveTransition = null;
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.drag) {
          const factor = Math.pow(p.drag, dt * 60);
          p.vx *= factor;
          p.vy *= factor;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.rotSpeed) p.rot = (p.rot || 0) + p.rotSpeed * dt;
        if (p.tiltSpeed) p.tilt = (p.tilt || 0) + p.tiltSpeed * dt;
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 36 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      // Smooth left/right boat sailing while hook is swinging (boosted by equipped boat!)
      const canSail =
        this.state === "PLAYING" && this.hook.state === "SWINGING" && !this.isAnglerBusy();
      const boatSpeedMult = (this.equippedBoat && this.equippedBoat.speedMult) || 1;
      const targetVx = canSail ? this.boatMoveDir * Math.min(380, this.width * 0.36) * boatSpeedMult : 0;
      this.boatVx += (targetVx - this.boatVx) * Math.min(1, dt * 12);
      if (Math.abs(this.boatVx) > 2) {
        const maxShift = Math.max(40, this.width * 0.35);
        this.boatOffsetX = clamp(this.boatOffsetX + this.boatVx * dt, -maxShift, maxShift);
        if (Math.abs(this.boatOffsetX) >= maxShift - 0.5) this.boatVx = 0;

        // Water wake ripples behind rowing boat
        this.boatWakeTimer += dt;
        if (this.boatWakeTimer >= 0.06 && this.layout) {
          this.boatWakeTimer = 0;
          const wakeX = this.layout.boat.x + this.boatOffsetX - Math.sign(this.boatVx) * 34 * this.layout.S;
          this.particles.push({
            x: wakeX,
            y: this.surfaceY + 4 + Math.random() * 6,
            vx: -this.boatVx * 0.16 + (Math.random() - 0.5) * 20,
            vy: -14 - Math.random() * 14,
            r: 2.5 + Math.random() * 2.5,
            color: "rgba(224, 242, 254, 0.9)",
            life: 0.32 + Math.random() * 0.15,
            maxLife: 0.47,
            gravity: 65,
            isCoin: false
          });
        }
      } else {
        this.boatVx = 0;
      }

      // Golden speed-hook trail sparkles when Combo >= 3 and casting/reeling
      if (this.comboLevel >= 3 && (this.hook.state === "EXTENDING" || this.hook.state === "RETRACTING")) {
        if (Math.random() < 0.65) {
          const tip = this._getHookTip();
          this.particles.push({
            x: tip.x + (Math.random() - 0.5) * 10,
            y: tip.y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 40,
            vy: (Math.random() - 0.5) * 40,
            r: 3 + Math.random() * 3,
            color: Math.random() < 0.5 ? "#FEF08A" : "#FACC15",
            life: 0.28 + Math.random() * 0.18,
            maxLife: 0.46,
            gravity: 20,
            shape: "star"
          });
        }
      }

      if (this.screenShake > 0) {
        this.screenShake = Math.max(0, this.screenShake - dt * 28);
      }
      this._updateRodMotion(dt);
      this._updateHookOrigin();

      if (this.state !== "PLAYING" && this.state !== "TRANSITION") return;

      // Fish movement (paused while frozen)
      for (const fish of this.fishes) {
        if (!fish.alive || this.hook.caughtItem === fish) continue;
        fish.animTime += dt * FISH.fps;
        if (this.freezeTimer > 0) continue;

        const half = fish.drawW / 2;
        fish.x += fish.vx * dt;
        if (fish.x <= half) {
          fish.x = half;
          fish.vx = Math.abs(fish.vx);
          fish.dir = 1;
        } else if (fish.x >= this.width - half) {
          fish.x = this.width - half;
          fish.vx = -Math.abs(fish.vx);
          fish.dir = -1;
        }
        fish.y =
          fish.baseY + Math.sin(this.elapsedTime * fish.waveFreq + fish.wavePhase) * fish.waveAmp;
      }

      // Move rare Mystery Golden Fish + emit tiny golden sparkles
      if (this.mysteryFish && this.mysteryFish.alive && this.hook.caughtItem !== this.mysteryFish) {
        const mf = this.mysteryFish;
        mf.animTime += dt * (FISH.fps * 1.25);
        if (this.freezeTimer <= 0) {
          const half = mf.drawW / 2;
          mf.x += mf.vx * dt;
          if (mf.x <= half) {
            mf.x = half;
            mf.vx = Math.abs(mf.vx);
            mf.dir = 1;
          } else if (mf.x >= this.width - half) {
            mf.x = this.width - half;
            mf.vx = -Math.abs(mf.vx);
            mf.dir = -1;
          }
          mf.y = mf.baseY + Math.sin(this.elapsedTime * mf.waveFreq + mf.wavePhase) * mf.waveAmp;
        }
        if (Math.random() < 0.25) {
          this.particles.push({
            x: mf.x + (Math.random() - 0.5) * 32,
            y: mf.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 24,
            vy: -18 - Math.random() * 18,
            r: 3 + Math.random() * 2.5,
            color: Math.random() < 0.5 ? "#FEF08A" : "#FACC15",
            life: 0.35 + Math.random() * 0.2,
            maxLife: 0.55,
            gravity: 10,
            shape: "star"
          });
        }
      }

      if (this.state === "PLAYING") {
        this._updateHook(dt);
      }
    }

    _updateHook(dt) {
      const hook = this.hook;
      if (hook.state === "SWINGING") {
        hook.length = hook.baseLength;
        if (this.isAnglerBusy()) return; // Rod is put down during reactions
        hook.angle += hook.swingSpeed * hook.swingDir * dt;
        if (hook.angle >= hook.maxAngle) {
          hook.angle = hook.maxAngle;
          hook.swingDir = -1;
        } else if (hook.angle <= -hook.maxAngle) {
          hook.angle = -hook.maxAngle;
          hook.swingDir = 1;
        }
      } else if (hook.state === "EXTENDING") {
        const extendMult = (this.equippedRod && this.equippedRod.extendMult) || 1;
        hook.length += hook.extendSpeed * extendMult * dt;
        const tip = this._getHookTip();

        let hit = null;
        const pool = [
          ...(this.mysteryFish && this.mysteryFish.alive ? [this.mysteryFish] : []),
          ...this.fishes.filter((f) => f.alive),
          ...this.powerupItems.filter((p) => p.alive),
          ...this.bonuses.filter((b) => b.alive),
          ...this.obstacles.filter((o) => o.alive)
        ];
        for (const item of pool) {
          const dx = tip.x - item.x;
          const dy = tip.y - item.y;
          const hitRadius = item.radius + 10;
          if (dx * dx + dy * dy <= hitRadius * hitRadius) {
            hit = item;
            break;
          }
        }

        if (hit) {
          if (hit.kind === "mysteryFish") {
            this._startReelBattle(hit);
            this._updateHookOrigin();
            return;
          }
          hook.caughtItem = hit;
          hook.state = "RETRACTING";
          this.sound && this.sound.playHookHit();
          this.sound && this.sound.startReel(hit.kind === "obstacle");
          this._updateHookOrigin(); // rod bends immediately
          return;
        }

        if (tip.x <= 10 || tip.x >= this.width - 10 || tip.y >= this.height - 8) {
          hook.caughtItem = null;
          hook.state = "RETRACTING";
        }
      } else if (hook.state === "REEL_BATTLE" && this.reelBattle) {
        const b = this.reelBattle;
        b.t += dt;
        b.tapPop = Math.max(0, b.tapPop - dt * 6);

        // Check win BEFORE applying frame pullback so hitting 100% always wins immediately!
        if (b.won || b.progress >= 1) {
          const caught = b.fish;
          this.reelBattle = null;
          hook.caughtItem = null;
          hook.length = hook.baseLength;
          hook.state = "SWINGING";
          this.sound && this.sound.stopReel();
          this._updateHookOrigin();
          this._resolveCaughtItem(caught);
          return;
        }

        b.progress = Math.max(0, b.progress - b.pullBackRate * dt);

        // Visually pull fish closer as progress climbs from 0 -> 1, with wild thrashing!
        const targetLen = b.startLength + (hook.baseLength - b.startLength) * clamp(b.progress, 0, 1);
        hook.length += (targetLen - hook.length) * Math.min(1, dt * 16);

        const tip = this._getHookTip();
        const d = this._hookDir();
        const thrash = Math.sin(this.elapsedTime * 36) * (10 + (1 - b.progress) * 10);
        b.fish.x = tip.x + d.x * b.fish.hangOffset + thrash;
        b.fish.y = tip.y + d.y * b.fish.hangOffset + Math.cos(this.elapsedTime * 28) * 5;
        b.fish.animTime += dt * FISH.fps * 2.4;

        if ((b.t > 0.65 && b.progress <= 0.001) || b.t >= b.maxDuration) {
          // Golden fish broke free and escaped!
          const escX = b.fish.x;
          const escY = b.fish.y;
          b.fish.alive = false;
          this.reelBattle = null;
          hook.caughtItem = null;
          hook.length = hook.baseLength;
          hook.state = "SWINGING";
          this.sound && this.sound.stopReel();
          this._spawnBurst(escX, escY, "#E0F2FE", 18);
          this.addFloatingText(escX, escY - 12, "💨 It got away!", "#FCA5A5");
          this._updateHookOrigin();
        }
      } else if (hook.state === "RETRACTING") {
        // Golden Hook boost (Combo x3+) + equipped rod speed multiplier
        const rodMult = (this.equippedRod && this.equippedRod.retractMult) || 1;
        const goldenBoost = (this.comboLevel >= 3 ? 1.38 : 1) * rodMult;
        let speed = hook.retractSpeed * 1.45 * goldenBoost; // fast retract on a miss
        if (hook.caughtItem) {
          const k = hook.caughtItem.kind;
          if (k === "obstacle") {
            speed = hook.retractSpeed * hook.caughtItem.retractMultiplier;
          } else if (k === "bonus" || k === "powerup") {
            speed = hook.retractSpeed * hook.caughtItem.retractMultiplier * goldenBoost;
          } else {
            speed = hook.retractSpeed * 0.85 * goldenBoost;
          }
        }

        hook.length -= speed * dt;

        if (hook.caughtItem) {
          const tip = this._getHookTip();
          const d = this._hookDir();
          hook.caughtItem.x = tip.x + d.x * hook.caughtItem.hangOffset;
          hook.caughtItem.y = tip.y + d.y * hook.caughtItem.hangOffset;
        }

        if (hook.length <= hook.baseLength) {
          hook.length = hook.baseLength;
          hook.state = "SWINGING";
          this.sound && this.sound.stopReel();
          const caught = hook.caughtItem;
          hook.caughtItem = null;
          this._updateHookOrigin();
          if (caught) this._resolveCaughtItem(caught);
        }
      }
    }

    _resolveCaughtItem(item) {
      const pos = { x: this.hook.originX, y: this.hook.originY };
      if (item.kind === "fish") {
        if (this.callbacks.onFishCaught) this.callbacks.onFishCaught(item, pos);
      } else if (item.kind === "obstacle") {
        item.alive = false;
        this.sound && this.sound.playObstacle();
        this.addFloatingText(pos.x, pos.y + 40, "Seaweed! Slowed down", "#CBD5E1");
      } else if (item.kind === "bonus") {
        item.alive = false;
        if (this.sound) {
          if (item.subType === "chest") this.sound.playChest();
          else this.sound.playStarfish();
        }
        this.spawnSuccessCoins(pos.x, pos.y + 20);
        if (this.callbacks.onBonusCaught) {
          this.callbacks.onBonusCaught(item.subType, { x: pos.x, y: pos.y + 40 });
        }
      } else if (item.kind === "mysteryFish") {
        item.alive = false;
        this.sound && this.sound.playCombo(4);
        this.spawnSuccessCoins(pos.x, pos.y + 20);
        if (this.callbacks.onMysteryFishCaught) {
          this.callbacks.onMysteryFishCaught({ x: pos.x, y: pos.y + 40 }, item);
        }
      } else if (item.kind === "powerup") {
        item.alive = false;
        this.sound && this.sound.playPowerupCollect();
        this._spawnBurst(pos.x, pos.y + 20, "#38BDF8", 16);
        if (this.callbacks.onPowerupCollected) {
          this.callbacks.onPowerupCollected(item.subType, { x: pos.x, y: pos.y + 40 });
        }
      }
    }

    /* ================= Rendering ================= */

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";

      ctx.save();
      if (this.screenShake > 0.2) {
        const sx = (Math.random() - 0.5) * this.screenShake * 2;
        const sy = (Math.random() - 0.5) * this.screenShake * 2;
        ctx.translate(sx, sy);
      }

      this._drawBackground(ctx, w, h);
      this._drawLighting(ctx, w, h);
      this._drawAmbientSchools(ctx, w, h);
      this._drawSwimLanes(ctx, w);
      this._drawAimingLine(ctx, w, h);
      this._drawObstacles(ctx);
      this._drawBonuses(ctx);
      this._drawPowerupItems(ctx);
      this._drawFishes(ctx);
      this._drawMysteryFish(ctx);
      this._drawAnglerGroup(ctx);
      this._drawLineAndHook(ctx);
      this._drawCaughtItem(ctx);
      this._drawFreezeOverlay(ctx, w, h);
      this._drawTimeFreezeOverlay(ctx, w, h);
      this._drawParticles(ctx);
      this._drawReelBattleUI(ctx, w, h);
      this._drawCelebration(ctx, w, h);
      this._drawFloatingTexts(ctx);
      this._drawWaveTransition(ctx, w, h);
      this._drawPersistentCombo(ctx, w, h);
      ctx.restore();
    }

    /** High-energy rapid-tap Tug-of-War HUD when battling the Mystery Golden Fish! */
    _drawReelBattleUI(ctx, w, h) {
      const b = this.reelBattle;
      if (!b || this.hook.state !== "REEL_BATTLE") return;

      const cx = w * 0.5;
      const cy = Math.max(this.surfaceY + 42, h * 0.34);
      const popScale = 1 + b.tapPop * 0.16;
      const timeLeft = Math.max(0, b.maxDuration - b.t);

      ctx.save();
      ctx.translate(cx, cy);

      // Bouncing neon prompt: TAP FAST!
      ctx.save();
      ctx.scale(popScale, popScale);
      const titleSize = Math.round(clamp(w * 0.036, 22, 34));
      ctx.font = `900 italic ${titleSize}px 'Segoe UI', system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#78350F";
      ctx.strokeText("⚡ TAP FAST! (CLICK / SPACE)", 0, -28);
      ctx.fillStyle = b.tapPop > 0.3 ? "#FFFFFF" : "#FDE047";
      ctx.fillText("⚡ TAP FAST! (CLICK / SPACE)", 0, -28);
      ctx.restore();

      // Tug-of-War Progress Bar
      const barW = clamp(w * 0.38, 240, 380);
      const barH = 24;
      const bx = -barW / 2;
      const by = -4;

      ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, 999);
      ctx.fill();
      ctx.stroke();

      const fillW = Math.max(8, (barW - 6) * clamp(b.progress, 0, 1));
      const grad = ctx.createLinearGradient(bx, 0, bx + barW, 0);
      grad.addColorStop(0, "#EF4444");
      grad.addColorStop(0.5, "#F97316");
      grad.addColorStop(1, "#FDE047");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 3, fillW, barH - 6, 999);
      ctx.fill();

      // Sub-info: Tier badge & time left
      ctx.font = "900 13px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#FEF9C3";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 4;
      const fishTitle = (b.fish && b.fish.speciesName ? b.fish.speciesName.toUpperCase() : "GOLDEN FISH");
      const subTxt = `✨ ${fishTitle} (${b.tierLabel}) · ${timeLeft.toFixed(1)}s LEFT · TIMER PAUSED`;
      ctx.strokeText(subTxt, 0, by + barH + 18);
      ctx.fillText(subTxt, 0, by + barH + 18);

      ctx.restore();
    }

    _sunScreenPos() {
      return {
        x: SUN.x * (this.bgScaleX || this.width / 1536),
        y: SUN.y * (this.bgScaleY || this.height / 1024)
      };
    }

    /** Colorful lively background minnow schools across depths (purely atmospheric). */
    _drawAmbientSchools(ctx, w, h) {
      if (!this.ambientSchools) return;
      const t = this.elapsedTime;
      ctx.save();
      for (const sc of this.ambientSchools) {
        const baseX = sc.x * w;
        const baseY = this.surfaceY + (h - this.surfaceY) * sc.y;
        const bobY = Math.sin(t * 1.5 + sc.y * 12) * 7;
        ctx.globalAlpha = sc.alpha || 0.6;

        for (let i = 0; i < sc.offsets.length; i++) {
          const o = sc.offsets[i];
          const s = sc.scale * (o.size || 1);
          const fx = baseX + o.dx * sc.scale;
          const fy = baseY + o.dy * sc.scale + Math.sin(t * 2.6 + (o.phase || i)) * 3.5 + bobY;
          const rx = 12 * s;
          const ry = 5.4 * s;
          const wag = Math.sin(t * 11 + (o.phase || i)) * 2.2 * s;

          ctx.save();
          ctx.translate(fx, fy);
          if (sc.dir < 0) ctx.scale(-1, 1);

          // Wagging forked tail
          ctx.fillStyle = sc.finColor || "#BAE6FD";
          ctx.beginPath();
          ctx.moveTo(-rx * 0.78, 0);
          ctx.lineTo(-rx * 1.55, -ry * 1.15 + wag);
          ctx.lineTo(-rx * 1.3, wag * 0.4);
          ctx.lineTo(-rx * 1.55, ry * 1.15 + wag);
          ctx.closePath();
          ctx.fill();

          // Tiny dorsal fin
          ctx.beginPath();
          ctx.moveTo(-rx * 0.25, -ry * 0.75);
          ctx.quadraticCurveTo(rx * 0.08, -ry * 1.55, rx * 0.35, -ry * 0.75);
          ctx.closePath();
          ctx.fill();

          // Plump colorful minnow body
          ctx.fillStyle = sc.bodyColor || "#38BDF8";
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          // Soft belly highlight
          ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
          ctx.beginPath();
          ctx.ellipse(rx * 0.05, ry * 0.28, rx * 0.65, ry * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cute tiny eye
          ctx.fillStyle = "#0F172A";
          ctx.beginPath();
          ctx.arc(rx * 0.55, -ry * 0.14, Math.max(1.2, 1.5 * s), 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }
      ctx.restore();
    }

    /** Natural lighting layer (behind fish, angler and letters so they stay readable). */
    _drawLighting(ctx, w, h) {
      const sun = this._sunScreenPos();
      this.lighting.draw(ctx, w, h, this.surfaceY, sun.x, sun.y, this.bgScale);
    }

    _drawBackground(ctx, w, h) {
      const bg = this.assets.images.background;
      if (bg) {
        // Pre-scale background once per viewport size for fast 1:1 blit every frame
        const cw = Math.max(1, Math.floor(w * this.dpr));
        const ch = Math.max(1, Math.floor(h * this.dpr));
        const key = `${cw}x${ch}`;
        if (this._bgCachedKey !== key) {
          this.bgCache.width = cw;
          this.bgCache.height = ch;
          const bctx = this.bgCache.getContext("2d");
          bctx.imageSmoothingEnabled = true;
          bctx.imageSmoothingQuality = "high";
          bctx.drawImage(bg, 0, 0, cw, ch);
          this._bgCachedKey = key;
        }
        ctx.drawImage(this.bgCache, 0, 0, w, h);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, this.surfaceY);
        sky.addColorStop(0, "#60A5FA");
        sky.addColorStop(1, "#BAE6FD");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, this.surfaceY);
        const water = ctx.createLinearGradient(0, this.surfaceY, 0, h);
        water.addColorStop(0, "#14B8A6");
        water.addColorStop(1, "#1E3A8A");
        ctx.fillStyle = water;
        ctx.fillRect(0, this.surfaceY, w, h - this.surfaceY);
      }

      ctx.fillStyle = "rgba(224, 242, 254, 0.3)";
      for (const b of this.bubbles) {
        ctx.beginPath();
        ctx.arc(b.x * w + Math.sin(b.wobble) * 4, b.y * h, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawSwimLanes(ctx, w) {
      const lanes = this._laneMetrics();
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = lanes.top + lanes.height * i;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.lineTo(w - 16, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawAimingLine(ctx, w, h) {
      if (this.aimTimer <= 0 || this.state !== "PLAYING" || this.hook.state !== "SWINGING") return;
      if (this.isAnglerBusy()) return;
      const maxLen = Math.hypot(w, h);
      const d = this._hookDir();
      ctx.save();
      ctx.strokeStyle = "rgba(250, 204, 21, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(this.hook.originX, this.hook.originY);
      ctx.lineTo(this.hook.originX + d.x * maxLen, this.hook.originY + d.y * maxLen);
      ctx.stroke();
      ctx.restore();
    }

    _drawSprite(key, x, y, scale) {
      const img = this.assets.images[key];
      const dim = this.assets.dims[key];
      if (!img || !dim) return false;
      this.ctx.drawImage(img, x, y, dim.w * scale, dim.h * scale);
      return true;
    }

    _drawAnglerGroup(ctx) {
      const L = this.layout;
      if (!L) return;
      const bob = this.bob;
      const busy = this.isAnglerBusy();
      const boatCfg = this.equippedBoat || SHOP_BOATS[0];
      const boatKey = boatCfg.imgKey && this.assets.images[boatCfg.imgKey] ? boatCfg.imgKey : "boat";
      const useCustom = boatKey !== "boat";
      const dim = this.assets.dims[boatKey] || { w: 2172, h: 724 };
      const boatScale = L.boat.scale * (useCustom ? (boatCfg.scaleMult || 1) : 1);
      const boatW = dim.w * boatScale;
      const boatH = dim.h * boatScale;
      const shiftX = this.boatOffsetX || 0;
      const offX = useCustom ? (boatCfg.offsetX || 0) * L.S : 0;
      const offY = useCustom ? (boatCfg.offsetY || 0) * L.S : 0;
      const boatCx = L.boat.x + shiftX + offX + boatW * 0.5;
      const boatCy = L.boat.y + bob + offY + boatH * 0.55;
      const boatTilt = this.boatTilt || 0;

      // 1) Full boat behind the angler (far gunwale + interior), pitching gently with motion
      ctx.save();
      ctx.translate(boatCx, boatCy);
      ctx.rotate(boatTilt);
      const hasBoat = this._drawSprite(boatKey, -boatW * 0.5, -boatH * 0.55, boatScale);
      if (!hasBoat) {
        ctx.fillStyle = "#92400E";
        ctx.beginPath();
        ctx.moveTo(-boatW * 0.46, -boatH * 0.3);
        ctx.lineTo(boatW * 0.46, -boatH * 0.3);
        ctx.lineTo(boatW * 0.35, boatH * 0.25);
        ctx.lineTo(-boatW * 0.35, boatH * 0.25);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2) Rod + Angler move together around bodyPivot so hands stay locked on the cork grip
      const pivotX = L.bodyPivot.x + shiftX;
      const pivotY = L.bodyPivot.y + bob + (this.bodyOffsetY || 0);
      const bodyLean = this.bodyLean || 0;

      // 2a) Rod behind the angler (hidden during celebrate / sad reactions)
      if (!busy) {
        const rodKey = { straight: "rodStraight", light: "rodLight", strong: "rodStrong" }[
          this._rodState()
        ];
        const rodFilter = (this.equippedRod && this.equippedRod.filter) || "none";
        ctx.save();
        ctx.translate(pivotX, pivotY);
        ctx.rotate(bodyLean);
        ctx.translate(L.grip.x - L.bodyPivot.x, L.grip.y - L.bodyPivot.y);
        ctx.rotate(this.rodAngle || 0);
        if (rodFilter !== "none") ctx.filter = rodFilter;
        this._drawSprite(rodKey, -ROD_GRIP.x * L.rodScale, -ROD_GRIP.y * L.rodScale, L.rodScale);
        ctx.filter = "none";
        ctx.restore();
      }

      // 3) Angler: seated idle image, or celebrate / sad sheet animation.
      //    Only clip lower legs on hollow-hull boats; open-deck boats (Bamboo Raft, Banana Boat) show full shoes!
      ctx.save();
      if (!useCustom || boatCfg.frontCutY !== null) {
        ctx.beginPath();
        ctx.rect(0, 0, this.width, L.boat.y + bob + 50 * L.S);
        ctx.clip();
      }
      ctx.translate(pivotX, pivotY);
      ctx.rotate(bodyLean);
      let drewAngler = false;
      if (busy) {
        const key = this.anglerAnim.type === "celebrate" ? "anglerCelebrate" : "anglerSad";
        const img = this.assets.images[key];
        if (img) {
          const total = ANGLER.sheetCols * ANGLER.sheetRows;
          // Skip the first frames (hands still in "holding rod" pose) because the rod is hidden
          const idx = Math.min(
            total - 1,
            ANGLER.startFrame + Math.floor(this.anglerAnim.t * ANGLER.fps)
          );
          const sw = img.width / ANGLER.sheetCols;
          const sh = img.height / ANGLER.sheetRows;
          const col = idx % ANGLER.sheetCols;
          const row = Math.floor(idx / ANGLER.sheetCols);
          const S = L.S;
          const dx = L.seated.x - L.bodyPivot.x + ANGLER.frameOffset.x * S;
          const dy = L.seated.y - L.bodyPivot.y + ANGLER.frameOffset.y * S;
          ctx.drawImage(
            img,
            col * sw,
            row * sh,
            sw,
            sh,
            dx,
            dy,
            ANGLER.frameW * L.frameScale,
            ANGLER.frameH * L.frameScale
          );
          drewAngler = true;
        }
      }
      if (!drewAngler) {
        this._drawSprite(
          "anglerSeated",
          L.seated.x - L.bodyPivot.x,
          L.seated.y - L.bodyPivot.y,
          L.seated.scale
        );
      }
      ctx.restore();

      // 4) Front gunwale + hull in front of the angler's legs → angler sits INSIDE the boat
      if (hasBoat) {
        if (!useCustom) {
          ctx.save();
          ctx.translate(boatCx, boatCy);
          ctx.rotate(boatTilt);
          this._drawSprite("boatFront", -boatW * 0.5, -boatH * 0.55, L.boat.scale);
          ctx.restore();
        } else if (boatCfg.frontCutY) {
          const bImg = this.assets.images[boatKey];
          if (bImg) {
            const cut = boatCfg.frontCutY;
            const sy = Math.floor(bImg.height * cut);
            const sh = bImg.height - sy;
            const dy = -boatH * 0.55 + boatH * cut;
            const dh = boatH * (1 - cut);
            ctx.save();
            ctx.translate(boatCx, boatCy);
            ctx.rotate(boatTilt);
            ctx.drawImage(bImg, 0, sy, bImg.width, sh, -boatW * 0.5, dy, boatW, dh);
            ctx.restore();
          }
        }
      }
    }

    _drawLineAndHook(ctx) {
      if (this.isAnglerBusy()) return;
      const S = this.layout ? this.layout.S : 1;
      const o = { x: this.hook.originX, y: this.hook.originY };
      const tip = this._getHookTip();
      const d = this._hookDir();

      const isGolden = this.comboLevel >= 3;
      const rodLineColor = (this.equippedRod && this.equippedRod.lineColor) || "rgba(248, 250, 252, 0.95)";
      const rodHookColor = (this.equippedRod && this.equippedRod.hookColor) || "#E2E8F0";
      ctx.save();
      // Fishing line from the rod tip (shimmers golden on Combo x3+ or uses equipped rod color!)
      if (isGolden) {
        ctx.shadowColor = "rgba(250, 204, 21, 0.85)";
        ctx.shadowBlur = 8;
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = 2.4;
      } else {
        ctx.strokeStyle = rodLineColor;
        ctx.lineWidth = rodLineColor !== "rgba(248, 250, 252, 0.95)" ? 2.0 : 1.6;
      }
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();

      // Red / white bobber on the line (golden rim on Combo x3+)
      const bobDist = Math.min(26 * S, this.hook.length * 0.4);
      const bx = o.x + d.x * bobDist;
      const by = o.y + d.y * bobDist;
      const br = 5.5 * S;
      ctx.shadowBlur = 0;
      ctx.translate(bx, by);
      ctx.rotate(-this.hook.angle);
      ctx.fillStyle = isGolden ? "#FACC15" : "#EF4444";
      ctx.beginPath();
      ctx.arc(0, 0, br, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = isGolden ? "#92400E" : "#1E293B";
      ctx.lineWidth = isGolden ? 1.5 : 1;
      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Sinker + J-shaped hook at the end of the line (shining golden hook on Combo x3+!)
      ctx.save();
      ctx.translate(tip.x, tip.y);
      ctx.rotate(-this.hook.angle);
      const k = clamp(S, 0.7, 1.3);

      if (isGolden) {
        ctx.shadowColor = "rgba(250, 204, 21, 0.95)";
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = isGolden ? "#F59E0B" : "#64748B";
      ctx.beginPath();
      ctx.ellipse(0, -6 * k, 3.2 * k, 4.2 * k, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isGolden ? "#FDE047" : rodHookColor;
      ctx.lineWidth = (isGolden ? 3.2 : 2.6) * k;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -2 * k);
      ctx.lineTo(0, 10 * k);
      ctx.arc(-5 * k, 10 * k, 5 * k, 0, Math.PI, false);
      ctx.lineTo(-10 * k, 5 * k);
      ctx.stroke();
      // Barb
      ctx.beginPath();
      ctx.moveTo(-10 * k, 5 * k);
      ctx.lineTo(-7 * k, 7.5 * k);
      ctx.stroke();
      ctx.restore();
    }

    _fishFrame(fish) {
      const key = fish.fishKey || (OPTION_META[fish.letter] && OPTION_META[fish.letter].fishKey);
      const img = key ? this.assets.images[key] : null;
      if (!img) return null;
      const idx = Math.floor(fish.animTime) % FISH.frames;
      const sw = img.width / FISH.cols;
      const sh = img.height / FISH.rows;
      return {
        img,
        sx: (idx % FISH.cols) * sw,
        sy: Math.floor(idx / FISH.cols) * sh,
        sw,
        sh
      };
    }

    _drawFishBody(ctx, fish) {
      const fr = this._fishFrame(fish);
      if (fr) {
        ctx.drawImage(
          fr.img,
          fr.sx,
          fr.sy,
          fr.sw,
          fr.sh,
          -fish.drawW / 2,
          -fish.drawH / 2,
          fish.drawW,
          fish.drawH
        );
      } else {
        ctx.fillStyle = (OPTION_META[fish.letter] && OPTION_META[fish.letter].color) || "#475569";
        ctx.beginPath();
        ctx.ellipse(0, 0, fish.drawW * 0.32, fish.drawH * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawLetterBadge(ctx, fish, cx, cy) {
      const meta = OPTION_META[fish.letter];
      const r = Math.max(12, fish.drawW * 0.13);
      ctx.save();
      ctx.fillStyle = "#FFF7E6";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = meta.dark;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#0F172A";
      ctx.font = `900 ${Math.round(r * 1.3)}px 'Segoe UI', system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fish.letter, cx, cy + 1);
      ctx.restore();
    }

    _drawFishes(ctx) {
      for (const fish of this.fishes) {
        if (!fish.alive || this.hook.caughtItem === fish) continue;

        // 1) Fish body: sprites face LEFT, mirror when swimming right
        ctx.save();
        ctx.translate(fish.x, fish.y);
        if (fish.dir === 1) ctx.scale(-1, 1);
        this._drawFishBody(ctx, fish);
        ctx.restore();

        // 2) Letter badge on the cream circle (only for real option fish; decoy fish have no letter)
        if (!fish.isDecoy) {
          const ox = FISH.badgeOffset.x * fish.drawW * (fish.dir === 1 ? -1 : 1);
          const oy = FISH.badgeOffset.y * fish.drawH;
          this._drawLetterBadge(ctx, fish, fish.x + ox, fish.y + oy);
        }
      }
    }

    /** Renders the radiant golden blind-box Mystery Fish with shimmering aura & ✨? badge. */
    _drawMysteryFish(ctx) {
      const mf = this.mysteryFish;
      if (!mf || !mf.alive || this.hook.caughtItem === mf) return;
      ctx.save();
      ctx.translate(mf.x, mf.y);

      // Soft pulsing golden aura
      const pulse = 0.72 + 0.28 * Math.sin(this.elapsedTime * 6);
      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, mf.drawW * 0.58);
      aura.addColorStop(0, `rgba(254, 240, 138, ${0.58 * pulse})`);
      aura.addColorStop(0.55, `rgba(250, 204, 21, ${0.26 * pulse})`);
      aura.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, mf.drawW * 0.58, 0, Math.PI * 2);
      ctx.fill();

      // Golden fish body (clean glowing silhouette with no circle badge!)
      ctx.save();
      if (mf.dir === 1) ctx.scale(-1, 1);
      ctx.filter = "sepia(1) saturate(4.2) hue-rotate(8deg) brightness(1.18)";
      this._drawFishBody(ctx, mf);
      ctx.filter = "none";
      ctx.restore();

      ctx.restore();
    }

    /** Draws whatever is hanging on the hook (fish hangs mouth-up along the line). */
    _drawCaughtItem(ctx) {
      const item = this.hook.caughtItem;
      if (!item) return;
      if (item.kind === "mysteryFish") {
        const theta = Math.PI / 2 - this.hook.angle;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(theta);
        ctx.filter = "sepia(1) saturate(4.2) hue-rotate(8deg) brightness(1.18)";
        this._drawFishBody(ctx, item);
        ctx.filter = "none";
        ctx.restore();
        return;
      }
      if (item.kind === "fish") {
        // Fish axis (mouth -> tail = +x) aligned with the line direction
        const theta = Math.PI / 2 - this.hook.angle;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(theta);
        this._drawFishBody(ctx, item);
        ctx.restore();

        if (!item.isDecoy) {
          const lx = FISH.badgeOffset.x * item.drawW;
          const ly = FISH.badgeOffset.y * item.drawH;
          const bx = item.x + lx * Math.cos(theta) - ly * Math.sin(theta);
          const by = item.y + lx * Math.sin(theta) + ly * Math.cos(theta);
          this._drawLetterBadge(ctx, item, bx, by);
        }
      } else if (item.kind === "obstacle") {
        this._drawObstacle(ctx, item);
      } else if (item.kind === "bonus") {
        this._drawBonus(ctx, item);
      } else if (item.kind === "mysteryFish") {
        item.alive = false;
        this.sound && this.sound.playCombo(4);
        this.spawnSuccessCoins(pos.x, pos.y + 20);
        if (this.callbacks.onMysteryFishCaught) {
          this.callbacks.onMysteryFishCaught({ x: pos.x, y: pos.y + 40 }, item);
        }
      } else if (item.kind === "powerup") {
        this._drawPowerupItem(ctx, item);
      }
    }

    _drawObstacles(ctx) {
      for (const obs of this.obstacles) {
        if (!obs.alive || this.hook.caughtItem === obs) continue;
        this._drawObstacle(ctx, obs);
      }
    }

    _drawObstacle(ctx, obs) {
      ctx.save();
      ctx.translate(obs.x, obs.y);
      const sheet = this.assets.images.seaweedSheet;
      if (sheet) {
        const cols = 4;
        const rows = 2;
        const idx = Math.floor(this.elapsedTime * 6 + obs.x * 0.05) % (cols * rows);
        const sw = sheet.width / cols;
        const sh = sheet.height / rows;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const size = 80;
        ctx.drawImage(sheet, col * sw, row * sh, sw, sh, -size / 2, -size / 2, size, size);
      } else {
        ctx.strokeStyle = "#16A34A";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 7, 16);
          ctx.quadraticCurveTo(i * 10 - 6, 0, i * 6 + 3, -16);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    _drawBonuses(ctx) {
      for (const bonus of this.bonuses) {
        if (!bonus.alive || this.hook.caughtItem === bonus) continue;
        this._drawBonus(ctx, bonus);
      }
    }

    _drawBonus(ctx, bonus) {
      ctx.save();
      ctx.translate(bonus.x, bonus.y);
      const bob = Math.sin(this.elapsedTime * 2.8 + bonus.x * 0.03) * 2.5;
      const pulse = 1 + Math.sin(this.elapsedTime * 4 + bonus.x * 0.02) * 0.04;
      ctx.translate(0, bob);
      ctx.scale(pulse, pulse);

      if (bonus.subType === "chest") {
        const chestImg = this.assets.images.chest;
        if (chestImg) {
          const size = 54;
          ctx.drawImage(chestImg, -size / 2, -size / 2, size, size);
        } else {
          ctx.fillStyle = "#B45309";
          ctx.beginPath();
          ctx.roundRect(-16, -12, 32, 24, 5);
          ctx.fill();
        }
      } else {
        // Animated 8-frame 3D starfish (high score bonus)
        const starSheet = this.assets.images.starfishSheet;
        if (starSheet) {
          const cols = 4;
          const rows = 2;
          const idx = Math.floor(this.elapsedTime * 6 + bonus.x * 0.04) % (cols * rows);
          const sw = starSheet.width / cols;
          const sh = starSheet.height / rows;
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const size = 56;
          ctx.drawImage(starSheet, col * sw, row * sh, sw, sh, -size / 2, -size / 2, size, size);
        } else {
          ctx.fillStyle = "#FB7185";
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawPowerupItems(ctx) {
      for (const item of this.powerupItems) {
        if (!item.alive || this.hook.caughtItem === item) continue;
        this._drawPowerupItem(ctx, item);
      }
    }

    _drawPowerupItem(ctx, item) {
      ctx.save();
      ctx.translate(item.x, item.y);
      const bob = Math.sin(this.elapsedTime * 3.4 + item.x * 0.02) * 3;
      const pulse = 1 + Math.sin(this.elapsedTime * 4.5) * 0.05;
      ctx.translate(0, bob);
      ctx.scale(pulse, pulse);

      const imgKeyMap = {
        freezeFish: "itemFreezeFish",
        freezeTime: "itemFreezeTime",
        aim: "itemAim"
      };
      const img = this.assets.images[imgKeyMap[item.subType] || "itemAim"];
      if (img) {
        const size = 56;
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
      } else {
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawFreezeOverlay(ctx, w, h) {
      if (this.freezeTimer <= 0) return;
      const s = this.surfaceY;
      ctx.save();
      ctx.fillStyle = "rgba(186, 230, 253, 0.2)";
      ctx.fillRect(0, s, w, h - s);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, s + 2, w - 4, h - s - 4);
      ctx.restore();
    }

    /** Prominent Freeze Time visual: pulsing cyan border + top-center frosted countdown pill. */
    _drawTimeFreezeOverlay(ctx, w, h) {
      if (this.timeFreezeTimer <= 0) return;
      const rem = this.timeFreezeTimer;
      const dur = Math.max(1, this.timeFreezeDuration || 8);
      const ratio = clamp(rem / dur, 0, 1);
      const endingSoon = rem <= 2;
      const pulse = endingSoon
        ? 0.45 + 0.55 * Math.abs(Math.sin(this.elapsedTime * 11))
        : 0.65 + 0.35 * Math.sin(this.elapsedTime * 3.8);

      ctx.save();

      // 1) Breathing cyan frost border around the entire fishing stage
      ctx.strokeStyle = `rgba(34, 211, 238, ${0.45 + 0.4 * pulse})`;
      ctx.lineWidth = 7;
      ctx.strokeRect(3.5, 3.5, w - 7, h - 7);

      ctx.strokeStyle = `rgba(207, 250, 254, ${0.35 + 0.35 * pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(9, 9, w - 18, h - 18);

      // 2) Top-center frosted glass countdown pill (in sky area, never blocks fish)
      const pillW = Math.min(250, w - 32);
      const pillH = 40;
      const px = (w - pillW) * 0.5;
      const py = 12;

      ctx.globalAlpha = endingSoon ? 0.65 + 0.35 * pulse : 0.96;
      ctx.fillStyle = "rgba(8, 47, 73, 0.84)";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 999);
      ctx.fill();
      ctx.stroke();

      // Mini frozen stopwatch icon inside pill
      const watchImg = this.assets.images.itemFreezeTime;
      if (watchImg) {
        ctx.drawImage(watchImg, px + 10, py + 6, 26, 26);
      }

      // Label & live decimal countdown
      ctx.fillStyle = "#E0F2FE";
      ctx.font = "900 14px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("TIME FROZEN", px + 42, py + 15);

      ctx.fillStyle = endingSoon ? "#FDE047" : "#67E8F9";
      ctx.font = "900 15px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${rem.toFixed(1)}s`, px + pillW - 14, py + 15);

      // Smooth shrinking cyan progress bar along bottom of pill
      const barX = px + 42;
      const barY = py + 27;
      const barW = pillW - 56;
      const barH = 5;
      ctx.fillStyle = "rgba(148, 163, 184, 0.3)";
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 999);
      ctx.fill();

      ctx.fillStyle = endingSoon ? "#FACC15" : "#38BDF8";
      ctx.beginPath();
      ctx.roundRect(barX, barY, Math.max(4, barW * ratio), barH, 999);
      ctx.fill();

      ctx.restore();
    }

    _drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.55)));
        ctx.fillStyle = p.color;

        if (p.shape === "confetti") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          ctx.scale(1, Math.cos(p.tilt || 0));
          ctx.fillRect(-(p.w || 8) / 2, -(p.h || 5) / 2, p.w || 8, p.h || 5);
        } else if (p.shape === "star") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          const outerR = p.r || 8;
          const innerR = outerR * 0.45;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const oa = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const ia = oa + Math.PI / 5;
            if (i === 0) ctx.moveTo(Math.cos(oa) * outerR, Math.sin(oa) * outerR);
            else ctx.lineTo(Math.cos(oa) * outerR, Math.sin(oa) * outerR);
            ctx.lineTo(Math.cos(ia) * innerR, Math.sin(ia) * innerR);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          if (p.isCoin) {
            ctx.strokeStyle = "#D97706";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    /** Big center banner + rotating sunburst + expanding ring (for CORRECT! and power-up activations). */
    _drawCelebration(ctx, w, h) {
      const c = this.celebration;
      if (!c) return;

      const p = clamp(c.t / c.duration, 0, 1);
      const cx = w * 0.5;
      const cy = this.surfaceY + (h - this.surfaceY) * 0.44;

      // Elastic pop-in for first 22%, hold, then smooth fade-out in last 25%
      let scale = 1;
      if (p < 0.22) {
        const u = p / 0.22;
        const c1 = 1.70158;
        const c3 = c1 + 1;
        scale = 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
      }
      const alpha = p > 0.75 ? Math.max(0, 1 - (p - 0.75) / 0.25) : 1;

      const title = c.title || "CORRECT!";
      const subText =
        c.sub !== undefined
          ? c.sub
          : c.combo >= 2
            ? `+${c.points} PTS  ·  🔥 COMBO x${c.combo}!`
            : `+${c.points} PTS!`;
      const rayColor = c.rayColor || "rgba(254, 240, 138, 0.55)";
      const ringColor = c.ringColor || "rgba(74, 222, 128, 0.85)";
      const strokeColor = c.stroke || "#064E3B";
      const gradTop = c.gradTop || "#FEF08A";
      const gradMid = c.gradMid || "#4ADE80";
      const gradBot = c.gradBot || "#10B981";

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);

      // 1) Rotating sunburst rays behind text (double counter-rotating vivid layers for Combo!)
      ctx.save();
      ctx.rotate(c.t * (c.isCombo ? 2.1 : 1.4));
      const rayCount = c.isCombo ? 16 : 12;
      const maxR = Math.min(w, h) * (c.isCombo ? 0.44 : 0.36) * scale;
      for (let i = 0; i < rayCount; i++) {
        const a0 = (i * Math.PI * 2) / rayCount;
        const a1 = a0 + (Math.PI / rayCount) * 0.55;
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, maxR);
        grad.addColorStop(0, i % 2 === 0 || !c.isCombo ? rayColor : "rgba(255, 42, 133, 0.55)");
        grad.addColorStop(0.65, "rgba(255, 255, 255, 0.14)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxR, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2) Expanding shockwave rings (double vivid rings + screen border glow on Combo!)
      if (p < 0.6) {
        const rp = p / 0.6;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - rp);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = (c.isCombo ? 10 : 7) * (1 - rp) + 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 32 + rp * Math.min(w, h) * 0.34, 0, Math.PI * 2);
        ctx.stroke();

        if (c.isCombo) {
          ctx.strokeStyle = "#FACC15";
          ctx.lineWidth = 6 * (1 - rp) + 1;
          ctx.beginPath();
          ctx.arc(0, 0, 14 + rp * Math.min(w, h) * 0.44, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (c.isCombo && p < 0.5) {
        const edgeA = (1 - p / 0.5) * 0.55;
        ctx.save();
        ctx.translate(-cx, -cy);
        ctx.strokeStyle = `rgba(255, 42, 133, ${edgeA})`;
        ctx.lineWidth = 14;
        ctx.strokeRect(7, 7, w - 14, h - 14);
        ctx.strokeStyle = `rgba(250, 204, 21, ${edgeA * 0.9})`;
        ctx.lineWidth = 5;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.restore();
      }

      // 3) Giant elastic title + sub-line (on Combo, bursts center then shrinks 50% & flies to top-left dock!)
      const flyStart = 0.56;
      const isFlying = c.isCombo && p > flyStart;
      const flyRaw = isFlying ? clamp((p - flyStart) / (1 - flyStart), 0, 1) : 0;
      const flyEase = flyRaw < 0.5
        ? 2 * flyRaw * flyRaw
        : 1 - Math.pow(-2 * flyRaw + 2, 2) / 2;

      const dock = this._comboDockPos(w);
      const drawX = isFlying ? (dock.x + 90 - cx) * flyEase : 0;
      const drawY = isFlying ? (dock.y - cy) * flyEase - Math.sin(flyRaw * Math.PI) * 34 : 0;
      const finalScale = isFlying ? scale * (1 - 0.52 * flyEase) : scale;
      const subAlpha = isFlying ? Math.max(0, 1 - flyRaw * 2.4) : 1;

      ctx.save();
      if (c.isCombo) ctx.globalAlpha = 1; // Keep flying Combo fully opaque until it docks!
      ctx.translate(drawX, drawY);
      ctx.scale(finalScale, finalScale);
      if (c.isCombo) {
        ctx.rotate((Math.sin(c.t * 10) * 0.045 - 0.03) * (1 - flyEase));
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const titleSize = Math.round(clamp(w * (c.isCombo ? 0.076 : 0.068), 42, 76));
      ctx.font = `900 ${c.isCombo ? "italic " : ""}${titleSize}px 'Segoe UI', system-ui, sans-serif`;
      ctx.lineWidth = c.isCombo ? 12 : 9;
      ctx.lineJoin = "round";
      if (c.isCombo) {
        ctx.strokeStyle = "#FFFFFF";
        ctx.strokeText(title, 0, -12);
        ctx.lineWidth = 7;
      }
      ctx.strokeStyle = strokeColor;
      ctx.strokeText(title, 0, -12);

      const textGrad = ctx.createLinearGradient(0, -titleSize / 2 - 12, 0, titleSize / 2 - 12);
      textGrad.addColorStop(0, gradTop);
      textGrad.addColorStop(0.55, gradMid);
      textGrad.addColorStop(1, gradBot);
      ctx.fillStyle = textGrad;
      ctx.fillText(title, 0, -12);

      if (subAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = (c.isCombo ? subAlpha : alpha);
        const subSize = Math.round(clamp(w * 0.028, 20, 28));
        ctx.font = `900 ${subSize}px 'Segoe UI', system-ui, sans-serif`;
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#0F172A";
        ctx.strokeText(subText, 0, titleSize * 0.55);
        ctx.fillStyle = "#FACC15";
        ctx.fillText(subText, 0, titleSize * 0.55);
        ctx.restore();
      }
      ctx.restore();

      ctx.restore();
    }

    /** Persistent top-left Combo badge inside the water stage (stays lit until combo breaks). */
    _drawPersistentCombo(ctx, w) {
      const pc = this.persistentCombo;
      if (!pc || pc.state === "HIDDEN" || pc.count < 2) return;

      const dock = this._comboDockPos(w);
      const t = this.elapsedTime;
      const isBreaking = pc.state === "BREAKING";
      const bp = isBreaking ? clamp(pc.breakT / 0.38, 0, 1) : 0;

      const bounce = pc.pulseT > 0 ? 1 + Math.sin((pc.pulseT / 0.42) * Math.PI) * 0.24 : 1;
      const breathe = 1 + Math.sin(t * 4.5) * 0.035;
      const scale = (isBreaking ? 1 - bp * 0.35 : bounce * breathe);
      const alpha = isBreaking ? Math.max(0, 1 - bp) : 1;
      const offsetY = isBreaking ? bp * 26 : Math.sin(t * 3.2) * 2.5;

      const label =
        pc.count >= 5
          ? `👑 UNSTOPPABLE x${pc.count}`
          : pc.count >= 3
            ? `⚡ SUPER COMBO x${pc.count}`
            : `🔥 COMBO x${pc.count}`;

      const fontSize = Math.round(clamp(w * 0.02, 16, 22));
      ctx.font = `900 italic ${fontSize}px 'Segoe UI', system-ui, sans-serif`;
      const textW = ctx.measureText(label).width;
      const pillW = textW + 28;
      const pillH = fontSize + 16;

      ctx.save();
      ctx.globalAlpha = alpha;
      // Anchor smoothly from top-left margin so long labels never clip the left edge
      ctx.translate(dock.x + pillW / 2, dock.y + offsetY);
      ctx.scale(scale, scale);
      if (isBreaking) {
        ctx.rotate(bp * -0.25);
      } else {
        ctx.rotate(-0.025 + Math.sin(t * 3.8) * 0.015);
      }

      // Glowing flame pill backdrop so it reads crisply over the bright sky
      const bgGrad = ctx.createLinearGradient(-pillW / 2, -pillH / 2, pillW / 2, pillH / 2);
      bgGrad.addColorStop(0, "rgba(190, 24, 93, 0.92)");
      bgGrad.addColorStop(0.5, "rgba(234, 88, 12, 0.92)");
      bgGrad.addColorStop(1, "rgba(202, 138, 4, 0.92)");

      ctx.shadowColor = "rgba(255, 42, 133, 0.72)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 999);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#FEF08A";
      ctx.stroke();

      // Glossy top highlight strip
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      ctx.beginPath();
      ctx.roundRect(-pillW / 2 + 6, -pillH / 2 + 3, pillW - 12, pillH * 0.36, 999);
      ctx.fill();

      // Vivid outlined combo text
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "#701A75";
      ctx.strokeText(label, 0, 1);

      const textGrad = ctx.createLinearGradient(0, -fontSize / 2, 0, fontSize / 2);
      textGrad.addColorStop(0, "#FFFFFF");
      textGrad.addColorStop(0.55, "#FEF08A");
      textGrad.addColorStop(1, "#FDBA74");
      ctx.fillStyle = textGrad;
      ctx.fillText(label, 0, 1);

      ctx.restore();
    }

    /** Realistic multi-layered foaming ocean wave with translucent crest, currents & flying spray. */
    _drawWaveTransition(ctx, w, h) {
      const wt = this.waveTransition;
      if (!wt) return;

      const rawP = clamp(wt.t / wt.duration, 0, 1);
      // Natural surge ease-in-out
      const p = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;

      const slabW = w * 1.5;
      const startX = w + 150;
      const endX = -slabW - 150;
      const leadX = startX + (endX - startX) * p;
      const trailX = leadX + slabW;

      const sampleEdge = (baseX, dir, amp, freq, phase) => {
        const steps = 34;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const y = (h * i) / steps;
          const swell =
            Math.sin(y * freq + phase) * amp +
            Math.sin(y * freq * 2.1 - phase * 1.4) * (amp * 0.42) +
            Math.cos(y * freq * 0.65 + phase * 0.7) * (amp * 0.3);
          pts.push({ x: baseX + dir * swell, y });
        }
        return pts;
      };

      const phase = wt.t * 10.5;
      const leadPts = sampleEdge(leadX, -1, 36, 0.017, phase);
      const midPts = sampleEdge(leadX + 74, -1, 30, 0.019, phase - 0.9);
      const trailPts = sampleEdge(trailX, 1, 32, 0.015, phase + 1.6);

      const getEdgeXAtY = (pts, y) => {
        const idx = clamp(Math.floor((y / h) * (pts.length - 1)), 0, pts.length - 1);
        return pts[idx].x;
      };

      ctx.save();

      // 1) Forward water-shadow cast ahead of the crashing wave wall
      ctx.save();
      const shadowGrad = ctx.createLinearGradient(leadX - 110, 0, leadX + 20, 0);
      shadowGrad.addColorStop(0, "rgba(7, 25, 56, 0)");
      shadowGrad.addColorStop(1, "rgba(7, 25, 56, 0.38)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.moveTo(leadPts[0].x - 110, 0);
      for (let i = 0; i < leadPts.length; i++) ctx.lineTo(leadPts[i].x, leadPts[i].y);
      ctx.lineTo(leadPts[leadPts.length - 1].x - 110, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2) Translucent turquoise-emerald wave body (subsurface scattering look)
      const bodyGrad = ctx.createLinearGradient(leadX - 20, 0, trailX + 20, 0);
      bodyGrad.addColorStop(0, "rgba(224, 247, 250, 0.94)");
      bodyGrad.addColorStop(0.06, "rgba(45, 212, 191, 0.95)");
      bodyGrad.addColorStop(0.18, "rgba(14, 165, 233, 0.97)");
      bodyGrad.addColorStop(0.48, "rgba(3, 105, 161, 0.98)");
      bodyGrad.addColorStop(0.78, "rgba(12, 74, 110, 0.97)");
      bodyGrad.addColorStop(0.93, "rgba(20, 184, 166, 0.93)");
      bodyGrad.addColorStop(1, "rgba(204, 251, 241, 0.88)");

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(leadPts[0].x, leadPts[0].y);
      for (let i = 1; i < leadPts.length; i++) ctx.lineTo(leadPts[i].x, leadPts[i].y);
      for (let i = trailPts.length - 1; i >= 0; i--) ctx.lineTo(trailPts[i].x, trailPts[i].y);
      ctx.closePath();
      ctx.fill();

      // 3) Secondary curling inner crest (gives 3D layered depth to the wave)
      const innerGrad = ctx.createLinearGradient(leadX, 0, leadX + 180, 0);
      innerGrad.addColorStop(0, "rgba(207, 250, 254, 0.55)");
      innerGrad.addColorStop(0.45, "rgba(56, 189, 248, 0.25)");
      innerGrad.addColorStop(1, "rgba(2, 132, 199, 0)");
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.moveTo(midPts[0].x, midPts[0].y);
      for (let i = 1; i < midPts.length; i++) ctx.lineTo(midPts[i].x, midPts[i].y);
      ctx.lineTo(midPts[midPts.length - 1].x + 170, h);
      ctx.lineTo(midPts[0].x + 170, 0);
      ctx.closePath();
      ctx.fill();

      // 4) Flowing underwater current streaks inside the wave mass
      ctx.lineCap = "round";
      for (const st of wt.swirlStreaks) {
        const sx = leadX + st.rx * slabW;
        if (sx + st.len < -40 || sx - st.len > w + 40) continue;
        const sy = st.ry * h + Math.sin(phase * 0.7 + st.phase) * 14;
        ctx.strokeStyle = `rgba(224, 242, 254, ${st.alpha})`;
        ctx.lineWidth = st.thick;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + st.len * 0.5, sy - 10, sx + st.len, sy + 4);
        ctx.stroke();
      }

      // 5) Organic lace-like rolling foam clusters (pre-rendered sprite = zero per-frame gradients)
      for (const fc of wt.foamClusters) {
        const y = fc.ry * h;
        const edgeX =
          fc.edge === "lead" ? getEdgeXAtY(leadPts, y) : getEdgeXAtY(trailPts, y);
        const cx = edgeX + fc.offsetX + Math.sin(phase + fc.phase) * 6;
        if (cx < -40 || cx > w + 40) continue;
        const r = fc.r * (0.85 + 0.2 * Math.sin(phase * 1.2 + fc.phase));

        ctx.globalAlpha = fc.alpha;
        ctx.drawImage(this.foamSprite, cx - r, y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      // 6) Flying mist & water spray droplets flung ahead of the crashing wave crest
      for (const sp of wt.sprayDrops) {
        const y = sp.ry * h + Math.sin(phase * 0.8 + sp.phase) * 18 + sp.vy * (rawP * 0.35);
        const edgeX = getEdgeXAtY(leadPts, clamp(y, 0, h));
        const sx = edgeX - sp.ahead * (0.6 + 0.5 * Math.sin(rawP * Math.PI));
        if (sx < -20 || sx > w + 20) continue;
        ctx.fillStyle = `rgba(240, 249, 255, ${sp.alpha * (1 - Math.abs(rawP - 0.5) * 0.7)})`;
        ctx.beginPath();
        ctx.arc(sx, y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawFloatingTexts(ctx) {
      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = "bold 18px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#0F172A";
        ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }
  }

  /**
   * Main Plug-in Controller
   */
  const FishingQuizPlugin = {
    config: null,
    questions: [],
    currentIndex: 0,
    completedCount: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    timeLimitSeconds: 120,
    remainingSeconds: 120,
    totalSeconds: 0,
    timerInterval: null,
    isRunning: false,
    isPaused: false,
    _tutorialFromHome: false,

    mistakeMap: new Map(),
    requeuedIds: new Set(),
    initialQuestionCount: 0,
    currentQuestionHasMistake: false,
    firstTryCorrectCount: 0,
    chestsCaught: 0,
    mistakesClearedCount: 0,

    userId: "guest",
    prevBestQuestions: 0,
    prevBestScore: 0,
    bestQuestions: 0,
    bestScore: 0,
    recordBrokenThisRound: false,
    recordBonusPoints: 0,

    // Permanent meta-progression (Coins, Shop Gear & Fishpedia Collection)
    coins: 0,
    roundCoinsEarned: 0,
    ownedBoats: ["wood"],
    equippedBoatId: "wood",
    ownedRods: ["classic"],
    equippedRodId: "classic",
    fishpedia: {},
    tickets: [],
    _activeTicketId: null,
    _shopTab: "boats",
    shinyCaughtThisRound: 0,
    mysteryCaughtThisRound: 0,

    powerups: { freezeFish: 0, freezeTime: 0, aim: 0 },
    activeBuffs: { freezeFish: 0, freezeTime: 0, aim: 0 },
    sound: new SoundManager(),
    assets: new AssetManager(),
    engine: null,
    dom: {},
    _eventsBound: false,
    _toastTimer: null,
    _keys: { left: false, right: false },

    _recordStorageKey: function () {
      return `quiz_angler_record_${this.userId || "guest"}`;
    },

    _loadAccountRecord: function (merged) {
      this.userId = String(merged.userId || "guest");
      let savedBestQ = 0;
      let savedBestScore = 0;
      try {
        const raw = localStorage.getItem(this._recordStorageKey());
        if (raw) {
          const parsed = JSON.parse(raw);
          savedBestQ = Math.max(0, Number(parsed.bestQuestions) || 0);
          savedBestScore = Math.max(0, Number(parsed.bestScore) || 0);
        }
      } catch (_err) {
        // Ignore storage restrictions
      }
      const cfgBestQ = Math.max(0, Number(merged.bestQuestions) || 0);
      const cfgBestScore = Math.max(0, Number(merged.bestScore) || 0);
      this.prevBestQuestions = Math.max(savedBestQ, cfgBestQ);
      this.prevBestScore = Math.max(savedBestScore, cfgBestScore);
      this.bestQuestions = this.prevBestQuestions;
      this.bestScore = this.prevBestScore;
    },

    _profileStorageKey: function () {
      return `quiz_angler_profile_${this.userId || "guest"}`;
    },

    _loadProfile: function (merged) {
      let saved = {};
      try {
        const raw = localStorage.getItem(this._profileStorageKey());
        if (raw) saved = JSON.parse(raw) || {};
      } catch (_err) {
        // Ignore storage restrictions
      }
      const cfgCoins = Number(merged.coins);
      this.coins = Number.isFinite(cfgCoins) ? Math.max(0, cfgCoins) : Math.max(0, Number(saved.coins) || 0);
      this.ownedBoats = Array.isArray(saved.ownedBoats) && saved.ownedBoats.length ? saved.ownedBoats : ["wood"];
      if (!this.ownedBoats.includes("wood")) this.ownedBoats.unshift("wood");
      this.equippedBoatId = this.ownedBoats.includes(saved.equippedBoatId) ? saved.equippedBoatId : "wood";

      this.ownedRods = Array.isArray(saved.ownedRods) && saved.ownedRods.length ? saved.ownedRods : ["classic"];
      if (!this.ownedRods.includes("classic")) this.ownedRods.unshift("classic");
      this.equippedRodId = this.ownedRods.includes(saved.equippedRodId) ? saved.equippedRodId : "classic";

      this.fishpedia = saved.fishpedia && typeof saved.fishpedia === "object" ? saved.fishpedia : {};
      this.tickets = Array.isArray(saved.tickets) ? saved.tickets : [];
    },

    _saveProfile: function () {
      try {
        localStorage.setItem(
          this._profileStorageKey(),
          JSON.stringify({
            coins: this.coins,
            ownedBoats: this.ownedBoats,
            equippedBoatId: this.equippedBoatId,
            ownedRods: this.ownedRods,
            equippedRodId: this.equippedRodId,
            fishpedia: this.fishpedia,
            tickets: this.tickets
          })
        );
      } catch (_err) {
        // Ignore storage restrictions
      }
    },

    _getEquippedBoat: function () {
      return SHOP_BOATS.find((b) => b.id === this.equippedBoatId) || SHOP_BOATS[0];
    },

    _getEquippedRod: function () {
      return SHOP_RODS.find((r) => r.id === this.equippedRodId) || SHOP_RODS[0];
    },

    _addCoins: function (amount) {
      const n = Math.max(0, Math.round(amount));
      if (n <= 0) return 0;
      this.coins += n;
      this.roundCoinsEarned += n;
      this._saveProfile();
      this._renderCoinsUI(true);
      return n;
    },

    _renderCoinsUI: function (pop = false) {
      if (this.dom.coinText) this.dom.coinText.textContent = String(this.coins);
      if (this.dom.homeCoinBadge) this.dom.homeCoinBadge.textContent = `🪙 ${this.coins}`;
      if (this.dom.shopCoinBalance) this.dom.shopCoinBalance.textContent = String(this.coins);
      if (this.dom.ticketsCoinBalance) this.dom.ticketsCoinBalance.textContent = String(this.coins);
      if (this.dom.resultWallet) this.dom.resultWallet.textContent = `🪙 ${this.coins}`;
      if (pop && this.dom.coinPill) {
        this.dom.coinPill.classList.remove("pop");
        void this.dom.coinPill.offsetWidth;
        this.dom.coinPill.classList.add("pop");
        setTimeout(() => this.dom.coinPill && this.dom.coinPill.classList.remove("pop"), 380);
      }
    },

    _renderTicketsBadge: function () {
      const count = Array.isArray(this.tickets) ? this.tickets.length : 0;
      [this.dom.homeTicketBadge, this.dom.resultTicketBadge].forEach((badge) => {
        if (!badge) return;
        badge.textContent = String(count);
        badge.classList.toggle("hidden", count <= 0);
      });
    },

    _issueTicketForQuestion: function (q) {
      if (!q || !q.id) return false;
      const already = this.tickets.some((t) => t.id === q.id);
      if (!already) {
        this.tickets.push({
          id: q.id,
          question: q.question,
          options: Object.assign({}, q.options),
          answer: q.answer,
          explanation: q.explanation || "",
          fine: 50
        });
        this._saveProfile();
        this._renderTicketsBadge();
      }
      return !already;
    },

    _recordFishCatch: function (speciesId, forceShiny = false) {
      const sp = FISHPEDIA_SPECIES.find((s) => s.id === speciesId);
      if (!sp) return null;
      const boat = this._getEquippedBoat();
      const shinyChance = 0.22 + (boat.shinyBonus || 0);
      const isShiny = forceShiny || Math.random() < shinyChance;
      const rawWeight = sp.minKg + Math.random() * (sp.maxKg - sp.minKg);
      const weight = Number((isShiny ? rawWeight * 1.15 : rawWeight).toFixed(1));
      const ratio = (rawWeight - sp.minKg) / Math.max(0.1, sp.maxKg - sp.minKg);
      const stars = isShiny ? 3 : ratio > 0.72 ? 3 : ratio > 0.35 ? 2 : 1;

      const prev = this.fishpedia[speciesId] || { caughtCount: 0, maxWeight: 0, bestStars: 0, shinyUnlocked: false };
      const isNewSpecies = prev.caughtCount === 0;
      const isNewWeight = weight > prev.maxWeight;
      this.fishpedia[speciesId] = {
        caughtCount: prev.caughtCount + 1,
        maxWeight: Math.max(prev.maxWeight, weight),
        bestStars: Math.max(prev.bestStars, stars),
        shinyUnlocked: prev.shinyUnlocked || isShiny
      };
      this._saveProfile();
      return { species: sp, weight, stars, isShiny, isNewSpecies, isNewWeight };
    },

    _saveAccountRecord: function () {
      try {
        localStorage.setItem(
          this._recordStorageKey(),
          JSON.stringify({
            bestQuestions: this.bestQuestions,
            bestScore: this.bestScore
          })
        );
      } catch (_err) {
        // Ignore storage restrictions
      }
    },

    _shuffleQuestionOptions: function (q) {
      const letters = ["A", "B", "C", "D"];
      const entries = letters.map((letter) => ({
        isCorrect: letter === q.answer,
        text: (q.options && q.options[letter]) || ""
      }));
      const shuffled = shuffleArray(entries);
      const newOptions = {};
      let newAnswer = "A";
      letters.forEach((letter, idx) => {
        newOptions[letter] = shuffled[idx].text;
        if (shuffled[idx].isCorrect) newAnswer = letter;
      });
      return Object.assign({}, q, {
        options: newOptions,
        answer: newAnswer
      });
    },

    _prepareQuestions: function (rawQuestions, count, shouldShuffle) {
      const sliced = rawQuestions.slice(0, count).map((q) => Object.assign({}, q, { isReview: false }));
      if (!shouldShuffle) return sliced;
      return shuffleArray(sliced).map((q) => this._shuffleQuestionOptions(q));
    },

    initGame: function (config) {
      this._cacheDom();
      this._bindEvents();

      const merged = Object.assign({}, FALLBACK_CONFIG, config || {});
      const allQuestions = Array.isArray(merged.questions) ? merged.questions : [];
      const count = Math.min(
        Math.max(1, Number(merged.questionCount) || allQuestions.length),
        allQuestions.length
      );

      this.config = merged;
      const shouldShuffle = merged.shuffleQuestions !== false;
      this.questions = this._prepareQuestions(allQuestions, count, shouldShuffle);
      this.initialQuestionCount = this.questions.length;
      this.currentIndex = 0;
      this.completedCount = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.timeLimitSeconds = Math.max(15, Number(merged.timeLimitSeconds) || 120);
      this.remainingSeconds = this.timeLimitSeconds;
      this.totalSeconds = 0;
      this.firstTryCorrectCount = 0;
      this.chestsCaught = 0;
      this.mistakesClearedCount = 0;
      this.mistakeMap.clear();
      this.requeuedIds = new Set();
      this.recordBrokenThisRound = false;
      this.recordBonusPoints = 0;
      this.roundCoinsEarned = 0;
      this.shinyCaughtThisRound = 0;
      this.mysteryCaughtThisRound = 0;
      this._keys = { left: false, right: false };
      this._loadAccountRecord(merged);
      this._loadProfile(merged);
      this.assets.ensureBoatImage(this._getEquippedBoat());
      this._renderCoinsUI(false);
      this._renderTicketsBadge();
      // Start with 0 power-ups: players must fish them up underwater to collect them
      this.powerups = { freezeFish: 0, freezeTime: 0, aim: 0 };
      this.activeBuffs = { freezeFish: 0, freezeTime: 0, aim: 0 };

      if (this.dom.resultModal) {
        this.dom.resultModal.classList.add("hidden");
      }

      const startEngine = () => {
        if (!this.engine) {
          this.engine = new FishingGameEngine(
            this.dom.canvas,
            this.assets,
            {
              onFishCaught: (fish, pos) => this._onFishCaught(fish, pos),
              onBonusCaught: (subType, pos) => this._onBonusCaught(subType, pos),
              onPowerupCollected: (subType, pos) => this._onPowerupCollected(subType, pos),
              onMysteryFishCaught: (pos, fish) => this._onMysteryFishCaught(pos, fish),
              onBuffTick: (buffs) => this._updatePowerupBuffUI(buffs)
            },
            this.sound
          );
        }
        this.engine.freezeTimer = 0;
        this.engine.timeFreezeTimer = 0;
        this.engine.aimTimer = 0;
        this.engine.resetCombo();
        this.engine.setComboLevel(0);
        this.engine.setEquipment(this._getEquippedBoat(), this._getEquippedRod());
        this.engine.resetBoatPosition();
        this.engine.setPaused(false);
        this.engine.resize();
        this.engine.startLoop();

        this.isRunning = true;
        this.isPaused = false;
        this._userPaused = false;
        if (this.dom.pauseModal) this.dom.pauseModal.classList.add("hidden");
        this._syncPauseButton();
        this.sound.setBgmFrozen(false);
        this.sound.startBgm("normal");
        this._startTimer();
        this._loadCurrentQuestion();
        this._renderStatus();
        this._renderPowerups();

        // Auto-show 3-step tutorial once for first-time players (pausing countdown until dismissed)
        try {
          if (!localStorage.getItem("quiz_angler_tutorial_seen")) {
            localStorage.setItem("quiz_angler_tutorial_seen", "1");
            this.openTutorial(false);
          }
        } catch (_err) {
          // Ignore storage restrictions in private iframes
        }
      };

      if (this.assets.loaded) {
        if (this.dom.loadingOverlay) {
          this.dom.loadingOverlay.classList.add("fade-out");
        }
        startEngine();
      } else {
        this._runLoadingAndStart(startEngine);
      }
    },

    _runLoadingAndStart: function (onComplete) {
      const minDurationMs = 1500;
      const startTs = performance.now();
      let realProgress = 0;
      let assetsDone = false;
      let displayPct = 0;

      if (this.dom.homeActions) this.dom.homeActions.classList.add("hidden");
      if (this.dom.loadingPercent) this.dom.loadingPercent.classList.remove("hidden");

      const enterGame = () => {
        if (this._startTriggered) return;
        this._startTriggered = true;
        global.removeEventListener("keydown", onReadyKey);
        this.sound.unlock();
        if (this.dom.loadingOverlay) {
          this.dom.loadingOverlay.classList.add("fade-out");
        }
        onComplete();
      };

      const onReadyKey = (e) => {
        // Do not start game while tutorial modal is open over the home screen
        if (this.dom.tutorialModal && !this.dom.tutorialModal.classList.contains("hidden")) return;
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          enterGame();
        }
      };

      const showStartButton = () => {
        this._startTriggered = false;
        // Center the rowing boat neatly inside the card once loading completes
        if (this.dom.loadingBoat) this.dom.loadingBoat.style.left = "50%";
        if (this.dom.loadingBarFill) this.dom.loadingBarFill.style.width = "100%";
        if (this.dom.loadingPercent) this.dom.loadingPercent.classList.add("hidden");
        if (this.dom.homeActions) {
          this.dom.homeActions.classList.remove("hidden");
          if (this.dom.startGameBtn) this.dom.startGameBtn.onclick = enterGame;
          global.addEventListener("keydown", onReadyKey);
        } else {
          enterGame();
        }
      };

      const tick = (now) => {
        const timeRatio = Math.min(1, (now - startTs) / minDurationMs);
        const target = assetsDone ? timeRatio : Math.min(realProgress * 0.92, timeRatio);
        displayPct += (target - displayPct) * 0.18;
        if (assetsDone && timeRatio >= 1 && displayPct > 0.985) {
          showStartButton();
          return;
        }
        const pct = Math.min(99, Math.round(displayPct * 100));
        // Keep boat neatly inside the card edges (8% to 92%) while loading
        if (this.dom.loadingBoat) this.dom.loadingBoat.style.left = `${8 + pct * 0.84}%`;
        if (this.dom.loadingBarFill) this.dom.loadingBarFill.style.width = `${pct}%`;
        if (this.dom.loadingPercent) this.dom.loadingPercent.textContent = `Loading... ${pct}%`;
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);

      this.assets
        .loadAll((p) => {
          realProgress = p;
        })
        .then(() => {
          realProgress = 1;
          assetsDone = true;
        });
    },

    bootStandalone: function () {
      fetch("questions.json")
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load questions.json");
          return res.json();
        })
        .then((data) => {
          this.initGame(data);
        })
        .catch(() => {
          // Seamless fallback when opened directly via file://
          this.initGame(FALLBACK_CONFIG);
        });
    },

    _cacheDom: function () {
      this.dom = {
        loadingOverlay: document.getElementById("loading-overlay"),
        loadingSubject: document.getElementById("loading-subject"),
        loadingBoat: document.getElementById("loading-boat"),
        loadingBarFill: document.getElementById("loading-bar-fill"),
        loadingPercent: document.getElementById("loading-percent"),
        homeActions: document.getElementById("home-actions"),
        startGameBtn: document.getElementById("start-game-btn"),
        homeShopBtn: document.getElementById("home-shop-btn"),
        homeCoinBadge: document.getElementById("home-coin-badge"),
        homeTicketsBtn: document.getElementById("home-tickets-btn"),
        homeTicketBadge: document.getElementById("home-ticket-badge"),
        homeFishpediaBtn: document.getElementById("home-fishpedia-btn"),
        homeTutorialBtn: document.getElementById("home-tutorial-btn"),
        subjectBadge: document.getElementById("subject-badge"),
        progressText: document.getElementById("progress-text"),
        reviewBadge: document.getElementById("review-badge"),
        timerPill: document.getElementById("timer-pill"),
        timerText: document.getElementById("timer-text"),
        bestBadge: document.getElementById("best-badge"),
        bestText: document.getElementById("best-text"),
        frenzyBadge: document.getElementById("frenzy-badge"),
        coinPill: document.getElementById("coin-pill"),
        coinText: document.getElementById("coin-text"),
        scorePill: document.getElementById("score-pill"),
        scoreText: document.getElementById("score-text"),
        pauseBtn: document.getElementById("pause-btn"),
        pauseModal: document.getElementById("pause-modal"),
        pauseResumeBtn: document.getElementById("pause-resume-btn"),
        pauseRestartBtn: document.getElementById("pause-restart-btn"),
        pauseHomeBtn: document.getElementById("pause-home-btn"),
        helpBtn: document.getElementById("help-btn"),
        muteBtn: document.getElementById("mute-btn"),
        tutorialModal: document.getElementById("tutorial-modal"),
        tutorialCloseBtn: document.getElementById("tutorial-close-btn"),
        questionBox: document.querySelector(".question-box"),
        questionText: document.getElementById("question-text"),
        optionsGrid: document.getElementById("options-grid"),
        btnMoveLeft: document.getElementById("move-left-btn"),
        btnMoveRight: document.getElementById("move-right-btn"),
        btnFreezeFish: document.getElementById("powerup-freeze-fish"),
        btnFreezeTime: document.getElementById("powerup-freeze-time"),
        btnAim: document.getElementById("powerup-aim"),
        countFreezeFish: document.getElementById("count-freeze-fish"),
        countFreezeTime: document.getElementById("count-freeze-time"),
        countAim: document.getElementById("count-aim"),
        canvas: document.getElementById("fishing-canvas"),
        feedbackToast: document.getElementById("feedback-toast"),
        resultModal: document.getElementById("result-modal"),
        resultStars: document.getElementById("result-stars"),
        resultTitle: document.getElementById("result-title"),
        resultSubtitle: document.getElementById("result-subtitle"),
        resultScore: document.getElementById("result-score"),
        resultWallet: document.getElementById("result-wallet"),
        resultCompleted: document.getElementById("result-completed"),
        resultAccuracy: document.getElementById("result-accuracy"),
        resultMaxCombo: document.getElementById("result-max-combo"),
        recordBanner: document.getElementById("record-banner"),
        coinsEarnedBanner: document.getElementById("coins-earned-banner"),
        resultTicketsBanner: document.getElementById("result-tickets-banner"),
        nextBoatGoal: document.getElementById("next-boat-goal"),
        achievementBar: document.getElementById("achievement-bar"),
        resultShopBtn: document.getElementById("result-shop-btn"),
        resultTicketsBtn: document.getElementById("result-tickets-btn"),
        resultTicketBadge: document.getElementById("result-ticket-badge"),
        resultFishpediaBtn: document.getElementById("result-fishpedia-btn"),
        replayBtn: document.getElementById("replay-btn"),
        ticketsModal: document.getElementById("tickets-modal"),
        ticketsCoinBalance: document.getElementById("tickets-coin-balance"),
        ticketsList: document.getElementById("tickets-list"),
        ticketQuizModal: document.getElementById("ticket-quiz-modal"),
        ticketQuizBackBtn: document.getElementById("ticket-quiz-back-btn"),
        ticketQuizQuestion: document.getElementById("ticket-quiz-question"),
        ticketQuizOptions: document.getElementById("ticket-quiz-options"),
        ticketQuizFeedback: document.getElementById("ticket-quiz-feedback"),
        ticketsCloseBtn: document.getElementById("tickets-close-btn"),
        shopModal: document.getElementById("shop-modal"),
        shopCoinBalance: document.getElementById("shop-coin-balance"),
        shopTabBoats: document.getElementById("shop-tab-boats"),
        shopTabRods: document.getElementById("shop-tab-rods"),
        shopGrid: document.getElementById("shop-grid"),
        shopCloseBtn: document.getElementById("shop-close-btn"),
        fishpediaModal: document.getElementById("fishpedia-modal"),
        fishpediaSummary: document.getElementById("fishpedia-summary"),
        fishpediaGrid: document.getElementById("fishpedia-grid"),
        fishpediaCloseBtn: document.getElementById("fishpedia-close-btn")
      };
    },

    openTutorial: function (fromHome = false) {
      this._tutorialFromHome = Boolean(fromHome);
      if (this.dom.tutorialModal) {
        this.dom.tutorialModal.classList.remove("hidden");
      }
      if (!fromHome && this.isRunning) {
        this.isPaused = true;
        if (this.engine) this.engine.setPaused(true);
      }
      try {
        localStorage.setItem("quiz_angler_tutorial_seen", "1");
      } catch (_err) {
        // Ignore storage restrictions
      }
    },

    closeTutorial: function () {
      if (this.dom.tutorialModal) {
        this.dom.tutorialModal.classList.add("hidden");
      }
      if (!this._tutorialFromHome && this.isRunning && !this._userPaused) {
        this.isPaused = false;
        if (this.engine) this.engine.setPaused(false);
      }
      this._tutorialFromHome = false;
    },

    _syncPauseButton: function () {
      if (!this.dom.pauseBtn) return;
      const paused = Boolean(this._userPaused);
      this.dom.pauseBtn.textContent = paused ? "▶" : "⏸";
      this.dom.pauseBtn.classList.toggle("paused", paused);
      this.dom.pauseBtn.title = paused ? "Resume Game (Esc / P)" : "Pause Game (Esc / P)";
      this.dom.pauseBtn.setAttribute("aria-label", paused ? "Resume Game" : "Pause Game");
    },

    pauseGame: function () {
      if (!this.isRunning || this._userPaused) return;
      this._userPaused = true;
      this.isPaused = true;
      if (this.engine) this.engine.setPaused(true);
      this._keys.left = false;
      this._keys.right = false;
      if (this.dom.btnMoveLeft) this.dom.btnMoveLeft.classList.remove("pressed");
      if (this.dom.btnMoveRight) this.dom.btnMoveRight.classList.remove("pressed");
      this._syncBoatDirection();
      if (this.sound) this.sound.pauseBgm();
      if (this.dom.pauseModal) this.dom.pauseModal.classList.remove("hidden");
      this._syncPauseButton();
    },

    resumeGame: function () {
      if (!this._userPaused) return;
      this._userPaused = false;
      if (this.dom.pauseModal) this.dom.pauseModal.classList.add("hidden");
      this._syncPauseButton();
      const tutorialOpen = this.dom.tutorialModal && !this.dom.tutorialModal.classList.contains("hidden");
      if (this.isRunning && !tutorialOpen) {
        this.isPaused = false;
        if (this.engine) this.engine.setPaused(false);
        if (this.sound) this.sound.resumeBgm();
      }
    },

    togglePause: function () {
      if (this._userPaused) {
        this.resumeGame();
      } else {
        this.pauseGame();
      }
    },

    returnToHome: function () {
      this.isRunning = false;
      this.isPaused = false;
      this._userPaused = false;
      this._stopTimer();
      this._keys.left = false;
      this._keys.right = false;
      if (this.dom.btnMoveLeft) this.dom.btnMoveLeft.classList.remove("pressed");
      if (this.dom.btnMoveRight) this.dom.btnMoveRight.classList.remove("pressed");
      if (this.engine) {
        this.engine.setBoatMoveDir(0);
        this.engine.setPaused(true);
      }
      if (this.sound) this.sound.stopBgm();
      if (this.dom.pauseModal) this.dom.pauseModal.classList.add("hidden");
      if (this.dom.resultModal) this.dom.resultModal.classList.add("hidden");
      this._syncPauseButton();
      this._renderCoinsUI(false);
      this._renderTicketsBadge();
      this._startTriggered = false;
      if (this.dom.startGameBtn) {
        this.dom.startGameBtn.onclick = () => {
          this.sound.unlock();
          this.initGame(this.config);
        };
      }
      if (this.dom.loadingOverlay) {
        this.dom.loadingOverlay.classList.remove("fade-out");
      }
      if (this.dom.homeActions) {
        this.dom.homeActions.classList.remove("hidden");
      }
    },

    openShop: function () {
      this._renderShop();
      if (this.dom.shopModal) this.dom.shopModal.classList.remove("hidden");
    },

    closeShop: function () {
      if (this.dom.shopModal) this.dom.shopModal.classList.add("hidden");
      this._renderNextBoatGoal();
    },

    _renderShop: function () {
      this._renderCoinsUI(false);
      if (this.dom.shopTabBoats) this.dom.shopTabBoats.classList.toggle("active", this._shopTab === "boats");
      if (this.dom.shopTabRods) this.dom.shopTabRods.classList.toggle("active", this._shopTab === "rods");
      const grid = this.dom.shopGrid;
      if (!grid) return;
      grid.innerHTML = "";

      const isBoats = this._shopTab === "boats";
      const list = isBoats ? SHOP_BOATS : SHOP_RODS;
      const owned = isBoats ? this.ownedBoats : this.ownedRods;
      const equippedId = isBoats ? this.equippedBoatId : this.equippedRodId;

      list.forEach((item) => {
        const isOwned = owned.includes(item.id);
        const isEquipped = equippedId === item.id;
        const canAfford = this.coins >= item.price;

        const card = document.createElement("div");
        card.className = `shop-item-card${isEquipped ? " equipped" : ""}`;

        const preview = document.createElement("div");
        preview.className = "shop-preview";
        const img = document.createElement("img");
        img.src = item.imgSrc;
        img.alt = item.name;
        if (!isBoats) img.className = "rod-preview-img";
        if (item.filter && item.filter !== "none") img.style.filter = item.filter;
        preview.appendChild(img);

        const nameEl = document.createElement("div");
        nameEl.className = "shop-item-name";
        nameEl.textContent = item.name;

        const perkEl = document.createElement("div");
        perkEl.className = "shop-item-perk";
        perkEl.textContent = item.perkLabel;

        const descEl = document.createElement("div");
        descEl.className = "shop-item-desc";
        descEl.textContent = item.desc;

        const btn = document.createElement("button");
        btn.type = "button";
        if (isEquipped) {
          btn.className = "shop-action-btn equipped-btn";
          btn.textContent = "✓ Equipped";
          btn.disabled = true;
        } else if (isOwned) {
          btn.className = "shop-action-btn equip-btn";
          btn.textContent = "Equip";
          btn.onclick = () => {
            this.sound.unlock();
            this.sound.playCorrect();
            if (isBoats) this.equippedBoatId = item.id;
            else this.equippedRodId = item.id;
            this._saveProfile();
            if (this.engine) this.engine.setEquipment(this._getEquippedBoat(), this._getEquippedRod());
            this._renderShop();
          };
        } else {
          btn.className = "shop-action-btn";
          btn.textContent = `🪙 ${item.price}`;
          btn.disabled = !canAfford;
          btn.onclick = () => {
            if (this.coins < item.price) return;
            this.sound.unlock();
            this.sound.playChest();
            this.coins -= item.price;
            if (isBoats) {
              this.ownedBoats.push(item.id);
              this.equippedBoatId = item.id;
            } else {
              this.ownedRods.push(item.id);
              this.equippedRodId = item.id;
            }
            this._saveProfile();
            if (this.engine) this.engine.setEquipment(this._getEquippedBoat(), this._getEquippedRod());
            this._renderShop();
          };
        }

        card.appendChild(preview);
        card.appendChild(nameEl);
        card.appendChild(perkEl);
        card.appendChild(descEl);
        card.appendChild(btn);
        grid.appendChild(card);
      });
    },

    openFishpedia: function () {
      this._renderFishpedia();
      if (this.dom.fishpediaModal) this.dom.fishpediaModal.classList.remove("hidden");
    },

    closeFishpedia: function () {
      if (this.dom.fishpediaModal) this.dom.fishpediaModal.classList.add("hidden");
    },

    _renderFishpedia: function () {
      const grid = this.dom.fishpediaGrid;
      if (!grid) return;
      grid.innerHTML = "";
      let discovered = 0;
      let shinyCount = 0;

      FISHPEDIA_SPECIES.forEach((sp) => {
        const rec = this.fishpedia[sp.id];
        const unlocked = Boolean(rec && rec.caughtCount > 0);
        const isShiny = Boolean(rec && rec.shinyUnlocked);
        if (unlocked) discovered += 1;
        if (isShiny) shinyCount += 1;

        const card = document.createElement("div");
        card.className = `fish-card${unlocked ? "" : " locked"}${isShiny ? " shiny" : ""}`;

        if (isShiny) {
          const tag = document.createElement("span");
          tag.className = "fish-card-shiny-tag";
          tag.textContent = "✨ SHINY";
          card.appendChild(tag);
        }

        const sprite = document.createElement("div");
        sprite.className = "fish-card-sprite";
        sprite.style.backgroundImage = `url("${sp.sheet}")`;
        card.appendChild(sprite);

        const nameEl = document.createElement("div");
        nameEl.className = "fish-card-name";
        nameEl.textContent = unlocked ? sp.name : "???";
        card.appendChild(nameEl);

        const starsEl = document.createElement("div");
        starsEl.className = "fish-card-stars";
        starsEl.textContent = unlocked ? "★".repeat(rec.bestStars) + "☆".repeat(3 - rec.bestStars) : "☆☆☆";
        card.appendChild(starsEl);

        const metaEl = document.createElement("div");
        metaEl.className = "fish-card-meta";
        metaEl.textContent = unlocked ? `Best: ${rec.maxWeight} kg · x${rec.caughtCount}` : sp.source;
        card.appendChild(metaEl);

        grid.appendChild(card);
      });

      if (this.dom.fishpediaSummary) {
        this.dom.fishpediaSummary.textContent = `Discovered: ${discovered} / ${FISHPEDIA_SPECIES.length} · ✨ Shiny: ${shinyCount} / ${FISHPEDIA_SPECIES.length}`;
      }
    },

    openTickets: function () {
      this._activeTicketId = null;
      if (this.dom.ticketQuizModal) this.dom.ticketQuizModal.classList.add("hidden");
      this._renderTickets();
      if (this.dom.ticketsModal) this.dom.ticketsModal.classList.remove("hidden");
    },

    closeTickets: function () {
      this._activeTicketId = null;
      if (this.dom.ticketQuizModal) this.dom.ticketQuizModal.classList.add("hidden");
      if (this.dom.ticketsModal) this.dom.ticketsModal.classList.add("hidden");
      this._renderTicketsBadge();
      this._renderNextBoatGoal();
    },

    _closeTicketQuizModal: function () {
      this._activeTicketId = null;
      this._activeTicketShuffled = null;
      if (this.dom.ticketQuizModal) this.dom.ticketQuizModal.classList.add("hidden");
      this._renderTickets();
      this._renderNextBoatGoal();
    },

    _renderTickets: function () {
      this._renderCoinsUI(false);
      this._renderTicketsBadge();
      const listEl = this.dom.ticketsList;
      if (!listEl) return;

      listEl.innerHTML = "";

      if (!this.tickets || this.tickets.length === 0) {
        listEl.innerHTML = `
          <div class="perfect-badge">
            <div class="perfect-icon">✅</div>
            <div class="perfect-title">Clean Record! No Unpaid Fine Tickets!</div>
            <div class="perfect-sub">You've cleared all your fine tickets. Keep sailing and earning coins!</div>
          </div>
        `;
        return;
      }

      this.tickets.forEach((ticket, idx) => {
        const fine = ticket.fine || 50;
        const reward = Math.round(fine * 1.5); // Refund + 50% active study bonus = 75 Coins!
        const card = document.createElement("div");
        card.className = "ticket-card";

        const body = document.createElement("div");
        body.className = "ticket-card-body";
        body.innerHTML = `
          <div class="ticket-card-meta">
            <span class="ticket-id-tag">🚨 FINE TICKET #${idx + 1}</span>
            <span class="ticket-fine-tag">1 Chance · Win +${reward} 🪙 (+50%) or 🔥 Burn ${fine} 🪙</span>
          </div>
          <div class="ticket-card-q">${this._escapeHtml(ticket.question).replace(/\n/g, " ")}</div>
        `;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ticket-clear-btn";
        btn.textContent = `📝 Clear (+${reward} 🪙)`;
        btn.onclick = () => {
          this._startTicketQuiz(ticket.id);
        };

        card.appendChild(body);
        card.appendChild(btn);
        listEl.appendChild(card);
      });
    },

    _startTicketQuiz: function (ticketId) {
      const ticket = this.tickets.find((t) => t.id === ticketId);
      if (!ticket) return;
      this._activeTicketId = ticketId;
      const shuffledQ = this._shuffleQuestionOptions(ticket);
      this._activeTicketShuffled = shuffledQ;

      if (this.dom.ticketQuizQuestion) {
        this.dom.ticketQuizQuestion.textContent = shuffledQ.question;
      }
      if (this.dom.ticketQuizFeedback) {
        this.dom.ticketQuizFeedback.className = "ticket-quiz-feedback hidden";
        this.dom.ticketQuizFeedback.textContent = "";
      }

      const optWrap = this.dom.ticketQuizOptions;
      if (optWrap) {
        optWrap.innerHTML = "";
        ["A", "B", "C", "D"].forEach((letter) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ticket-opt-btn";
          btn.dataset.letter = letter;
          btn.innerHTML = `<span class="mini-badge opt-${letter.toLowerCase()}">${letter}</span><span>${this._escapeHtml(shuffledQ.options[letter] || "")}</span>`;
          btn.onclick = () => {
            this._answerTicketQuiz(letter, btn);
          };
          optWrap.appendChild(btn);
        });
      }
      if (this.dom.ticketQuizModal) {
        this.dom.ticketQuizModal.classList.remove("hidden");
      }
    },

    /** One-shot ticket quiz (SILENT — no sound effects): Right = +75 Coins, Wrong = Ticket & 50 Coins BURNED! */
    _answerTicketQuiz: function (letter, btnEl) {
      const q = this._activeTicketShuffled;
      if (!q) return;
      const fb = this.dom.ticketQuizFeedback;
      const idx = this.tickets.findIndex((t) => t.id === q.id);
      const fine = (idx >= 0 && this.tickets[idx].fine) || 50;
      const reward = Math.round(fine * 1.5); // 50 refund + 25 (+50% bonus) = 75 Coins!

      // Lock all 4 buttons immediately (strictly 1 chance only!)
      if (this.dom.ticketQuizOptions) {
        this.dom.ticketQuizOptions.querySelectorAll("button").forEach((b) => {
          b.disabled = true;
          if (b.dataset.letter === q.answer) b.classList.add("opt-right");
        });
      }

      // Remove the ticket in BOTH cases (either cleared for +75 or burned forever!)
      if (idx >= 0) this.tickets.splice(idx, 1);

      if (letter === q.answer) {
        this.coins += reward;
        this._saveProfile();
        this._renderCoinsUI(true);
        this._renderTicketsBadge();

        if (fb) {
          fb.className = "ticket-quiz-feedback ok";
          fb.textContent = `✅ TICKET CLEARED! Reclaimed ${fine} 🪙 + ${reward - fine} 🪙 (+50% Bonus) = +${reward} 🪙!`;
        }
        setTimeout(() => this._closeTicketQuizModal(), 1250);
      } else {
        this._saveProfile();
        this._renderTicketsBadge();
        if (btnEl) btnEl.classList.add("opt-wrong");

        const correctText = `${q.answer}. ${(q.options && q.options[q.answer]) || ""}`;
        if (fb) {
          fb.className = "ticket-quiz-feedback burned";
          fb.textContent = `🔥 TICKET BURNED! Your ${fine} 🪙 fine is lost! (Correct Answer: ${correctText}) — Click ✕ to close.`;
        }
        // Stay open until player reads the correct answer and clicks top-right ✕!
      }
    },

    _renderNextBoatGoal: function () {
      const el = this.dom.nextBoatGoal;
      if (!el) return;
      const nextBoat = SHOP_BOATS.find((b) => !this.ownedBoats.includes(b.id));
      if (!nextBoat) {
        el.classList.add("hidden");
        return;
      }
      const pct = Math.min(100, Math.round((this.coins / Math.max(1, nextBoat.price)) * 100));
      const remaining = Math.max(0, nextBoat.price - this.coins);
      const statusText =
        remaining === 0
          ? "🎉 Ready to buy in Shop!"
          : `Only ${remaining} 🪙 away!`;
      el.innerHTML = `
        <img src="${nextBoat.imgSrc}" alt="${this._escapeHtml(nextBoat.name)}" class="next-boat-thumb" />
        <div class="next-boat-info">
          <div class="next-boat-top">
            <span>🚤 Next Boat: ${this._escapeHtml(nextBoat.name)}</span>
            <span class="next-boat-need">${this.coins} / ${nextBoat.price} 🪙 · ${statusText}</span>
          </div>
          <div class="next-boat-bar-bg">
            <div class="next-boat-bar-fill" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
      el.classList.remove("hidden");
    },

    _syncBoatDirection: function () {
      if (!this.engine) return;
      const dir = (this._keys.right ? 1 : 0) - (this._keys.left ? 1 : 0);
      this.engine.setBoatMoveDir(dir);
    },

    _bindEvents: function () {
      if (this.dom.canvas) {
        this.dom.canvas.onpointerdown = (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          this.sound.unlock();
          if (this.isRunning && !this.isPaused && this.engine) this.engine.launchHook();
        };
      }
      const bindPaddle = (btn, keyName) => {
        if (!btn) return;
        const start = (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.sound.unlock();
          this._keys[keyName] = true;
          btn.classList.add("pressed");
          this._syncBoatDirection();
        };
        const stop = () => {
          this._keys[keyName] = false;
          btn.classList.remove("pressed");
          this._syncBoatDirection();
        };
        btn.onpointerdown = start;
        btn.onpointerup = stop;
        btn.onpointerleave = stop;
        btn.onpointercancel = stop;
      };
      bindPaddle(this.dom.btnMoveLeft, "left");
      bindPaddle(this.dom.btnMoveRight, "right");

      if (this.dom.helpBtn) {
        this.dom.helpBtn.onclick = () => {
          this.sound.unlock();
          this.openTutorial(false);
        };
      }
      if (this.dom.homeTutorialBtn) {
        this.dom.homeTutorialBtn.onclick = () => {
          this.sound.unlock();
          this.openTutorial(true);
        };
      }
      if (this.dom.homeShopBtn) {
        this.dom.homeShopBtn.onclick = () => { this.sound.unlock(); this.openShop(); };
      }
      if (this.dom.homeTicketsBtn) {
        this.dom.homeTicketsBtn.onclick = () => { this.sound.unlock(); this.openTickets(); };
      }
      if (this.dom.homeFishpediaBtn) {
        this.dom.homeFishpediaBtn.onclick = () => { this.sound.unlock(); this.openFishpedia(); };
      }
      if (this.dom.resultShopBtn) {
        this.dom.resultShopBtn.onclick = () => { this.sound.unlock(); this.openShop(); };
      }
      if (this.dom.resultTicketsBtn) {
        this.dom.resultTicketsBtn.onclick = () => { this.sound.unlock(); this.openTickets(); };
      }
      if (this.dom.resultFishpediaBtn) {
        this.dom.resultFishpediaBtn.onclick = () => { this.sound.unlock(); this.openFishpedia(); };
      }
      if (this.dom.ticketsCloseBtn) {
        this.dom.ticketsCloseBtn.onclick = () => this.closeTickets();
      }
      if (this.dom.ticketQuizBackBtn) {
        this.dom.ticketQuizBackBtn.onclick = () => this._closeTicketQuizModal();
      }
      if (this.dom.shopTabBoats) {
        this.dom.shopTabBoats.onclick = () => { this._shopTab = "boats"; this._renderShop(); };
      }
      if (this.dom.shopTabRods) {
        this.dom.shopTabRods.onclick = () => { this._shopTab = "rods"; this._renderShop(); };
      }
      if (this.dom.shopCloseBtn) {
        this.dom.shopCloseBtn.onclick = () => this.closeShop();
      }
      if (this.dom.fishpediaCloseBtn) {
        this.dom.fishpediaCloseBtn.onclick = () => this.closeFishpedia();
      }
      if (this.dom.tutorialCloseBtn) {
        this.dom.tutorialCloseBtn.onclick = () => {
          this.sound.unlock();
          this.closeTutorial();
        };
      }
      if (this.dom.pauseBtn) {
        this.dom.pauseBtn.onclick = () => {
          this.sound.unlock();
          this.togglePause();
        };
      }
      if (this.dom.pauseResumeBtn) {
        this.dom.pauseResumeBtn.onclick = () => {
          this.sound.unlock();
          this.resumeGame();
        };
      }
      if (this.dom.pauseRestartBtn) {
        this.dom.pauseRestartBtn.onclick = () => {
          this.sound.unlock();
          this._userPaused = false;
          if (this.dom.pauseModal) this.dom.pauseModal.classList.add("hidden");
          this._syncPauseButton();
          this.initGame(this.config);
        };
      }
      if (this.dom.pauseHomeBtn) {
        this.dom.pauseHomeBtn.onclick = () => {
          this.sound.unlock();
          this.returnToHome();
        };
      }
      if (this.dom.muteBtn) {
        this.dom.muteBtn.onclick = () => {
          this.sound.unlock();
          const muted = this.sound.toggleMute();
          this.dom.muteBtn.textContent = muted ? "🔇" : "🔊";
        };
      }
      if (this.dom.btnFreezeFish) this.dom.btnFreezeFish.onclick = () => { this.sound.unlock(); this.usePowerup("freezeFish"); };
      if (this.dom.btnFreezeTime) this.dom.btnFreezeTime.onclick = () => { this.sound.unlock(); this.usePowerup("freezeTime"); };
      if (this.dom.btnAim) this.dom.btnAim.onclick = () => { this.sound.unlock(); this.usePowerup("aim"); };
      if (this.dom.replayBtn) this.dom.replayBtn.onclick = () => { this.sound.unlock(); this.initGame(this.config); };

      if (!this._eventsBound) {
        global.addEventListener("keydown", (e) => {
          // Allow dismissing tutorial modal with Space / Enter / Escape
          if (this.dom.tutorialModal && !this.dom.tutorialModal.classList.contains("hidden")) {
            if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
              e.preventDefault();
              this.sound.unlock();
              this.closeTutorial();
            }
            return;
          }
          // Allow dismissing pause modal with Escape / P / Space / Enter
          if (this._userPaused && this.dom.pauseModal && !this.dom.pauseModal.classList.contains("hidden")) {
            if (e.code === "Escape" || e.code === "KeyP" || e.code === "Space" || e.code === "Enter") {
              e.preventDefault();
              this.sound.unlock();
              this.resumeGame();
            }
            return;
          }
          // Toggle pause during active gameplay with Escape or P
          if ((e.code === "Escape" || e.code === "KeyP") && this.isRunning && !this.isPaused) {
            e.preventDefault();
            this.pauseGame();
            return;
          }
          if (!this.isRunning || this.isPaused || !this.engine) return;
          if (e.code === "ArrowLeft" || e.code === "KeyA") {
            e.preventDefault();
            this._keys.left = true;
            if (this.dom.btnMoveLeft) this.dom.btnMoveLeft.classList.add("pressed");
            this._syncBoatDirection();
            return;
          }
          if (e.code === "ArrowRight" || e.code === "KeyD") {
            e.preventDefault();
            this._keys.right = true;
            if (this.dom.btnMoveRight) this.dom.btnMoveRight.classList.add("pressed");
            this._syncBoatDirection();
            return;
          }
          if (e.code === "Space" || e.code === "ArrowDown") {
            e.preventDefault();
            if (e.repeat && this.engine.reelBattle) return; // Require real rapid taps during Tug-of-War!
            this.sound.unlock();
            this.engine.launchHook();
          }
        });
        global.addEventListener("keyup", (e) => {
          if (e.code === "ArrowLeft" || e.code === "KeyA") {
            this._keys.left = false;
            if (this.dom.btnMoveLeft) this.dom.btnMoveLeft.classList.remove("pressed");
            this._syncBoatDirection();
          } else if (e.code === "ArrowRight" || e.code === "KeyD") {
            this._keys.right = false;
            if (this.dom.btnMoveRight) this.dom.btnMoveRight.classList.remove("pressed");
            this._syncBoatDirection();
          }
        });
        global.addEventListener("blur", () => {
          this._keys.left = false;
          this._keys.right = false;
          this._syncBoatDirection();
        });
        global.addEventListener("resize", () => {
          if (this.engine) this.engine.resize();
          this._autoFitQuestionAndOptions();
        });
        this._eventsBound = true;
      }
    },

    _startTimer: function () {
      this._stopTimer();
      this.timerInterval = setInterval(() => {
        if (!this.isRunning || this.isPaused) return;
        this.totalSeconds += 1;
        // Pause countdown while Freeze Time power-up OR Golden Fish Tug-of-War battle is active
        if (this.engine && (this.engine.timeFreezeTimer > 0 || this.engine.reelBattle)) {
          this._renderTimer();
          return;
        }
        this.remainingSeconds = Math.max(0, this.remainingSeconds - 1);
        this._renderTimer();
        if (this.remainingSeconds > 0 && this.remainingSeconds <= 10) {
          this.sound.playCountdownTick();
        }
        if (this.remainingSeconds <= 0) {
          this._finishGame("timeout");
        }
      }, 1000);
    },

    _renderTimer: function () {
      const isFrozen = Boolean(this.engine && this.engine.timeFreezeTimer > 0);
      if (this.dom.timerText) {
        this.dom.timerText.textContent = isFrozen
          ? `❄️ ${formatTime(this.remainingSeconds)} PAUSED`
          : formatTime(this.remainingSeconds);
      }
      if (this.dom.timerPill) {
        this.dom.timerPill.classList.toggle("frozen", isFrozen);
        this.dom.timerPill.classList.toggle("urgent", !isFrozen && this.remainingSeconds <= 10);
      }
    },

    _stopTimer: function () {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    },

    _loadCurrentQuestion: function () {
      const q = this.questions[this.currentIndex];
      if (!q) return;
      this.currentQuestionHasMistake = false;

      const isFrenzy = this.currentIndex >= 3; // Q4+ enters 8-fish Frenzy Mode

      if (this.dom.subjectBadge) {
        this.dom.subjectBadge.textContent = this.config.subject || "Subject";
      }
      if (this.dom.questionText) {
        this.dom.questionText.textContent = q.question;
      }
      if (this.dom.reviewBadge) {
        this.dom.reviewBadge.classList.toggle("hidden", !q.isReview);
      }
      if (this.dom.frenzyBadge) {
        this.dom.frenzyBadge.classList.toggle("hidden", !isFrenzy);
      }

      this._renderOptions(q);
      this._autoFitQuestionAndOptions();
      this._renderStatus();
      this.engine.loadQuestion(q, isFrenzy, this.currentIndex, this.questions.length);

      if (q.isReview) {
        this._showToast("🔁 Review Question! Catch the right answer to master it!", "info");
      } else if (this.currentIndex === 3) {
        this.sound.setBgmMode("frenzy");
        this.sound.playFrenzyStart();
        this._showToast("🔥 FRENZY MODE! 8 Fish — Watch out for decoy fish!", "bonus");
      }
    },

    /** Dynamically scales question & option font sizes so text NEVER overflows or needs scrolling. */
    _autoFitQuestionAndOptions: function () {
      const box = this.dom.questionBox;
      const qEl = this.dom.questionText;
      if (box && qEl) {
        const availH = box.clientHeight - 8;
        if (availH > 10) {
          let size = clamp(window.innerWidth * 0.016, 16, 28);
          const minSize = 9.5;
          qEl.style.fontSize = `${size}px`;
          qEl.style.lineHeight = "1.28";
          while (size > minSize && (box.scrollHeight > box.clientHeight || qEl.scrollHeight > availH)) {
            size -= 0.5;
            qEl.style.fontSize = `${size}px`;
            qEl.style.lineHeight = size <= 12.5 ? "1.12" : "1.2";
          }
        }
      }

      if (this.dom.optionsGrid) {
        const cards = this.dom.optionsGrid.querySelectorAll(".option-card");
        cards.forEach((card) => {
          const textEl = card.querySelector(".option-text");
          if (!textEl) return;
          const maxH = card.clientHeight - 8;
          if (maxH <= 10) return;
          let size = clamp(window.innerWidth * 0.013, 14, 23);
          const minSize = 9.5;
          textEl.style.fontSize = `${size}px`;
          textEl.style.lineHeight = "1.18";
          while (size > minSize && (textEl.scrollHeight > maxH || card.scrollWidth > card.clientWidth)) {
            size -= 0.5;
            textEl.style.fontSize = `${size}px`;
            textEl.style.lineHeight = "1.1";
          }
        });
      }
    },

    _renderOptions: function (q) {
      if (!this.dom.optionsGrid) return;
      this.dom.optionsGrid.innerHTML = "";

      ["A", "B", "C", "D"].forEach((letter) => {
        const card = document.createElement("div");
        card.className = `option-card option-${letter.toLowerCase()}`;
        card.dataset.letter = letter;

        const badge = document.createElement("span");
        badge.className = "option-badge";
        badge.textContent = letter;

        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = (q.options && q.options[letter]) || "";

        card.appendChild(badge);
        card.appendChild(text);
        this.dom.optionsGrid.appendChild(card);
      });
    },

    _markOptionEliminated: function (letter) {
      if (!this.dom.optionsGrid) return;
      const card = this.dom.optionsGrid.querySelector(`[data-letter="${letter}"]`);
      if (card) card.classList.add("eliminated");
    },

    _markOptionCorrect: function (letter) {
      if (!this.dom.optionsGrid) return;
      const card = this.dom.optionsGrid.querySelector(`[data-letter="${letter}"]`);
      if (card) card.classList.add("correct");
    },

    _renderStatus: function () {
      if (this.dom.progressText) {
        this.dom.progressText.textContent = `Question ${this.currentIndex + 1}`;
      }
      this._renderTimer();
      if (this.dom.scoreText) {
        this.dom.scoreText.textContent = String(this.score);
      }
      if (this.dom.bestText) {
        this.dom.bestText.textContent = `${this.bestQuestions} Qs`;
      }
      if (this.dom.bestBadge) {
        this.dom.bestBadge.classList.toggle("new-record", this.recordBrokenThisRound);
      }
      if (this.dom.comboText) {
        this.dom.comboText.textContent = `Combo x${this.combo}`;
        this.dom.comboText.classList.toggle("hot", this.combo >= 2);
      }
    },

    _renderPowerups: function () {
      const items = [
        { key: "freezeFish", btn: this.dom.btnFreezeFish, count: this.dom.countFreezeFish },
        { key: "freezeTime", btn: this.dom.btnFreezeTime, count: this.dom.countFreezeTime },
        { key: "aim", btn: this.dom.btnAim, count: this.dom.countAim }
      ];

      items.forEach(({ key, btn, count }) => {
        const qty = this.powerups[key] || 0;
        const active = (this.activeBuffs[key] || 0) > 0;
        if (count) count.textContent = String(qty);
        if (btn) {
          // Only show in top bar when collected (> 0) or currently active
          btn.classList.toggle("hidden", qty <= 0 && !active);
          btn.classList.toggle("active-buff", active);
          btn.disabled = qty <= 0;
        }
      });
    },

    _updatePowerupBuffUI: function ({ freezeFishRemaining, freezeTimeRemaining, aimRemaining }) {
      const prevTimeFrozen = this.activeBuffs.freezeTime > 0;
      const nextTimeFrozen = freezeTimeRemaining > 0;

      const changed =
        (this.activeBuffs.freezeFish > 0) !== (freezeFishRemaining > 0) ||
        prevTimeFrozen !== nextTimeFrozen ||
        (this.activeBuffs.aim > 0) !== (aimRemaining > 0);

      this.activeBuffs.freezeFish = freezeFishRemaining;
      this.activeBuffs.freezeTime = freezeTimeRemaining;
      this.activeBuffs.aim = aimRemaining;

      if (changed) {
        this._renderPowerups();
        this._renderTimer();
        this.sound.setBgmFrozen(nextTimeFrozen);
      }
    },

    _onPowerupCollected: function (subType, pos) {
      const labels = {
        freezeFish: { icon: "🧊", name: "Freeze Fish" },
        freezeTime: { icon: "⏱️", name: "Freeze Time" },
        aim: { icon: "⚓", name: "Aim Line" }
      };
      const meta = labels[subType] || { icon: "✨", name: "Power-up" };
      this.powerups[subType] = (this.powerups[subType] || 0) + 1;
      this._renderPowerups();
      this.engine.addFloatingText(pos.x, pos.y, `${meta.icon} +1 ${meta.name}!`, "#7DD3FC");
      this._showToast(`${meta.icon} Saved ${meta.name} to top-right — click to use!`, "bonus");
    },

    usePowerup: function (type) {
      if (!this.isRunning || this.isPaused || !this.engine || this.engine.state !== "PLAYING") return;
      if ((this.powerups[type] || 0) <= 0) return;

      this.powerups[type] -= 1;
      if (type === "freezeFish") {
        this.engine.activateFreezeFish(5);
        this.activeBuffs.freezeFish = 5;
      } else if (type === "freezeTime") {
        this.engine.activateFreezeTime(8);
        this.activeBuffs.freezeTime = 8;
        this._renderTimer();
      } else if (type === "aim") {
        this.engine.activateAim(8);
        this.activeBuffs.aim = 8;
      }
      this._renderPowerups();
    },

    _onBonusCaught: function (subType, pos) {
      const boat = this._getEquippedBoat();
      if (subType === "chest") {
        this.chestsCaught += 1;
        const coinsGain = this._addCoins(25 * boat.coinMult);
        // Chest restores +20s countdown, capped at timeLimitSeconds (02:00)
        const before = this.remainingSeconds;
        this.remainingSeconds = Math.min(this.timeLimitSeconds, this.remainingSeconds + 20);
        const added = this.remainingSeconds - before;
        this._renderStatus();
        if (added > 0) {
          this.engine.addFloatingText(pos.x, pos.y, `+${added}s & +${coinsGain} 🪙!`, "#38BDF8");
          this._showToast(`🎁 Treasure Chest! +${added}s Time & +${coinsGain} Coins`, "bonus");
        } else {
          this.score += 30;
          this._renderStatus();
          this.engine.addFloatingText(pos.x, pos.y, `+30 pts & +${coinsGain} 🪙!`, "#38BDF8");
          this._showToast(`🎁 Time Full! +30 pts & +${coinsGain} Coins`, "bonus");
        }
      } else {
        // Starfish awards high bonus score + coins
        const bonusPoints = 150;
        const coinsGain = this._addCoins(35 * boat.coinMult);
        this.score += bonusPoints;
        this._renderStatus();
        this.engine.addFloatingText(pos.x, pos.y, `⭐ +${bonusPoints} · +${coinsGain} 🪙`, "#FACC15");
        this._showToast(`⭐ Starfish Bonus! +${bonusPoints} pts & +${coinsGain} Coins`, "bonus");
      }
    },

    /** Tier-scaled blind-box reward when winning a Golden Fish Tug-of-War battle! */
    _onMysteryFishCaught: function (pos, fish) {
      this.mysteryCaughtThisRound += 1;
      const boat = this._getEquippedBoat();
      const q = this.questions[this.currentIndex];
      const tier = (fish && fish.tier) || "EASY";
      const baseCoins = (fish && fish.baseCoins) || 50;
      const spId = (fish && fish.speciesId) || "shark";

      // HARD tier (Giant Golden Shark / Golden Manta Ray): GUARANTEED Shiny Fishpedia unlock + huge coin jackpot!
      if (tier === "HARD") {
        const catchInfo = this._recordFishCatch(spId, true);
        const coinsGain = this._addCoins(baseCoins * boat.coinMult);
        this.score += 150;
        this._renderStatus();
        const label = catchInfo ? `✨ SHINY ${catchInfo.species.name} (${catchInfo.weight} kg)` : "GIANT GOLDEN CATCH";
        this.engine.triggerMysteryCelebration("👑 GIANT CATCH!", `${label} · +${coinsGain} 🪙!`);
        this._showToast(`👑 ${label}! +${coinsGain} Coins & +150 pts!`, "bonus");
        return;
      }

      // MEDIUM / EASY: Unlock caught golden species (with Shiny chance) OR 50/50 Hint + scaled coins!
      const roll = Math.random();
      if (roll < 0.65) {
        const shinyChance = tier === "MEDIUM" ? 0.55 : 0.35;
        const catchInfo = this._recordFishCatch(spId, Math.random() < shinyChance);
        const coinsGain = this._addCoins(baseCoins * boat.coinMult);
        if (catchInfo) {
          const shinyTag = catchInfo.isShiny ? "✨ SHINY " : "";
          this.engine.triggerMysteryCelebration(
            "🎁 GOLDEN CATCH!",
            `${shinyTag}${catchInfo.species.name} (${catchInfo.weight} kg) · +${coinsGain} 🪙`
          );
          this._showToast(
            `🎁 Fishpedia: ${shinyTag}${catchInfo.species.name} (${catchInfo.weight} kg) & +${coinsGain} Coins!`,
            "bonus"
          );
        }
      } else if (q) {
        const removed = this.engine.eliminateWrongFishes(q.answer, 2);
        removed.forEach((l) => this._markOptionEliminated(l));
        const coinsGain = this._addCoins(Math.round(baseCoins * 0.8) * boat.coinMult);
        this.engine.triggerMysteryCelebration(
          "✨ 50/50 MAGIC!",
          removed.length > 0 ? `Removed ${removed.join(" & ")}! · +${coinsGain} 🪙` : `Gold Bonus! +${coinsGain} 🪙`
        );
        this._showToast(`✨ Golden Fish: 50/50 Hint & +${coinsGain} Coins!`, "bonus");
      }
    },

    _onFishCaught: function (fish, pos) {
      const q = this.questions[this.currentIndex];
      if (!q || !fish) return;

      // Unlettered predator/decoy fish (Toman -15 / Catfish -10): combo reset, removed from water
      if (fish.isDecoy) {
        const penalty = fish.penalty || 10;
        const name = fish.speciesName || "Decoy Fish";
        this.combo = 0;
        this.engine.setComboLevel(0);
        this.engine.breakCombo();
        this.score = Math.max(0, this.score - penalty);
        this.engine.playAnglerAnim("sad");
        this.sound.playWrong();
        this.engine.removeFish(fish);
        this.engine.addFloatingText(pos.x, pos.y + 32, `${name}! -${penalty}`, "#F87171");
        this._renderStatus();
        this._showToast(`${name} (no letter)! -${penalty} pts & Combo reset`, "error");
        return;
      }

      const letter = fish.letter;

      if (letter === q.answer) {
        this.engine.state = "TRANSITION";
        this.engine.playAnglerAnim("celebrate");

        this.completedCount += 1;
        this.combo += 1;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        this.engine.setComboLevel(this.combo);
        if (!this.currentQuestionHasMistake) this.firstTryCorrectCount += 1;

        // Note: Mistakes now issue Fishing Tickets in the 🚨 Tickets Center instead of extending the round!
        const appendedReview = false;

        const comboBonus = (this.combo - 1) * 20;
        let gained = 100 + comboBonus;

        // Account Best Record check: ONE-TIME 2x bonus right at the moment the player breaks their previous record!
        let brokeRecordNow = false;
        if (
          this.prevBestQuestions > 0 &&
          !this.recordBrokenThisRound &&
          this.completedCount > this.prevBestQuestions
        ) {
          brokeRecordNow = true;
          this.recordBrokenThisRound = true;
          this.recordBonusPoints = gained;
          gained *= 2;
        }

        if (this.completedCount > this.bestQuestions) {
          this.bestQuestions = this.completedCount;
          this._saveAccountRecord();
        }

        this.score += gained;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this._saveAccountRecord();
        }

        // Record caught fish into Fishpedia + roll for ✨ Shiny Catch (2x Coins!)
        const boat = this._getEquippedBoat();
        const rod = this._getEquippedRod();
        const speciesId = (OPTION_META[letter] && OPTION_META[letter].speciesId) || "sebarau";
        const catchInfo = this._recordFishCatch(speciesId, false);
        const isShinyCatch = Boolean(catchInfo && catchInfo.isShiny);
        if (isShinyCatch) this.shinyCaughtThisRound += 1;
        const baseCoins = (20 + (this.combo - 1) * 5 + (rod.coinBonus || 0)) * (boat.coinMult || 1);
        const coinsEarned = this._addCoins(isShinyCatch ? baseCoins * 2 : baseCoins);

        if (brokeRecordNow) {
          this.sound.playCombo(5);
        } else if (isShinyCatch) {
          this.sound.playCombo(4);
        } else if (this.combo >= 2) {
          this.sound.playCombo(this.combo);
        } else {
          this.sound.playCorrect();
        }
        this.engine.removeFish(fish);
        this.engine.spawnSuccessCoins(pos.x, pos.y + 18);
        this.engine.triggerCorrectCelebration(gained, this.combo, brokeRecordNow);

        if (catchInfo) {
          const badgeTxt = isShinyCatch
            ? `✨ SHINY ${catchInfo.species.name} (${catchInfo.weight}kg)! +${coinsEarned} 🪙`
            : `+${coinsEarned} 🪙 · ${catchInfo.species.name} (${catchInfo.weight}kg)`;
          this.engine.addFloatingText(pos.x, pos.y + 42, badgeTxt, isShinyCatch ? "#FEF08A" : "#86EFAC");
        }

        this._markOptionCorrect(letter);
        this._renderStatus();
        if (this.dom.scorePill) {
          this.dom.scorePill.classList.remove("pop");
          void this.dom.scorePill.offsetWidth;
          this.dom.scorePill.classList.add("pop");
          setTimeout(() => this.dom.scorePill && this.dom.scorePill.classList.remove("pop"), 380);
        }

        if (brokeRecordNow) {
          this._showToast(`🏆 NEW RECORD (${this.completedCount} Qs)! 2× Bonus +${gained} pts & +${coinsEarned} 🪙!`, "bonus");
        } else if (isShinyCatch && catchInfo) {
          this._showToast(`✨ SHINY ${catchInfo.species.name} (${catchInfo.weight}kg)! 2× Coins (+${coinsEarned} 🪙)!`, "bonus");
        } else if (appendedReview) {
          this._showToast(`Correct! +${gained} pts (+${coinsEarned} 🪙) · Added to Q${this.questions.length} for review`, "success");
        } else if (this.combo === 3) {
          this._showToast(`⚡ GOLDEN HOOK UNLOCKED! +${gained} pts & +${coinsEarned} 🪙!`, "bonus");
        } else {
          this._showToast(`Correct! +${gained} pts · +${coinsEarned} 🪙`, "success");
        }

        setTimeout(() => {
          if (!this.isRunning) return;
          this.currentIndex += 1;
          if (this.currentIndex >= this.questions.length) {
            this._finishGame("completed");
          } else {
            // Smooth rolling ocean wave wipes across while swapping to the next question
            this.engine.triggerWaveTransition(() => {
              if (!this.isRunning) return;
              this._loadCurrentQuestion();
            });
          }
        }, 1050); // start wave sweep right as CORRECT! celebration peaks
      } else {
        this.currentQuestionHasMistake = true;
        this.combo = 0;
        this.engine.setComboLevel(0);
        this.engine.breakCombo();
        this.score = Math.max(0, this.score - 20);
        this.engine.playAnglerAnim("sad");

        if (!this.mistakeMap.has(q.id)) {
          this.mistakeMap.set(q.id, { question: q, wrongChoices: new Set() });
        }
        this.mistakeMap.get(q.id).wrongChoices.add(letter);

        this.sound.playWrong();
        this.engine.removeFish(fish);
        this.engine.addFloatingText(pos.x, pos.y + 32, `Wrong (${letter}) -20`, "#F87171");
        this._markOptionEliminated(letter);
        this._renderStatus();
        this._showToast(`Wrong option ${letter}! Keep fishing (-20 pts)`, "error");
      }
    },

    _showToast: function (message, type = "info") {
      const toast = this.dom.feedbackToast;
      if (!toast) return;
      toast.textContent = message;
      toast.className = `feedback-toast show ${type}`;
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        toast.classList.remove("show");
      }, 1700);
    },

    _finishGame: function (reason = "completed") {
      this.isRunning = false;
      this._userPaused = false;
      if (this.dom.pauseModal) this.dom.pauseModal.classList.add("hidden");
      this._syncPauseButton();
      this.engine.state = "FINISHED";
      this._stopTimer();
      this.sound.playFinish();

      const total = this.questions.length;
      const completed = this.completedCount;
      const accuracyBase = Math.max(1, completed);
      const accuracy =
        completed > 0 ? Math.round((this.firstTryCorrectCount / accuracyBase) * 100) : 0;
      const completionRatio = total > 0 ? completed / total : 0;
      const stars =
        completed === 0
          ? 0
          : completionRatio >= 1 && accuracy >= 85
            ? 3
            : completionRatio >= 0.6 && accuracy >= 60
              ? 2
              : 1;

      const mistakes = Array.from(this.mistakeMap.values()).map((entry) => ({
        id: entry.question.id,
        question: entry.question.question,
        wrongChoices: Array.from(entry.wrongChoices),
        wrongChoiceTexts: Array.from(entry.wrongChoices).map(
          (l) => `${l}. ${entry.question.options[l] || ""}`
        ),
        answer: entry.question.answer,
        answerText: `${entry.question.answer}. ${entry.question.options[entry.question.answer] || ""}`,
        explanation: entry.question.explanation || ""
      }));

      if (this.dom.resultStars) {
        this.dom.resultStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
      }
      if (this.dom.resultTitle) {
        this.dom.resultTitle.textContent =
          reason === "timeout" ? "Time's Up!" : "Quiz Complete!";
      }
      if (this.dom.resultSubtitle) {
        this.dom.resultSubtitle.textContent = `Time Used: ${formatTime(this.totalSeconds)} · Time Left: ${formatTime(this.remainingSeconds)}`;
      }
      if (this.dom.resultScore) this.dom.resultScore.textContent = String(this.score);
      if (this.dom.resultCompleted) {
        this.dom.resultCompleted.textContent = `${completed} / ${total}`;
      }
      if (this.dom.resultAccuracy) {
        this.dom.resultAccuracy.textContent = `${accuracy}% (${this.firstTryCorrectCount}/${completed})`;
      }
      if (this.dom.resultMaxCombo) this.dom.resultMaxCombo.textContent = String(this.maxCombo);

      // Update & save final account best record
      const brokeScoreRecord = this.prevBestScore > 0 && this.score > this.prevBestScore;
      if (completed > this.bestQuestions) this.bestQuestions = completed;
      if (this.score > this.bestScore) this.bestScore = this.score;
      this._saveAccountRecord();

      // Render Record Comparison Banner
      if (this.dom.recordBanner) {
        if (this.recordBrokenThisRound) {
          this.dom.recordBanner.textContent = `🏆 NEW RECORD! ${this.prevBestQuestions} → ${completed} Questions (+${this.recordBonusPoints} pts 2× Bonus!) · Best Score: ${this.bestScore}`;
          this.dom.recordBanner.className = "record-banner broken";
        } else if (brokeScoreRecord) {
          this.dom.recordBanner.textContent = `⭐ NEW HIGH SCORE! ${this.prevBestScore} → ${this.score} pts · Best Questions: ${this.bestQuestions} Qs`;
          this.dom.recordBanner.className = "record-banner broken";
        } else {
          this.dom.recordBanner.textContent = `🏆 Personal Best: ${this.bestQuestions} Qs · High Score: ${this.bestScore} pts`;
          this.dom.recordBanner.className = "record-banner";
        }
      }

      // Issue 🚨 Fishing Tickets (50 🪙 fine each, capped at roundCoinsEarned so wallet never loses prior balance)
      const roundTicketCount = mistakes.length;
      const grossCoins = this.roundCoinsEarned;
      let fineDeducted = 0;
      if (roundTicketCount > 0) {
        mistakes.forEach((m) => {
          const entry = this.mistakeMap.get(m.id);
          if (entry && entry.question) this._issueTicketForQuestion(entry.question);
        });
        fineDeducted = Math.min(grossCoins, roundTicketCount * 50);
        if (fineDeducted > 0) {
          this.coins = Math.max(0, this.coins - fineDeducted);
          this._saveProfile();
          this._renderCoinsUI(false);
        }
      }
      const netCoins = grossCoins - fineDeducted;

      if (this.dom.coinsEarnedBanner) {
        this.dom.coinsEarnedBanner.textContent =
          fineDeducted > 0
            ? `🪙 Earned ${grossCoins} − ${fineDeducted} Fines (${roundTicketCount} Fine Ticket${roundTicketCount > 1 ? "s" : ""}) = +${netCoins} 🪙  ·  Wallet: ${this.coins} 🪙`
            : `🪙 Coins Earned This Round: +${netCoins}  ·  Wallet Total: ${this.coins} Coins`;
        this.dom.coinsEarnedBanner.classList.remove("hidden");
      }

      if (this.dom.resultTicketsBanner) {
        const unpaidCount = this.tickets.length;
        if (unpaidCount > 0) {
          const reclaimTotal = unpaidCount * 75;
          this.dom.resultTicketsBanner.textContent = `🚨 You have ${unpaidCount} Unpaid Fine Ticket${unpaidCount > 1 ? "s" : ""}! Clear them in Fine Tickets to earn +${reclaimTotal} 🪙 (+50% Bonus)!`;
          this.dom.resultTicketsBanner.classList.remove("hidden");
        } else {
          this.dom.resultTicketsBanner.classList.add("hidden");
        }
      }

      this._renderCoinsUI(false);
      this._renderNextBoatGoal();
      this._renderTicketsBadge();

      // Compute & render light achievement badges
      const achievements = [];
      if (this.recordBrokenThisRound) achievements.push("🏆 Record Breaker");
      if (completed > 0 && mistakes.length === 0 && completed >= total) achievements.push("🎯 Flawless Master");
      if (this.shinyCaughtThisRound >= 1) achievements.push(`✨ Shiny Hunter (x${this.shinyCaughtThisRound})`);
      if (this.mysteryCaughtThisRound >= 1) achievements.push("🎁 Mystery Catcher");
      if (this.maxCombo >= 5) achievements.push("👑 Unstoppable x5");
      else if (this.maxCombo >= 3) achievements.push("⚡ Golden Hook (x3+)");
      if (this.chestsCaught >= 2) achievements.push("💰 Treasure Hunter");
      if (this.mistakesClearedCount >= 1) achievements.push("🔁 Mistake Master");
      if (this.score >= 1000) achievements.push("⭐ 1,000+ Club");

      if (this.dom.achievementBar) {
        this.dom.achievementBar.innerHTML = "";
        if (achievements.length > 0) {
          achievements.forEach((label) => {
            const chip = document.createElement("span");
            chip.className = "achievement-chip";
            chip.textContent = label;
            this.dom.achievementBar.appendChild(chip);
          });
          this.dom.achievementBar.classList.remove("hidden");
        } else {
          this.dom.achievementBar.classList.add("hidden");
        }
      }

      if (this.dom.resultModal) {
        this.dom.resultModal.classList.remove("hidden");
      }

      const resultPayload = {
        userId: this.userId,
        subject: this.config.subject || "Subject",
        finishReason: reason,
        totalQuestions: total,
        initialQuestions: this.initialQuestionCount,
        completedQuestions: completed,
        score: this.score,
        stars,
        totalTimeSeconds: this.totalSeconds,
        totalTimeFormatted: formatTime(this.totalSeconds),
        remainingTimeSeconds: this.remainingSeconds,
        firstTryCorrectCount: this.firstTryCorrectCount,
        firstTryAccuracy: accuracy,
        maxCombo: this.maxCombo,
        bestQuestions: this.bestQuestions,
        bestScore: this.bestScore,
        brokeQuestionRecord: this.recordBrokenThisRound,
        brokeScoreRecord,
        recordBonusPoints: this.recordBonusPoints,
        coinsEarned: this.roundCoinsEarned,
        totalCoins: this.coins,
        equippedBoat: this.equippedBoatId,
        equippedRod: this.equippedRodId,
        achievements,
        mistakeQuestionIds: mistakes.map((m) => m.id),
        mistakes
      };

      if (typeof this.config.onGameFinish === "function") {
        try {
          this.config.onGameFinish(resultPayload);
        } catch (err) {
          console.error("[FishingQuizPlugin] onGameFinish error:", err);
        }
      }
      if (global.parent && global.parent !== global) {
        global.parent.postMessage(
          { type: "FISHING_QUIZ_FINISH", payload: resultPayload },
          "*"
        );
      }
    },

    _renderMistakeNotebook: function (mistakes, completed, total) {
      const container = this.dom.mistakeList;
      if (!container) return;
      container.innerHTML = "";

      if (mistakes.length === 0) {
        if (completed === 0) {
          container.innerHTML = `
            <div class="empty-record-badge">
              <div class="perfect-icon">📋</div>
              <div class="empty-record-title">No Record</div>
              <div class="empty-record-sub">No questions were answered in this round.</div>
            </div>
          `;
        } else if (completed < total) {
          container.innerHTML = `
            <div class="empty-record-badge">
              <div class="perfect-icon">✨</div>
              <div class="empty-record-title">No Mistakes Recorded</div>
              <div class="empty-record-sub">You completed ${completed} / ${total} questions with no wrong picks. Try to finish all ${total} next time!</div>
            </div>
          `;
        } else {
          container.innerHTML = `
            <div class="perfect-badge">
              <div class="perfect-icon">🏆</div>
              <div class="perfect-title">Perfect Score! Zero Mistakes!</div>
              <div class="perfect-sub">You caught every correct answer on your first try!</div>
            </div>
          `;
        }
        return;
      }

      mistakes.forEach((m, idx) => {
        const item = document.createElement("div");
        item.className = "mistake-item";
        item.innerHTML = `
          <div class="mistake-q"><strong>Mistake ${idx + 1}:</strong> ${this._escapeHtml(m.question).replace(/\n/g, "<br>")}</div>
          <div class="mistake-meta">
            <span class="tag-wrong">Your Wrong Pick(s): ${this._escapeHtml(m.wrongChoiceTexts.join(" / "))}</span>
            <span class="tag-correct">Correct Answer: ${this._escapeHtml(m.answerText)}</span>
          </div>
          <div class="mistake-exp"><strong>Explanation:</strong> ${this._escapeHtml(m.explanation)}</div>
        `;
        container.appendChild(item);
      });
    },

    _escapeHtml: function (str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }
  };

  global.addEventListener("message", function (event) {
    const data = event.data;
    if (data && data.type === "FISHING_QUIZ_INIT" && data.config) {
      FishingQuizPlugin.initGame(data.config);
    }
  });

  global.FishingQuizPlugin = FishingQuizPlugin;

  global.addEventListener("DOMContentLoaded", function () {
    FishingQuizPlugin.bootStandalone();
  });
})(window);
