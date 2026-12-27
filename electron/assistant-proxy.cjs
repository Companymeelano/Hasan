const toolNames = new Set(['inventory', 'customer_balance', 'orders', 'documents', 'returns', 'purchases', 'payments', 'reports', 'quotes']);
const maxText = 12000;
const maxBody = 256000;
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const failure = (status, message) => json({ error: message }, status);
const clean = (value, max = 250) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const environment = () => ({ endpoint: clean(process.env.ALNASER_AI_ENDPOINT, 500), model: clean(process.env.ALNASER_AI_MODEL, 120), speechModel: clean(process.env.ALNASER_AI_SPEECH_MODEL, 120), transcriptionModel: clean(process.env.ALNASER_AI_TRANSCRIPTION_MODEL, 120), key: clean(process.env.ALNASER_AI_API_KEY, 500) });

function endpointUrl(value) {
  if (!value) throw new Error('آدرس سرویس آنلاین را در تنظیمات دستیار وارد کنید.');
  let url;
  try { url = new URL(value); } catch { throw new Error('آدرس سرویس معتبر نیست.'); }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash || !(url.protocol === 'https:' || url.protocol === 'http:' && local)) throw new Error('آدرس سرویس باید HTTPS باشد؛ HTTP فقط برای سرویس محلی مجاز است.');
  return url.href.replace(/\/$/, '').replace(/\/(chat\/completions|audio\/speech|audio\/transcriptions)$/i, '');
}

function configFor(body, request) {
  const env = environment(); const endpoint = clean(body.endpoint, 500) || env.endpoint; const model = clean(body.model, 120) || env.model; const key = clean(request.headers.get('x-alnaser-ai-key'), 500) || env.key;
  return { endpoint, model, key, speechModel: clean(body.speechModel, 120) || env.speechModel || 'tts-1', transcriptionModel: clean(body.transcriptionModel, 120) || env.transcriptionModel || 'whisper-1' };
}

function validateMessages(value) {
  if (!Array.isArray(value) || !value.length || value.length > 16) throw new Error('پیام‌های گفتگو معتبر نیستند.');
  let size = 0;
  return value.map((entry) => {
    if (!entry || !['system', 'user', 'assistant'].includes(entry.role) || typeof entry.content !== 'string' || entry.content.length > maxText) throw new Error('پیام گفتگو بیش از حد طولانی یا نامعتبر است.');
    size += entry.content.length; if (size > 60000) throw new Error('حجم گفتگو بیش از حد مجاز است.');
    return { role: entry.role, content: entry.content };
  });
}

function validateTools(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > 10) throw new Error('ابزارهای دستیار معتبر نیستند.');
  return value.map((entry) => { if (entry?.type !== 'function' || !toolNames.has(entry.function?.name) || !entry.function.parameters || entry.function.parameters.type !== 'object') throw new Error('ابزار دستیار مجاز نیست.'); return { type: 'function', function: { name: entry.function.name, description: clean(entry.function.description, 1000), parameters: entry.function.parameters } }; });
}

function providerError(status) { if (status === 401 || status === 403) return 'کلید سرویس معتبر نیست یا دسترسی لازم را ندارد.'; if (status === 404) return 'آدرس سرویس یا مدل پیدا نشد.'; if (status === 429) return 'محدودیت درخواست سرویس؛ کمی بعد دوباره تلاش کنید.'; if (status >= 500) return 'سرویس آنلاین موقتاً در دسترس نیست.'; return 'تنظیمات مدل یا درخواست سرویس معتبر نیست.'; }

async function upstream(base, path, key, body, signal, binary = false) {
  let response;
  try { response = await fetch(`${base}/${path}`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, ...(binary ? {} : { 'Content-Type': 'application/json' }), Accept: binary ? 'application/json' : path === 'audio/speech' ? 'audio/mpeg' : 'application/json, text/event-stream' }, body: binary ? body : JSON.stringify(body), signal, redirect: 'error' }); }
  catch (error) { if (error?.name === 'AbortError' || signal?.aborted) throw error; throw new Error('اتصال به سرویس آنلاین ممکن نشد؛ اینترنت و آدرس سرویس را بررسی کنید.'); }
  if (!response.ok) { try { await response.body?.cancel(); } catch {} throw Object.assign(new Error(providerError(response.status)), { status: response.status }); }
  return response;
}

function passthrough(response, contentType) { const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); if (contentType) headers.set('Content-Type', contentType); else if (response.headers.get('content-type')) headers.set('Content-Type', response.headers.get('content-type')); return new Response(response.body, { status: response.status, headers }); }

