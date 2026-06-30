import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header and generous timeout to prevent HeadersTimeoutError
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    timeout: 120000, // 2 minutes timeout
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "SPS Backend running successfully" });
});

// 1. Enhance / Orchestrate Prompt
app.post("/api/prompt/enhance", async (req, res) => {
  try {
    const { state } = req.body;
    if (!state) {
      return res.status(400).json({ error: "Missing module state configuration" });
    }

    const {
      era,
      genres,
      textures,
      instruments,
      customInstruments,
      instrumentTexture,
      exclusions,
      vocalType,
      vocalEmotion,
      vocalPhrasing,
      bpm,
      tempoType,
      postProduction,
      backgroundSound,
    } = state;

    const formattedRequest = `
      Create a high-fidelity prompt for SUNO AI using these parameters:
      - Era: ${era || "none"}
      - Genres: ${genres ? genres.join(", ") : "none"}
      - Textures: ${textures ? textures.join(", ") : "none"}
      - Instruments: ${instruments ? instruments.join(", ") : "none"}
      - Custom instruments: ${customInstruments || "none"}
      - Instrument texture: ${instrumentTexture || "none"}
      - Exclude: ${exclusions || "none"}
      - Vocal: Type: ${vocalType || "none"}, Emotion: ${vocalEmotion || "none"}, Phrasing: ${vocalPhrasing || "none"}
      - BPM/Tempo: ${bpm || "none"} BPM, Type: ${tempoType || "none"}
      - Post-production effects: ${postProduction ? postProduction.join(", ") : "none"}
      - Background ambient sound: ${backgroundSound || "none"}
    `;

    const systemInstruction = `
      You are the ultimate Suno Prompt Studio (SPS) AI music director. 
      Your task is to craft a highly specific, grammatically fluent, single-paragraph music generation prompt (max 100-120 words) designed for Suno AI.
      
      Apply the "Front-loading rule":
      - The absolute first 20-30 words must define the primary Era, Core genres, and dominant tempo/rhythm. This is what Suno's parser weighs most heavily.
      - Add key instruments, acoustic textures, specific vocal styles, and post-production effects in a logical hierarchy.
      - Do not include meta-commentary, introductory remarks, or quotes. Only output the direct prompt.
      - If exclusions are listed (e.g. "no guitars"), write a clause or structure the prompt to avoid them naturally (e.g., using "featuring rich piano and synthesizer, clean layout").
      
      Return a JSON object containing:
      1. 'strongPrompt': The finalized, beautifully formatted music generation prompt.
      2. 'suggestedTitle': A catchy, creative song or vibe title (e.g., 'Retro Midnight', 'Rainy Jazz-hop').
      3. 'explanation': A very brief bullet point of what creative decisions were made to amplify the prompt.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedRequest,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strongPrompt: {
              type: Type.STRING,
              description: "The highly optimized, front-loaded prompt for Suno AI.",
            },
            suggestedTitle: {
              type: Type.STRING,
              description: "A cool, production-ready vibe title.",
            },
            explanation: {
              type: Type.STRING,
              description: "Brief bullet points explaining the additions/improvements.",
            },
          },
          required: ["strongPrompt", "suggestedTitle", "explanation"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Enhance error:", error);
    res.status(500).json({ error: error.message || "Failed to enhance prompt" });
  }
});

// 2. Prompt Critic Endpoint
app.post("/api/prompt/critic", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Missing raw prompt to evaluate" });
    }

    const systemInstruction = `
      You are the 'Suno Prompt Critic' - an elite, helpful AI Music Producer.
      Evaluate the user's raw music generation prompt. 
      Rate it on a scale of 1 to 10 (or 10 to 100, return a clean number from 1 to 10 where 1-3 is Weak, 4-7 is Medium, 8-10 is Strong).
      
      Perform an expert linguistic and musical analysis:
      - Precision: Detect if words are too vague (e.g., 'rap', 'rock') or rich (e.g., '90s Boom-bap, warm tape compression').
      - Era: Identify if any time era is established and front-loaded.
      - Missing Elements: Spot lack of BPM, vocal styles, instrument textures, or audio production details.
      - Redundancies: Point out useless words or filler tags that Suno ignores.
      
      Then, re-write the prompt into an expert, high-fidelity 'Producer Prompt' utilizing best practices (front-loaded era, acoustic parameters, production textures, BPM).
      
      Return a JSON object matching this structure:
      {
        "score": number, (1 to 10)
        "originalPrompt": "string",
        "enhancedPrompt": "string",
        "tempoRecommendation": "string", (e.g. 'Suggère 92 BPM pour le Boom Bap ou 120 BPM pour la House')
        "analysis": {
          "precision": "Weak" | "Medium" | "Strong",
          "eraDetected": "string", (e.g. 'Années 90' or 'Non détectée')
          "missingElements": ["string"],
          "redundancies": ["string"]
        },
        "revampedExplanation": "string" (A concise explanation of why the enhanced version is infinitely better)
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Raw User Prompt: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            originalPrompt: { type: Type.STRING },
            enhancedPrompt: { type: Type.STRING },
            tempoRecommendation: { type: Type.STRING },
            analysis: {
              type: Type.OBJECT,
              properties: {
                precision: { type: Type.STRING },
                eraDetected: { type: Type.STRING },
                missingElements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                redundancies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["precision", "eraDetected", "missingElements", "redundancies"],
            },
            revampedExplanation: { type: Type.STRING },
          },
          required: [
            "score",
            "originalPrompt",
            "enhancedPrompt",
            "tempoRecommendation",
            "analysis",
            "revampedExplanation",
          ],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Critic error:", error);
    res.status(500).json({ error: error.message || "Failed to evaluate prompt" });
  }
});

// 3. Generate Lyrics & performance commands
app.post("/api/prompt/lyrics", async (req, res) => {
  try {
    const { topic, style } = req.body;
    const prompt = `Write brief, structured song lyrics (1 verse, 1 chorus) about "${topic || "Late night drives"}" suitable for Suno AI in the style of "${style || "Synthpop"}". 
    Inject Suno bracket tags such as [Verse], [Chorus], [Instrumental Break], and specific vocal performance tags like [whisper], [soulful vocals], [distorted build-up] between verses to guide the performance dynamically.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional songwriter. Provide the song structure with bracketed commands clearly visible.",
      },
    });

    res.json({ lyrics: response.text });
  } catch (error: any) {
    console.error("Lyrics generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate lyrics" });
  }
});

// 4. Creative Lyrics Assistant (Rewrite & Expand)
app.post("/api/projects/lyrics-assistant", async (req, res) => {
  try {
    const { lyrics, prompt, instruction } = req.body;
    if (!instruction) {
      return res.status(400).json({ error: "Instruction is required for lyrics assistance" });
    }

    const requestText = `
      Current Lyrics:
      """
      ${lyrics || "(Pas encore de paroles)"}
      """

      Suno Style Prompt/Vibe: "${prompt || "Ambient acoustic folk"}"
      
      Instruction to Apply: "${instruction}"
    `;

    const systemInstruction = `
      You are an expert songwriter specializing in writing and structuring lyrics optimized for Suno.com AI music generator.
      Suno relies heavily on bracketed structure tags (e.g. [Intro], [Verse], [Chorus], [Bridge], [Outro], [Instrumental Break]) and vocal cues (e.g. [whisper], [belted vocals], [harmony], [upbeat rhythm]).
      
      Your task is to rewrite or expand the current lyrics based on the user's instructions.
      - Maintain the original feel where appropriate, but fully execute the requested change.
      - Make sure the song structure is clean and well-balanced.
      - Inject creative, fitting bracketed cues.
      - Do not include any extra commentary outside the song content itself. Only provide the formatted lyrics with structure brackets.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: requestText,
      config: {
        systemInstruction,
      },
    });

    res.json({ lyrics: response.text });
  } catch (error: any) {
    console.error("Lyrics assistant error:", error);
    res.status(500).json({ error: error.message || "Failed to process lyrics" });
  }
});

