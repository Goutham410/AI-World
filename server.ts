import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tutor', async (req, res) => {
    try {
      const { message, history, activeModule } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'A non-empty question is required.' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const moduleContext = activeModule
        ? `\nActive Course Module:\n- Module ${activeModule.num}: ${activeModule.title} (${activeModule.level})\n- File: ${activeModule.file}\n- Summary: ${activeModule.summary}\n- Takeaways: ${(activeModule.takeaways || []).join('; ')}\n- Reference Code:\n\`\`\`ts\n${activeModule.code}\n\`\`\``
        : '';

      const systemInstruction = `You are TraceMind AI Tutor, a senior Playwright + TypeScript test automation mentor.
Explain concepts clearly and concisely (under 180 words unless a longer code example is requested).
Always prefer accessibility-first locators (getByRole, getByLabel, getByTestId), strict TypeScript types (Page, Locator, APIRequestContext), and web-first auto-retrying assertions. Never recommend page.waitForTimeout().
Include short, practical TypeScript snippets when helpful.${moduleContext}`;

      const formattedHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h: { role?: string; text?: string }) =>
              `${h.role === 'user' ? 'Student' : 'Tutor'}: ${String(h.text ?? '').slice(0, 600)}`
            )
            .join('\n')
        : '';

      const contents = formattedHistory
        ? `Previous conversation:\n${formattedHistory}\n\nStudent question: ${message.trim()}`
        : message.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Empty response received from model.' });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate tutor response.';
      console.error('Tutor API error:', err);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/studio/generate', async (req, res) => {
    try {
      const { scenarioPrompt, targetUrl } = req.body ?? {};
      if (typeof scenarioPrompt !== 'string' || !scenarioPrompt.trim()) {
        return res.status(400).json({ error: 'Please describe the user flow to generate a spec.' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const safeUrl = typeof targetUrl === 'string' && targetUrl.trim() ? targetUrl.trim() : 'https://tracemind.dev';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a complete, strict TypeScript Playwright test file for this scenario at ${safeUrl}:\n\n${scenarioPrompt.trim()}\n\nReturn ONLY the TypeScript code without markdown code fences.`,
        config: {
          systemInstruction:
            'You are a Playwright TypeScript code generator. Output valid, idiomatic @playwright/test TypeScript code using getByRole, getByLabel, getByTestId, and web-first expect() assertions. Never use waitForTimeout. Output raw TypeScript only (no ``` fences).',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const raw = (response.text ?? '').trim();
      const cleaned = raw.replace(/^```(?:ts|typescript)?\s*/i, '').replace(/\s*```$/i, '').trim();
      if (!cleaned) {
        return res.status(502).json({ error: 'Model returned an empty spec.' });
      }

      return res.json({ code: cleaned });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate Playwright spec.';
      console.error('Studio API error:', err);
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TraceMind server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
