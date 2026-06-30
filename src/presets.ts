import { VibePreset } from "./types";

export const ERAS = [
  { id: "1920s", name: "1920s Speakeasy", description: "Speakeasy Jazz, carbon mic filter, acoustic brass, swing feel" },
  { id: "1950s", name: "1950s Rockabilly", description: "Early rock 'n roll, tape slapback echo, tube warmth, raw energy" },
  { id: "1970s", name: "1970s Funk & Soul", description: "Warm analog, fat bass grooves, slap bass, organic vintage rhythm" },
  { id: "1980s", name: "1980s Synth-Pop", description: "MTV polish, gated snare reverb, DX7 synths, 118 BPM drum machine" },
  { id: "1990s", name: "1990s Boom Bap", description: "East Coast hip-hop, dusty SP-1200 drum samples, upright bass, 92 BPM" },
  { id: "2000s", name: "2000s Pop & R&B", description: "Crisp digital production, glossy MTV polish, heavy autotune harmonies" },
  { id: "2020s", name: "2020s Cyber Synthwave", description: "Futuristic driving bass, heavy sub-bass sidechain, cinematic neon vibes" },
];

export const GENRES = [
  "Symphonic", "Drum and Bass", "Jazz", "Electronic", "Boom Bap", 
  "Synthpop", "Funk", "Lo-fi", "Afrobeats", "Heavy Metal", 
  "Acoustic Folk", "Techno", "R&B", "Trap", "Classic Rock"
];

export const TEXTURES = [
  "Warm Analog", "MTV Polish", "Raw Analog", "Polyrhythmic", 
  "Tape Saturation", "Gated Reverb", "Slapback Echo", "High Fidelity", 
  "Glitchy Grit", "Dusty & Crackly"
];

export const INSTRUMENTS = [
  "70s Analog Synthesizer Lead", "Fretless Bass Guitar", "Brass Horn Section", 
  "Saxophone Solo", "Hard Kick Drum", "Acoustic Drums with Room Reverb", 
  "Upright Bass Plucks", "Cinematic String Sweep", "Rhodes Electric Piano", 
  "Glitch Drum Loop", "808 Sub Bass", "Arpeggiated Synth", "Acoustic Guitar"
];

export const VOCAL_TYPES = [
  "Female Singer", "Male Singer", "Soulful Gospel Choir", 
  "Vocoder Robot", "Whispered Vocals", "Raspy Voice", "Opera Soprano"
];

export const VOCAL_EMOTIONS = [
  "Melancholic Longing", "Energetic Hype", "Torched Ballad Delivery", 
  "Sensual & Dark", "Aggressive Grit", "Uplifting Joy", "Nostalgic Solitude"
];

export const VOCAL_PHRASINGS = [
  "Fast-paced Spoken Word", "Melodic & Airy", "Rhythmic Rap Flow", 
  "Sustained High Notes", "Staccato & Chipped"
];

export const POST_PRODUCTION = [
  "Lo-fi Tape Hiss", "Vinyl Crackle", "Old Radio Vocals Filter", 
  "Heavy Room Reverb", "Glitch Stutter Gate", "Stereo Chorus Widening", 
  "12-bit Bitcrusher Distortion"
];

export const BACKGROUND_SOUNDS = [
  "Rainy City Street & Traffic", "Radio Static & Interference", "Distant Coffee Shop Chatter", 
  "Summer Forest Birds & Wind", "Vinyl Record Spin-Up & Drop", "Deep Underwater Rumble"
];

export const MUSEUM_PRESETS: VibePreset[] = [
  {
    id: "preset-1",
    title: "Midnight Drive Synthesis",
    description: "Un voyage synthwave tout droit sorti des années 80.",
    prompt: "1980s synth-pop, gated snare reverb, DX7 analog synthesizers, driving 118 BPM drum machine, deep rhythmic arpeggiated bassline, futuristic neon city drive atmosphere.",
    imageUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80",
    tags: ["80s VIBE", "SYNTHPOP", "CINEMATIC", "ANALOG"]
  },
  {
    id: "preset-2",
    title: "Symphonic Drum and Bass",
    description: "L'énergie du breakbeat alliée au grandiose de l'orchestre.",
    prompt: "Symphonic Drum and Bass, blending epic cinematic strings and brass with rapid 174 BPM breakbeat percussion, heavy sub-bass, organic violin sweeps, aggressive synth accents.",
    imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80",
    tags: ["SYMPHONIC", "DRUM & BASS", "BREAKBEAT", "EPIC"]
  },
  {
    id: "preset-3",
    title: "Lofi Rainy Coffee Shop",
    description: "Ambiance réconfortante de jazz lo-fi sous la pluie.",
    prompt: "Lo-fi jazz hop, dusty piano chords, upright bass plucks, slow swing drums. lo-fi tape hiss and vinyl crackle effect. background sounds of a rainy street and distant chatter. vocals sound like an old radio.",
    imageUrl: "https://images.unsplash.com/photo-1515002246390-7bf7e8f87b54?w=400&auto=format&fit=crop&q=80",
    tags: ["LO-FI", "JAZZ", "VINYL", "RAINY"]
  },
  {
    id: "preset-4",
    title: "Tech-Luxe Brand Theme",
    description: "Un son épuré et sophistiqué pour une présentation premium.",
    prompt: "starts slow (~70 BPM, swing feel) and gradually accelerates to a fast tempo (~140 BPM, driving straight beat) for the final chorus. feature a '70s analog synthesizer lead and a fretless bass guitar. texture: acoustic drums with heavy room reverb. no guitars.",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
    tags: ["CORPORATE", "MINIMAL", "70S SYNTH", "TEMPO-RAMP"]
  },
  {
    id: "preset-5",
    title: "Old-School Boom Bap",
    description: "Le grain du hip-hop New Yorkais des années 90.",
    prompt: "1990s East Coast boom bap hip-hop style, gritty SP-1200 drum machine, dusty soul sample chops, raw boom-bap kick-snare at 90 BPM, organic upright bassline, vinyl crackle and record scratches.",
    imageUrl: "https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=400&auto=format&fit=crop&q=80",
    tags: ["90S BOOM BAP", "HIP-HOP", "GRITTY", "VINYL"]
  }
];