// 5. Intelligent Metadata Auto-Tagger & Analyzer
app.post("/api/projects/auto-tag", async (req, res) => {
  try {
    const { lyrics, prompt } = req.body;
    if (!lyrics && !prompt) {
      return res.status(400).json({ error: "Either lyrics or prompt must be provided to analyze" });
    }

    const requestText = `
      Analyze these song materials for Suno AI:
      Lyrics:
      """
      ${lyrics || "(N/A)"}
      """
      
      Music Vibe Prompt: "${prompt || "N/A"}"
    `;

    const systemInstruction = `
      You are an expert music metadata analyst.
      Analyze the provided prompt or lyrics, then return a detailed JSON configuration with estimated musical qualities.
      
      Return a JSON object matching this structure:
      {
        "bpm": number, (a realistic estimated BPM integer, e.g. 120)
        "key": "string", (a realistic musical key, e.g. "C# Minor", "G Major")
        "mood": "string", (a 1-2 word mood, e.g. "Mélancolique", "Énergique", "Solaire")
        "tags": ["string"], (4-6 relevant genre, instrument, or atmosphere tags, capitalize the first letter, e.g., ["Synthpop", "Retro", "80s", "Drums"])
        "description": "string" (a short 1-sentence artistic pitch/fictional description for the track)
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: requestText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bpm: { type: Type.INTEGER },
            key: { type: Type.STRING },
            mood: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            description: { type: Type.STRING }
          },
          required: ["bpm", "key", "mood", "tags", "description"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Auto-tagger error:", error);
    res.status(500).json({ error: error.message || "Failed to tag track" });
  }
});

// Serve frontend with Vite in dev, static files in prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Suno Prompt Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
