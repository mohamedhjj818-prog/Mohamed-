import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated v1beta audio client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const app = express();
app.use(express.json({ limit: '1mb' }));

// Simple in-memory cache so re-playing / re-exporting the same promo voiceover is instant
const ttsCache = new Map<string, string>();

app.post('/api/tts', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'مفتاح GEMINI_API_KEY غير متوفر على الخادم.' });
      return;
    }

    const body = req.body as {
      voiceMode?: 'girl' | 'child' | 'owl' | 'hero';
      language?: 'ar-EG' | 'en-US';
      script?: string;
    };

    const allowedModes = ['girl', 'child', 'owl', 'hero'] as const;
    const voiceMode: (typeof allowedModes)[number] = allowedModes.includes(
      body.voiceMode as (typeof allowedModes)[number]
    )
      ? (body.voiceMode as (typeof allowedModes)[number])
      : 'girl';

    const language = body.language === 'en-US' ? 'en-US' : 'ar-EG';
    const rawScript = (body.script || '').trim();
    if (!rawScript) {
      res.status(400).json({ error: 'النص المطلوب تحويله لصوت فارغ.' });
      return;
    }

    const safeScript = rawScript.slice(0, 1200);
    const cacheKey = `${voiceMode}::${language}::${safeScript}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const voiceConfig: Record<
      (typeof allowedModes)[number],
      { voice: string; arStyle: string; enStyle: string }
    > = {
      girl: {
        voice: 'Kore',
        arStyle:
          'Warm, cheerful, enthusiastic young Egyptian girl speaking natural Egyptian Arabic clearly and loudly, like a joyful kids teacher introducing an English alphabet workbook.',
        enStyle:
          'Clear, bright, cheerful young girl pronouncing English alphabet letters and simple words loudly and distinctly for young children.',
      },
      child: {
        voice: 'Zephyr',
        arStyle:
          'Sweet, playful, cheerful young child speaking natural Egyptian Arabic clearly and loudly with happy energy.',
        enStyle:
          'Sweet, happy young child pronouncing English alphabet letters and words clearly, brightly, and distinctly.',
      },
      owl: {
        voice: 'Charon',
        arStyle:
          'Wise, warm, gentle storytelling owl character speaking clear friendly Egyptian Arabic with calm reassuring pacing for kids.',
        enStyle:
          'Warm, gentle, wise storybook owl pronouncing English letters and words slowly, loudly, and crystal clearly for young learners.',
      },
      hero: {
        voice: 'Puck',
        arStyle:
          'Upbeat, energetic, encouraging kids cartoon hero speaking clear enthusiastic Egyptian Arabic loudly.',
        enStyle:
          'Upbeat, crisp, encouraging friendly cartoon companion pronouncing English alphabet letters and words clearly and boldly.',
      },
    };

    const chosen = voiceConfig[voiceMode];
    const style = language === 'en-US' ? chosen.enStyle : chosen.arStyle;

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: [
        {
          type: 'text',
          text: safeScript,
          annotations: [
            {
              type: 'speech_metadata',
              style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language,
            voice: chosen.voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'لم يرجع النموذج ملفاً صوتياً. حاول مرة أخرى.' });
      return;
    }

    ttsCache.set(cacheKey, audio.data);
    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err: unknown) {
    console.error('TTS generation error:', err);
    const message = err instanceof Error ? err.message : 'حدث خطأ أثناء توليد الصوت.';
    res.status(500).json({ error: message });
  }
});

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