async function handleAssistantRequest(request) {
  const url = new URL(request.url); const action = url.pathname.replace(/^\/api\/assistant\/?/, ''); const env = environment();
  if (action === 'status' && request.method === 'GET') return json({ available: true, configured: !!(env.endpoint && env.model && env.key), endpoint: env.endpoint, model: env.model, speechModel: env.speechModel, transcriptionModel: env.transcriptionModel, keyAvailable: !!env.key });
  if (!['chat', 'test', 'speech', 'transcribe'].includes(action)) return failure(404, 'مسیر دستیار پیدا نشد.');
  if (request.method !== 'POST') return failure(405, 'روش درخواست معتبر نیست.');
  if (request.headers.get('x-alnaser-assistant') !== '1') return failure(403, 'درخواست دستیار معتبر نیست.');
  if (Number(request.headers.get('content-length') || 0) > maxBody) return failure(413, 'درخواست بیش از حد مجاز است.');
  try {
    const reader = request.body?.getReader(); let size = 0; const parts = []; if (reader) { while (true) { const chunk = await reader.read(); if (chunk.done) break; size += chunk.value.byteLength; if (size > maxBody) { await reader.cancel(); return failure(413, 'درخواست بیش از حد مجاز است.'); } parts.push(Buffer.from(chunk.value)); } }
    const raw = Buffer.concat(parts).toString('utf8'); const body = raw ? JSON.parse(raw) : {}; if (!body || typeof body !== 'object' || Array.isArray(body)) return failure(400, 'درخواست معتبر نیست.');
    const config = configFor(body, request); const base = endpointUrl(config.endpoint); if (!config.key) return failure(400, 'برای اتصال آنلاین، کلید سرویس را در دستیار وارد کنید یا در محیط برنامه تنظیم کنید.');
    const signal = AbortSignal.any ? AbortSignal.any([request.signal, AbortSignal.timeout(45000)]) : request.signal;
    if (action === 'chat' || action === 'test') {
      if (!config.model) return failure(400, 'نام مدل سرویس را در تنظیمات دستیار وارد کنید.');
      const payload = action === 'test' ? { messages: [{ role: 'user', content: 'Reply only with OK.' }], stream: false, max_tokens: 16 } : body.payload || {}; const messages = validateMessages(payload.messages); const tools = validateTools(payload.tools); const stream = action === 'chat' && payload.stream === true; const outgoing = { model: config.model, messages, stream, temperature: 0.2, max_tokens: action === 'test' ? 16 : 700, ...(tools ? { tools, tool_choice: 'auto' } : {}) }; const response = await upstream(base, 'chat/completions', config.key, outgoing, signal); if (stream) return passthrough(response, 'text/event-stream; charset=utf-8'); const data = await response.json(); return json(data);
    }
    if (action === 'speech') {
      const text = clean(body.text, 2000); if (!text) return failure(400, 'متنی برای پخش صوتی وجود ندارد.'); const voice = clean(body.voice, 80) || 'alloy'; const response = await upstream(base, 'audio/speech', config.key, { model: config.speechModel, voice, input: text, response_format: 'mp3' }, signal); if (!response.headers.get('content-type')?.startsWith('audio/')) { await response.body?.cancel(); return failure(502, 'سرویس فایل صوتی معتبر برنگرداند.'); } return passthrough(response, response.headers.get('content-type'));
    }
    const audio = clean(body.audio, 180000); const mime = clean(body.mime, 100); if (!audio || !/^audio\/(webm|ogg|mp4|wav|mpeg)(;[^,]+)?$/i.test(mime)) return failure(400, 'فایل صوتی معتبر برای تشخیص گفتار ارسال نشده است.'); const bytes = Buffer.from(audio, 'base64'); if (!bytes.length || bytes.length > 120000) return failure(413, 'ضبط صوتی بیش از حد مجاز است.'); const extension = mime.includes('ogg') ? 'ogg' : mime.includes('mp4') ? 'm4a' : mime.includes('wav') ? 'wav' : mime.includes('mpeg') ? 'mp3' : 'webm'; const form = new FormData(); form.append('file', new Blob([bytes], { type: mime }), `speech.${extension}`); form.append('model', config.transcriptionModel); form.append('language', 'fa'); const response = await upstream(base, 'audio/transcriptions', config.key, form, signal, true); const data = await response.json(); return json({ text: clean(data.text, 4000) });
  } catch (error) { if (error?.name === 'AbortError') return failure(499, 'درخواست لغو شد.'); if (error?.status) return failure(error.status, error.message); return failure(400, error instanceof Error ? error.message : 'درخواست دستیار نامعتبر است.'); }
}

module.exports = { handleAssistantRequest };
