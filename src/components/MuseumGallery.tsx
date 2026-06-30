import React, { useState, useEffect, useRef } from "react";
import { 
  Search, SlidersHorizontal, Play, Pause, Heart, Copy, Download, 
  Plus, Sparkles, Filter, ChevronDown, RefreshCw, Trash2, FolderPlus, 
  Folder, Share2, Volume2, Music, Check, ArrowUpDown, Info, FileJson, 
  FileText, ExternalLink, Moon, Sun, Clock
} from "lucide-react";
import { ExtendedVibePreset, MUSEUM_EXTENDED_PRESETS } from "../data/museumPresets";
import { PromptModuleState } from "../types";

// Supported Genres, Emotions, and Eras
const GENRES = ["Symphonic", "Drum and Bass", "Jazz", "Electronic", "Boom Bap", "Synthpop", "Funk", "Lo-fi", "Afrobeats", "Acoustic Folk"];
const EMOTIONS = ["Epic", "Chill", "Dark", "Uplifting Joy", "Melancholic Longing", "Sensual & Dark", "Energetic Hype", "Nostalgic Solitude"];
const ERAS = ["1920s", "1950s", "1970s", "1980s", "1990s", "2000s", "2020s"];

interface MuseumGalleryProps {
  onLoadPreset: (config: Partial<PromptModuleState>, promptText: string) => void;
  onToast: (message: string) => void;
}

