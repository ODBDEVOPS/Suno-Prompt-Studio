import { PromptModuleState } from "../types";

export interface ExtendedVibePreset {
  id: string;
  title: string;
  description: string;
  prompt: string;
  imageUrl: string;
  tags: string[];
  genre: string;
  bpm: number;
  era: string;
  emotion: string;
  instruments: string[];
  criticScore: number;
  popularity: number; // 1 to 100
  createdAt: string; // ISO date
  author: string;
  config: Partial<PromptModuleState>;
}

export const MUSEUM_EXTENDED_PRESETS: ExtendedVibePreset[] = [
  {
    id: "preset-1",
    title: "Midnight Cyber Synthwave",
    description: "Un voyage synthwave rétro-futuriste évoquant les néons de Miami en pleine nuit.",
    prompt: "1980s synth-pop, gated snare reverb, DX7 analog synthesizers, driving 118 BPM drum machine, deep rhythmic arpeggiated bassline, futuristic neon city drive atmosphere.",
    imageUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80",
    tags: ["80s VIBE", "SYNTHPOP", "CINEMATIC", "ANALOG"],
    genre: "Synthpop",
    bpm: 118,
    era: "1980s",
    emotion: "Energetic Hype",
    instruments: ["70s Analog Synthesizer Lead", "Arpeggiated Synth", "Hard Kick Drum"],
    criticScore: 9.4,
    popularity: 92,
    createdAt: "2026-06-15T10:00:00Z",
    author: "Alex Mercer",
    config: {
      era: "1980s",
      genres: ["Synthpop"],
      textures: ["Gated Reverb", "Warm Analog"],
      instruments: ["70s Analog Synthesizer Lead", "Arpeggiated Synth", "Hard Kick Drum"],
      bpm: 118,
      tempoType: "fixed",
      postProduction: ["Stereo Chorus Widening"],
      backgroundSound: "Radio Static & Interference"
    }
  },
  {
    id: "preset-2",
    title: "Symphonic Jungle Odyssey",
    description: "L'énergie féroce du breakbeat fusionnée avec la grandeur d'un orchestre symphonique.",
    prompt: "Symphonic Drum and Bass, blending epic cinematic strings and brass with rapid 174 BPM breakbeat percussion, heavy sub-bass, organic violin sweeps, aggressive synth accents.",
    imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80",
    tags: ["SYMPHONIC", "DRUM & BASS", "BREAKBEAT", "EPIC"],
    genre: "Drum and Bass",
    bpm: 174,
    era: "2020s",
    emotion: "Epic",
    instruments: ["Cinematic String Sweep", "Hard Kick Drum", "Brass Horn Section"],
    criticScore: 8.9,
    popularity: 88,
    createdAt: "2026-06-18T14:30:00Z",
    author: "Elena Rossi",
    config: {
      era: "2020s",
      genres: ["Drum and Bass", "Symphonic"],
      textures: ["Polyrhythmic", "High Fidelity"],
      instruments: ["Cinematic String Sweep", "Hard Kick Drum", "Brass Horn Section"],
      bpm: 174,
      tempoType: "straight",
      postProduction: ["Heavy Room Reverb"],
      backgroundSound: "Deep Underwater Rumble"
    }
  },
  {
    id: "preset-3",
    title: "Lofi Rainy Coffee Shop",
    description: "Ambiance feutrée de jazz-hop instrumental, idéal pour se concentrer sous une pluie fine.",
    prompt: "Lo-fi jazz hop, dusty piano chords, upright bass plucks, slow swing drums. lo-fi tape hiss and vinyl crackle effect. background sounds of a rainy street and distant chatter. vocals sound like an old radio.",
    imageUrl: "https://images.unsplash.com/photo-1515002246390-7bf7e8f87b54?w=400&auto=format&fit=crop&q=80",
    tags: ["LO-FI", "JAZZ", "VINYL", "RAINY"],
    genre: "Lo-fi",
    bpm: 78,
    era: "1990s",
    emotion: "Melancholic Longing",
    instruments: ["Rhodes Electric Piano", "Upright Bass Plucks", "Acoustic Drums with Room Reverb"],
    criticScore: 9.6,
    popularity: 97,
    createdAt: "2026-06-20T08:15:00Z",
    author: "Lofi Girl",
    config: {
      era: "1990s",
      genres: ["Lo-fi", "Jazz"],
      textures: ["Tape Saturation", "Dusty & Crackly"],
      instruments: ["Rhodes Electric Piano", "Upright Bass Plucks", "Acoustic Drums with Room Reverb"],
      bpm: 78,
      tempoType: "swing",
      postProduction: ["Lo-fi Tape Hiss", "Vinyl Crackle", "Old Radio Vocals Filter"],
      backgroundSound: "Rainy City Street & Traffic"
    }
  },
  {
    id: "preset-4",
    title: "Tech-Luxe Progression",
    description: "Un crescendo élégant alternant entre vintage chaleureux et modernité haut de gamme.",
    prompt: "starts slow (~70 BPM, swing feel) and gradually accelerates to a fast tempo (~140 BPM, driving straight beat) for the final chorus. feature a '70s analog synthesizer lead and a fretless bass guitar. texture: acoustic drums with heavy room reverb. no guitars.",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
    tags: ["CORPORATE", "MINIMAL", "70S SYNTH", "TEMPO-RAMP"],
    genre: "Electronic",
    bpm: 105,
    era: "1970s",
    emotion: "Sensual & Dark",
    instruments: ["70s Analog Synthesizer Lead", "Fretless Bass Guitar", "Acoustic Drums with Room Reverb"],
    criticScore: 7.8,
    popularity: 74,
    createdAt: "2026-06-12T16:45:00Z",
    author: "Sarah Chen",
    config: {
      era: "1970s",
      genres: ["Electronic"],
      textures: ["Warm Analog", "Gated Reverb"],
      instruments: ["70s Analog Synthesizer Lead", "Fretless Bass Guitar", "Acoustic Drums with Room Reverb"],
      bpm: 105,
      tempoType: "slow-fast",
      postProduction: ["Heavy Room Reverb"],
      backgroundSound: "Radio Static & Interference"
    }
  },
  {
    id: "preset-5",
    title: "Brooklyn Boom Bap Revival",
    description: "Le grain poussiéreux authentique de la côte Est des années 90, sombre et lourd.",
    prompt: "1990s East Coast boom bap hip-hop style, gritty SP-1200 drum machine, dusty soul sample chops, raw boom-bap kick-snare at 90 BPM, organic upright bassline, vinyl crackle and record scratches.",
    imageUrl: "https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=400&auto=format&fit=crop&q=80",
    tags: ["90S BOOM BAP", "HIP-HOP", "GRITTY", "VINYL"],
    genre: "Boom Bap",
    bpm: 90,
    era: "1990s",
    emotion: "Nostalgic Solitude",
    instruments: ["Upright Bass Plucks", "Hard Kick Drum"],
    criticScore: 9.1,
    popularity: 85,
    createdAt: "2026-06-25T21:00:00Z",
    author: "RZA Fan",
    config: {
      era: "1990s",
      genres: ["Boom Bap"],
      textures: ["Dusty & Crackly", "Tape Saturation"],
      instruments: ["Upright Bass Plucks", "Hard Kick Drum"],
      bpm: 90,
      tempoType: "swing",
      postProduction: ["Vinyl Crackle", "Lo-fi Tape Hiss"],
      backgroundSound: "Vinyl Record Spin-Up & Drop"
    }
  },
  {
    id: "preset-6",
    title: "1920s Noir Speakeasy",
    description: "Plongez dans l'ambiance enfumée d'un bar clandestin avec de vieux cuivres et un filtre vinyle fatigué.",
    prompt: "1920s speakeasy jazz session, carbon microphone filter warmth, raw acoustic trumpet and saxophone solos, slow swung piano chords, heavy vinyl crackle, nostalgic and dark mood.",
    imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80",
    tags: ["1920S", "JAZZ", "NOIR", "VINTAGE"],
    genre: "Jazz",
    bpm: 72,
    era: "1920s",
    emotion: "Sensual & Dark",
    instruments: ["Saxophone Solo", "Rhodes Electric Piano", "Brass Horn Section"],
    criticScore: 8.5,
    popularity: 67,
    createdAt: "2026-06-01T23:00:00Z",
    author: "Django",
    config: {
      era: "1920s",
      genres: ["Jazz"],
      textures: ["Dusty & Crackly", "Tape Saturation"],
      instruments: ["Saxophone Solo", "Rhodes Electric Piano", "Brass Horn Section"],
      bpm: 72,
      tempoType: "swing",
      postProduction: ["Vinyl Crackle", "Old Radio Vocals Filter"],
      backgroundSound: "Vinyl Record Spin-Up & Drop"
    }
  },
  {
    id: "preset-7",
    title: "Desert Acoustic Nomad",
    description: "Une balade folk hypnotique, mélangeant guitares sèches scintillantes et bruit du vent estival.",
    prompt: "Acoustic folk, dry acoustic guitar fingerpicking, slow warm drone, sub-bass element, organic shaker percussion, 84 BPM, evoking isolated summer forest and desert wind.",
    imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80",
    tags: ["FOLK", "ACOUSTIC", "NOMAD", "CHILL"],
    genre: "Acoustic Folk",
    bpm: 84,
    era: "2020s",
    emotion: "Nostalgic Solitude",
    instruments: ["Acoustic Guitar", "Fretless Bass Guitar"],
    criticScore: 8.8,
    popularity: 81,
    createdAt: "2026-06-10T12:00:00Z",
    author: "FolkExplorer",
    config: {
      era: "2020s",
      genres: ["Acoustic Folk"],
      textures: ["Warm Analog"],
      instruments: ["Acoustic Guitar", "Fretless Bass Guitar"],
      bpm: 84,
      tempoType: "straight",
      postProduction: ["Stereo Chorus Widening"],
      backgroundSound: "Summer Forest Birds & Wind"
    }
  },
  {
    id: "preset-8",
    title: "Afro-Futurism Beats",
    description: "Des polyrythmes africains couplés à des synthétiseurs modernes, créant une ambiance festive et hypnotique.",
    prompt: "Afrobeats polyrhythmic groove, crisp 105 BPM rhythmic pattern, warm analog synthesizer leads, thick sub bass, bright brass accents, sensual whispered background vocals.",
    imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80",
    tags: ["AFROBEATS", "FUTURE", "POLYRHYTHM", "GROOVE"],
    genre: "Afrobeats",
    bpm: 105,
    era: "2020s",
    emotion: "Uplifting Joy",
    instruments: ["Arpeggiated Synth", "70s Analog Synthesizer Lead", "Hard Kick Drum"],
    criticScore: 9.0,
    popularity: 90,
    createdAt: "2026-06-22T19:40:00Z",
    author: "Kofi_M",
    config: {
      era: "2020s",
      genres: ["Afrobeats", "Electronic"],
      textures: ["Polyrhythmic", "Warm Analog"],
      instruments: ["Arpeggiated Synth", "70s Analog Synthesizer Lead", "Hard Kick Drum"],
      bpm: 105,
      tempoType: "straight",
      postProduction: ["Stereo Chorus Widening"],
      backgroundSound: "Rainy City Street & Traffic"
    }
  }
];
