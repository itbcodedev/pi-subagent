import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createAgentSession, SessionManager } from '@earendil-works/pi-coding-agent';
import type { AgentSession } from '@earendil-works/pi-coding-agent';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Store active sessions in memory (for demo purposes)
const sessions = new Map<string, AgentSession>();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', pi: 'ready' });
});

// Create a new session
app.post('/api/sessions', async (_req, res) => {
  try {
    const { session } = await createAgentSession({
      sessionManager: SessionManager.inMemory(),
    });

    const sessionId = crypto.randomUUID();
    sessions.set(sessionId, session);

    res.json({
      sessionId,
      model: session.model ? `${session.model.provider}/${session.model.id}` : null,
      thinkingLevel: session.thinkingLevel,
    });
  } catch (error) {
    console.error('Failed to create session:', error);
    res.status(500).json({
      error: 'Failed to create session',
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

// Send a prompt and stream back events via SSE
app.post('/api/sessions/:sessionId/prompt', async (req, res) => {
  const { sessionId } = req.params;
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'prompt is required' });
    return;
  }

  const session = sessions.get(sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }

  // Set up SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const unsubscribe = session.subscribe((event) => {
    try {
      const data = JSON.stringify(event);
      res.write(`data: ${data}\n\n`);
    } catch (error) {
      console.error('Failed to stream event:', error);
    }
  });

  try {
    await session.prompt(prompt);

    // Send final assistant text as a special event
    const finalText = session.getLastAssistantText();
    res.write(`data: ${JSON.stringify({ type: 'done', text: finalText })}\n\n`);
  } catch (error) {
    console.error('Prompt failed:', error);
    res.write(
      `data: ${JSON.stringify({
        type: 'error',
        message: error instanceof Error ? error.message : String(error),
      })}\n\n`,
    );
  } finally {
    unsubscribe();
    res.end();
  }
});

// Get session info
app.get('/api/sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);

  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }

  res.json({
    sessionId,
    model: session.model ? `${session.model.provider}/${session.model.id}` : null,
    thinkingLevel: session.thinkingLevel,
    messageCount: session.messages.length,
  });
});

// Clean up on shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  for (const session of sessions.values()) {
    session.dispose();
  }
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Pi agent backend running on http://localhost:${PORT}`);
});
