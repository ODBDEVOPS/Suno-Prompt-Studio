import React, { useState, useEffect } from "react";
import {
  Folder,
  Music,
  Plus,
  Trash2,
  Edit,
  Save,
  ExternalLink,
  Copy,
  Sparkles,
  RotateCw,
  Check,
  Search,
  FileText,
  Layers,
  Activity,
  Info,
  ChevronDown,
  ChevronUp,
  Star,
  Tag,
  ChevronRight,
  BookOpen,
  X,
  PlusCircle,
  HelpCircle
} from "lucide-react";

export interface SunoTrackVersion {
  id: string;
  versionNumber: number;
  prompt: string;
  lyrics: string;
  notes: string;
  createdAt: string;
}

export interface SunoTrack {
  id: string;
  title: string;
  sunoUrl: string;
  duration: string;
  prompt: string;
  lyrics: string;
  key: string;
  bpm: number;
  mood: string;
  tags: string[];
  status: 'Draft' | 'In Progress' | 'Ready' | 'Published';
  rating: number; // 1-5
  notes: string;
  versions: SunoTrackVersion[];
  createdAt: string;
}

export interface SunoProject {
  id: string;
  name: string;
  description: string;
  status: 'Draft' | 'In Progress' | 'Completed' | 'Released';
  createdAt: string;
  tracks: SunoTrack[];
}

