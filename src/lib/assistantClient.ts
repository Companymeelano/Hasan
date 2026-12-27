import type { AssistantFact } from './assistant';
import { assistantFactMessage, assistantSystemPrompt, assistantToolNames, assistantToolsSchema, runAssistantTool } from './assistant';
import type { Data } from '../types';

export interface AssistantProviderConfig { endpoint: string; model: string; key: string; speechModel?: string; transcriptionModel?: string; voice?: string }
export interface AssistantProviderStatus { available: boolean; configured: boolean; endpoint?: string; model?: string; speechModel?: string; transcriptionModel?: string; keyAvailable?: boolean }
export interface AssistantChatMessage { role: 'system' | 'user' | 'assistant'; content: string }
export interface AssistantStreamEvent { text?: string; error?: string; done?: boolean }

const header = { 'Content-Type': 'application/json', 'x-alnaser-assistant': '1' };
const configBody = (config: AssistantProviderConfig) => ({ endpoint: config.endpoint, model: config.model, speechModel: config.speechModel, transcriptionModel: config.transcriptionModel });
const requestHeaders = (config: AssistantProviderConfig) => ({ ...header, ...(config.key ? { 'x-alnaser-ai-key': config.key } : {}) });

function desktopRequest(action: string, body: unknown, config: AssistantProviderConfig, signal?: AbortSignal): Promise<Response> {
  const desktop = window.desktop; if (!desktop?.assistantStart || !desktop.assistantSubscribe || !desktop.assistantCancel) return Promise.reject(new Error('ارتباط دستیار در نسخهٔ دسکتاپ در دسترس نیست.'));
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`; let controller: ReadableStreamDefaultController<Uint8Array> | undefined; let resolved = false; let unsubscribe = () => {}; let resolve: (response: Response) => void = () => {}; let reject: (error: unknown) => void = () => {};
  const stream = new ReadableStream<Uint8Array>({ start(value) { controller = value; }, cancel() { void desktop.assistantCancel!(id); } });
  const result = new Promise<Response>((yes, no) => { resolve = yes; reject = no; });
  const abort = () => { void desktop.assistantCancel!(id); if (!resolved) reject(new DOMException('Aborted', 'AbortError')); else controller?.error(new DOMException('Aborted', 'AbortError')); unsubscribe(); };
  if (signal?.aborted) { abort(); return result; }
  unsubscribe = desktop.assistantSubscribe((event) => { if (event.id !== id) return; if (event.type === 'start') { resolved = true; resolve(new Response(stream, { status: event.status || 200, headers: event.headers })); } else if (event.type === 'chunk' && event.data) controller?.enqueue(new Uint8Array(event.data)); else if (event.type === 'end') { controller?.close(); unsubscribe(); signal?.removeEventListener('abort', abort); } else if (event.type === 'error') { const error = new Error(event.message || 'ارتباط دستیار قطع شد.'); if (!resolved) reject(error); else controller?.error(error); unsubscribe(); signal?.removeEventListener('abort', abort); } });
  signal?.addEventListener('abort', abort, { once: true }); void desktop.assistantStart(id, { action, body, key: config.key }).catch((error) => { reject(error); unsubscribe(); signal?.removeEventListener('abort', abort); }); return result;
}

async function request(action: string, body: unknown, config: AssistantProviderConfig, signal?: AbortSignal) { if (window.desktop?.assistantStart) return desktopRequest(action, body, config, signal); return fetch(`/api/assistant/${action}`, { method: 'POST', headers: requestHeaders(config), body: JSON.stringify(body), signal }); }

export async function assistantStatus(): Promise<AssistantProviderStatus> { try { if (window.desktop?.assistantStatus) return await window.desktop.assistantStatus(); const response = await fetch('/api/assistant/status', { cache: 'no-store' }); if (!response.ok) return { available: false, configured: false }; return await response.json() as AssistantProviderStatus; } catch { return { available: false, configured: false }; } }

async function errorText(response: Response) { try { const value = await response.json(); return typeof value.error === 'string' ? value.error : 'سرویس آنلاین پاسخ معتبر نداد.'; } catch { return 'سرویس آنلاین پاسخ معتبر نداد.'; } }

export async function testAssistantProvider(config: AssistantProviderConfig, signal?: AbortSignal) { const response = await request('test', configBody(config), config, signal); if (!response.ok) throw new Error(await errorText(response)); const value = await response.json(); if (!value.choices?.[0]?.message?.content) throw new Error('سرویس پاسخ متنی معتبر نداد.'); return true; }

export async function transcribeAssistantAudio(config: AssistantProviderConfig, blob: Blob, signal?: AbortSignal) { const bytes = new Uint8Array(await blob.arrayBuffer()); let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte); const response = await request('transcribe', { ...configBody(config), audio: btoa(binary), mime: blob.type || 'audio/webm' }, config, signal); if (!response.ok) throw new Error(await errorText(response)); const value = await response.json(); if (!value.text) throw new Error('صدای قابل تشخیص در ضبط پیدا نشد.'); return value.text as string; }

export async function assistantSpeechAudio(config: AssistantProviderConfig, text: string, signal?: AbortSignal) { const response = await request('speech', { ...configBody(config), text, voice: config.voice || 'alloy' }, config, signal); if (!response.ok) throw new Error(await errorText(response)); return response.blob(); }

function contentText(content: unknown): string { if (typeof content === 'string') return content; if (Array.isArray(content)) return content.map((part) => typeof part === 'string' ? part : part && typeof part === 'object' && typeof part.text === 'string' ? part.text : '').join(''); return ''; }

export async function* readAssistantStream(response: Response): AsyncGenerator<AssistantStreamEvent> {
  if (!response.ok) { yield { error: await errorText(response) }; return; } const contentType = response.headers.get('content-type') || ''; if (!response.body) return; if (!contentType.includes('text/event-stream')) { try { const value = await response.json(); const text = contentText(value.choices?.[0]?.message?.content || value.choices?.[0]?.delta?.content); if (text) yield { text }; else if (value.error) yield { error: typeof value.error === 'string' ? value.error : 'سرویس پاسخ معتبر نداد.' }; } catch { yield { error: 'پاسخ سرویس قابل خواندن نیست.' }; } return; }
  const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = ''; let pending = ''; const parse = (line: string): AssistantStreamEvent | undefined => { const raw = line.trim(); if (!raw.startsWith('data:')) return; const value = raw.slice(5).trim(); if (value === '[DONE]') return { done: true }; if (!value) return; try { const parsed = JSON.parse(value); if (parsed.error) return { error: typeof parsed.error === 'string' ? parsed.error : 'سرویس پاسخ معتبر نداد.' }; const delta = parsed.choices?.[0]?.delta; const text = contentText(delta?.content ?? parsed.choices?.[0]?.message?.content); return text ? { text } : undefined; } catch { return undefined; } };
  while (true) { const chunk = await reader.read(); if (chunk.done) break; buffer += decoder.decode(chunk.value, { stream: true }); const lines = buffer.split(/\r?\n/); buffer = lines.pop() || ''; for (const line of lines) { if (!line.trim()) { if (pending) { const event = parse(pending); pending = ''; if (event) yield event; if (event?.done) return; } } else if (line.startsWith('data:')) { if (pending) pending += `\n${line.slice(5).trim()}`; else pending = line; } } }
  buffer += decoder.decode(); if (pending || buffer.trim()) { const event = parse(pending || buffer); if (event) yield event; }
}

export async function resolveAssistantTools(config: AssistantProviderConfig, data: Data, question: string, history: string[], signal?: AbortSignal): Promise<AssistantFact[]> {
  const messages: AssistantChatMessage[] = [{ role: 'system', content: assistantSystemPrompt() }, ...history.slice(-3).map((content) => ({ role: 'user' as const, content })), { role: 'user', content: question }]; const response = await request('chat', { ...configBody(config), payload: { messages, tools: assistantToolsSchema(), stream: false } }, config, signal); if (!response.ok) throw new Error(await errorText(response)); const value = await response.json(); const calls = value.choices?.[0]?.message?.tool_calls; if (!Array.isArray(calls)) return []; const facts: AssistantFact[] = []; for (const call of calls.slice(0, 3)) { const name = call?.function?.name; if (!assistantToolNames.includes(name)) continue; let args: unknown = {}; try { args = JSON.parse(call.function.arguments || '{}'); } catch { continue; } facts.push(runAssistantTool(data, name, args)); } return facts;
}

export async function streamAssistantAnswer(config: AssistantProviderConfig, question: string, history: string[], facts: AssistantFact[], onText: (text: string) => void, signal?: AbortSignal) {
  const messages: AssistantChatMessage[] = [{ role: 'system', content: assistantSystemPrompt() }, ...history.slice(-3).map((content) => ({ role: 'user' as const, content })), { role: 'user', content: question }]; const factMessage = assistantFactMessage(facts); if (factMessage) messages.push({ role: 'system', content: factMessage }); const response = await request('chat', { ...configBody(config), payload: { messages, stream: true } }, config, signal); let text = ''; for await (const event of readAssistantStream(response)) { if (event.error) throw new Error(event.error); if (event.text) { text += event.text; onText(event.text); } if (event.done) break; } if (!text.trim()) throw new Error('سرویس پاسخ متنی نداد.'); return text;
}
