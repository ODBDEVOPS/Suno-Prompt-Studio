import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Layers,
  Activity,
  Compass,
  History,
  Sparkles,
  Copy,
  Plus,
  Trash2,
  Download,
  Search,
  Music,
  Volume2,
  VolumeX,
  RefreshCw,
  Play,
  Check,
  ExternalLink,
  AlertCircle,
  Sliders,
  X,
  ChevronRight,
  Info,
  Calendar,
  Save,
  BookOpen,
  Filter,
  CheckCircle,
  Clock,
  HelpCircle,
  CheckSquare,
  Briefcase,
  Folder
} from "lucide-react";
import { PromptModuleState, GenerationHistory, CriticResult, VibePreset } from "./types";
import MuseumGallery from "./components/MuseumGallery";
import SunoProjects from "./components/SunoProjects";
import {
  ERAS,
  GENRES,
  TEXTURES,
  INSTRUMENTS,
  VOCAL_TYPES,
  VOCAL_EMOTIONS,
  VOCAL_PHRASINGS,
  POST_PRODUCTION,
  BACKGROUND_SOUNDS,
  MUSEUM_PRESETS
} from "./presets";

const DEFAULT_MODULE_STATE: PromptModuleState = {
  era: "1980s",
  genres: ["Synthpop"],
  textures: ["Warm Analog"],
  instruments: ["70s Analog Synthesizer Lead"],
  customInstruments: "",
  instrumentTexture: "Heavy room reverb",
  exclusions: "",
  vocalType: "Female Singer",
  vocalEmotion: "Melancholic Longing",
  vocalPhrasing: "Melodic & Airy",
  bpm: 118,
  tempoType: "straight",
  postProduction: ["Lo-fi Tape Hiss"],
  backgroundSound: ""
};

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"studio" | "projects" | "critic" | "museum" | "history">("studio");

  // Orchestrator State
  const [moduleState, setModuleState] = useState<PromptModuleState>(DEFAULT_MODULE_STATE);
  const [compiledPrompt, setCompiledPrompt] = useState<string>("");
  const [weakPrompt, setWeakPrompt] = useState<string>("");
  const [suggestedTitle, setSuggestedTitle] = useState<string>("Retro Synth Wave Vibe");
  const [aiExplanations, setAiExplanations] = useState<string>("");
  const [activeProjectName, setActiveProjectName] = useState<string>("EP 1: Neon Nights");

  // Multi-genre mix percentage (Symphonic / Drum and Bass style slider)
  const [genreMixPercentage, setGenreMixPercentage] = useState<number>(70);

  // Structural Chronology state
  interface TimelineSegment {
    id: string;
    name: string;
    duration: number;
    intensity: "Faible" | "Moyen" | "Fort";
    description: string;
  }

  const [timeline, setTimeline] = useState<TimelineSegment[]>([
    { id: "1", name: "INTRO", duration: 30, intensity: "Faible", description: "Atmospheric Build" },
    { id: "2", name: "VERSE 1", duration: 60, intensity: "Moyen", description: "Minimal Beat & Bass" },
    { id: "3", name: "CHORUS", duration: 45, intensity: "Fort", description: "Explosive vocal climax" },
    { id: "4", name: "BRIDGE", duration: 45, intensity: "Faible", description: "Melodic Instrumental solo" },
    { id: "5", name: "OUTRO", duration: 30, intensity: "Faible", description: "Slow fadeout under rain" },
  ]);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>("1");

  const getDynamicVocalBrackets = (vType: string, vEmotion: string) => {
    const brackets: string[] = [];
    if (vType === "Female Singer") {
      brackets.push("[female whisper]", "[airy female vocals]", "[soaring female high note]", "[sweet female backing]");
    } else if (vType === "Male Singer") {
      brackets.push("[male raspy croon]", "[soaring tenor vocals]", "[gritty male voice]", "[low baritone intro]");
    } else if (vType === "Soulful Gospel Choir") {
      brackets.push("[powerful gospel choir]", "[layered vocal harmonies]", "[clapping backing choir]", "[choir response]");
    } else if (vType === "Vocoder Robot") {
      brackets.push("[robotic vocoder vocals]", "[synthesized cyber chant]", "[bitcrushed vocal glitch]", "[pitched-down machine hum]");
    } else if (vType === "Whispered Vocals") {
      brackets.push("[soft whispered vocals]", "[eerie spoken-word whisper]", "[binaural whispers]", "[hushed breathing sounds]");
    } else if (vType === "Raspy Voice") {
      brackets.push("[gritty raspy vocals]", "[rough male growl]", "[husk voice filter]", "[screamed emotional bridge]");
    } else if (vType === "Opera Soprano") {
      brackets.push("[soaring operatic soprano]", "[vocalizing high operatic run]", "[theatrical dramatic vibrato]", "[soprano climax]");
    } else {
      brackets.push("[haunting vocal vocalization]", "[distant ambient hums]", "[spoken-word narration]", "[voice layer effect]");
    }

    if (vEmotion === "Melancholic Longing") {
      brackets.push("[heartbroken sigh]", "[crying vocal delivery]", "[tender melancholic tone]");
    } else if (vEmotion === "Energetic Hype") {
      brackets.push("[shouted energetic call]", "[double-time fast delivery]", "[highly pumped ad-libs]");
    } else if (vEmotion === "Torched Ballad Delivery") {
      brackets.push("[intense vocal belt]", "[vibrato-heavy crescendo]", "[soulful passionate ending]");
    } else if (vEmotion === "Sensual & Dark") {
      brackets.push("[intimate breathy vocals]", "[dark seductive low register]", "[whispered sensual ad-libs]");
    } else if (vEmotion === "Aggressive Grit") {
      brackets.push("[distorted voice growl]", "[screamed vocal bridge]", "[raw aggressive shout]");
    } else if (vEmotion === "Uplifting Joy") {
      brackets.push("[bright smiling vocals]", "[cheerful laughing ad-libs]", "[triumphant vocal rise]");
    } else if (vEmotion === "Nostalgic Solitude") {
      brackets.push("[distant retro tape voice]", "[vintage filtered vocal]", "[poetic monologue under static]");
    }

    return Array.from(new Set(brackets)).slice(0, 6);
  };

  // Studio Loading & Error States
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioSuccessMsg, setStudioSuccessMsg] = useState<string | null>(null);

  // Interactive Lyrics State
  const [lyricsTopic, setLyricsTopic] = useState<string>("");
  const [lyricsStyle, setLyricsStyle] = useState<string>("Synthpop");
  const [lyricsContent, setLyricsContent] = useState<string>(
    `[Intro]\n(A quiet synth pad fades in...)\n\n[Verse 1]\n[whisper]\nMidnight shadows on the glass\nRacing down the empty street\n\n[Chorus]\n[soulful vocals]\nBut we shine, we burn so bright\nFading in the neon light`
  );
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState<boolean>(false);

  // Critic State
  const [rawPromptInput, setRawPromptInput] = useState<string>("");
  const [criticResult, setCriticResult] = useState<CriticResult | null>(null);
  const [isCriticLoading, setIsCriticLoading] = useState<boolean>(false);
  const [criticError, setCriticError] = useState<string | null>(null);

  // Museum / Player State
  const [currentSpeechText, setCurrentSpeechText] = useState<string | null>(null);
  const [isPlayingSpeech, setIsPlayingSpeech] = useState<boolean>(false);
  const [selectedMuseumFilter, setSelectedMuseumFilter] = useState<string>("ALL");

  // History / Project State
  const [history, setHistory] = useState<GenerationHistory[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("ALL");
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>("ALL");
  const [newProjectInput, setNewProjectInput] = useState<string>("");

  // Init and Persistence load
  useEffect(() => {
    const cachedHistory = localStorage.getItem("sps_generation_history");
    if (cachedHistory) {
      try {
        setHistory(JSON.parse(cachedHistory));
      } catch (e) {
        console.error("Failed to parse cached history", e);
      }
    } else {
      // Seed initial mock history for high fidelity
      const initialSeed: GenerationHistory[] = [
        {
          id: "gen-1",
          title: "Midnight Drive Synthesis",
          weakPrompt: "80s synthpop song",
          strongPrompt: "1980s synth-pop, gated snare reverb, DX7 analog synthesizers, driving 118 BPM drum machine, deep rhythmic arpeggiated bassline, futuristic neon city drive atmosphere.",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          tags: ["80S VIBE", "SYNTHPOP", "ANALOG"],
          project: "EP 1: Neon Nights",
          status: "Mastered",
          imageUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80"
        },
        {
          id: "gen-2",
          title: "Tech-Luxe Brand Theme",
          weakPrompt: "Minimal background sound",
          strongPrompt: "starts slow (~70 BPM, swing feel) and gradually accelerates to a fast tempo (~140 BPM, driving straight beat) for the final chorus. feature a '70s analog synthesizer lead and a fretless bass guitar. texture: acoustic drums with heavy room reverb. no guitars.",
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          tags: ["CORPORATE", "MINIMAL", "TEMPO-RAMP"],
          project: "Commercial Jingle",
          status: "Approved",
          imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80"
        }
      ];
      setHistory(initialSeed);
      localStorage.setItem("sps_generation_history", JSON.stringify(initialSeed));
    }
  }, []);

  // Sync state to localCompiledPrompt and WeakPrompt on parameter change
  useEffect(() => {
    const draft = buildClientPrompt(moduleState);
    setCompiledPrompt(draft);
    setWeakPrompt(deriveWeakPrompt(moduleState));
  }, [moduleState, timeline]);

  // Client-side prompt compiler
  const buildClientPrompt = (state: PromptModuleState) => {
    let parts: string[] = [];

    // 1. Era & Genre (Front-loaded)
    let front = "";
    const eraName = ERAS.find(e => e.id === state.era)?.name || state.era;
    if (state.era) {
      front += `${eraName} `;
    }
    if (state.genres.length > 0) {
      front += state.genres.join("-");
    }
    if (front) {
      parts.push(front.trim());
    }

    // 2. Textures
    if (state.textures.length > 0) {
      parts.push(`texture: ${state.textures.join(", ").toLowerCase()}`);
    }

    // 3. Instruments
    let insts = [...state.instruments];
    if (state.customInstruments) {
      insts.push(state.customInstruments);
    }
    if (insts.length > 0) {
      let instStr = `featuring ${insts.join(", ").toLowerCase()}`;
      if (state.instrumentTexture) {
        instStr += ` with ${state.instrumentTexture.toLowerCase()}`;
      }
      parts.push(instStr);
    }

    // 4. Exclusions
    if (state.exclusions) {
      parts.push(`no ${state.exclusions.toLowerCase()}`);
    }

    // 5. Vocals
    if (state.vocalType) {
      let vocStr = `${state.vocalType.toLowerCase()}`;
      if (state.vocalEmotion) {
        vocStr += `, expressing ${state.vocalEmotion.toLowerCase()}`;
      }
      if (state.vocalPhrasing) {
        vocStr += `, with ${state.vocalPhrasing.toLowerCase()}`;
      }
      parts.push(vocStr);
    }

    // 6. Tempo / Dynamics
    if (state.bpm) {
      let tempoStr = `starts slow (~${state.bpm} BPM)`;
      if (state.tempoType === "slow-fast") {
        tempoStr = `starts slow (~${state.bpm} BPM) and gradually accelerates to a fast tempo for the final chorus`;
      } else if (state.tempoType === "swing") {
        tempoStr = `tempo at ~${state.bpm} BPM with a swing feel`;
      } else if (state.tempoType === "straight") {
        tempoStr = `tempo at ~${state.bpm} BPM driving straight beat`;
      }
      parts.push(tempoStr);
    }

    // 7. Post-Production & Ambience
    if (state.postProduction.length > 0) {
      parts.push(`effects: ${state.postProduction.join(", ").toLowerCase()}`);
    }
    if (state.backgroundSound) {
      parts.push(`background sounds of a ${state.backgroundSound.toLowerCase()}`);
    }

    // 8. Structure & Chronology
    if (timeline && timeline.length > 0) {
      const chronologyDesc = timeline.map(seg => `${seg.name.toLowerCase()} (${seg.duration}s, ${seg.intensity.toLowerCase()} intensity: ${seg.description.toLowerCase()})`).join(" -> ");
      parts.push(`structure: ${chronologyDesc}`);
    }

    return parts.join(". ").trim();
  };

  const deriveWeakPrompt = (state: PromptModuleState) => {
    if (state.genres.length === 0) return "A simple music track";
    const primaryGenre = state.genres[0];
    return `${primaryGenre.toLowerCase()} song ${state.era ? `from the ${state.era}` : ""}`.trim();
  };

  // API Call: Let Gemini Orchestrate & Enhance Prompt
  const handleEnhancePrompt = async () => {
    setIsEnhancing(true);
    setStudioError(null);
    setStudioSuccessMsg(null);
    try {
      const response = await fetch("/api/prompt/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: moduleState })
      });
      if (!response.ok) {
        throw new Error("Erreur serveur lors de la génération du prompt fort.");
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("La réponse du serveur n'est pas au format JSON valide (vérifiez que le serveur est démarré).");
      }
      const data = await response.json();
      if (data.strongPrompt) {
        setCompiledPrompt(data.strongPrompt);
        if (data.suggestedTitle) setSuggestedTitle(data.suggestedTitle);
        if (data.explanation) setAiExplanations(data.explanation);
        setStudioSuccessMsg("Amélioration Magique réussie ! Votre prompt est maintenant optimisé à 100%.");
      }
    } catch (e: any) {
      console.error(e);
      setStudioError(e.message || "Erreur lors de la connexion à l'API Gemini");
    } finally {
      setIsEnhancing(false);
    }
  };

  // API Call: Critic evaluation
  const handleCriticSubmit = async () => {
    if (!rawPromptInput.trim()) {
      setCriticError("Veuillez d'abord saisir ou coller un prompt musical.");
      return;
    }
    setIsCriticLoading(true);
    setCriticError(null);
    setCriticResult(null);

    try {
      const response = await fetch("/api/prompt/critic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: rawPromptInput })
      });
      if (!response.ok) {
        throw new Error("Échec de l'évaluation du prompt.");
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("La réponse du serveur n'est pas au format JSON valide (le serveur a peut-être expiré).");
      }
      const data = await response.json();
      setCriticResult(data);
    } catch (e: any) {
      console.error(e);
      setCriticError(e.message || "Impossible d'interroger le moteur Critic IA.");
    } finally {
      setIsCriticLoading(false);
    }
  };

  // API Call: Lyrics generator
  const handleGenerateLyrics = async () => {
    if (!lyricsTopic.trim()) return;
    setIsGeneratingLyrics(true);
    try {
      const response = await fetch("/api/prompt/lyrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: lyricsTopic, style: lyricsStyle })
      });
      if (!response.ok) {
        throw new Error("Impossible de générer des paroles.");
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("La réponse du serveur n'est pas au format JSON valide.");
      }
      const data = await response.json();
      if (data.lyrics) {
        setLyricsContent(data.lyrics);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingLyrics(false);
    }
  };

  // Interactive lyrics bracket builder helper
  const insertBracketCommand = (cmd: string) => {
    const cursorPosition = (document.getElementById("lyrics-textarea") as HTMLTextAreaElement)?.selectionStart || 0;
    const textBefore = lyricsContent.substring(0, cursorPosition);
    const textAfter = lyricsContent.substring(cursorPosition);
    setLyricsContent(`${textBefore}\n[${cmd}]\n${textAfter}`);
  };

  // Save current generation to History & localstorage
  const handleSaveToHistory = () => {
    const newGen: GenerationHistory = {
      id: `gen-${Date.now()}`,
      title: suggestedTitle || "Session Sans Titre",
      weakPrompt: weakPrompt,
      strongPrompt: compiledPrompt,
      createdAt: new Date().toLocaleDateString(),
      tags: [...moduleState.genres, moduleState.era].map(t => t.toUpperCase()),
      project: activeProjectName,
      status: "Draft",
      imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80"
    };

    const updated = [newGen, ...history];
    setHistory(updated);
    localStorage.setItem("sps_generation_history", JSON.stringify(updated));
    setStudioSuccessMsg("Sauvegardé avec succès dans l'historique !");
    setTimeout(() => setStudioSuccessMsg(null), 3000);
  };

  // Copy to clipboard with visual feedback
  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setStudioSuccessMsg("Copié dans le presse-papiers ! Prêt à être collé dans Suno AI.");
    setTimeout(() => setStudioSuccessMsg(null), 3000);
  };

  // Reset module state to default
  const handleResetOrchestrator = () => {
    setModuleState(DEFAULT_MODULE_STATE);
    setAiExplanations("");
    setSuggestedTitle("Retro Synth Wave Vibe");
    setStudioSuccessMsg("Orchestrateur réinitialisé avec succès.");
    setTimeout(() => setStudioSuccessMsg(null), 3000);
  };

  // Museum Preset Remix: Load into Orchestrator
  const handleRemixPreset = (preset: VibePreset) => {
    // Attempt to map tags/genre or just override prompt and title directly
    setCompiledPrompt(preset.prompt);
    setSuggestedTitle(preset.title);
    setAiExplanations(`Remixé depuis le Musée du Son : ${preset.description}`);
    
    // Partially setup parameters to match
    const isSynthpop = preset.tags.includes("SYNTHPOP");
    const isDnb = preset.tags.includes("DRUM & BASS");
    setModuleState({
      ...DEFAULT_MODULE_STATE,
      genres: preset.tags.slice(0, 2),
      era: preset.tags.includes("80S VIBE") ? "1980s" : "1990s"
    });

    setActiveTab("studio");
    setStudioSuccessMsg(`Preset "${preset.title}" chargé dans le Studio !`);
    setTimeout(() => setStudioSuccessMsg(null), 3000);
  };

  const handleLoadPresetFromMuseum = (config: Partial<PromptModuleState>, promptText: string) => {
    setCompiledPrompt(promptText);
    setModuleState(prev => ({
      ...prev,
      ...config
    }));
    setActiveTab("studio");
    setStudioSuccessMsg("🚀 Preset chargé avec succès ! Tous les curseurs de la Console de Direction ont été mis à jour.");
    setTimeout(() => setStudioSuccessMsg(null), 4000);
  };

  const QUICK_VIBES_PRESETS = [
    {
      name: "Cyberpunk Night Drive",
      icon: "🌌",
      config: {
        era: "2020s",
        genres: ["Synthpop", "Techno"],
        textures: ["Warm Analog", "Gated Reverb"],
        instruments: ["Arpeggiated Synth", "808 Sub Bass"],
        customInstruments: "Sidechained Bass",
        instrumentTexture: "Laser-sharp distortion",
        exclusions: "guitars, brass",
        vocalType: "Vocoder Robot",
        vocalEmotion: "Sensual & Dark",
        vocalPhrasing: "Staccato & Chipped",
        bpm: 124,
        tempoType: "straight",
        postProduction: ["Glitch Stutter Gate"],
        backgroundSound: "Radio Static & Interference"
      }
    },
    {
      name: "Lofi Rainhop Cafe",
      icon: "☕",
      config: {
        era: "1990s",
        genres: ["Lo-fi", "Jazz"],
        textures: ["Dusty & Crackly"],
        instruments: ["Rhodes Electric Piano", "Upright Bass Plucks"],
        customInstruments: "Crackling vinyl background",
        instrumentTexture: "Warm tape compression",
        exclusions: "electronic synths",
        vocalType: "Whispered Vocals",
        vocalEmotion: "Nostalgic Solitude",
        vocalPhrasing: "Melodic & Airy",
        bpm: 82,
        tempoType: "swing",
        postProduction: ["Vinyl Crackle", "Lo-fi Tape Hiss"],
        backgroundSound: "Rainy City Street & Traffic"
      }
    },
    {
      name: "Symphonic Metalcore",
      icon: "🔥",
      config: {
        era: "2020s",
        genres: ["Heavy Metal", "Symphonic"],
        textures: ["Raw Analog"],
        instruments: ["Cinematic String Sweep", "Hard Kick Drum"],
        customInstruments: "Distorted Rhythm Guitars",
        instrumentTexture: "Heavy room reverb",
        exclusions: "acoustic guitar",
        vocalType: "Raspy Voice",
        vocalEmotion: "Aggressive Grit",
        vocalPhrasing: "Fast-paced Spoken Word",
        bpm: 145,
        tempoType: "straight",
        postProduction: ["12-bit Bitcrusher Distortion"],
        backgroundSound: "Deep Underwater Rumble"
      }
    },
    {
      name: "Vintage Disco Funk",
      icon: "🕺",
      config: {
        era: "1970s",
        genres: ["Funk", "Classic Rock"],
        textures: ["Warm Analog", "Tape Saturation"],
        instruments: ["Fretless Bass Guitar", "Brass Horn Section"],
        customInstruments: "Slap Bass Solo",
        instrumentTexture: "70s analog tube warmth",
        exclusions: "autotune, vocoder",
        vocalType: "Female Singer",
        vocalEmotion: "Uplifting Joy",
        vocalPhrasing: "Sustained High Notes",
        bpm: 116,
        tempoType: "straight",
        postProduction: ["Stereo Chorus Widening"],
        backgroundSound: "Vinyl Record Spin-Up & Drop"
      }
    }
  ];

  const handleRandomizeStyle = () => {
    // 1. Random Golden Era
    const randomEra = ERAS[Math.floor(Math.random() * ERAS.length)].id;
    
    // 2. Random 1-2 Genres
    const shuffledGenres = [...GENRES].sort(() => 0.5 - Math.random());
    const randomGenresCount = Math.floor(Math.random() * 2) + 1;
    const randomGenres = shuffledGenres.slice(0, randomGenresCount);
    
    // 3. Random 1-2 Textures
    const shuffledTextures = [...TEXTURES].sort(() => 0.5 - Math.random());
    const randomTexturesCount = Math.floor(Math.random() * 2) + 1;
    const randomTextures = shuffledTextures.slice(0, randomTexturesCount);
    
    // 4. Random 1-2 Instruments
    const shuffledInstruments = [...INSTRUMENTS].sort(() => 0.5 - Math.random());
    const randomInstrumentsCount = Math.floor(Math.random() * 2) + 1;
    const randomInstruments = shuffledInstruments.slice(0, randomInstrumentsCount);
    
    // 5. Random Vocal Type, Vocal Emotion, Vocal Phrasing
    const randomVocalType = Math.random() > 0.15 ? VOCAL_TYPES[Math.floor(Math.random() * VOCAL_TYPES.length)] : "";
    const randomVocalEmotion = VOCAL_EMOTIONS[Math.floor(Math.random() * VOCAL_EMOTIONS.length)];
    const randomVocalPhrasing = VOCAL_PHRASINGS[Math.floor(Math.random() * VOCAL_PHRASINGS.length)];
    
    // 6. Random BPM and TempoType
    const randomBpm = Math.floor(Math.random() * (160 - 75 + 1)) + 75;
    const tempoTypes = ["straight", "swing", "slow-fast"];
    const randomTempoType = tempoTypes[Math.floor(Math.random() * tempoTypes.length)];
    
    // 7. Random Post Production
    const shuffledPostProd = [...POST_PRODUCTION].sort(() => 0.5 - Math.random());
    const randomPostProdCount = Math.floor(Math.random() * 2) + 1;
    const randomPostProd = shuffledPostProd.slice(0, randomPostProdCount);
    
    // 8. Random Background Sound
    const randomBackgroundSound = Math.random() > 0.4 ? BACKGROUND_SOUNDS[Math.floor(Math.random() * BACKGROUND_SOUNDS.length)] : "";
    
    setModuleState({
      era: randomEra,
      genres: randomGenres,
      textures: randomTextures,
      instruments: randomInstruments,
      customInstruments: "",
      instrumentTexture: "",
      exclusions: "",
      vocalType: randomVocalType,
      vocalEmotion: randomVocalEmotion,
      vocalPhrasing: randomVocalPhrasing,
      bpm: randomBpm,
      tempoType: randomTempoType,
      postProduction: randomPostProd,
      backgroundSound: randomBackgroundSound
    });
    
    setGenreMixPercentage(Math.floor(Math.random() * 50) + 40); // 40 to 90%
    setStudioSuccessMsg(`🎲 Style Aléatoire Généré ! Vibe: ${randomGenres.join(" & ")} (${randomBpm} BPM)`);
    setTimeout(() => setStudioSuccessMsg(null), 4000);
  };

  // Sound Museum Voice Preview: Read Aloud in rhythmic tempo
  const handleReadAloud = (text: string) => {
    if (isPlayingSpeech) {
      window.speechSynthesis.cancel();
      setIsPlayingSpeech(false);
      setCurrentSpeechText(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    // Find an English or creative voice
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith("en")) || voices[0];
    if (voice) utterance.voice = voice;
    utterance.rate = 0.92; // Read slightly slower to mimic producer tempo rule!

    utterance.onend = () => {
      setIsPlayingSpeech(false);
      setCurrentSpeechText(null);
    };

    setCurrentSpeechText(text);
    setIsPlayingSpeech(true);
    window.speechSynthesis.speak(utterance);
  };

  // History filtering & actions
  const filteredHistory = history.filter(item => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.strongPrompt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatusFilter === "ALL" || item.status === selectedStatusFilter;
    const matchesProject = selectedProjectFilter === "ALL" || item.project === selectedProjectFilter;
    return matchesSearch && matchesStatus && matchesProject;
  });

  const allProjects = Array.from(new Set(history.map(h => h.project)));

  const handleCreateProject = () => {
    if (!newProjectInput.trim()) return;
    setActiveProjectName(newProjectInput.trim());
    setNewProjectInput("");
    setStudioSuccessMsg(`Nouveau projet "${newProjectInput.trim()}" défini comme actif !`);
    setTimeout(() => setStudioSuccessMsg(null), 3000);
  };

  const handleUpdateStatus = (id: string, newStatus: "Draft" | "Approved" | "Mastered") => {
    const updated = history.map(h => (h.id === id ? { ...h, status: newStatus } : h));
    setHistory(updated);
    localStorage.setItem("sps_generation_history", JSON.stringify(updated));
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem("sps_generation_history", JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* GLOBAL BACKGROUND GLOWS */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-slate-900/5 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* HEADER BAR */}
      <header className="sticky top-0 w-full z-50 flex flex-wrap justify-between items-center px-4 md:px-gutter h-auto min-h-16 py-3 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-slate-800 flex items-center justify-center">
            <Music className="text-white w-5 h-5 font-bold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-headline-xl text-xl font-bold tracking-tight text-white">
                Suno Prompt Studio
              </span>
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[9px] uppercase font-bold tracking-widest">
                PRO v2.0
              </span>
            </div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
              L'Orchestrateur de Prompt Musical IA
            </p>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <nav className="flex items-center gap-1 md:gap-3 bg-slate-950/40 p-1 rounded-xl border border-slate-800 my-2 md:my-0">
          <button
            onClick={() => setActiveTab("studio")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-medium ${
              activeTab === "studio"
                ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/20"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Studio</span>
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-medium ${
              activeTab === "projects"
                ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/20"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>Projets Suno</span>
          </button>
          <button
            onClick={() => setActiveTab("critic")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-medium ${
              activeTab === "critic"
                ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/20"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Critic IA</span>
          </button>
          <button
            onClick={() => setActiveTab("museum")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-medium ${
              activeTab === "museum"
                ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/20"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Musée du Son</span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-medium ${
              activeTab === "history"
                ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-500/20"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Historique</span>
          </button>
        </nav>

        {/* STATUS BAR & CREDITS */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700 text-xs font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
            <span>999 Credits Active</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
            <img
              className="w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="User profile"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE */}
      <main className="flex-grow z-10 p-4 md:p-6 max-w-7xl w-full mx-auto">
        <AnimatePresence mode="wait">
          {/* 1. STUDIO TAB (THE CORE ORCHESTRATOR) */}
          {activeTab === "studio" && (
            <motion.div
              key="studio-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* LEFT & CENTER: ORCHESTRATOR MODULATORS (8 columns) */}
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 relative overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-outline-variant/20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Sliders className="text-primary w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-lg text-on-surface">
                          Console de Direction Musicale
                        </h2>
                        <p className="text-xs text-on-surface-variant">
                          Configurez les 6 modules d'ingénierie musicale IA
                        </p>
                      </div>
                    </div>
                    {/* Active Project Selection */}
                    <div className="flex items-center gap-2 bg-surface p-1.5 rounded-xl border border-outline-variant/20">
                      <span className="text-[10px] uppercase font-mono text-on-surface-variant font-bold px-2">
                        Projet Actif:
                      </span>
                      <select
                        value={activeProjectName}
                        onChange={(e) => setActiveProjectName(e.target.value)}
                        className="bg-surface-container text-xs text-primary font-medium focus:outline-none border-none py-1 px-2 rounded-lg cursor-pointer"
                      >
                        <option value="EP 1: Neon Nights">EP 1: Neon Nights</option>
                        <option value="Commercial Jingle">Commercial Jingle</option>
                        {allProjects
                          .filter(p => p !== "EP 1: Neon Nights" && p !== "Commercial Jingle")
                          .map(p => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {/* QUICK VIBES & RANDOMIZER BAR */}
                  <div className="mb-6 p-4 bg-blue-50/40 border border-blue-100/50 rounded-2xl flex flex-col gap-3 relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-500 animate-pulse" />
                        <span className="text-xs font-mono font-bold text-blue-900 uppercase tracking-wider">
                          Inspirations Express &amp; Styles Aléatoires
                        </span>
                      </div>
                      <button
                        onClick={handleRandomizeStyle}
                        className="py-1 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <span>🎲 Style Aléatoire</span>
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {QUICK_VIBES_PRESETS.map((vibe) => (
                        <button
                          key={vibe.name}
                          onClick={() => {
                            setModuleState(vibe.config);
                            setStudioSuccessMsg(`🚀 Ambiance "${vibe.name}" chargée instantanément !`);
                            setTimeout(() => setStudioSuccessMsg(null), 3000);
                          }}
                          className="p-2 bg-white hover:bg-blue-50/60 border border-slate-200 hover:border-blue-300 rounded-xl text-left transition-all group flex items-start gap-2 h-full"
                        >
                          <span className="text-lg shrink-0 group-hover:scale-110 transition-transform">{vibe.icon}</span>
                          <div className="min-w-0">
                            <span className="block text-[11px] font-bold text-slate-800 leading-tight truncate group-hover:text-blue-600 transition-colors">
                              {vibe.name}
                            </span>
                            <span className="block text-[9px] text-slate-400 font-mono truncate">
                              {vibe.config.genres.join(" & ")}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* MODULE 1: GENRE HYBRIDATION & ERA */}
                    <div className="p-4 bg-surface-container rounded-xl border border-outline-variant/10">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-xs flex items-center justify-center font-bold">
                          1
                        </span>
                        <h3 className="font-semibold text-sm text-on-surface uppercase tracking-wider font-mono">
                          Fusion des Genres &amp; Ère (La Fondation)
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                            Époque d'Or (Front-Loaded)
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {ERAS.map((era) => (
                              <button
                                key={era.id}
                                onClick={() => setModuleState({ ...moduleState, era: era.id })}
                                className={`text-left p-2.5 rounded-xl border text-xs transition-all ${
                                  moduleState.era === era.id
                                    ? "bg-primary/20 border-primary text-primary shadow-sm shadow-primary/10"
                                    : "bg-surface-container-low border-outline-variant/15 text-on-surface-variant hover:bg-surface-container-high"
                                }`}
                                title={era.description}
                              >
                                <span className="font-bold block text-[11px]">{era.name}</span>
                                <span className="text-[10px] text-on-surface-variant/60 block truncate">
                                  {era.description}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                            Hybridation de Genres
                          </label>
                          <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto pr-1.5">
                            {GENRES.map((g) => {
                              const isSelected = moduleState.genres.includes(g);
                              return (
                                <button
                                  key={g}
                                  onClick={() => {
                                    if (isSelected) {
                                      setModuleState({
                                        ...moduleState,
                                        genres: moduleState.genres.filter((x) => x !== g)
                                      });
                                    } else {
                                      setModuleState({
                                        ...moduleState,
                                        genres: [...moduleState.genres, g]
                                      });
                                    }
                                  }}
                                  className={`px-2 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
                                    isSelected
                                      ? "bg-secondary/20 text-secondary border border-secondary"
                                      : "bg-surface-container-low text-on-surface-variant border border-outline-variant/20 hover:bg-surface-container-high"
                                  }`}
                                >
                                  {g}
                                </button>
                              );
                            })}
                          </div>

                          {moduleState.genres.length >= 2 && (
                            <div className="mt-3 p-2.5 bg-surface rounded-lg border border-outline-variant/10">
                              <div className="flex justify-between text-[11px] font-mono text-on-surface-variant mb-1">
                                <span>{moduleState.genres[0]} Mix: {genreMixPercentage}%</span>
                                <span>{moduleState.genres[1]} Mix: {100 - genreMixPercentage}%</span>
                              </div>
                              <input
                                type="range"
                                min="10"
                                max="90"
                                value={genreMixPercentage}
                                onChange={(e) => setGenreMixPercentage(Number(e.target.value))}
                                className="w-full h-1 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-secondary"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* MODULE 2: STRUCTURAL CHRONOLOGY */}
                    <div className="p-4 bg-surface-container rounded-xl border border-outline-variant/10">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-xs flex items-center justify-center font-bold">
                          2
                        </span>
                        <h3 className="font-semibold text-sm text-on-surface uppercase tracking-wider font-mono">
                          Chronologie &amp; Contrôle Structurel
                        </h3>
                      </div>
                      <div className="space-y-4">
                        {/* Timeline Visualization */}
                        <div className="flex gap-1.5 items-stretch h-14 bg-surface p-2 rounded-xl border border-outline-variant/20 font-mono text-[10px]">
                          {timeline.map((seg) => {
                            const isSelected = selectedSegmentId === seg.id;
                            return (
                              <button
                                key={seg.id}
                                type="button"
                                onClick={() => setSelectedSegmentId(seg.id)}
                                className={`flex-1 rounded-md flex flex-col justify-center items-center p-1 transition-all relative overflow-hidden cursor-pointer ${
                                  isSelected
                                    ? "bg-blue-50 border-2 border-blue-500 ring-2 ring-blue-500/20 scale-[0.98] shadow-sm"
                                    : "bg-slate-50 hover:bg-slate-100 border border-slate-200"
                                }`}
                                style={{ flexGrow: seg.duration }}
                              >
                                <span className={`font-bold uppercase tracking-wide truncate block text-[10px] ${isSelected ? "text-blue-600" : "text-slate-600"}`}>
                                  {seg.name}
                                </span>
                                <span className="text-[8px] text-slate-400 truncate w-full px-1 text-center block">
                                  {seg.duration}s • {seg.intensity}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Segment Editor Panel */}
                        {(() => {
                          const activeSeg = timeline.find((s) => s.id === selectedSegmentId);
                          if (!activeSeg) return null;
                          return (
                            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 relative">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold font-mono text-blue-600 uppercase flex items-center gap-1">
                                  <Sliders className="w-3.5 h-3.5" /> Segment Actif : {activeSeg.name}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newId = `seg-${Date.now()}`;
                                      const newSegment: TimelineSegment = {
                                        id: newId,
                                        name: "COUPLET",
                                        duration: 30,
                                        intensity: "Moyen",
                                        description: "Rythme constant et instruments de fond",
                                      };
                                      setTimeline([...timeline, newSegment]);
                                      setSelectedSegmentId(newId);
                                      setStudioSuccessMsg("➕ Segment ajouté à la structure !");
                                      setTimeout(() => setStudioSuccessMsg(null), 3000);
                                    }}
                                    className="py-1 px-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold font-mono text-[9px] rounded-lg transition-all shadow-sm"
                                  >
                                    + Ajouter
                                  </button>
                                  {timeline.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const idx = timeline.findIndex((s) => s.id === selectedSegmentId);
                                        const filtered = timeline.filter((s) => s.id !== selectedSegmentId);
                                        setTimeline(filtered);
                                        const nextSelect = filtered[Math.max(0, idx - 1)]?.id || filtered[0]?.id || "";
                                        setSelectedSegmentId(nextSelect);
                                        setStudioSuccessMsg("🗑️ Segment supprimé !");
                                        setTimeout(() => setStudioSuccessMsg(null), 3000);
                                      }}
                                      className="py-1 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold font-mono text-[9px] rounded-lg border border-red-200 transition-all"
                                    >
                                      Supprimer
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div className="space-y-1">
                                  <label className="block text-[10px] font-mono uppercase text-slate-400">Nom du Segment</label>
                                  <input
                                    type="text"
                                    value={activeSeg.name}
                                    onChange={(e) => {
                                      setTimeline(timeline.map((s) => (s.id === selectedSegmentId ? { ...s, name: e.target.value.toUpperCase() } : s)));
                                    }}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="block text-[10px] font-mono uppercase text-slate-400">Intensité</label>
                                  <div className="flex gap-1 bg-white p-0.5 border border-slate-200 rounded-xl">
                                    {(["Faible", "Moyen", "Fort"] as const).map((lvl) => (
                                      <button
                                        key={lvl}
                                        type="button"
                                        onClick={() => {
                                          setTimeline(timeline.map((s) => (s.id === selectedSegmentId ? { ...s, intensity: lvl } : s)));
                                        }}
                                        className={`flex-1 py-1 px-2 rounded-lg font-mono text-[10px] font-bold transition-all ${
                                          activeSeg.intensity === lvl
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "text-slate-500 hover:bg-slate-50"
                                        }`}
                                      >
                                        {lvl}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div className="space-y-1 md:col-span-2">
                                  <div className="flex justify-between items-center text-[10px] font-mono uppercase text-slate-400">
                                    <span>Durée : {activeSeg.duration} secondes</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="5"
                                    max="120"
                                    step="5"
                                    value={activeSeg.duration}
                                    onChange={(e) => {
                                      setTimeline(timeline.map((s) => (s.id === selectedSegmentId ? { ...s, duration: Number(e.target.value) } : s)));
                                    }}
                                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                  />
                                </div>

                                <div className="space-y-1 md:col-span-2">
                                  <label className="block text-[10px] font-mono uppercase text-slate-400">Directives Acoustiques / Description</label>
                                  <input
                                    type="text"
                                    value={activeSeg.description}
                                    onChange={(e) => {
                                      setTimeline(timeline.map((s) => (s.id === selectedSegmentId ? { ...s, description: e.target.value } : s)));
                                    }}
                                    placeholder="ex: Lead synth solos, acoustic buildup..."
                                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {(() => {
                          const totalDurationSec = timeline.reduce((sum, s) => sum + s.duration, 0);
                          const minutes = Math.floor(totalDurationSec / 60);
                          const seconds = totalDurationSec % 60;
                          const formattedDuration = `${minutes}:${seconds.toString().padStart(2, "0")}`;
                          return (
                            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-blue-500" /> Durée Totale : {formattedDuration} min
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Activity className="w-3.5 h-3.5 text-blue-500" /> {timeline.length} Segments Définis
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* MODULE 3: INSTRUMENTATION & TIMBRES */}
                    <div className="p-4 bg-surface-container rounded-xl border border-outline-variant/10">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-xs flex items-center justify-center font-bold">
                          3
                        </span>
                        <h3 className="font-semibold text-sm text-on-surface uppercase tracking-wider font-mono">
                          Instrumentation &amp; Timbres Spécifiques
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                            Sélectionner les Instruments Clés
                          </label>
                          <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto pr-1.5">
                            {INSTRUMENTS.map((inst) => {
                              const isSelected = moduleState.instruments.includes(inst);
                              return (
                                <button
                                  key={inst}
                                  onClick={() => {
                                    if (isSelected) {
                                      setModuleState({
                                        ...moduleState,
                                        instruments: moduleState.instruments.filter((x) => x !== inst)
                                      });
                                    } else {
                                      setModuleState({
                                        ...moduleState,
                                        instruments: [...moduleState.instruments, inst]
                                      });
                                    }
                                  }}
                                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                                    isSelected
                                      ? "bg-primary/25 text-primary border border-primary/40"
                                      : "bg-surface-container-low text-on-surface-variant border border-outline-variant/20 hover:bg-surface-container-high"
                                  }`}
                                >
                                  {inst}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1">
                              Texture acoustique ou Effet d'instrument
                            </label>
                            <input
                              type="text"
                              value={moduleState.instrumentTexture}
                              onChange={(e) => setModuleState({ ...moduleState, instrumentTexture: e.target.value })}
                              placeholder="ex: Tube warmth, tape saturation"
                              className="w-full bg-surface border border-outline-variant/30 rounded-xl px-3 py-2 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1">
                              Instrument Personnalisé (Saisir librement)
                            </label>
                            <input
                              type="text"
                              value={moduleState.customInstruments}
                              onChange={(e) => setModuleState({ ...moduleState, customInstruments: e.target.value })}
                              placeholder="ex: Fretless Bass, Sub-bass sidechain..."
                              className="w-full bg-surface border border-outline-variant/30 rounded-xl px-3 py-2 text-xs text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <label className="block text-xs font-semibold text-red-400">
                                Exclure du Morceau (No Guitars...)
                              </label>
                              <span className="text-[10px] text-on-surface-variant/50 font-mono">Suno Negative prompt</span>
                            </div>
                            <input
                              type="text"
                              value={moduleState.exclusions}
                              onChange={(e) => setModuleState({ ...moduleState, exclusions: e.target.value })}
                              placeholder="ex: no acoustic guitar, no brass"
                              className="w-full bg-surface border border-outline-variant/30 rounded-xl px-3 py-2 text-xs text-on-surface focus:ring-1 focus:ring-red-400 focus:outline-none border-red-500/20"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* MODULE 4: VOCAL STYLE & BRACKETS */}
                    <div className="p-4 bg-surface-container rounded-xl border border-outline-variant/10">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-xs flex items-center justify-center font-bold">
                          4
                        </span>
                        <h3 className="font-semibold text-sm text-on-surface uppercase tracking-wider font-mono">
                          Style Vocal &amp; Dramaturgie (Bracket Controls)
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                            Type de voix
                          </label>
                          <select
                            value={moduleState.vocalType}
                            onChange={(e) => setModuleState({ ...moduleState, vocalType: e.target.value })}
                            className="w-full bg-surface border border-outline-variant/30 rounded-xl p-2 text-xs text-on-surface"
                          >
                            <option value="">Pas de voix (Instrumental)</option>
                            {VOCAL_TYPES.map(v => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                            Émotion principale
                          </label>
                          <select
                            value={moduleState.vocalEmotion}
                            onChange={(e) => setModuleState({ ...moduleState, vocalEmotion: e.target.value })}
                            className="w-full bg-surface border border-outline-variant/30 rounded-xl p-2 text-xs text-on-surface"
                          >
                            {VOCAL_EMOTIONS.map(e => (
                              <option key={e} value={e}>{e}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                            Phrasé vocal
                          </label>
                          <select
                            value={moduleState.vocalPhrasing}
                            onChange={(e) => setModuleState({ ...moduleState, vocalPhrasing: e.target.value })}
                            className="w-full bg-surface border border-outline-variant/30 rounded-xl p-2 text-xs text-on-surface"
                          >
                            {VOCAL_PHRASINGS.map(p => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Dynamic Dramaturgy [Brackets] generator */}
                      {moduleState.vocalType && (
                        <div className="mt-4 p-3 bg-blue-50/40 border border-blue-100/50 rounded-xl space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-mono font-bold uppercase text-blue-800">
                              Directives Vocales Suggérées pour : {moduleState.vocalType} ({moduleState.vocalEmotion})
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">Cliquez pour insérer dans vos paroles</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {getDynamicVocalBrackets(moduleState.vocalType, moduleState.vocalEmotion).map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => {
                                  insertBracketCommand(tag.replace(/[\[\]]/g, ""));
                                  setStudioSuccessMsg(`🎤 Inséré : ${tag}`);
                                  setTimeout(() => setStudioSuccessMsg(null), 2500);
                                }}
                                className="py-1 px-2.5 bg-white hover:bg-blue-50 text-blue-600 text-[10px] font-mono font-medium rounded-lg border border-blue-100 hover:border-blue-300 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                              >
                                <span>{tag}</span>
                                <Plus className="w-3 h-3 text-blue-400" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive lyrics commands injection section */}
                      <div className="mt-4 p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/20">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-mono font-bold text-secondary uppercase tracking-wider">
                            Studio de Paroles &amp; Crochets Suno
                          </span>
                          <span className="text-[10px] text-on-surface-variant/60 font-mono">Insérez des commandes de performance</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-8 space-y-2">
                            <textarea
                              id="lyrics-textarea"
                              value={lyricsContent}
                              onChange={(e) => setLyricsContent(e.target.value)}
                              rows={5}
                              className="w-full bg-surface font-mono text-xs text-on-surface border border-outline-variant/30 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-primary"
                              placeholder="Rédigez ou collez vos paroles de chanson ici..."
                            />
                            <div className="space-y-2 mt-2">
                              <div>
                                <span className="text-[9px] font-mono text-slate-400 block uppercase mb-1">Cuisiner la Structure :</span>
                                <div className="flex flex-wrap gap-1">
                                  {["[Intro]", "[Verse 1]", "[Pre-Chorus]", "[Chorus]", "[Bridge]", "[Guitar Solo]", "[Drop]", "[Outro]"].map(cmd => (
                                    <button
                                      key={cmd}
                                      onClick={() => insertBracketCommand(cmd.replace(/[\[\]]/g, ""))}
                                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-mono transition-all border border-slate-200"
                                    >
                                      {cmd}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <span className="text-[9px] font-mono text-slate-400 block uppercase mb-1">Directives d'Interprétation Vocale :</span>
                                <div className="flex flex-wrap gap-1">
                                  {["[whisper]", "[spoken word]", "[soulful vocals]", "[high-pitched harmony]", "[raspy vocals]", "[gospel choir]", "[shouted vocals]", "[soft female hum]"].map(cmd => (
                                    <button
                                      key={cmd}
                                      onClick={() => insertBracketCommand(cmd.replace(/[\[\]]/g, ""))}
                                      className="px-2 py-0.5 rounded bg-blue-50/70 hover:bg-blue-100 text-blue-700 text-[10px] font-mono transition-all border border-blue-100"
                                    >
                                      {cmd}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="md:col-span-4 flex flex-col justify-between bg-surface p-3 rounded-xl border border-outline-variant/20">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-tertiary-fixed font-bold block mb-1">
                                Générateur Lyrics IA
                              </span>
                              <p className="text-[11px] text-on-surface-variant">
                                Saisissez un thème pour que l'IA rédige un couplet/refrain structuré.
                              </p>
                              <input
                                type="text"
                                value={lyricsTopic}
                                onChange={(e) => setLyricsTopic(e.target.value)}
                                placeholder="ex: Solitude sous la pluie..."
                                className="w-full mt-2 bg-surface-container-high border border-outline-variant/30 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                              />
                            </div>
                            <button
                              onClick={handleGenerateLyrics}
                              disabled={isGeneratingLyrics || !lyricsTopic}
                              className="w-full mt-3 py-2 bg-secondary/20 hover:bg-secondary text-secondary hover:text-on-secondary font-semibold text-xs rounded-xl transition-all uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40"
                            >
                              {isGeneratingLyrics ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                              <span>Rédiger les Paroles</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* MODULE 5 & MODULE 6 (combined grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* MODULE 5: TEMPORAL DYNAMICS */}
                      <div className="p-4 bg-surface-container rounded-xl border border-outline-variant/10 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-xs flex items-center justify-center font-bold">
                              5
                            </span>
                            <h3 className="font-semibold text-sm text-on-surface uppercase tracking-wider font-mono">
                              Dynamique Temporelle &amp; Tempo
                            </h3>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <div className="flex justify-between text-xs font-mono text-on-surface-variant mb-1">
                                <span>Tempo Initial:</span>
                                <span className="text-secondary font-bold">{moduleState.bpm} BPM</span>
                              </div>
                              <input
                                type="range"
                                min="60"
                                max="180"
                                value={moduleState.bpm}
                                onChange={(e) => setModuleState({ ...moduleState, bpm: Number(e.target.value) })}
                                className="w-full h-1 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-secondary"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                                Progression du Rythme
                              </label>
                              <div className="grid grid-cols-2 gap-1.5">
                                {[
                                  { id: "straight", name: "Droit / Stable", icon: "Driving beat" },
                                  { id: "swing", name: "Swing Feel", icon: "Jazz rhythm" },
                                  { id: "slow-fast", name: "Slow to Fast", icon: "Gradual acceleration" }
                                ].map((t) => (
                                  <button
                                    key={t.id}
                                    onClick={() => setModuleState({ ...moduleState, tempoType: t.id })}
                                    className={`p-2 rounded-xl text-left border text-xs transition-all ${
                                      moduleState.tempoType === t.id
                                        ? "bg-secondary/20 border-secondary text-secondary"
                                        : "bg-surface-container-low border-outline-variant/10 text-on-surface-variant hover:bg-surface-container-high"
                                    }`}
                                  >
                                    <span className="font-semibold block text-[11px]">{t.name}</span>
                                    <span className="text-[9px] opacity-60 block">{t.icon}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* MODULE 6: POST-PRODUCTION & AMBIENCE */}
                      <div className="p-4 bg-surface-container rounded-xl border border-outline-variant/10">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="w-5 h-5 rounded-full bg-primary-container text-primary font-mono text-xs flex items-center justify-center font-bold">
                            6
                          </span>
                          <h3 className="font-semibold text-sm text-on-surface uppercase tracking-wider font-mono">
                            Post-Production &amp; Ambiances
                          </h3>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                              Filtres &amp; Post-Prod
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              {POST_PRODUCTION.map((effect) => {
                                const isSelected = moduleState.postProduction.includes(effect);
                                return (
                                  <button
                                    key={effect}
                                    onClick={() => {
                                      if (isSelected) {
                                        setModuleState({
                                          ...moduleState,
                                          postProduction: moduleState.postProduction.filter(e => e !== effect)
                                        });
                                      } else {
                                        setModuleState({
                                          ...moduleState,
                                          postProduction: [...moduleState.postProduction, effect]
                                        });
                                      }
                                    }}
                                    className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                                      isSelected
                                        ? "bg-primary/20 text-primary border border-primary/40"
                                        : "bg-surface-container-low text-on-surface-variant border border-outline-variant/20 hover:bg-surface-container-high"
                                    }`}
                                  >
                                    {effect}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-on-surface-variant/85 mb-1.5">
                              Bruitages d'Ambiance de fond
                            </label>
                            <select
                              value={moduleState.backgroundSound}
                              onChange={(e) => setModuleState({ ...moduleState, backgroundSound: e.target.value })}
                              className="w-full bg-surface border border-outline-variant/30 rounded-xl p-2 text-xs text-on-surface"
                            >
                              <option value="">Aucun bruitage</option>
                              {BACKGROUND_SOUNDS.map(sound => (
                                <option key={sound} value={sound}>{sound}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDEBAR: DUEL VIEW, TITLE & AI OUTPUT (4 columns) */}
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
                {/* 1. DUEL PANEL */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3">
                    <span className="font-mono text-[9px] uppercase font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      Le Duel IA
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-on-surface mb-4 font-mono">
                    Visualisation miroir (Faible vs Fort)
                  </h3>

                  <div className="space-y-4">
                    {/* Prompt Faible */}
                    <div className="p-3 bg-red-50 border border-red-100 rounded-xl relative">
                      <div className="flex items-center gap-1.5 mb-1 text-red-600 font-mono text-[10px] uppercase font-bold">
                        <AlertCircle className="w-3.5 h-3.5" /> Prompt Faible (Utilisateur standard)
                      </div>
                      <p className="text-xs text-on-surface-variant line-through italic pl-1">
                        "{weakPrompt}"
                      </p>
                    </div>

                    <div className="flex justify-center my-1">
                      <ChevronRight className="w-5 h-5 text-primary rotate-90" />
                    </div>

                    {/* Prompt Fort */}
                    <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl relative">
                      <div className="flex items-center gap-1.5 mb-2 text-blue-600 font-mono text-[10px] uppercase font-bold">
                        <Sparkles className="w-3.5 h-3.5" /> Prompt Fort Orchestré (Qualité Producteur)
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono text-xs text-on-surface-variant max-h-[160px] overflow-y-auto leading-relaxed select-all">
                        {compiledPrompt}
                      </div>
                    </div>

                    {/* Dynamic Prompt Strength & Diagnostic (Mirror Analysis) */}
                    {(() => {
                      let strengthScore = 20;
                      const activeBadges: string[] = [];

                      if (moduleState.era) {
                        strengthScore += 10;
                        activeBadges.push("Époque");
                      }
                      if (moduleState.genres.length > 0) {
                        strengthScore += 10;
                        activeBadges.push(`Genres (${moduleState.genres.length})`);
                      }
                      if (moduleState.textures.length > 0) {
                        strengthScore += 15;
                        activeBadges.push(`Textures (${moduleState.textures.length})`);
                      }
                      if (moduleState.instruments.length > 0 || moduleState.customInstruments) {
                        strengthScore += 15;
                        activeBadges.push("Instrumentation");
                      }
                      if (moduleState.vocalType) {
                        strengthScore += 10;
                        activeBadges.push("Voix");
                      }
                      if (timeline && timeline.length > 0) {
                        strengthScore += 15;
                        activeBadges.push(`Chronologie (${timeline.length})`);
                      }
                      if (moduleState.postProduction.length > 0) {
                        strengthScore += 10;
                        activeBadges.push("Post-prod");
                      }
                      if (moduleState.backgroundSound) {
                        strengthScore += 10;
                        activeBadges.push("Atmosphère");
                      }

                      strengthScore = Math.min(strengthScore, 100);

                      return (
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-slate-800 uppercase tracking-wider">
                              📊 Diagnostic de Force Acoustique
                            </span>
                            <span className="text-[9px] font-mono text-blue-600 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded font-bold">
                              {strengthScore}% Producteur
                            </span>
                          </div>

                          <div className="space-y-2 text-[11px]">
                            {/* Length metric bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-slate-500 font-mono text-[9px]">
                                <span>Longueur du Prompt</span>
                                <span className="font-bold text-slate-700">{weakPrompt.length} car. vs {compiledPrompt.length} car.</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden flex">
                                <div 
                                  className="h-full bg-red-400" 
                                  style={{ width: `${Math.max(10, Math.min(40, (weakPrompt.length / (compiledPrompt.length || 1)) * 100))}%` }} 
                                />
                                <div 
                                  className="h-full bg-blue-500 flex-1" 
                                />
                              </div>
                            </div>

                            {/* Score comparison slider */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-slate-500 font-mono text-[9px]">
                                <span>Richesse Terminologique</span>
                                <span className="font-bold text-blue-600">20% vs {strengthScore}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden flex">
                                <div className="h-full bg-red-400" style={{ width: "20%" }} />
                                <div className="h-full bg-blue-500" style={{ width: `${strengthScore - 20}%` }} />
                              </div>
                            </div>
                          </div>

                          {/* Active studio badges list */}
                          <div className="space-y-1">
                            <span className="block text-[9px] font-mono uppercase text-slate-400">Injections de Production Détectées :</span>
                            <div className="flex flex-wrap gap-1">
                              {activeBadges.map((badge) => (
                                <span 
                                  key={badge}
                                  className="px-1.5 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 text-[8px] font-mono rounded-md font-bold"
                                >
                                  ✓ {badge}
                                </span>
                              ))}
                              {activeBadges.length === 0 && (
                                <span className="text-[9px] text-slate-400 italic">Aucune injection de production.</span>
                              )}
                            </div>
                          </div>

                          {/* Suno expert tip */}
                          <p className="text-[10px] text-slate-400 leading-normal italic font-mono border-t border-slate-200 pt-2">
                            💡 Suno V3 excelle avec des prompts denses et précis. L'arrangement structuré évite la cacophonie par défaut.
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Vibe / Title Suggestion */}
                  <div className="mt-4 p-3 bg-surface rounded-xl border border-outline-variant/20">
                    <span className="text-[10px] font-mono text-tertiary-fixed block uppercase font-bold mb-0.5">
                      Titre de Vibe suggéré par l'IA :
                    </span>
                    <input
                      type="text"
                      value={suggestedTitle}
                      onChange={(e) => setSuggestedTitle(e.target.value)}
                      className="bg-transparent border-none p-0 focus:ring-0 text-on-surface font-semibold text-sm w-full outline-none"
                    />
                  </div>

                  {/* AI Decision Explanation */}
                  {aiExplanations && (
                    <div className="mt-4 p-3 bg-surface rounded-xl border border-outline-variant/20 text-xs text-on-surface-variant">
                      <span className="font-semibold text-primary block mb-1">Rapport de Décisions Musicales :</span>
                      <p className="italic">{aiExplanations}</p>
                    </div>
                  )}

                  {/* ACTIONS BAR */}
                  <div className="mt-6 flex flex-col gap-2">
                    <button
                      onClick={handleEnhancePrompt}
                      disabled={isEnhancing}
                      className="w-full py-3 bg-blue-600 text-white hover:bg-blue-700 font-bold rounded-xl transition-all uppercase tracking-widest flex items-center justify-center gap-2 text-xs shadow-lg shadow-blue-600/15 disabled:opacity-50"
                    >
                      {isEnhancing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      <span>Amélioration Magique (AI)</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleCopyToClipboard(compiledPrompt)}
                        className="py-2.5 bg-surface-container-high hover:bg-surface-variant text-on-surface font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Copy className="w-3.5 h-3.5 text-secondary" />
                        <span>Copier Prompt</span>
                      </button>
                      <button
                        onClick={handleSaveToHistory}
                        className="py-2.5 bg-surface-container-high hover:bg-surface-variant text-on-surface font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Save className="w-3.5 h-3.5 text-primary" />
                        <span>Sauvegarder</span>
                      </button>
                    </div>

                    <button
                      onClick={handleResetOrchestrator}
                      className="w-full py-2 border border-outline-variant/35 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/30 font-medium rounded-xl text-[11px] uppercase tracking-wider transition-all mt-2"
                    >
                      ⏪ Réinitialiser la console
                    </button>
                  </div>
                </div>

                {/* SUCCESS & ERROR TOASTERS */}
                {studioSuccessMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 rounded-xl flex items-center gap-2 text-xs"
                  >
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{studioSuccessMsg}</span>
                  </motion.div>
                )}

                {studioError && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-950/30 border border-red-500/30 text-red-300 rounded-xl flex items-center gap-2 text-xs"
                  >
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{studioError}</span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* 2. CRITIC TAB (THE AI CRITIC MOTOR) */}
          {activeTab === "critic" && (
            <motion.div
              key="critic-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* LEFT: CRITIC FORM PANEL (7 columns) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-outline-variant/20">
                    <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                      <Activity className="text-secondary w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-lg text-on-surface">
                        Prompt Critic IA
                      </h2>
                      <p className="text-xs text-on-surface-variant">
                        Soumettez un prompt de base pour analyser et amplifier son potentiel de génération.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-xs font-semibold text-on-surface-variant/90 font-mono uppercase tracking-wider">
                      Collez votre prompt brut (Ex: "Faire une chanson de rock alternative calme")
                    </label>
                    <textarea
                      value={rawPromptInput}
                      onChange={(e) => setRawPromptInput(e.target.value)}
                      rows={6}
                      placeholder="Collez ici n'importe quel prompt..."
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-2xl p-4 text-xs font-mono text-on-surface leading-relaxed focus:outline-none focus:ring-1 focus:ring-secondary focus:border-secondary transition-all"
                    />

                    <div className="flex flex-wrap gap-2">
                      <span className="text-[10px] text-on-surface-variant/50 font-mono shrink-0 py-1">Exemples rapides :</span>
                      {["un son rap retro boom bap", "electro lofi pour dormir", "musique de jeu d'aventure épique"].map((ex) => (
                        <button
                          key={ex}
                          onClick={() => setRawPromptInput(ex)}
                          className="px-2 py-1 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/20 rounded-lg text-xs text-on-surface-variant/80 hover:text-on-surface transition-all font-mono"
                        >
                          {ex}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={handleCriticSubmit}
                      disabled={isCriticLoading || !rawPromptInput}
                      className="w-full py-3 bg-blue-600 text-white hover:bg-blue-700 font-bold rounded-xl transition-all uppercase tracking-widest flex items-center justify-center gap-2 text-xs shadow-lg shadow-blue-600/10 disabled:opacity-50"
                    >
                      {isCriticLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Activity className="w-4 h-4" />
                      )}
                      <span>Analyser &amp; Booster le Prompt</span>
                    </button>
                  </div>
                </div>

                {criticError && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-2 text-xs">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{criticError}</span>
                  </div>
                )}
              </div>

              {/* RIGHT: CRITIC RESULTS (5 columns) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                {isCriticLoading && (
                  <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-8 flex flex-col items-center justify-center min-h-[300px]">
                    <RefreshCw className="w-10 h-10 text-primary animate-spin mb-4" />
                    <h3 className="font-mono text-xs uppercase tracking-wider text-primary font-bold">
                      Audit Lexical En Cours...
                    </h3>
                    <p className="text-xs text-on-surface-variant text-center mt-2 max-w-[250px]">
                      L'IA de production analyse la densité des termes et restructure l'époque.
                    </p>
                  </div>
                )}

                {!isCriticLoading && !criticResult && (
                  <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-8 flex flex-col items-center justify-center min-h-[300px] text-center">
                    <Activity className="w-12 h-12 text-on-surface-variant/30 mb-4" />
                    <h3 className="font-headline-lg text-base text-on-surface-variant">
                      Prêt pour l'audit
                    </h3>
                    <p className="text-xs text-on-surface-variant max-w-[280px] mt-2">
                      Collez un prompt à gauche et cliquez sur Analyser pour obtenir un rapport musical de niveau studio.
                    </p>
                  </div>
                )}

                {criticResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-6"
                  >
                    {/* Visual glowing dial score */}
                    <div className="flex items-center justify-between gap-4 bg-surface p-4 rounded-xl border border-outline-variant/20">
                      <div>
                        <span className="text-[10px] font-mono text-secondary uppercase tracking-widest block font-bold mb-1">
                          Score Global SPS
                        </span>
                        <h4 className="font-headline-xl text-3xl font-bold text-on-surface">
                          {criticResult.score}/10
                        </h4>
                        <span className={`text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${
                          criticResult.score >= 8
                            ? "bg-emerald-500/20 text-emerald-400"
                            : criticResult.score >= 5
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                        }`}>
                          Prompt {criticResult.analysis.precision}
                        </span>
                      </div>

                      {/* Glowing Ring Dial Mockup */}
                      <div className="relative w-16 h-16 rounded-full flex items-center justify-center border-4 border-outline-variant/20 neon-glow-blue select-none">
                        <span className="font-mono text-sm font-bold text-secondary">
                          {criticResult.score * 10}%
                        </span>
                        <div
                          className="absolute inset-[-4px] rounded-full border-4 border-secondary/40 pointer-events-none"
                          style={{ clipPath: `polygon(0 0, 100% 0, 100% ${criticResult.score * 10}%, 0 ${criticResult.score * 10}%)` }}
                        />
                      </div>
                    </div>

                    {/* Detailed evaluation parameters */}
                    <div className="space-y-3.5">
                      <div>
                        <span className="text-[10px] font-mono text-on-surface-variant/80 uppercase block font-bold mb-1">
                          Époque Détectée
                        </span>
                        <span className="text-xs text-on-surface bg-surface-container-high px-2.5 py-1 rounded-md border border-outline-variant/20 inline-block font-medium">
                          {criticResult.analysis.eraDetected}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-on-surface-variant/80 uppercase block font-bold mb-1">
                          Recommandation Tempo
                        </span>
                        <p className="text-xs text-secondary font-mono leading-relaxed bg-secondary/5 p-2 rounded border border-secondary/20">
                          {criticResult.tempoRecommendation}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-surface rounded-xl border border-outline-variant/20">
                          <span className="text-[10px] font-mono text-red-400 uppercase block font-bold mb-1.5">
                            Éléments Manquants
                          </span>
                          <ul className="text-[11px] text-on-surface-variant/85 space-y-1">
                            {criticResult.analysis.missingElements.map((el, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-red-400 shrink-0">•</span>
                                <span>{el}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-3 bg-surface rounded-xl border border-outline-variant/20">
                          <span className="text-[10px] font-mono text-amber-400 uppercase block font-bold mb-1.5">
                            Redondances/Bruits
                          </span>
                          <ul className="text-[11px] text-on-surface-variant/85 space-y-1">
                            {criticResult.analysis.redundancies.length > 0 ? (
                              criticResult.analysis.redundancies.map((el, i) => (
                                <li key={i} className="flex items-start gap-1">
                                  <span className="text-amber-400 shrink-0">•</span>
                                  <span>{el}</span>
                                </li>
                              ))
                            ) : (
                              <li className="text-emerald-400 italic">Aucune redondance !</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Rewritten Pro Prompt compared to old */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-mono text-primary uppercase block font-bold">
                        Version Boostée (Qualité Studio)
                      </span>
                      <div className="p-3.5 bg-primary-container/10 border border-primary/30 rounded-xl relative neon-glow-pink">
                        <p className="font-mono text-xs text-on-surface select-all leading-relaxed">
                          {criticResult.enhancedPrompt}
                        </p>
                        <button
                          onClick={() => handleCopyToClipboard(criticResult.enhancedPrompt)}
                          className="absolute bottom-2 right-2 p-1.5 bg-surface hover:bg-surface-variant text-on-surface-variant hover:text-primary rounded-lg transition-all"
                          title="Copier le Prompt Boosté"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Explanation */}
                    <div className="p-3 bg-surface rounded-xl border border-outline-variant/20 text-xs text-on-surface-variant">
                      <span className="font-semibold text-secondary block mb-1">Analyse du Producteur :</span>
                      <p className="leading-relaxed">{criticResult.revampedExplanation}</p>
                    </div>

                    {/* Load to orchestrator */}
                    <button
                      onClick={() => {
                        setCompiledPrompt(criticResult.enhancedPrompt);
                        setSuggestedTitle("Remixed Critic Vibe");
                        setAiExplanations("Injecté depuis le Prompt Critic IA");
                        setActiveTab("studio");
                        setStudioSuccessMsg("Prompt boosté injecté avec succès dans le Studio !");
                        setTimeout(() => setStudioSuccessMsg(null), 3000);
                      }}
                      className="w-full py-2 bg-primary/20 hover:bg-primary text-primary hover:text-on-primary text-xs font-mono font-bold rounded-xl transition-all uppercase tracking-wider"
                    >
                      Charger dans la Console Studio
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* PROJECTS TAB (SUNO MUSIC PROJECTS) */}
          {activeTab === "projects" && (
            <motion.div
              key="projects-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <SunoProjects 
                onLoadPreset={handleLoadPresetFromMuseum}
                onToast={(msg) => {
                  setStudioSuccessMsg(msg);
                  setTimeout(() => setStudioSuccessMsg(null), 4000);
                }}
              />
            </motion.div>
          )}

          {/* 3. MUSEUM TAB (THE SOUND MUSEUM / PRESET GRID) */}
          {activeTab === "museum" && (
            <motion.div
              key="museum-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <MuseumGallery 
                onLoadPreset={handleLoadPresetFromMuseum}
                onToast={(msg) => {
                  setStudioSuccessMsg(msg);
                  setTimeout(() => setStudioSuccessMsg(null), 3000);
                }}
              />
            </motion.div>
          )}

          {/* 4. HISTORY TAB (PROJECT ORGANIZER & SAVED SESSIONS) */}
          {activeTab === "history" && (
            <motion.div
              key="history-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Header & statistics */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <h2 className="font-headline-xl text-2xl text-on-surface mb-1">
                    Historique des Compositions
                  </h2>
                  <p className="text-xs text-on-surface-variant max-w-xl leading-relaxed">
                    Retrouvez l'intégralité de vos prompts fortifiés et de vos sessions d'ingénierie musicale. Vos données sont persistées localement.
                  </p>
                </div>

                {/* Recommendation Analytics Card */}
                <div className="lg:col-span-4 bg-white border border-slate-200 shadow-sm rounded-2xl p-4 relative overflow-hidden group">
                  <div className="relative z-10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] text-secondary uppercase font-bold tracking-wider">
                        Recommandation Producer AI
                      </span>
                      <Activity className="w-4.5 h-4.5 text-secondary" />
                    </div>
                    <p className="text-xs text-on-surface leading-relaxed">
                      Vous avez utilisé l'ambiance <span className="text-primary font-bold">Retro Synth</span> 12 fois.
                    </p>
                    <div className="p-2 bg-surface rounded border border-outline-variant/15 text-[10px] text-on-surface-variant">
                      DIVERSIFIEZ VOTRE STYLE : <button onClick={() => {
                        setModuleState({ ...DEFAULT_MODULE_STATE, genres: ["Afrobeats"], era: "2020s" });
                        setActiveTab("studio");
                      }} className="text-secondary hover:underline font-bold">Essayer l'Afrobeats 2020s</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters toolbar */}
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  {/* Search input */}
                  <div className="relative w-full md:w-64 bg-surface rounded-xl border border-outline-variant/20">
                    <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher un prompt..."
                      className="bg-transparent border-none text-xs text-on-surface pl-9 pr-3 py-2.5 focus:outline-none w-full"
                    />
                  </div>

                  {/* Status filter */}
                  <select
                    value={selectedStatusFilter}
                    onChange={(e) => setSelectedStatusFilter(e.target.value)}
                    className="bg-surface border border-outline-variant/20 rounded-xl p-2.5 text-xs text-on-surface focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">Tous les statuts</option>
                    <option value="Draft">Draft</option>
                    <option value="Approved">Approved</option>
                    <option value="Mastered">Mastered</option>
                  </select>

                  {/* Project filter */}
                  <select
                    value={selectedProjectFilter}
                    onChange={(e) => setSelectedProjectFilter(e.target.value)}
                    className="bg-surface border border-outline-variant/20 rounded-xl p-2.5 text-xs text-on-surface focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">Tous les projets</option>
                    {allProjects.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Add new project manager */}
                <div className="flex gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 border-outline-variant/10 pt-3 md:pt-0">
                  <div className="relative flex-grow md:flex-grow-0">
                    <input
                      type="text"
                      value={newProjectInput}
                      onChange={(e) => setNewProjectInput(e.target.value)}
                      placeholder="Nouveau Projet..."
                      className="bg-surface border border-outline-variant/20 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none w-full md:w-40"
                    />
                  </div>
                  <button
                    onClick={handleCreateProject}
                    className="px-3 py-2 bg-secondary text-on-secondary rounded-xl text-xs font-semibold flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* History list organized by projects */}
              <div className="space-y-6">
                {filteredHistory.length === 0 ? (
                  <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-12 text-center text-on-surface-variant max-w-md mx-auto">
                    <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <h3 className="font-semibold text-sm">Aucune génération trouvée</h3>
                    <p className="text-xs mt-1">
                      Essayez de réinitialiser vos filtres ou de créer un premier prompt dans l'onglet Studio.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredHistory.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-slate-200 shadow-sm hover:border-blue-300 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 transition-all group"
                      >
                        {/* Cover Thumbnail */}
                        <div className="w-full md:w-20 h-20 rounded-xl bg-surface-container-highest overflow-hidden shrink-0 relative">
                          <img
                            src={item.imageUrl || "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80"}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Prompt Details */}
                        <div className="flex-grow min-w-0 space-y-1.5 w-full">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-sm text-on-surface truncate">
                              {item.title}
                            </h4>
                            <span className="text-[10px] text-on-surface-variant/50 font-mono">
                              • {item.createdAt}
                            </span>
                            <span className="text-[10px] font-mono font-bold uppercase text-secondary border border-secondary/20 bg-secondary/5 px-2 py-0.5 rounded-full">
                              {item.project}
                            </span>
                          </div>

                          <div className="bg-surface p-2.5 rounded-xl border border-outline-variant/15 font-mono text-[11px] text-on-surface-variant/90 leading-relaxed max-h-16 overflow-y-auto select-all">
                            {item.strongPrompt}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            {/* Tags list */}
                            <div className="flex flex-wrap gap-1">
                              {item.tags.map((tag, i) => (
                                <span
                                  key={i}
                                  className="px-1.5 py-0.5 bg-surface-container rounded text-[9px] font-mono font-bold text-on-surface-variant"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            {/* Status changer */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-mono text-on-surface-variant">Statut :</span>
                              {["Draft", "Approved", "Mastered"].map((s) => (
                                <button
                                  key={s}
                                  onClick={() => handleUpdateStatus(item.id, s as any)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                                    item.status === s
                                      ? s === "Mastered"
                                        ? "bg-primary text-on-primary"
                                        : s === "Approved"
                                        ? "bg-secondary text-on-secondary"
                                        : "bg-surface-container-high text-on-surface"
                                      : "bg-surface text-on-surface-variant/50 hover:text-on-surface"
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Row Actions */}
                        <div className="flex md:flex-col items-center gap-2 justify-end shrink-0 w-full md:w-auto md:border-l border-outline-variant/20 md:pl-4">
                          <button
                            onClick={() => {
                              setCompiledPrompt(item.strongPrompt);
                              setSuggestedTitle(item.title);
                              setAiExplanations(`Restauré depuis l'historique du projet : ${item.project}`);
                              setActiveTab("studio");
                            }}
                            className="p-2 hover:bg-primary-container/20 hover:text-primary rounded-xl text-on-surface-variant transition-colors"
                            title="Ouvrir dans le Studio"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleCopyToClipboard(item.strongPrompt)}
                            className="p-2 hover:bg-secondary/20 hover:text-secondary rounded-xl text-on-surface-variant transition-colors"
                            title="Copier le Prompt"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteHistoryItem(item.id)}
                            className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-xl text-on-surface-variant transition-colors"
                            title="Supprimer de l'Historique"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CSV / JSON Exports (Footer mock) */}
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Info className="w-4.5 h-4.5 text-secondary shrink-0" />
                  <span>Version Studio / Label : Exportez votre base de données de prompts pour vos archives.</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
                      const dlAnchorElem = document.createElement("a");
                      dlAnchorElem.setAttribute("href", dataStr);
                      dlAnchorElem.setAttribute("download", "sps_prompt_library.json");
                      dlAnchorElem.click();
                      setStudioSuccessMsg("Exportation du fichier JSON d'archives réussie !");
                      setTimeout(() => setStudioSuccessMsg(null), 3000);
                    }}
                    className="px-3.5 py-1.5 bg-surface-container-high hover:bg-surface-variant text-on-surface rounded-xl font-mono text-[11px] font-semibold transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-secondary" />
                    <span>EXPORT JSON</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER METADATA */}
      <footer className="mt-auto py-6 bg-slate-900 border-t border-slate-800 text-center text-xs text-slate-400 font-mono">
        <p>© 2026 Suno Prompt Studio (SPS) • Standard d'industrie pour l'IA Musicale</p>
        <p className="text-[10px] mt-1 text-slate-500">Fait avec amour en format full-stack sécurisé</p>
      </footer>
    </div>
  );
}