// Initial Mock Data
const INITIAL_PROJECTS: SunoProject[] = [
  {
    id: "proj-1",
    name: "EP : Neon Nights",
    description: "Un EP retro-futuriste inspiré de la Synthwave des années 80, avec des basses analogiques grasses, des synthés scintillants et des voix aériennes masculines.",
    status: "In Progress",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    tracks: [
      {
        id: "track-1-1",
        title: "Grid Runner",
        sunoUrl: "https://suno.com/song/grid-runner-example",
        duration: "2:45",
        prompt: "1980s retro synthwave, high-tempo 118 BPM, pulsating analog bassline, bright DX7 synth chords, energetic drums, airy male voice with tape delay",
        lyrics: `[Intro]
(Sustained retro lead pad builds up...)
(A heavy analog drum machine kicks in at 118 BPM)

[Verse 1]
[soft vocals]
Midnight shadows on the grid of glass
Neon speedways running oh so fast
No reflection in the rearview mirror
Only getting faster, only getting clearer

[Chorus]
[power pop vocals, harmony]
Grid Runner, racing through the dark
Leaving a fire from a single spark
Grid Runner, lost inside the screen
The coldest dream that you have ever seen`,
        key: "G# Minor",
        bpm: 118,
        mood: "Nostalgique / Énergique",
        tags: ["Synthwave", "Retro", "80s", "Analog Bass", "Male Vocals"],
        status: "Ready",
        rating: 5,
        notes: "Gros succès de composition ! Les choeurs s'intègrent parfaitement. Essayer de l'étendre sur Suno pour ajouter un pont instrumental.",
        createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        versions: [
          {
            id: "v-1",
            versionNumber: 1,
            prompt: "synthwave style, fast bpm, male vocals, retro feeling",
            lyrics: "[Verse 1]\nRacing in the night\nEverything is bright",
            notes: "Premier essai, un peu trop générique.",
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]
      },
      {
        id: "track-1-2",
        title: "Midnight Chase",
        sunoUrl: "https://suno.com/song/midnight-chase-example",
        duration: "3:12",
        prompt: "Dark synthwave, fast cyberpunk rhythm, modular synthesizer arp, distorted retro beats, dramatic cinematic vocals, 122 BPM",
        lyrics: `[Verse 1]
[whispered vocals]
Sirens howling in the neon rain
Adrenaline is rushing in my vein
They're closing in, they're right behind
But there's a vision driving through my mind

[Chorus]
[intense distorted vocals]
Through the neon grid, we run tonight
Screaming wheels and chasing flashing light
Nowhere to hide, no place to turn
Let the cybercity crash and burn!`,
        key: "A Minor",
        bpm: 122,
        mood: "Sombre / Intense",
        tags: ["Dark Synthwave", "Cyberpunk", "Modular", "Industrial"],
        status: "In Progress",
        rating: 4,
        notes: "La rythmique est excellente, mais le refrain manque un peu de punch instrumental. À ré-exécuter sur Suno en ajoutant plus d'instruments lourds.",
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        versions: []
      }
    ]
  },
  {
    id: "proj-2",
    name: "Lofi Study Sessions",
    description: "Une compilation de morceaux Lo-Fi relaxants avec des accords de piano jazz veloutés, des crépitements de vinyle et des rythmiques ralenties, parfaits pour la concentration.",
    status: "Draft",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    tracks: [
      {
        id: "track-2-1",
        title: "Late Night Coffee",
        sunoUrl: "https://suno.com/song/late-night-coffee",
        duration: "2:15",
        prompt: "Cozy lofi hip hop, lazy jazzy drum beat 80 BPM, warm Rhodes electric piano keys, crackling vinyl record static texture, smooth bass, nostalgic aesthetic",
        lyrics: `[Instrumental]
[smooth vinyl crackle]
[lazy boom-bap drum pattern]
[cozy rhodes electric piano chords with soft chorus effect]
[reverbed trumpet melody fades in gently]`,
        key: "C Major",
        bpm: 80,
        mood: "Relaxant / Cosy",
        tags: ["Lofi", "Boom Bap", "Rhodes", "Jazz", "Chill"],
        status: "Ready",
        rating: 5,
        notes: "Parfait pour l'ambiance recherchée. Le crépitement de vinyle se marie parfaitement avec les touches de Rhodes.",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        versions: []
      }
    ]
  }
];

interface SunoProjectsProps {
  onLoadPreset: (config: any, promptText: string) => void;
  onToast: (msg: string) => void;
}

const ALBUM_PREFIXES = ["L'Écho de", "Les Ombres de", "Retour à", "Projet", "Symphonie pour", "Chronique de", "L'Odyssée de", "L'Art de", "Voyage vers", "Fréquences de", "Les Secrets de", "Les Cités de", "Aux Portes de", "Le Souffle de", "Sons du"];
const ALBUM_KEYWORDS = ["la Nuit", "l'Espace", "Séléné", "l'Asphalte", "l'Infini", "Nostalgie", "Neon", "Cyber", "Boreal", "Satori", "Lofi Sunset", "Ethereal", "Decade", "l'Aurore", "Polaris", "Cosmos", "la Pluie", "Synthesizer", "Metropolis", "Aura", "Prisme", "Silicium", "Velours", "Labyrinthe", "Brumes"];
const ALBUM_SUFFIXES = ["", " (EP)", " (LP)", " - Vol. 1", " - Vol. 2", " (Live Session)", " - Archives", " - Deep Sessions", " - Echoes", " (Tape #1)", " (Midnight Edit)"];

const ALBUM_DESCRIPTIONS_TEMPLATES = [
  "Un voyage sonore rétro-futuriste mêlant nappes de synthétiseurs analogiques rétro et rythmiques lo-fi relaxantes.",
  "Un EP d'exploration ambiante et néo-classique, parfait pour la concentration nocturne et l'évasion spatiale.",
  "Fusion énergique de synthwave cyberpunk et de guitares électriques lourdes pour un univers urbain dystopique.",
  "Une session acoustique intimiste où le piano mélancolique rencontre des bruissements de nature et de vinyle craquant.",
  "Un concept-album expérimental explorant les textures microtonales et les basses profondes du trip-hop urbain.",
  "Des vibrations ensoleillées et entraînantes mélant guitares funk, cuivres jazzy et basses chaleureuses des années 70.",
  "Une aventure spatiale cinématique aux textures sombres et éthérées, inspirée par les films de science-fiction rétro.",
  "Rythmes boom-bap feutrés agrémentés de touches de piano jazz Rhodes et de trompettes lointaines sous la pluie.",
  "Un cocktail explosif de synthpop lumineuse, de voix vocodées et de basses funky rappelant les tubes de l'âge d'or français.",
  "Une méditation sonore immersive faite de bourdons harmoniques, de cloches cristallines et de sons de vent propices à l'introspection."
];

const TRACK_PREFIXES = ["Transit", "Aurore", "Néon", "Rêve", "Écho", "Basse", "Pluie", "Horizon", "Ombre", "Lumière", "Murmure", "Vortex", "Fréquence", "Route", "Reflet", "Silence", "Impulsion", "Dérive"];
const TRACK_ADJECTIVES = ["Nocturne", "Solaire", "Cyber", "Lofi", "Syntonisé", "Oublié", "Éthéré", "Souterrain", "Mélancolique", "Électrique", "Hypnotique", "Aquatique", "Céleste", "Digital", "Cosmique", "Urbain", "Subliminal", "Infini"];
const TRACK_SUFFIXES = ["", " (Intro)", " (Outro)", " - Part I", " - Part II", " (Radio Edit)", " (Atmospheric Mix)", " (Guitar session)"];

const PREMADE_TRACK_TITLES = [
  "Midnight Transit", "Étoile Polaire", "La Clarté du Néon", "Lofi Raindrops", "Cybernetic Dream",
  "Satori Reflection", "Asphalt & Fog", "Whispers in the Static", "Retro Future Wave", "Acoustic Solitude",
  "Sunsets & Tape Hiss", "Urban Nomad", "Boreal Lights", "Chasing Echoes", "Vinyl Memories",
  "Subliminal Bass", "Electric Rain", "Escape Velocity", "Dernier Métro", "Velvet Nocturne",
  "Lunar Modules", "Analog Sunset", "Prisme Brisé", "Glitch in the Matrix", "Chill Hop Odyssey",
  "Neon Skylines", "Acoustic Wood", "Chamber of Dust", "Coffee & Tape Decay", "Late Night Coffee",
  "Stardust Cruiser", "Underground Echoes", "Golden Hour Session", "Synth Horizon"
];

function generateRandomAlbum() {
  const p = ALBUM_PREFIXES[Math.floor(Math.random() * ALBUM_PREFIXES.length)];
  const k = ALBUM_KEYWORDS[Math.floor(Math.random() * ALBUM_KEYWORDS.length)];
  const s = ALBUM_SUFFIXES[Math.floor(Math.random() * ALBUM_SUFFIXES.length)];
  
  const name = `${p} ${k}${s}`;
  const description = ALBUM_DESCRIPTIONS_TEMPLATES[Math.floor(Math.random() * ALBUM_DESCRIPTIONS_TEMPLATES.length)];
  
  return { name, description };
}

function generateRandomTrackTitle() {
  if (Math.random() < 0.4) {
    return PREMADE_TRACK_TITLES[Math.floor(Math.random() * PREMADE_TRACK_TITLES.length)];
  }
  const p = TRACK_PREFIXES[Math.floor(Math.random() * TRACK_PREFIXES.length)];
  const a = TRACK_ADJECTIVES[Math.floor(Math.random() * TRACK_ADJECTIVES.length)];
  const s = TRACK_SUFFIXES[Math.floor(Math.random() * TRACK_SUFFIXES.length)];
  return `${p} ${a}${s}`;
}

// Helper to normalize loaded project data and avoid any runtime crashes due to undefined properties or format changes
function normalizeProjects(data: any[]): SunoProject[] {
  if (!Array.isArray(data)) return [];
  return data.map(proj => ({
    id: proj.id || `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: proj.name || "Projet sans nom",
    description: proj.description || "",
    status: proj.status || "Draft",
    createdAt: proj.createdAt || new Date().toISOString(),
    tracks: Array.isArray(proj.tracks) ? proj.tracks.map((track: any) => ({
      id: track.id || `track-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: track.title || "Piste sans titre",
      sunoUrl: track.sunoUrl || "",
      duration: track.duration || "3:00",
      prompt: track.prompt || "",
      lyrics: track.lyrics || "",
      key: track.key || "C Major",
      bpm: Number(track.bpm) || 100,
      mood: track.mood || "Non défini",
      tags: Array.isArray(track.tags) ? track.tags : [],
      status: track.status || "Draft",
      rating: Number(track.rating) || 3,
      notes: track.notes || "",
      versions: Array.isArray(track.versions) ? track.versions.map((v: any) => ({
        id: v.id || `ver-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        versionNumber: Number(v.versionNumber) || 1,
        prompt: v.prompt || "",
        lyrics: v.lyrics || "",
        notes: v.notes || "",
        createdAt: v.createdAt || new Date().toISOString()
      })) : [],
      createdAt: track.createdAt || new Date().toISOString()
    })) : []
  }));
}

export default function SunoProjects({ onLoadPreset, onToast }: SunoProjectsProps) {
  const [projects, setProjects] = useState<SunoProject[]>(() => {
    // Try to load from the preferred key "suno_studio_projects"
    let saved = localStorage.getItem("suno_studio_projects");
    if (!saved) {
      // Fallback to the legacy "sps_suno_projects" key if it was used before
      saved = localStorage.getItem("sps_suno_projects");
    }
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return normalizeProjects(parsed);
        }
      } catch (e) {
        console.error("Failed to parse projects from localstorage", e);
      }
    }
    return INITIAL_PROJECTS;
  });

  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || "");
  const [expandedTrackId, setExpandedTrackId] = useState<string | null>(null);

  // Forms / Editing states
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editProjName, setEditProjName] = useState("");
  const [editProjDesc, setEditProjDesc] = useState("");
  const [editProjStatus, setEditProjStatus] = useState<SunoProject["status"]>("Draft");

  // Track Form state
  const [isAddingTrack, setIsAddingTrack] = useState(false);
  const [newTrackTitle, setNewTrackTitle] = useState("");
  const [newTrackSunoUrl, setNewTrackSunoUrl] = useState("");
  const [newTrackDuration, setNewTrackDuration] = useState("");
  const [newTrackPrompt, setNewTrackPrompt] = useState("");
  const [newTrackLyrics, setNewTrackLyrics] = useState("");
  const [newTrackKey, setNewTrackKey] = useState("C Major");
  const [newTrackBpm, setNewTrackBpm] = useState<number>(100);
  const [newTrackNotes, setNewTrackNotes] = useState("");

  // Create Project State
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjName, setNewProjName] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");

  // AI Assistant States
  const [aiInstruction, setAiInstruction] = useState("");
  const [isAiLoading, setIsAiLoading] = useState<string | null>(null); // TrackId running AI lyrics assistant
  const [isAutoTagging, setIsAutoTagging] = useState<string | null>(null); // TrackId running auto-tagger

  // Quick Preset Lyrics Commands
  const LYRICS_PRESETS = [
    { label: "Refrain énergique", cmd: "Rédige un refrain très rythmé, accrocheur, idéal pour un climax musical." },
    { label: "Couplet mélancolique", cmd: "Rédige un couplet mélancolique et poétique en utilisant des métaphores sur la nuit et la solitude." },
    { label: "Ajouter un Pont vocal", cmd: "Ajoute une section [Bridge] avec des directives de choeurs aériens et des voix qui se superposent." },
    { label: "Traduire en Français", cmd: "Traduis ou réécris ces paroles en français poétique tout en conservant le rythme original." },
    { label: "Intro parlée / Whisper", cmd: "Ajoute une introduction parlée en chuchotements [Intro] [whispered spoken word] mystique." }
  ];

  // Save projects to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("suno_studio_projects", JSON.stringify(projects));
  }, [projects]);

  const activeProject = projects.find(p => p.id === selectedProjectId);

  // Handle Project Actions
  const handleCreateProject = () => {
    if (!newProjName.trim()) {
      onToast("⚠️ Veuillez donner un nom au projet.");
      return;
    }
    const newProject: SunoProject = {
      id: `proj-${Date.now()}`,
      name: newProjName,
      description: newProjDesc,
      status: "Draft",
      createdAt: new Date().toISOString(),
      tracks: []
    };
    setProjects([newProject, ...projects]);
    setSelectedProjectId(newProject.id);
    setNewProjName("");
    setNewProjDesc("");
    setIsCreatingProject(false);
    onToast(`📁 Projet "${newProject.name}" créé avec succès !`);
  };

  const handleDeleteProject = (projId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce projet et toutes ses pistes ?")) {
      const remaining = projects.filter(p => p.id !== projId);
      setProjects(remaining);
      if (selectedProjectId === projId) {
        setSelectedProjectId(remaining[0]?.id || "");
      }
      onToast("🗑️ Projet supprimé.");
    }
  };

  const handleStartEditProject = () => {
    if (!activeProject) return;
    setEditProjName(activeProject.name);
    setEditProjDesc(activeProject.description);
    setEditProjStatus(activeProject.status);
    setIsEditingProject(true);
  };

  const handleSaveProjectInfo = () => {
    if (!editProjName.trim()) {
      onToast("⚠️ Le nom du projet ne peut pas être vide.");
      return;
    }
    setProjects(prev => prev.map(p => {
      if (p.id === selectedProjectId) {
        return {
          ...p,
          name: editProjName,
          description: editProjDesc,
          status: editProjStatus
        };
      }
      return p;
    }));
    setIsEditingProject(false);
    onToast("💾 Informations du projet mises à jour !");
  };

  // Handle Track Actions
  const handleAddTrack = () => {
    if (!newTrackTitle.trim()) {
      onToast("⚠️ Veuillez donner un titre au morceau.");
      return;
    }
    if (!activeProject) return;

    const newTrack: SunoTrack = {
      id: `track-${Date.now()}`,
      title: newTrackTitle,
      sunoUrl: newTrackSunoUrl,
      duration: newTrackDuration || "3:00",
      prompt: newTrackPrompt,
      lyrics: newTrackLyrics || "[Intro]\n(Musique instrumentale)",
      key: newTrackKey,
      bpm: Number(newTrackBpm) || 100,
      mood: "Non défini",
      tags: [],
      status: "Draft",
      rating: 3,
      notes: newTrackNotes,
      versions: [],
      createdAt: new Date().toISOString()
    };

    setProjects(prev => prev.map(p => {
      if (p.id === selectedProjectId) {
        return {
          ...p,
          tracks: [newTrack, ...p.tracks]
        };
      }
      return p;
    }));

    setIsAddingTrack(false);
    setNewTrackTitle("");
    setNewTrackSunoUrl("");
    setNewTrackDuration("");
    setNewTrackPrompt("");
    setNewTrackLyrics("");
    setNewTrackKey("C Major");
    setNewTrackBpm(100);
    setNewTrackNotes("");
    setExpandedTrackId(newTrack.id);
    onToast(`🎵 Piste "${newTrack.title}" ajoutée avec succès !`);
  };

  const handleDeleteTrack = (trackId: string) => {
    if (confirm("Supprimer cette piste du projet ?")) {
      setProjects(prev => prev.map(p => {
        if (p.id === selectedProjectId) {
          return {
            ...p,
            tracks: p.tracks.filter(t => t.id !== trackId)
          };
        }
        return p;
      }));
      onToast("🗑️ Piste supprimée.");
    }
  };

  const handleUpdateTrackField = (trackId: string, field: keyof SunoTrack, value: any) => {
    setProjects(prev => prev.map(p => {
      if (p.id === selectedProjectId) {
        return {
          ...p,
          tracks: p.tracks.map(t => {
            if (t.id === trackId) {
              return { ...t, [field]: value };
            }
            return t;
          })
        };
      }
      return p;
    }));
  };

  const handleSaveVersion = (track: SunoTrack) => {
    const trackVersions = track.versions || [];
    const newVersion: SunoTrackVersion = {
      id: `ver-${Date.now()}`,
      versionNumber: trackVersions.length + 1,
      prompt: track.prompt,
      lyrics: track.lyrics,
      notes: track.notes || "Version sauvegardée manuellement",
      createdAt: new Date().toISOString()
    };

    setProjects(prev => prev.map(p => {
      if (p.id === selectedProjectId) {
        return {
          ...p,
          tracks: p.tracks.map(t => {
            if (t.id === track.id) {
              return {
                ...t,
                versions: [newVersion, ...(t.versions || [])]
              };
            }
            return t;
          })
        };
      }
      return p;
    }));
    onToast(`💾 Version V${newVersion.versionNumber} archivée avec succès !`);
  };

  const handleRestoreVersion = (trackId: string, version: SunoTrackVersion) => {
    if (confirm(`Restaurer les données de la Version V${version.versionNumber} ?`)) {
      setProjects(prev => prev.map(p => {
        if (p.id === selectedProjectId) {
          return {
            ...p,
            tracks: p.tracks.map(t => {
              if (t.id === trackId) {
                return {
                  ...t,
                  prompt: version.prompt,
                  lyrics: version.lyrics,
                  notes: `${t.notes}\n[Restauré de la V${version.versionNumber}]`
                };
              }
              return t;
            })
          };
        }
        return p;
      }));
      onToast(`🔄 Version V${version.versionNumber} restaurée !`);
    }
  };

  // call /api/projects/lyrics-assistant to use AI model
  const handleCallLyricsAI = async (track: SunoTrack) => {
    if (!aiInstruction.trim()) {
      onToast("⚠️ Veuillez saisir une consigne pour l'IA.");
      return;
    }

    setIsAiLoading(track.id);
    try {
      // First auto-save a version of the current state if not already done
      handleSaveVersion(track);

      const res = await fetch("/api/projects/lyrics-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lyrics: track.lyrics,
          prompt: track.prompt,
          instruction: aiInstruction
        })
      });

      if (!res.ok) {
        let errMsg = "Une erreur s'est produite";
        try {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await res.json();
            errMsg = errData.error || errMsg;
          } else {
            errMsg = `Erreur ${res.status}: ${res.statusText || "Statut non OK"}`;
          }
        } catch {
          errMsg = `Erreur ${res.status}: ${res.statusText || "Statut non OK"}`;
        }
        throw new Error(errMsg);
      }

      const data = await res.json();
      if (data.lyrics) {
        handleUpdateTrackField(track.id, "lyrics", data.lyrics);
        setAiInstruction("");
        onToast("✨ Les paroles ont été adaptées avec succès par l'Assistant IA !");
      }
    } catch (error: any) {
      console.error(error);
      onToast(`❌ Erreur IA: ${error.message}`);
    } finally {
      setIsAiLoading(null);
    }
  };

  // call /api/projects/auto-tag to analyze prompt/lyrics
  const handleAutoTagTrack = async (track: SunoTrack) => {
    setIsAutoTagging(track.id);
    try {
      const res = await fetch("/api/projects/auto-tag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lyrics: track.lyrics,
          prompt: track.prompt
        })
      });

      if (!res.ok) {
        let errMsg = "Échec de l'analyse";
        try {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await res.json();
            errMsg = errData.error || errMsg;
          } else {
            errMsg = `Erreur ${res.status}: ${res.statusText || "Statut non OK"}`;
          }
        } catch {
          errMsg = `Erreur ${res.status}: ${res.statusText || "Statut non OK"}`;
        }
        throw new Error(errMsg);
      }

      const data = await res.json();
      if (data) {
        handleUpdateTrackField(track.id, "bpm", data.bpm || track.bpm);
        handleUpdateTrackField(track.id, "key", data.key || track.key);
        handleUpdateTrackField(track.id, "mood", data.mood || track.mood);
        handleUpdateTrackField(track.id, "tags", data.tags || track.tags);
        if (data.description) {
          handleUpdateTrackField(track.id, "notes", `${track.notes}\n\n[Pitch Artist IA]: ${data.description}`);
        }
        onToast("🤖 Métadonnées, tags & BPM mis à jour automatiquement par l'IA !");
      }
    } catch (error: any) {
      console.error(error);
      onToast(`❌ Erreur Analyse: ${error.message}`);
    } finally {
      setIsAutoTagging(null);
    }
  };

  const handleLoadTrackIntoStudio = (track: SunoTrack) => {
    // Generate an object compatible with PromptModuleState
    const config = {
      bpm: track.bpm,
      exclusions: "",
      customInstruments: track.tags.join(", ")
    };
    onLoadPreset(config, track.prompt);
  };

  // Highlight structure tags like [Chorus], [Verse] inside text
  const renderHighlightedLyrics = (lyrics: string) => {
    if (!lyrics) return <span className="text-slate-500 italic">Pas de paroles</span>;

    const lines = lyrics.split("\n");
    return lines.map((line, idx) => {
      const isHeader = line.startsWith("[") && line.endsWith("]");
      const isInstruction = line.startsWith("(") && line.endsWith(")");

      if (isHeader) {
        return (
          <div key={idx} className="font-mono text-xs font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded my-1 w-fit border border-emerald-500/10">
            {line}
          </div>
        );
      } else if (isInstruction) {
        return (
          <div key={idx} className="font-mono text-[11px] text-purple-400 italic my-0.5">
            {line}
          </div>
        );
      } else {
        return (
          <div key={idx} className="text-xs text-slate-300 leading-relaxed min-h-[1rem]">
            {line}
          </div>
        );
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="suno-projects-page">
      {/* LEFT SIDEBAR: PROJECTS SELECTOR */}
      <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Folder className="text-blue-500 w-4 h-4" />
            <h3 className="font-headline-sm text-sm font-bold text-white">Collections Suno</h3>
          </div>
          <button
            onClick={() => setIsCreatingProject(true)}
            className="p-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded-lg transition-all"
            title="Créer un nouveau projet"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Create Project modal / overlay-like box */}
        {isCreatingProject && (
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2.5 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">Nouveau Projet</span>
              <button onClick={() => setIsCreatingProject(false)} className="text-slate-500 hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const { name, description } = generateRandomAlbum();
                setNewProjName(name);
                setNewProjDesc(description);
                onToast("🎲 Concept d'album généré !");
              }}
              className="w-full py-1 px-2 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 hover:border-blue-500/40 text-blue-400 text-[10px] font-mono font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all"
            >
              <Sparkles className="w-3 h-3 text-blue-400 animate-pulse" />
              <span>Générer album & description</span>
            </button>
            <input
              type="text"
              placeholder="Nom de l'album / EP..."
              value={newProjName}
              onChange={(e) => setNewProjName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
            <textarea
              placeholder="Description ou concept musical..."
              value={newProjDesc}
              onChange={(e) => setNewProjDesc(e.target.value)}
              rows={2}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
            />
            <button
              onClick={handleCreateProject}
              className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold rounded-lg transition-all"
            >
              Créer le dossier
            </button>
          </div>
        )}

        {/* Projects List */}
        <div className="space-y-2">
          {projects.map((proj) => {
            const isSelected = proj.id === selectedProjectId;
            const tracksCount = proj.tracks?.length || 0;
            return (
              <div
                key={proj.id}
                onClick={() => {
                  setSelectedProjectId(proj.id);
                  setIsEditingProject(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border flex items-center justify-between group ${
                  isSelected
                    ? "bg-blue-600/10 border-blue-500/50 text-white"
                    : "bg-slate-950/20 border-slate-800/40 text-slate-400 hover:bg-slate-800/30 hover:text-white"
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-xs truncate block">{proj.name}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold shrink-0 ${
                      proj.status === "Released" ? "bg-emerald-500/20 text-emerald-400" :
                      proj.status === "Completed" ? "bg-blue-500/20 text-blue-400" :
                      proj.status === "In Progress" ? "bg-amber-500/20 text-amber-400" :
                      "bg-slate-700/30 text-slate-400"
                    }`}>
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 truncate">{proj.description || "Pas de description"}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <span className="text-[10px] bg-slate-800 border border-slate-700/60 px-1.5 py-0.5 rounded-full text-slate-400 group-hover:bg-slate-700 group-hover:text-white transition-all font-mono font-bold">
                    {tracksCount}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProject(proj.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-slate-500 transition-all rounded"
                    title="Supprimer la collection"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MAIN CONTAINER: SELECTED PROJECT TRACKS & AI TOOLS */}
      <div className="lg:col-span-9 space-y-6">
        {activeProject ? (
          <>
            {/* PROJECT HEADER CARD */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
              
              {isEditingProject ? (
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Nom du Projet</label>
                      <input
                        type="text"
                        value={editProjName}
                        onChange={(e) => setEditProjName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Statut global</label>
                      <select
                        value={editProjStatus}
                        onChange={(e) => setEditProjStatus(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="Draft">Draft (Brouillon)</option>
                        <option value="In Progress">In Progress (En cours)</option>
                        <option value="Completed">Completed (Terminé)</option>
                        <option value="Released">Released (Publié)</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Description / Concept Artistique</label>
                    <textarea
                      value={editProjDesc}
                      onChange={(e) => setEditProjDesc(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => setIsEditingProject(false)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-xl transition-all"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleSaveProjectInfo}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Enregistrer</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        Suno V3-V4 Album Manager
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Créé le : {new Date(activeProject.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h2 className="font-headline-xl text-2xl text-white font-bold">{activeProject.name}</h2>
                    <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">{activeProject.description || "Aucun concept décrit. Ajoutez des détails pour aider l'assistant IA à mieux comprendre votre univers."}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleStartEditProject}
                      className="p-2.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 rounded-xl text-slate-300 hover:text-white transition-all"
                      title="Modifier les infos"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setIsAddingTrack(!isAddingTrack)}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-lg shadow-blue-500/10"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Ajouter une piste</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ADD TRACK EXPANDER FORM */}
            {isAddingTrack && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Music className="text-blue-500 w-4 h-4" />
                    <span>Nouvelle Piste pour {activeProject.name}</span>
                  </h3>
                  <button onClick={() => setIsAddingTrack(false)} className="text-slate-500 hover:text-white p-1 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1 md:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Titre du morceau *</label>
                      <button
                        type="button"
                        onClick={() => {
                          const title = generateRandomTrackTitle();
                          setNewTrackTitle(title);
                          onToast("🎲 Titre de morceau généré !");
                        }}
                        className="text-[10px] font-mono font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-all"
                      >
                        <Sparkles className="w-3 h-3 text-blue-400" />
                        <span>Générer un titre</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="e.g., Rising From The Ashes"
                      value={newTrackTitle}
                      onChange={(e) => setNewTrackTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Durée (e.g., 2:50)</label>
                    <input
                      type="text"
                      placeholder="3:15"
                      value={newTrackDuration}
                      onChange={(e) => setNewTrackDuration(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Tonalité / Clé</label>
                    <input
                      type="text"
                      placeholder="e.g., E Minor"
                      value={newTrackKey}
                      onChange={(e) => setNewTrackKey(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">BPM</label>
                    <input
                      type="number"
                      value={newTrackBpm}
                      onChange={(e) => setNewTrackBpm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Lien Morceau Suno.com</label>
                    <input
                      type="text"
                      placeholder="https://suno.com/song/..."
                      value={newTrackSunoUrl}
                      onChange={(e) => setNewTrackSunoUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold text-blue-400">Style Prompt de Suno (Tags & Ambiances)</label>
                  <textarea
                    placeholder="e.g., retro lofi chill hip-hop, soft acoustic guitar, slow 80 BPM..."
                    value={newTrackPrompt}
                    onChange={(e) => setNewTrackPrompt(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Paroles / Structure</label>
                    <textarea
                      placeholder="[Verse 1]&#10;Entrez les paroles ici..."
                      value={newTrackLyrics}
                      onChange={(e) => setNewTrackLyrics(e.target.value)}
                      rows={4}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono resize-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Notes personnelles & Améliorations</label>
                    <textarea
                      placeholder="Idées de couplets, retours sur les voix, changements de prompt..."
                      value={newTrackNotes}
                      onChange={(e) => setNewTrackNotes(e.target.value)}
                      rows={4}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setIsAddingTrack(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-xl transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleAddTrack}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Créer la piste</span>
                  </button>
                </div>
              </div>
            )}

            {/* TRACKS LIST */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                <span className="text-xs font-mono uppercase text-slate-400 tracking-widest font-bold">Pistes du projet ({activeProject.tracks?.length || 0})</span>
                <span className="text-[10px] text-slate-500">Cliquez sur une piste pour l'ouvrir et accéder aux outils IA</span>
              </div>

              {activeProject.tracks?.length === 0 ? (
                <div className="bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl p-8 text-center space-y-3">
                  <Music className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400">Aucune piste dans ce projet pour le moment.</p>
                  <button
                    onClick={() => setIsAddingTrack(true)}
                    className="px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-mono font-bold transition-all"
                  >
                    Créer la première piste
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeProject.tracks.map((track) => {
                    const isExpanded = expandedTrackId === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`bg-slate-900/40 border transition-all rounded-2xl overflow-hidden ${
                          isExpanded ? "border-blue-500/40 shadow-lg shadow-blue-500/5 bg-slate-900/80" : "border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        {/* ROW HEADER (Always visible) */}
                        <div
                          onClick={() => setExpandedTrackId(isExpanded ? null : track.id)}
                          className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                              isExpanded ? "bg-blue-500/10 border-blue-500/20 text-blue-400" : "bg-slate-950 border-slate-850 text-slate-500"
                            }`}>
                              <Music className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 space-y-1">
                              <h4 className="text-xs font-bold text-white truncate">{track.title}</h4>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-slate-400">
                                <span className="font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">{track.bpm} BPM</span>
                                <span className="font-mono text-blue-400 font-semibold">{track.key}</span>
                                {track.mood && <span className="text-purple-400 font-medium">Mood: {track.mood}</span>}
                              </div>
                            </div>
                          </div>

                          {/* Ratings and Quick tags */}
                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {/* Status */}
                            <select
                              value={track.status}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => handleUpdateTrackField(track.id, "status", e.target.value)}
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold cursor-pointer border focus:outline-none ${
                                track.status === "Published" ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" :
                                track.status === "Ready" ? "bg-blue-500/20 border-blue-500/30 text-blue-400" :
                                track.status === "In Progress" ? "bg-amber-500/20 border-amber-500/30 text-amber-400" :
                                "bg-slate-700/20 border-slate-700/30 text-slate-400"
                              }`}
                            >
                              <option value="Draft">Draft</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Ready">Ready</option>
                              <option value="Published">Published</option>
                            </select>

                            {/* Stars */}
                            <div className="flex items-center gap-0.5 bg-slate-950/40 px-2 py-1 rounded-lg border border-slate-850">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateTrackField(track.id, "rating", s);
                                  }}
                                  className={`w-3 h-3 cursor-pointer ${
                                    s <= track.rating ? "text-amber-400 fill-amber-400" : "text-slate-600"
                                  }`}
                                />
                              ))}
                            </div>

                            <span className="text-[10px] font-mono text-slate-500 shrink-0">{track.duration}</span>

                            <div className="text-slate-500 hover:text-white transition-all ml-1 shrink-0">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                          </div>
                        </div>

                        {/* COLLAPSIBLE DETAILS (Visible only when expanded) */}
                        {isExpanded && (
                          <div className="border-t border-slate-850 p-4 md:p-6 bg-slate-950/40 space-y-6 animate-fadeIn">
                            {/* TOP BAR / QUICK ACTIONS */}
                            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-850 p-3 rounded-xl">
                              <div className="flex flex-wrap items-center gap-2">
                                {track.sunoUrl ? (
                                  <a
                                    href={track.sunoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:text-white rounded-lg text-xs font-mono text-indigo-400 font-bold transition-all flex items-center gap-1.5"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Écouter sur Suno.com</span>
                                  </a>
                                ) : (
                                  <span className="text-xs text-slate-500 italic flex items-center gap-1">
                                    <Info className="w-3.5 h-3.5" />
                                    Aucun lien Suno lié
                                  </span>
                                )}

                                <button
                                  onClick={() => handleLoadTrackIntoStudio(track)}
                                  className="px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 hover:text-white rounded-lg text-xs font-mono text-blue-400 font-bold transition-all flex items-center gap-1.5"
                                  title="Charge la configuration de ce morceau dans la console de direction"
                                >
                                  <RotateCw className="w-3.5 h-3.5" />
                                  <span>Remixer dans le Studio</span>
                                </button>

                                <button
                                  onClick={() => handleAutoTagTrack(track)}
                                  disabled={isAutoTagging === track.id}
                                  className="px-3 py-1.5 bg-purple-600/10 hover:bg-purple-600 border border-purple-500/20 hover:text-white rounded-lg text-xs font-mono text-purple-400 font-bold transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:pointer-events-none"
                                >
                                  {isAutoTagging === track.id ? (
                                    <>
                                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                                      <span>Analyse IA...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>Auto-Tagger & BPM IA</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              <button
                                onClick={() => handleDeleteTrack(track.id)}
                                className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 border border-red-500/20 text-red-400 hover:text-white rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Supprimer</span>
                              </button>
                            </div>

                            {/* DOUBLE PANELS: METADATA / LYRICS */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                              {/* LEFT COLUMN: DATA & VERSIONS */}
                              <div className="lg:col-span-5 space-y-5">
                                {/* Details Form */}
                                <div className="space-y-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-850">
                                  <h5 className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400 flex items-center gap-1">
                                    <Tag className="w-3 h-3 text-blue-500" />
                                    <span>Configuration Technique</span>
                                  </h5>

                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-mono uppercase tracking-wider text-slate-500">BPM</label>
                                      <input
                                        type="number"
                                        value={track.bpm}
                                        onChange={(e) => handleUpdateTrackField(track.id, "bpm", Number(e.target.value))}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Clé / Key</label>
                                      <input
                                        type="text"
                                        value={track.key}
                                        onChange={(e) => handleUpdateTrackField(track.id, "key", e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Ambiance (Mood)</label>
                                    <input
                                      type="text"
                                      value={track.mood}
                                      onChange={(e) => handleUpdateTrackField(track.id, "mood", e.target.value)}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Style Prompt (Suno.com format)</label>
                                    <textarea
                                      value={track.prompt}
                                      onChange={(e) => handleUpdateTrackField(track.id, "prompt", e.target.value)}
                                      rows={2}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none font-mono resize-none leading-relaxed"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Tags de genre</label>
                                    <div className="flex flex-wrap gap-1 mb-1.5">
                                      {track.tags.map((tg, idx) => (
                                        <span key={idx} className="bg-slate-950 border border-slate-800 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center gap-1">
                                          {tg}
                                          <button
                                            onClick={() => handleUpdateTrackField(track.id, "tags", track.tags.filter(t => t !== tg))}
                                            className="text-slate-500 hover:text-white"
                                          >
                                            &times;
                                          </button>
                                        </span>
                                      ))}
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Ajouter un tag... (Appuyez sur Entrée)"
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter" && e.currentTarget.value.trim()) {
                                          const newTag = e.currentTarget.value.trim();
                                          if (!track.tags.includes(newTag)) {
                                            handleUpdateTrackField(track.id, "tags", [...track.tags, newTag]);
                                          }
                                          e.currentTarget.value = "";
                                        }
                                      }}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Notes & Améliorations</label>
                                    <textarea
                                      value={track.notes}
                                      onChange={(e) => handleUpdateTrackField(track.id, "notes", e.target.value)}
                                      rows={3}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none resize-none leading-relaxed"
                                    />
                                  </div>
                                </div>

                                {/* VERSION ARCHIVES */}
                                <div className="space-y-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-850">
                                  <div className="flex items-center justify-between">
                                    <h5 className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400 flex items-center gap-1">
                                      <Layers className="w-3.5 h-3.5 text-blue-500" />
                                      <span>Historique des Versions ({track.versions?.length || 0})</span>
                                    </h5>
                                    <button
                                      onClick={() => handleSaveVersion(track)}
                                      className="text-[9px] font-mono font-bold bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-2 py-1 rounded transition-all"
                                    >
                                      Archiver V{(track.versions || []).length + 1}
                                    </button>
                                  </div>

                                  {track.versions?.length === 0 ? (
                                    <p className="text-[10px] text-slate-500 italic">Aucune version archivée. Sauvegardez l'état actuel pour enregistrer vos variations de prompt ou de paroles.</p>
                                  ) : (
                                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                      {(track.versions || []).map((ver) => (
                                        <div key={ver.id} className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl flex items-center justify-between text-xs gap-3">
                                          <div className="min-w-0 flex-1 space-y-0.5">
                                            <div className="flex items-center gap-2">
                                              <span className="font-bold text-blue-400 font-mono text-[10px]">V{ver.versionNumber}</span>
                                              <span className="text-[9px] text-slate-500 font-mono">{new Date(ver.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 truncate font-mono">P: {ver.prompt}</p>
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <button
                                              onClick={() => handleRestoreVersion(track.id, ver)}
                                              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300 rounded transition-all"
                                            >
                                              Restaurer
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* RIGHT COLUMN: LYRICS EDITOR & AI WRITER */}
                              <div className="lg:col-span-7 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {/* Paroles Textarea Editor */}
                                  <div className="space-y-2">
                                    <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400 flex items-center gap-1">
                                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                                      <span>Éditeur de Paroles</span>
                                    </span>
                                    <textarea
                                      value={track.lyrics}
                                      onChange={(e) => handleUpdateTrackField(track.id, "lyrics", e.target.value)}
                                      rows={12}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-white font-mono focus:outline-none focus:border-blue-500 leading-relaxed"
                                    />
                                  </div>

                                  {/* Live Preview highlighted (color-coded Suno commands) */}
                                  <div className="space-y-2 flex flex-col">
                                    <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400 flex items-center justify-between">
                                      <span>Visualiseur Suno Tags</span>
                                      <span className="text-[8px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-1 rounded uppercase font-bold">Aperçu</span>
                                    </span>
                                    <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-4 overflow-y-auto max-h-[16.5rem] font-sans">
                                      <div className="space-y-1">
                                        {renderHighlightedLyrics(track.lyrics)}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* CREATIVE IA WRITER SECTION */}
                                <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-850 space-y-3">
                                  <div className="flex items-center justify-between">
                                    <h5 className="text-[11px] font-mono uppercase tracking-widest font-bold text-white flex items-center gap-1.5">
                                      <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                                      <span>Assistant d'Écriture Créatif IA</span>
                                    </h5>
                                    <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 text-[8px] font-mono font-bold uppercase">Powered by Gemini</span>
                                  </div>

                                  <p className="text-[11px] text-slate-400 leading-relaxed">
                                    Consultez l'IA pour récrire un couplet, ajouter de nouvelles parties à la structure de Suno, traduire les paroles, ou modifier la rythmique du texte. Une copie de sauvegarde sera automatiquement créée !
                                  </p>

                                  {/* Quick presets */}
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {LYRICS_PRESETS.map((p, pIdx) => (
                                      <button
                                        key={pIdx}
                                        onClick={() => setAiInstruction(p.cmd)}
                                        className="bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-300 text-[9px] font-mono px-2 py-1 rounded-lg transition-all"
                                      >
                                        {p.label}
                                      </button>
                                    ))}
                                  </div>

                                  <div className="flex gap-2 pt-1.5">
                                    <div className="relative flex-grow">
                                      <input
                                        type="text"
                                        placeholder="Consigne créative... (e.g. Rends le refrain plus poétique, ajoute un couplet sur la liberté)"
                                        value={aiInstruction}
                                        onChange={(e) => setAiInstruction(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 pr-10"
                                      />
                                      {aiInstruction && (
                                        <button
                                          onClick={() => setAiInstruction("")}
                                          className="absolute right-2.5 top-2 text-slate-500 hover:text-white"
                                        >
                                          &times;
                                        </button>
                                      )}
                                    </div>

                                    <button
                                      onClick={() => handleCallLyricsAI(track)}
                                      disabled={isAiLoading === track.id || !aiInstruction.trim()}
                                      className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-md shadow-purple-600/10 flex items-center gap-1.5 shrink-0 disabled:opacity-40 disabled:pointer-events-none"
                                    >
                                      {isAiLoading === track.id ? (
                                        <>
                                          <RotateCw className="w-3.5 h-3.5 animate-spin" />
                                          <span>Génération...</span>
                                        </>
                                      ) : (
                                        <>
                                          <Sparkles className="w-3.5 h-3.5" />
                                          <span>Générer</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
            <Folder className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-bold text-base text-white">Aucune collection disponible</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Créez un projet de compilation, d'EP ou d'album pour commencer à structurer et à sublimer vos idées musicales avec l'aide de l'IA.
            </p>
            <button
              onClick={() => setIsCreatingProject(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold rounded-xl transition-all"
            >
              + Nouveau Projet
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