export default function MuseumGallery({ onLoadPreset, onToast }: MuseumGalleryProps) {
  // Database & LocalStorage State
  const [presets, setPresets] = useState<ExtendedVibePreset[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [collections, setCollections] = useState<{ id: string; name: string; presetIds: string[] }[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>("all"); // "all", "favs", or collectionId

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedEras, setSelectedEras] = useState<string[]>([]);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [bpmRange, setBpmRange] = useState({ min: 60, max: 200 });
  const [minCriticScore, setMinCriticScore] = useState(0);
  const [sortBy, setSortBy] = useState<"relevance" | "popularity" | "score" | "date" | "bpmAsc" | "bpmDesc">("relevance");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // UI state
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isNewCollectionModalOpen, setIsNewCollectionModalOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  
  // Create / Edit Preset Form State
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formPrompt, setFormPrompt] = useState("");
  const [formGenre, setFormGenre] = useState("Electronic");
  const [formBpm, setFormBpm] = useState(120);
  const [formEra, setFormEra] = useState("2020s");
  const [formEmotion, setFormEmotion] = useState("Energetic Hype");
  const [formInstruments, setFormInstruments] = useState<string[]>([]);
  const [isCriticRunning, setIsCriticRunning] = useState(false);
  const [criticResultScore, setCriticResultScore] = useState<number | null>(null);
  const [criticFeedback, setCriticFeedback] = useState("");

  // Speech Synthesis & Rhythm State
  const [playingPresetId, setPlayingPresetId] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState<number>(-1);
  const [isMetronomeEnabled, setIsMetronomeEnabled] = useState(true);
  const [isAmbientPadEnabled, setIsAmbientPadEnabled] = useState(true);
  const [metronomeTick, setMetronomeTick] = useState(false); // Alternates to blink metronome dot

  // Refs for audio synthesizers
  const audioContextRef = useRef<AudioContext | null>(null);
  const synthIntervalRef = useRef<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Multi-selection export state
  const [selectedPresetIds, setSelectedPresetIds] = useState<string[]>([]);

  // Auto-suggestion helper
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);

  // Initialize Library Data
  useEffect(() => {
    // Load presets
    const savedPresets = localStorage.getItem("sps_museum_presets");
    if (savedPresets) {
      setPresets(JSON.parse(savedPresets));
    } else {
      localStorage.setItem("sps_museum_presets", JSON.stringify(MUSEUM_EXTENDED_PRESETS));
      setPresets(MUSEUM_EXTENDED_PRESETS);
    }

    // Load favorites
    const savedFavs = localStorage.getItem("sps_museum_favorites");
    if (savedFavs) {
      setFavorites(JSON.parse(savedFavs));
    }

    // Load collections
    const savedCollections = localStorage.getItem("sps_museum_collections");
    if (savedCollections) {
      setCollections(JSON.parse(savedCollections));
    } else {
      const defaultCollections = [
        { id: "col-1", name: "Projet Album 1984", presetIds: ["preset-1"] },
        { id: "col-2", name: "Ambiances Café Pluvieux", presetIds: ["preset-3"] }
      ];
      localStorage.setItem("sps_museum_collections", JSON.stringify(defaultCollections));
      setCollections(defaultCollections);
    }

    // Setup speech voices
    const loadVoices = () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices.filter(v => v.lang.includes("fr") || v.lang.includes("en")));
      }
    };
    loadVoices();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      stopTTS();
    };
  }, []);

  // Update suggestions when typing search query
  useEffect(() => {
    if (!searchQuery) {
      setSearchSuggestions([]);
      return;
    }
    const query = searchQuery.toLowerCase();
    const suggestionsSet = new Set<string>();

    presets.forEach(p => {
      if (p.title.toLowerCase().includes(query)) suggestionsSet.add(p.title);
      if (p.genre.toLowerCase().includes(query)) suggestionsSet.add(p.genre);
      p.tags.forEach(t => {
        if (t.toLowerCase().includes(query)) suggestionsSet.add(`#${t}`);
      });
    });

    setSearchSuggestions(Array.from(suggestionsSet).slice(0, 5));
  }, [searchQuery, presets]);

  // Persist State Changes
  const savePresetsToStorage = (updated: ExtendedVibePreset[]) => {
    localStorage.setItem("sps_museum_presets", JSON.stringify(updated));
    setPresets(updated);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter(fav => fav !== id);
      onToast("Retiré des favoris");
    } else {
      updated = [...favorites, id];
      onToast("Ajouté aux favoris !");
    }
    setFavorites(updated);
    localStorage.setItem("sps_museum_favorites", JSON.stringify(updated));
  };

  const createCollection = (name: string) => {
    if (!name.trim()) return;
    const newCol = {
      id: `col-${Date.now()}`,
      name: name.trim(),
      presetIds: []
    };
    const updated = [...collections, newCol];
    setCollections(updated);
    localStorage.setItem("sps_museum_collections", JSON.stringify(updated));
    onToast(`Collection "${name}" créée !`);
    setNewCollectionName("");
    setIsNewCollectionModalOpen(false);
  };

  const addPresetToCollection = (presetId: string, colId: string) => {
    const updated = collections.map(col => {
      if (col.id === colId) {
        if (col.presetIds.includes(presetId)) return col;
        return { ...col, presetIds: [...col.presetIds, presetId] };
      }
      return col;
    });
    setCollections(updated);
    localStorage.setItem("sps_museum_collections", JSON.stringify(updated));
    const targetCol = collections.find(c => c.id === colId);
    onToast(`Ajouté à la collection: ${targetCol?.name}`);
  };

  const removePresetFromCollection = (presetId: string, colId: string) => {
    const updated = collections.map(col => {
      if (col.id === colId) {
        return { ...col, presetIds: col.presetIds.filter(id => id !== presetId) };
      }
      return col;
    });
    setCollections(updated);
    localStorage.setItem("sps_museum_collections", JSON.stringify(updated));
    onToast(`Retiré de la collection`);
  };

  const deleteCollection = (colId: string) => {
    const updated = collections.filter(col => col.id !== colId);
    setCollections(updated);
    localStorage.setItem("sps_museum_collections", JSON.stringify(updated));
    setSelectedCollectionId("all");
    onToast("Collection supprimée");
  };

  // Metronome and Synthesizer sound generator using Web Audio API
  const startRhythmAudio = (bpm: number) => {
    if (typeof window === "undefined") return;

    // Stop existing rhythmic sound loop
    if (synthIntervalRef.current) {
      window.clearInterval(synthIntervalRef.current);
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      // 1. Play background drone / pad chord immediately if enabled
      if (isAmbientPadEnabled) {
        // Soft analog pad synthesiser using lowpass filtered sawtooth oscillators
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filterNode = ctx.createBiquadFilter();

        osc1.type = "sawtooth";
        // Root frequency (A2 approx 110Hz or low pad)
        osc1.frequency.value = 110; 
        
        osc2.type = "sawtooth";
        // Perfect fifth or major third chord note (E3 approx 165Hz)
        osc2.frequency.value = 165; 

        filterNode.type = "lowpass";
        filterNode.frequency.value = 400; // soft warm tone
        filterNode.Q.value = 1.0;

        // Slow build envelope
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.5);

        osc1.connect(filterNode);
        osc2.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();
      }

      // 2. Schedule metronome click beat
      const intervalMs = (60 / bpm) * 1000;
      let nextBeatTime = ctx.currentTime;

      const scheduleBeat = () => {
        // Toggle light beat state for visual indicator
        setMetronomeTick(prev => !prev);

        if (isMetronomeEnabled) {
          // Play metronome click
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = "triangle";
          // High accent click or standard click
          osc.frequency.setValueAtTime(800, ctx.currentTime);
          
          gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

          osc.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          osc.start();
          osc.stop(ctx.currentTime + 0.06);
        }
      };

      // Interval loop for metronome sync
      synthIntervalRef.current = window.setInterval(scheduleBeat, intervalMs);

    } catch (e) {
      console.warn("AudioContext non supporté ou bloqué par le navigateur", e);
    }
  };

  const stopTTS = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (synthIntervalRef.current) {
      window.clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setPlayingPresetId(null);
    setCurrentWordIndex(-1);
  };

  const playTTS = (preset: ExtendedVibePreset) => {
    if (playingPresetId === preset.id) {
      stopTTS();
      return;
    }

    stopTTS();
    setPlayingPresetId(preset.id);

    if (typeof window === "undefined" || !window.speechSynthesis) {
      onToast("Speech synthesis non supporté.");
      return;
    }

    // Split text into words to track character index and light up the current word
    const words = preset.prompt.split(/\s+/);
    
    // Create synthesis object
    const textToRead = preset.prompt;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utteranceRef.current = utterance;
    
    utterance.lang = "en-US"; // suno prompts are generally in English
    utterance.rate = speechRate;

    // Apply voice setting if selected
    if (selectedVoice) {
      const voiceObj = availableVoices.find(v => v.name === selectedVoice);
      if (voiceObj) utterance.voice = voiceObj;
    }

    // Track speaking boundaries
    utterance.onboundary = (event) => {
      if (event.name === "word") {
        const charIndex = event.charIndex;
        // Map charIndex to word index
        const precedingText = textToRead.substring(0, charIndex);
        const precedingWords = precedingText.trim().split(/\s+/);
        const wordIdx = precedingText.trim() === "" ? 0 : precedingWords.length;
        setCurrentWordIndex(wordIdx);
      }
    };

    utterance.onend = () => {
      stopTTS();
    };

    utterance.onerror = () => {
      stopTTS();
    };

    // Play Metronome and backing Synth Pad synchronised on BPM
    startRhythmAudio(preset.bpm);

    window.speechSynthesis.speak(utterance);
    onToast(`Lecture de cadence: ${preset.bpm} BPM`);
  };

  // Auto-fill Orchestrator console state
  const handleLoadPresetToStudio = (preset: ExtendedVibePreset) => {
    // Inject preset details into the orchestrator console
    onLoadPreset(preset.config, preset.prompt);
    onToast(`🚀 Preset "${preset.title}" injecté dans la Console de Direction !`);
  };

  // Clone Preset to create variations
  const handleDuplicatePreset = (preset: ExtendedVibePreset) => {
    const duplicate: ExtendedVibePreset = {
      ...preset,
      id: `preset-copy-${Date.now()}`,
      title: `${preset.title} (Variation)`,
      createdAt: new Date().toISOString(),
      author: "Moi",
      popularity: 30, // fresh variation
    };
    const updated = [duplicate, ...presets];
    savePresetsToStorage(updated);
    onToast("Variation dupliquée et sauvegardée !");
  };

  // Run Local Prompt Critic on user preset before saving
  const handleRunCriticOnForm = () => {
    if (!formPrompt.trim()) {
      onToast("Veuillez saisir un prompt à évaluer");
      return;
    }

    setIsCriticRunning(true);
    
    setTimeout(() => {
      // Calculate a highly realistic prompt quality score based on guidelines
      let score = 5.0;
      let reasons: string[] = [];

      // Check BPM
      if (formPrompt.toLowerCase().includes("bpm")) {
        score += 1.5;
        reasons.push("+1.5 Spécification du tempo (BPM) détectée.");
      } else if (formBpm !== 120) {
        score += 1.0;
        reasons.push("+1.0 BPM paramétré de façon personnalisée.");
      }
      
      // Check for instruments
      const instrumentCount = formInstruments.length;
      if (instrumentCount >= 2) {
        score += 2.0;
        reasons.push(`+2.0 Richesse instrumentale (${instrumentCount} instruments déclarés).`);
      } else if (instrumentCount === 1) {
        score += 1.0;
        reasons.push("+1.0 Présence d'un instrument de lead.");
      }

      // Check textures or post production
      if (formPrompt.toLowerCase().includes("reverb") || formPrompt.toLowerCase().includes("vinyl") || formPrompt.toLowerCase().includes("tape") || formPrompt.toLowerCase().includes("filter")) {
        score += 1.5;
        reasons.push("+1.5 Textures de production et filtres acoustiques présents.");
      }

      // Era
      if (formPrompt.toLowerCase().includes(formEra.toLowerCase())) {
        score += 1.0;
        reasons.push(`+1.0 Cohérence de l'époque (${formEra}) insérée.`);
      }

      // Max score is 10
      const finalScore = parseFloat(Math.min(10.0, score).toFixed(1));
      setCriticResultScore(finalScore);
      setCriticFeedback(
        `Score : ${finalScore}/10.\nAnalyse :\n${reasons.join("\n")}\nConseil : Pour atteindre 10/10, décrivez précisément le placement vocal ou ajoutez un effet d'ambiance sonore arrière-plan (ex: distant chatter).`
      );
      setIsCriticRunning(false);
      onToast("Évaluation complétée !");
    }, 1500);
  };

  // Add Custom Preset to Library
  const handleSaveCustomPreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formPrompt.trim()) {
      onToast("Titre et Prompt sont requis !");
      return;
    }

    // Curated high quality abstract art image category based on genre
    const abstractCovers: Record<string, string> = {
      Symphonic: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&auto=format&fit=crop&q=80",
      "Drum and Bass": "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80",
      Jazz: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80",
      Electronic: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
      "Boom Bap": "https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=400&auto=format&fit=crop&q=80",
      Synthpop: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&auto=format&fit=crop&q=80",
      Funk: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80",
      "Lo-fi": "https://images.unsplash.com/photo-1515002246390-7bf7e8f87b54?w=400&auto=format&fit=crop&q=80",
      Afrobeats: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80",
      "Acoustic Folk": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80"
    };

    const newPreset: ExtendedVibePreset = {
      id: `custom-preset-${Date.now()}`,
      title: formTitle,
      description: formDesc || `Un prompt sur-mesure de style ${formGenre}`,
      prompt: formPrompt,
      imageUrl: abstractCovers[formGenre] || "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80",
      tags: [formGenre.toUpperCase(), formEra, formEmotion.toUpperCase().replace(/\s+/g, "_")],
      genre: formGenre,
      bpm: formBpm,
      era: formEra,
      emotion: formEmotion,
      instruments: formInstruments,
      criticScore: criticResultScore || 8.0,
      popularity: 50,
      createdAt: new Date().toISOString(),
      author: "Moi",
      config: {
        era: formEra,
        genres: [formGenre],
        instruments: formInstruments,
        bpm: formBpm,
        vocalEmotion: formEmotion,
      }
    };

    const updated = [newPreset, ...presets];
    savePresetsToStorage(updated);
    
    // Cleanup Form state
    setFormTitle("");
    setFormDesc("");
    setFormPrompt("");
    setFormInstruments([]);
    setCriticResultScore(null);
    setCriticFeedback("");
    setIsCreateModalOpen(false);
    onToast("Nouveau preset créé avec succès !");
  };

  const deletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Voulez-vous vraiment supprimer ce preset de votre bibliothèque ?")) {
      const updated = presets.filter(p => p.id !== id);
      savePresetsToStorage(updated);
      onToast("Preset supprimé");
    }
  };

  // EXPORT FUNCTIONS
  const handleExportSingle = (preset: ExtendedVibePreset, format: "json" | "markdown" | "txt") => {
    let content = "";
    let mimeType = "text/plain";
    let filename = `${preset.title.toLowerCase().replace(/\s+/g, "-")}`;

    if (format === "json") {
      content = JSON.stringify(preset, null, 2);
      mimeType = "application/json";
      filename += ".json";
    } else if (format === "markdown") {
      content = `# Prompt Studio Preset: ${preset.title}\n\n` +
                `> **Auteur:** ${preset.author}\n` +
                `> **Date:** ${new Date(preset.createdAt).toLocaleDateString()}\n` +
                `> **Genre:** ${preset.genre} | **BPM:** ${preset.bpm} | **Score Critic:** ${preset.criticScore}/10\n\n` +
                `## Description\n${preset.description}\n\n` +
                `## Prompt Suno\n\`\`\`\n${preset.prompt}\n\`\`\`\n\n` +
                `## Tags\n${preset.tags.map(t => `#${t}`).join(" ")}\n`;
      mimeType = "text/markdown";
      filename += ".md";
    } else {
      content = `Title: ${preset.title}\nPrompt: ${preset.prompt}\nBPM: ${preset.bpm}\nGenre: ${preset.genre}\nDescription: ${preset.description}`;
      filename += ".txt";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    onToast(`Exporté au format ${format.toUpperCase()}`);
  };

  // Copy Prompt directly to clipboard
  const handleCopyPromptText = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    onToast("Prompt copié dans le presse-papier !");
  };

  // Bulk Exports
  const handleBulkExport = (format: "json" | "csv") => {
    const listToExport = selectedPresetIds.length > 0 
      ? presets.filter(p => selectedPresetIds.includes(p.id))
      : filteredPresets;

    if (listToExport.length === 0) {
      onToast("Aucun preset à exporter !");
      return;
    }

    let content = "";
    let filename = `sps-bulk-export-${Date.now()}`;
    let mimeType = "";

    if (format === "json") {
      content = JSON.stringify(listToExport, null, 2);
      mimeType = "application/json";
      filename += ".json";
    } else {
      // CSV
      const headers = ["ID", "Titre", "Auteur", "Genre", "BPM", "Score Critic", "Prompt"];
      const rows = listToExport.map(p => [
        p.id,
        `"${p.title.replace(/"/g, '""')}"`,
        p.author,
        p.genre,
        p.bpm,
        p.criticScore,
        `"${p.prompt.replace(/"/g, '""')}"`
      ]);
      content = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      mimeType = "text/csv";
      filename += ".csv";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    onToast(`${listToExport.length} presets exportés en lot !`);
  };

  // Selection toggle
  const togglePresetSelection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedPresetIds(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedPresetIds.length === filteredPresets.length) {
      setSelectedPresetIds([]);
    } else {
      setSelectedPresetIds(filteredPresets.map(p => p.id));
    }
  };

  // FILTERING LOGIC
  const filteredPresets = presets.filter((preset) => {
    // 1. Collection/Favorite Filter
    if (selectedCollectionId === "favs") {
      if (!favorites.includes(preset.id)) return false;
    } else if (selectedCollectionId !== "all") {
      const activeCol = collections.find(c => c.id === selectedCollectionId);
      if (!activeCol || !activeCol.presetIds.includes(preset.id)) return false;
    }

    // 2. Text Search
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchesTitle = preset.title.toLowerCase().includes(query);
      const matchesDesc = preset.description.toLowerCase().includes(query);
      const matchesPrompt = preset.prompt.toLowerCase().includes(query);
      const matchesGenre = preset.genre.toLowerCase().includes(query);
      const matchesTags = preset.tags.some(t => t.toLowerCase().includes(query));
      if (!matchesTitle && !matchesDesc && !matchesPrompt && !matchesGenre && !matchesTags) {
        return false;
      }
    }

    // 3. Genres filter (multi-selection)
    if (selectedGenres.length > 0 && !selectedGenres.includes(preset.genre)) {
      return false;
    }

    // 4. Eras filter
    if (selectedEras.length > 0 && !selectedEras.includes(preset.era)) {
      return false;
    }

    // 5. Emotions filter
    if (selectedEmotions.length > 0 && !selectedEmotions.includes(preset.emotion)) {
      return false;
    }

    // 6. BPM slider range
    if (preset.bpm < bpmRange.min || preset.bpm > bpmRange.max) {
      return false;
    }

    // 7. Critic Score minimum
    if (preset.criticScore < minCriticScore) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    // SORTING LOGIC
    if (sortBy === "popularity") {
      return b.popularity - a.popularity;
    }
    if (sortBy === "score") {
      return b.criticScore - a.criticScore;
    }
    if (sortBy === "date") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "bpmAsc") {
      return a.bpm - b.bpm;
    }
    if (sortBy === "bpmDesc") {
      return b.bpm - a.bpm;
    }
    // relevance / default
    return b.popularity + b.criticScore * 5 - (a.popularity + a.criticScore * 5);
  });

  return (
    <div className={`p-1 flex flex-col space-y-6 ${isDarkMode ? "bg-slate-900 text-slate-100 dark" : "bg-slate-50 text-slate-900"}`}>
      
      {/* 1. SECTION HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Music className="text-indigo-600 w-8 h-8" /> Musée du Son
            </h1>
            <span className="text-xs font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-full font-bold">
              {filteredPresets.length} Presets Actifs
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-sans">
            Bibliothèque d'orchestrations de prompts validés par IA. Écoutez, étudiez la cadence et injectez-les directement en console.
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2 self-stretch md:self-auto">
          {/* Light/Dark Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:hover:bg-slate-700 transition-colors"
            title="Basculer le thème visuel"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* New Custom Preset */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-sm shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Nouveau Preset
          </button>
        </div>
      </div>

      {/* 2. COLLECTION SELECTOR RAIL & EXPORTS */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        
        {/* Collections Tab Rail */}
        <div className="flex flex-wrap items-center gap-1.5 w-full xl:w-auto">
          <button
            onClick={() => setSelectedCollectionId("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              selectedCollectionId === "all"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <Folder className="w-3.5 h-3.5" /> Tout parcourir
          </button>
          
          <button
            onClick={() => setSelectedCollectionId("favs")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              selectedCollectionId === "favs"
                ? "bg-rose-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" /> Favoris ({favorites.length})
          </button>

          <span className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1 hidden sm:inline" />

          {/* Render User Collections */}
          {collections.map(col => (
            <div key={col.id} className="flex items-center gap-1 group">
              <button
                onClick={() => setSelectedCollectionId(col.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  selectedCollectionId === col.id
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}
              >
                <Folder className="w-3.5 h-3.5 text-amber-500" /> {col.name} ({col.presetIds.length})
              </button>
              {selectedCollectionId === col.id && (
                <button
                  onClick={() => deleteCollection(col.id)}
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded"
                  title="Supprimer la collection"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}

          <button
            onClick={() => setIsNewCollectionModalOpen(true)}
            className="px-2.5 py-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 rounded-lg text-xs font-medium flex items-center gap-1"
          >
            <FolderPlus className="w-3.5 h-3.5" /> Nouvelle Dossier
          </button>
        </div>

        {/* Batch Export Options */}
        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto xl:justify-end border-t xl:border-t-0 pt-3 xl:pt-0 border-slate-100 dark:border-slate-700">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-2 font-mono">
            {selectedPresetIds.length > 0 ? `${selectedPresetIds.length} sélectionné(s)` : "Tous filtrés"}
          </span>
          <button
            onClick={() => handleBulkExport("json")}
            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-1.5"
          >
            <FileJson className="w-3.5 h-3.5 text-amber-500" /> Export JSON
          </button>
          <button
            onClick={() => handleBulkExport("csv")}
            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-green-500" /> Export CSV
          </button>
          {selectedPresetIds.length > 0 && (
            <button
              onClick={() => setSelectedPresetIds([])}
              className="text-xs text-slate-500 hover:text-slate-900 underline ml-1"
            >
              Effacer la sélection
            </button>
          )}
        </div>
      </div>

      {/* 3. SEARCH & INTELLIGENT FILTERS PANEL */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        
        {/* Main Search Row */}
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Text Input with auto-suggestions list */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par prompt, instrument, genre, tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            
            {/* Auto Suggestions dropdown */}
            {searchSuggestions.length > 0 && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg">
                {searchSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSearchQuery(suggestion.startsWith("#") ? suggestion.slice(1) : suggestion);
                      setSearchSuggestions([]);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-300 font-mono transition-colors"
                  >
                    🔍 {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick sorting Selector */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="relevance">Pertinence Studio</option>
              <option value="popularity">Popularité croissante</option>
              <option value="score">Score Prompt Critic</option>
              <option value="date">Plus récent au plus ancien</option>
              <option value="bpmAsc">BPM croissant</option>
              <option value="bpmDesc">BPM décroissant</option>
            </select>

            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-lg text-xs font-semibold transition-all ${
                showAdvancedFilters || selectedGenres.length > 0 || selectedEras.length > 0 || selectedEmotions.length > 0 || bpmRange.min !== 60 || bpmRange.max !== 200 || minCriticScore > 0
                  ? "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-800 dark:text-indigo-300"
                  : "bg-slate-50 border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-100"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtres {showAdvancedFilters ? "Masquer" : "Avancés"}</span>
            </button>
          </div>
        </div>

        {/* Advanced Filters Expandable Cabinet */}
        {showAdvancedFilters && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            
            {/* Genre Multi-select Chips */}
            <div className="space-y-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Genres dominants</span>
              <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                {GENRES.map((g) => {
                  const isActive = selectedGenres.includes(g);
                  return (
                    <button
                      key={g}
                      onClick={() => setSelectedGenres(prev => 
                        isActive ? prev.filter(item => item !== g) : [...prev, g]
                      )}
                      className={`px-2 py-1 rounded font-medium transition-all ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 hover:bg-slate-200"
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
              {selectedGenres.length > 0 && (
                <button onClick={() => setSelectedGenres([])} className="text-[10px] text-indigo-500 hover:underline">
                  Effacer genres ({selectedGenres.length})
                </button>
              )}
            </div>

            {/* Eras Multi-select Chips */}
            <div className="space-y-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Époque & Décennie</span>
              <div className="flex flex-wrap gap-1.5">
                {ERAS.map((era) => {
                  const isActive = selectedEras.includes(era);
                  return (
                    <button
                      key={era}
                      onClick={() => setSelectedEras(prev => 
                        isActive ? prev.filter(item => item !== era) : [...prev, era]
                      )}
                      className={`px-2.5 py-1 rounded font-medium transition-all ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 hover:bg-slate-200"
                      }`}
                    >
                      {era}
                    </button>
                  );
                })}
              </div>
              {selectedEras.length > 0 && (
                <button onClick={() => setSelectedEras([])} className="text-[10px] text-indigo-500 hover:underline">
                  Effacer époques ({selectedEras.length})
                </button>
              )}
            </div>

            {/* Emotions select */}
            <div className="space-y-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Émotion & Énergie</span>
              <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                {EMOTIONS.map((emo) => {
                  const isActive = selectedEmotions.includes(emo);
                  return (
                    <button
                      key={emo}
                      onClick={() => setSelectedEmotions(prev => 
                        isActive ? prev.filter(item => item !== emo) : [...prev, emo]
                      )}
                      className={`px-2 py-1 rounded font-medium transition-all ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 hover:bg-slate-200"
                      }`}
                    >
                      {emo}
                    </button>
                  );
                })}
              </div>
              {selectedEmotions.length > 0 && (
                <button onClick={() => setSelectedEmotions([])} className="text-[10px] text-indigo-500 hover:underline">
                  Effacer émotions ({selectedEmotions.length})
                </button>
              )}
            </div>

            {/* Sliders BPM and Critic Score */}
            <div className="space-y-4">
              {/* BPM range */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Tempo: {bpmRange.min} - {bpmRange.max} BPM</span>
                  {(bpmRange.min !== 60 || bpmRange.max !== 200) && (
                    <button onClick={() => setBpmRange({ min: 60, max: 200 })} className="text-[10px] text-indigo-500 hover:underline">
                      Reset
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="60"
                    max="140"
                    value={bpmRange.min}
                    onChange={(e) => setBpmRange(prev => ({ ...prev, min: parseInt(e.target.value) }))}
                    className="w-full accent-indigo-600"
                  />
                  <input
                    type="range"
                    min="140"
                    max="200"
                    value={bpmRange.max}
                    onChange={(e) => setBpmRange(prev => ({ ...prev, max: parseInt(e.target.value) }))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>

              {/* Critic Score Filter */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Note Prompt Critic min: {minCriticScore > 0 ? `${minCriticScore}+` : "Toutes"}</span>
                  {minCriticScore > 0 && (
                    <button onClick={() => setMinCriticScore(0)} className="text-[10px] text-indigo-500 hover:underline">
                      Reset
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  {[0, 7.5, 8.5, 9.2].map((score) => (
                    <button
                      key={score}
                      onClick={() => setMinCriticScore(score)}
                      className={`flex-1 py-1 rounded text-center border transition-all ${
                        minCriticScore === score
                          ? "bg-indigo-600 border-indigo-600 text-white font-bold"
                          : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      {score === 0 ? "Tous" : `${score}+`}
                    </button>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}
      </div>

      {/* 4. MAIN GALLERY LIST GRID */}
      {filteredPresets.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center text-slate-500 dark:text-slate-400">
          <SlidersHorizontal className="w-12 h-12 mx-auto mb-4 opacity-40 text-slate-400" />
          <h3 className="text-base font-bold text-slate-800 dark:text-white">Aucun preset ne correspond aux filtres</h3>
          <p className="text-xs mt-1 text-slate-400 max-w-md mx-auto">
            Ajustez votre recherche textuelle ou désactivez quelques critères avancés dans le panneau de configuration.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedGenres([]);
              setSelectedEras([]);
              setSelectedEmotions([]);
              setBpmRange({ min: 60, max: 200 });
              setMinCriticScore(0);
            }}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
          >
            Réinitialiser tous les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPresets.map((preset) => {
            const isPlaying = playingPresetId === preset.id;
            const isSelected = selectedPresetIds.includes(preset.id);

            return (
              <div
                key={preset.id}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-xl shadow-sm hover:shadow-md transition-all group overflow-hidden flex flex-col justify-between"
              >
                {/* Card Header Media area */}
                <div className="relative h-44 shrink-0 bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  <img
                    src={preset.imageUrl}
                    alt={preset.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Glassmorphic overlay with dynamic tags / score */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                    <span className="px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-semibold uppercase tracking-wider font-mono">
                      {preset.genre}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-600/90 text-white text-[9px] font-mono font-bold flex items-center gap-0.5">
                      ★ {preset.criticScore}/10 Critic
                    </span>
                  </div>

                  {/* Multi-selection Checkbox */}
                  <button
                    onClick={(e) => togglePresetSelection(preset.id, e)}
                    className={`absolute top-2 right-2 p-1.5 rounded-lg border backdrop-blur-md transition-all z-10 ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "bg-white/75 dark:bg-slate-800/75 border-slate-200 dark:border-slate-600 text-slate-500"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  {/* Hover Floating Actions inside cover overlay */}
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-10">
                    
                    {/* TTS Cadence Player */}
                    <button
                      onClick={() => playTTS(preset)}
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        isPlaying 
                          ? "bg-red-600 text-white animate-pulse" 
                          : "bg-indigo-600 hover:bg-indigo-700 text-white"
                      }`}
                      title={isPlaying ? "Arrêter l'audition de cadence" : "Auditionner la cadence"}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>

                    {/* Injection button */}
                    <button
                      onClick={() => handleLoadPresetToStudio(preset)}
                      className="w-10 h-10 rounded-full bg-white text-indigo-600 hover:bg-slate-100 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
                      title="Injecter dans la console"
                    >
                      <Sparkles className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>

                {/* Card Content body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  
                  {/* Text Title & Sub-text */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {preset.title}
                      </h3>
                      {/* Favorite Button */}
                      <button
                        onClick={(e) => toggleFavorite(preset.id, e)}
                        className={`text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 ${
                          favorites.includes(preset.id) ? "text-rose-600" : ""
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${favorites.includes(preset.id) ? "fill-current" : ""}`} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {preset.description}
                    </p>
                  </div>

                  {/* Synchronised word highlighting prompt bubble if playing, or standard prompt preview */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-lg">
                    {isPlaying && currentWordIndex !== -1 ? (
                      <div className="font-mono text-xs text-slate-600 dark:text-slate-300 max-h-[60px] overflow-y-auto leading-relaxed">
                        {preset.prompt.split(/\s+/).map((word, wordIdx) => {
                          const isWordCurrent = wordIdx === currentWordIndex;
                          return (
                            <span
                              key={wordIdx}
                              className={`mr-1 px-1 py-0.5 rounded transition-all inline-block ${
                                isWordCurrent
                                  ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-extrabold shadow-sm"
                                  : "opacity-60"
                              }`}
                            >
                              {word}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="font-mono text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {preset.prompt}
                      </p>
                    )}
                  </div>

                  {/* Metadata Chips Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-700 p-1.5 rounded-lg font-mono">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{preset.bpm} BPM ({preset.era})</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-700 p-1.5 rounded-lg truncate" title={preset.emotion}>
                      <Volume2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate">{preset.emotion}</span>
                    </div>
                  </div>

                  {/* List of instruments snippet */}
                  <div className="flex flex-wrap gap-1.5">
                    {preset.instruments.map((ins, idx) => (
                      <span key={idx} className="text-[9px] font-mono bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded">
                        🎸 {ins.split(" ").slice(0, 2).join(" ")}
                      </span>
                    ))}
                  </div>

                  {/* Active Metronome Pulse Line */}
                  {isPlaying && (
                    <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-2 rounded-lg text-[10px] text-indigo-700 dark:text-indigo-300">
                      <div className="flex items-center gap-1.5 font-mono">
                        <span className={`w-2.5 h-2.5 rounded-full transition-all duration-75 ${
                          metronomeTick ? "bg-indigo-600 scale-125 shadow" : "bg-indigo-300"
                        }`} />
                        <span>Métronome Actif • {preset.bpm} BPM</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsMetronomeEnabled(!isMetronomeEnabled)}
                          className={`px-1.5 py-0.5 rounded border ${isMetronomeEnabled ? "bg-indigo-600 text-white border-indigo-600" : "bg-transparent text-indigo-600 border-indigo-200"}`}
                        >
                          Clic
                        </button>
                        <button
                          onClick={() => setIsAmbientPadEnabled(!isAmbientPadEnabled)}
                          className={`px-1.5 py-0.5 rounded border ${isAmbientPadEnabled ? "bg-indigo-600 text-white border-indigo-600" : "bg-transparent text-indigo-600 border-indigo-200"}`}
                        >
                          Pad Chords
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* Card Footer Actions Row */}
                <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center gap-3">
                  <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                    <span>Par: {preset.author}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Copy Prompt */}
                    <button
                      onClick={(e) => handleCopyPromptText(preset.prompt, e)}
                      className="p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:text-indigo-600 dark:hover:text-indigo-400 text-slate-500 shrink-0"
                      title="Copier le prompt"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    {/* Move to user Collections Dropdown Drop-list */}
                    <div className="relative group/col">
                      <button
                        className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-600 flex items-center gap-1 font-medium shrink-0"
                        title="Ajouter au dossier de collection"
                      >
                        <Folder className="w-3.5 h-3.5" /> Dossier
                      </button>
                      
                      <div className="absolute right-0 bottom-full mb-1 z-30 hidden group-hover/col:block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl py-1 min-w-[150px] text-xs">
                        {collections.map(col => (
                          <button
                            key={col.id}
                            onClick={() => addPresetToCollection(preset.id, col.id)}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                          >
                            <Folder className="w-3.5 h-3.5 text-amber-500" /> {col.name}
                          </button>
                        ))}
                        {collections.length === 0 && (
                          <div className="px-3 py-1 text-slate-400 italic">Aucun dossier</div>
                        )}
                      </div>
                    </div>

                    {/* Load in console */}
                    <button
                      onClick={() => handleLoadPresetToStudio(preset)}
                      className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950 hover:bg-indigo-600 dark:hover:bg-indigo-600 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:text-white dark:hover:text-white font-semibold rounded-lg text-xs transition-colors shrink-0"
                    >
                      Injecter
                    </button>

                    {/* Export Format Select */}
                    <div className="relative group/export">
                      <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <div className="absolute right-0 bottom-full mb-1 z-30 hidden group-hover/export:block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl py-1 min-w-[120px] text-[11px] font-medium">
                        <button onClick={() => handleExportSingle(preset, "json")} className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          Export JSON
                        </button>
                        <button onClick={() => handleDuplicatePreset(preset)} className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          Créer Variation
                        </button>
                        {preset.author === "Moi" && (
                          <button onClick={(e) => deletePreset(preset.id, e)} className="w-full text-left px-3 py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-1">
                            Supprimer
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 5. MODAL: CREATE CUSTOM PRESET */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Music className="text-indigo-600" /> Créer un Preset de Prompt
              </h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCustomPreset} className="space-y-4 text-xs font-sans">
              
              {/* Title input */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">Titre du Preset</label>
                <input
                  type="text"
                  placeholder="Ex: Chill Synthwave Café"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none"
                  required
                />
              </div>

              {/* Description input */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">Description / Mood</label>
                <textarea
                  placeholder="Ex: Idéal pour un fond d'ambiance Lo-fi relaxant."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              {/* Prompt input */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">Prompt Suno Complet</label>
                  <button
                    type="button"
                    onClick={handleRunCriticOnForm}
                    className="text-[10px] text-indigo-600 font-bold hover:underline"
                    disabled={isCriticRunning}
                  >
                    {isCriticRunning ? "Analyse..." : "✓ Évaluer avec Prompt Critic"}
                  </button>
                </div>
                <textarea
                  placeholder="Saisissez la structure rythmique et instrumentale brute de Suno..."
                  value={formPrompt}
                  onChange={(e) => setFormPrompt(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono focus:outline-none"
                  required
                />
              </div>

              {/* Prompt Critic Feedback Cabinet */}
              {criticFeedback && (
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-800 rounded-lg font-mono text-[10px] whitespace-pre-wrap text-indigo-800 dark:text-indigo-300">
                  {criticFeedback}
                </div>
              )}

              {/* BPM and Genre selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">Genre</label>
                  <select
                    value={formGenre}
                    onChange={(e) => setFormGenre(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {GENRES.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">BPM (Tempo)</label>
                  <input
                    type="number"
                    min="60"
                    max="220"
                    value={formBpm}
                    onChange={(e) => setFormBpm(parseInt(e.target.value) || 120)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Era & Emotion */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">Époque</label>
                  <select
                    value={formEra}
                    onChange={(e) => setFormEra(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {ERAS.map(era => (
                      <option key={era} value={era}>{era}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">Émotion</label>
                  <select
                    value={formEmotion}
                    onChange={(e) => setFormEmotion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {EMOTIONS.map(emo => (
                      <option key={emo} value={emo}>{emo}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Key Instruments multi-selection tags */}
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">Instruments clés</label>
                <div className="flex flex-wrap gap-1.5">
                  {["Acoustic Guitar", "70s Analog Synthesizer Lead", "Saxophone Solo", "Upright Bass Plucks", "Cinematic String Sweep"].map(inst => {
                    const isSelected = formInstruments.includes(inst);
                    return (
                      <button
                        type="button"
                        key={inst}
                        onClick={() => setFormInstruments(prev => 
                          isSelected ? prev.filter(i => i !== inst) : [...prev, inst]
                        )}
                        className={`px-2 py-1 rounded transition-colors ${
                          isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {inst}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Save/Submit buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
                >
                  Sauvegarder le Preset
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 6. MODAL: NEW COLLECTION */}
      {isNewCollectionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Créer un nouveau dossier</h3>
              <p className="text-xs text-slate-500 mt-1">Regroupez vos presets par thème, projet d'album, ou humeur.</p>
            </div>
            <input
              type="text"
              placeholder="Ex: Album Electro-Ambient 2026"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsNewCollectionModalOpen(false)}
                className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
              >
                Annuler
              </button>
              <button
                onClick={() => createCollection(newCollectionName)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
              >
                Créer Dossier
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
