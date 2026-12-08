import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: '5mb' }));

  const apiKey = process.env.GEMINI_API_KEY || '';
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // Gemini AI Poll Insights Endpoint
  app.post('/api/poll-insights', async (req, res) => {
    try {
      const {
        question,
        description = '',
        category = 'General',
        district = 'All Kerala',
        options = [],
        votes = {},
        totalVotes = 0,
      } = req.body;

      if (!question || !Array.isArray(options) || options.length === 0) {
        return res.status(400).json({ error: 'Question and valid options are required' });
      }

      // If votes are cast, calculate breakdown
      const breakdown = options
        .map((opt: string, idx: number) => {
          const count = Number(votes[idx] || votes[String(idx)] || 0);
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          return `- Option "${opt}": ${count} votes (${pct}%)`;
        })
        .join('\n');

      let resultJson = null;

      if (ai) {
        try {
          const prompt = `You are an expert Kerala public policy analyst and civic researcher for the Akshaya Jana Sahaya citizen platform.
Analyze this live citizen opinion poll:

Poll Question: "${question}"
Category: "${category}"
District Scope: "${district}"
Context Details: "${description || 'Community public poll'}"
Total Votes Cast: ${totalVotes}
Options & Breakdown:
${breakdown}

Analyze the public pulse and output ONLY a valid JSON object with these exact keys:
{
  "sentiment": "Short 3-6 word sentiment label (e.g., 'Strong Consensus for Policy Shift' or 'Deeply Divided Public Opinion')",
  "summary": "2-3 clear sentences summarizing what this voting distribution indicates about Kerala public sentiment.",
  "proVsCon": "2-3 balanced sentences detailing the civic rationale behind the leading responses.",
  "civicImplication": "2 sentences describing actionable implications for Kerala local self-government, Akshaya centres, or community welfare.",
  "recommendation": "1 actionable sentence advising citizens and authorities on constructive next steps."
}`;

          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
            },
          });

          const rawText = (response.text || '').trim();
          if (rawText) {
            resultJson = JSON.parse(rawText);
          }
        } catch (apiErr) {
          console.warn('Gemini API call failed, generating analytical heuristic fallback:', apiErr);
        }
      }

      // Fallback heuristics if Gemini API was unavailable or errored
      if (!resultJson) {
        let maxOption = options[0];
        let maxCount = 0;
        let maxPct = 0;

        options.forEach((opt: string, idx: number) => {
          const count = Number(votes[idx] || votes[String(idx)] || 0);
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          if (count >= maxCount) {
            maxCount = count;
            maxOption = opt;
            maxPct = pct;
          }
        });

        let sentiment = 'Active Citizen Discussion';
        if (totalVotes === 0) {
          sentiment = 'Voting Just Begun';
        } else if (maxPct >= 65) {
          sentiment = `Strong Majority for "${maxOption}"`;
        } else if (maxPct >= 45) {
          sentiment = 'Plurality Leaning with Active Debate';
        } else {
          sentiment = 'Evenly Contested Public Opinion';
        }

        resultJson = {
          sentiment,
          summary: totalVotes > 0
            ? `With ${totalVotes} citizen votes registered, public opinion indicates a primary preference for "${maxOption}" (${maxPct}% of tally), highlighting key community expectations in ${district}.`
            : `Poll opened for citizen participation across ${district}. Initial votes are being collected to gauge community consensus.`,
          proVsCon: totalVotes > 0
            ? `Citizens favoring "${maxOption}" cite tangible service efficiency and local accessibility, while alternative options reflect considerations around implementation logistics and regional equity.`
            : 'Early voters are evaluating practical public welfare outcomes versus budgetary and logistical considerations.',
          civicImplication: `Findings provide direct grassroots feedback for ${district} civic representatives and Akshaya service coordinators to prioritize community-first policy decisions.`,
          recommendation: 'Encourage local resident associations and Ward Sabhas to review and incorporate these community voting trends.',
        };
      }

      return res.json({
        success: true,
        insights: resultJson,
        analyzedAt: Date.now(),
      });
    } catch (err) {
      console.error('Error in /api/poll-insights:', err);
      return res.status(500).json({
        error: 'Failed to generate poll insights',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  });

  // Google Input Tools Phonetic Transliteration Endpoint (Manglish, Hinglish, Tanglish, etc.)
  const ALLOWED_ITC = new Set([
    'ml-t-i0-und',
    'hi-t-i0-und',
    'ta-t-i0-und',
    'kn-t-i0-und',
    'te-t-i0-und',
    'bn-t-i0-und',
    'mr-t-i0-und',
    'gu-t-i0-und',
    'ar-t-i0-und',
  ]);

  app.get('/api/transliterate', async (req, res) => {
    try {
      const text = typeof req.query.text === 'string' ? req.query.text.trim() : '';
      const itc = typeof req.query.itc === 'string' ? req.query.itc.trim() : 'ml-t-i0-und';

      if (!text || text.length > 80) {
        return res.json({ word: text, candidates: [] });
      }
      if (!ALLOWED_ITC.has(itc)) {
        return res.status(400).json({ error: 'Unsupported transliteration language code' });
      }

      const url = `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=${encodeURIComponent(itc)}&num=6&cp=0&cs=1&ie=utf-8&oe=utf-8`;
      const upstream = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!upstream.ok) {
        return res.status(502).json({ error: `Upstream transliteration status ${upstream.status}` });
      }
      const data = await upstream.json();
      const candidates =
        Array.isArray(data) &&
        data[0] === 'SUCCESS' &&
        Array.isArray(data[1]?.[0]?.[1])
          ? (data[1][0][1] as string[])
          : [];

      return res.json({ word: text, itc, candidates });
    } catch (err) {
      return res.status(500).json({
        error: 'Transliteration request failed',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  });

  // AI Image & Poster Design Endpoint powered by Gemini 4 Hydrogen (free-tier compatible)
  app.post('/api/ai-image', async (req, res) => {
    try {
      const {
        prompt = '',
        style = 'Kerala Civic Poster',
        aspectRatio = '16:9',
        subtitle = '',
        badge = 'AKSHAYA JANA SAHAYA',
      } = req.body as {
        prompt?: string;
        style?: string;
        aspectRatio?: '16:9' | '1:1' | '4:3';
        subtitle?: string;
        badge?: string;
      };

      const cleanPrompt = String(prompt).trim();
      if (!cleanPrompt || cleanPrompt.length < 3) {
        return res.status(400).json({ error: 'Please describe the image or poster you want to create.' });
      }

      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured on the server. Check Settings > Secrets.',
          code: 'API_KEY_MISSING',
        });
      }

      const dims =
        aspectRatio === '1:1'
          ? { w: 1024, h: 1024 }
          : aspectRatio === '4:3'
            ? { w: 1200, h: 900 }
            : { w: 1200, h: 675 };

      const systemInstruction = `You are an expert graphic designer and Kerala civic illustrator for Akshaya Jana Sahaya — People Link.
Design a rich, visually striking vector illustration scene in SVG markup (ONLY geometric primitives: <defs>, <linearGradient>, <radialGradient>, <stop>, <rect>, <circle>, <ellipse>, <path>, <polygon>, <g> — NEVER <script>, <foreignObject>, <image>, on* attributes, or <text> tags) within viewBox="0 0 ${dims.w} ${dims.h}".
The SVG shapes will form the background artwork & focal visual illustration on the right/center-back of a high-impact public poster/artwork, while crisp typography will be overlaid cleanly.
Make the illustration vibrant, layered, culturally rooted, modern, and clear to read.`;

      const userMessage = `Create a custom ${aspectRatio} (${dims.w}x${dims.h}) visual poster composition for:
Topic / Prompt: "${cleanPrompt.slice(0, 400)}"
Visual Style: "${style}"
Optional Subtitle: "${String(subtitle).slice(0, 180)}"
Badge Hint: "${String(badge).slice(0, 50)}"

Output JSON matching the schema:
- title: Punchy poster headline (in the same language/script as the prompt if Malayalam/Hindi/English, max 75 chars)
- subtitle: Engaging supporting line (max 130 chars)
- badge: Short uppercase badge tag (max 28 chars)
- footerTag: Short callout or helpline tag (max 45 chars)
- palette: Deep cohesive hex colors (bgStart, bgEnd, accent, accentSoft, textColor)
- svgElements: Pure inner SVG elements (no outer <svg> tag, NO <text>, NO <script>, NO <image>) spanning 0 0 ${dims.w} ${dims.h} with glowing gradients, layered waves/skylines/symbols relevant to "${cleanPrompt.slice(0, 120)}" positioned harmoniously so text on the left/lower-left stays legible.`;

      const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let responseText = '';
      let lastErrMsg = '';

      for (const modelName of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: userMessage,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  badge: { type: Type.STRING },
                  footerTag: { type: Type.STRING },
                  palette: {
                    type: Type.OBJECT,
                    properties: {
                      bgStart: { type: Type.STRING },
                      bgEnd: { type: Type.STRING },
                      accent: { type: Type.STRING },
                      accentSoft: { type: Type.STRING },
                      textColor: { type: Type.STRING },
                    },
                    required: ['bgStart', 'bgEnd', 'accent', 'accentSoft', 'textColor'],
                  },
                  svgElements: { type: Type.STRING },
                },
                required: ['title', 'subtitle', 'badge', 'footerTag', 'palette', 'svgElements'],
              },
            },
          });
          responseText = (response.text || '').trim();
          if (responseText) break;
        } catch (err) {
          lastErrMsg = err instanceof Error ? err.message : String(err);
          console.warn(`AI image attempt (${modelName}) failed:`, lastErrMsg);
          if (
            lastErrMsg.includes('API_KEY_INVALID') ||
            lastErrMsg.includes('PERMISSION_DENIED') ||
            lastErrMsg.includes('403')
          ) {
            break;
          }
        }
      }

      if (!responseText) {
        if (
          lastErrMsg.includes('API_KEY_INVALID') ||
          lastErrMsg.includes('PERMISSION_DENIED') ||
          lastErrMsg.includes('403')
        ) {
          return res.status(403).json({
            error: 'Gemini API key error or permission denied. Please verify your API key in Settings > Secrets.',
            details: lastErrMsg,
          });
        }
        if (lastErrMsg.includes('503') || lastErrMsg.includes('UNAVAILABLE')) {
          return res.status(503).json({
            error: 'AI visual studio is experiencing high demand right now. Please tap Create again in a moment.',
            details: lastErrMsg,
          });
        }
        return res.status(502).json({
          error: 'Unable to generate AI visual design right now. Please try again.',
          details: lastErrMsg || 'Empty response from AI model',
        });
      }

      const parsed = JSON.parse(responseText);

      // Sanitize svgElements defensively (strip any script/foreignObject/event handlers/image tags)
      const safeSvgElements = String(parsed.svgElements || '')
        .replace(/<\s*(script|foreignObject|iframe|object|embed|image|use)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
        .replace(/<\s*(script|foreignObject|iframe|object|embed|image|use)[^>]*\/?\s*>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '');

      return res.json({
        success: true,
        design: {
          ...parsed,
          svgElements: safeSvgElements,
          width: dims.w,
          height: dims.h,
          aspectRatio,
          style,
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Error in /api/ai-image:', msg);
      return res.status(500).json({
        error: 'Failed to generate AI visual design',
        details: msg,
      });
    }
  });

  // Mount Vite middlewares in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
      plugins: [
        {
          name: 'disable-vite-client-hmr-ws',
          enforce: 'post',
          transform(code, id) {
            const normalizedId = id.replace(/\\/g, '/');
            if (normalizedId.endsWith('vite/dist/client/client.mjs')) {
              return {
                code: code
                  .replace(
                    /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
                    'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });'
                  )
                  .replace(
                    'setupForwardConsoleHandler(transport, forwardConsole);',
                    '/* forwardConsole disabled */'
                  ),
                map: null,
              };
            }
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve dist folder
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Akshaya Jana Sahaya server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
