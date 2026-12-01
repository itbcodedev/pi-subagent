export interface SessionInfo {
  sessionId: string;
  model: string | null;
  thinkingLevel: string | null;
}

export async function createSession(): Promise<SessionInfo> {
  const response = await fetch('/api/sessions', { method: 'POST' });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create session');
  }

  return response.json();
}

export async function sendPrompt(
  sessionId: string,
  prompt: string,
  onEvent: (event: unknown) => void,
): Promise<void> {
  const response = await fetch(`/api/sessions/${sessionId}/prompt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to send prompt');
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No response body');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data: ')) continue;

      const data = trimmed.slice(6);
      if (data === '[DONE]') continue;

      try {
        const event = JSON.parse(data);
        onEvent(event);
      } catch {
        // Ignore malformed events
      }
    }
  }
}
