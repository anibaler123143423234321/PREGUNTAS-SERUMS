import AI_PROMPTS from '../data/aiPrompts.json';
import { SERUMS_RANDOM_TOPIC_SEEDS, getRandomPeruLocation } from '../data/serumsPearls';
import { CAREERS } from '../data/careers';
import { getSupabaseClient } from './supabaseClient';
import { sanitizeInput } from '../utils/securitySanitizer';
import { buildNormContext, findNormTopic, pickTrendingTopic, TEMARIO_TOPICS } from '../data/normasClave';
import { REFERENCE_SOURCES } from '../data/referenceSources';

// Sin tema escrito, la mitad de las preguntas sale de las normas con más peso en el examen reciente
// y la otra mitad de todo el temario, para que no se repitan siempre los mismos temas
const TREND_TOPIC_SHARE = 0.5;
const TEMARIO_TOPIC_SEEDS = [...SERUMS_RANDOM_TOPIC_SEEDS, ...TEMARIO_TOPICS.map((t) => t.topic)];

const OFFICIAL_DOCUMENTS = {
  'NTS_021_Categorizacion_MINSA_V03_texto.pdf': 'nts021',
  'NTS_105_Salud_Materna_RM827_2013.pdf': 'nts105',
  'NTS_198_Control_Vectorial_2023.pdf': 'nts198',
  'NTS_211_Dengue_Clinico_2024.pdf': 'nts211',
  'NTS_242_Cadena_de_Frio_2026.pdf': 'nts242'
};
const OFFICIAL_PAGES_STOP_WORDS = new Set([
  'para', 'sobre', 'segun', 'entre', 'desde', 'hasta', 'cuando', 'donde', 'como', 'cual',
  'que', 'del', 'las', 'los', 'una', 'uno', 'por', 'con', 'sin', 'sus', 'esta', 'este',
  'salud', 'atencion', 'norma', 'serums', 'peru', 'establecimiento', 'establecimientos'
]);
let officialPagesPromise;

function normalizeSourceSearchText(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

async function loadOfficialDocumentPages() {
  if (!officialPagesPromise) {
    const base = String(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    officialPagesPromise = fetch(`${base}normas/minsa_sources.txt`)
      .then((response) => (response.ok ? response.text() : ''))
      .then((text) => {
        const pages = [];
        const documents = text.split(/(?=^# Fuente:)/m);
        documents.forEach((document) => {
          const filename = /^# Fuente:\s*(.+)$/m.exec(document)?.[1]?.trim();
          const sourceId = OFFICIAL_DOCUMENTS[filename];
          if (!sourceId) return;
          const pageSections = document.split(/^## Página (\d+)\s*$/m);
          for (let index = 1; index + 1 < pageSections.length; index += 2) {
            const pageText = pageSections[index + 1].trim();
            if (pageText && !pageText.startsWith('[Página sin texto reconocible]')) {
              pages.push({ sourceId, page: Number(pageSections[index]), text: pageText });
            }
          }
        });
        return pages;
      })
      .catch(() => []);
  }
  return officialPagesPromise;
}

async function retrieveOfficialDocumentPages(query, topicDef) {
  const queryTokens = [...new Set(normalizeSourceSearchText(`${query || ''} ${topicDef?.topic || ''} ${topicDef?.label || ''}`)
    .match(/[a-z0-9]{4,}/g) || [])]
    .filter((token) => !OFFICIAL_PAGES_STOP_WORDS.has(token))
    .slice(0, 18);
  if (queryTokens.length < 2) return [];

  const expectedSources = new Set(topicDef?.sourceIds || []);
  const pages = await loadOfficialDocumentPages();
  return pages
    .map((page) => {
      const content = normalizeSourceSearchText(page.text);
      const hits = queryTokens.reduce((count, token) => count + (content.includes(token) ? 1 : 0), 0);
      const sourceBoost = expectedSources.has(page.sourceId) ? 1.5 : 0;
      return { ...page, score: hits + sourceBoost, hits };
    })
    .filter((page) => page.hits >= 1)
    .sort((a, b) => b.score - a.score || a.page - b.page)
    .slice(0, 4)
    .map((page) => {
      const source = REFERENCE_SOURCES.find((item) => item.id === page.sourceId);
      return { ...page, citation: source?.citation || page.sourceId };
    });
}

// Configuración de IA en .env (ver .env.example). VITE_AI_BASE_URL + VITE_AI_API_KEY + VITE_AI_MODEL
// sirven para cualquier API compatible con OpenAI (Groq, OpenRouter, Together…). Se siguen aceptando
// VITE_GROQ_API_KEY, VITE_GEMINI_API_KEY y VITE_NVIDIA_API_KEY. Toda variable VITE_ queda dentro del
// JavaScript público de la app. El usuario puede pegar otra clave en "⚙️ Claves"; si no hay ninguna,
// se usa la función de servidor /.netlify/functions/ai-generate.
const env = import.meta.env;
const ENV_AI_KEY = (env.VITE_AI_API_KEY || '').trim();
const ENV_AI_BASE_URL = (env.VITE_AI_BASE_URL || '').trim().replace(/\/+$/, '');
const ENV_AI_MODEL = (env.VITE_AI_MODEL || '').trim();
const ENV_AI_HOST = hostOf(ENV_AI_BASE_URL);
const ENV_AI_IS_GROQ = !ENV_AI_BASE_URL || ENV_AI_HOST === 'api.groq.com';
export const DEFAULT_API_KEY = (ENV_AI_KEY || env.VITE_GROQ_API_KEY || env.VITE_GEMINI_API_KEY || env.VITE_NVIDIA_API_KEY || '').trim();
// Solo guarda una clave pegada por el usuario: la de .env nunca se copia aquí, así cambiarla en .env surte efecto.
export const AI_KEY_STORAGE = 'serums_ai_custom_api_key';
const SERVER_AI_ENDPOINT = '/.netlify/functions/ai-generate';
const NVIDIA_MODEL = 'meta/llama-3.2-11b-vision-instruct';
const GROQ_BASE_URL = ENV_AI_IS_GROQ && ENV_AI_BASE_URL ? ENV_AI_BASE_URL : 'https://api.groq.com/openai/v1';
export const GROQ_MODEL = (ENV_AI_IS_GROQ && ENV_AI_MODEL) || 'openai/gpt-oss-120b';
const GEMINI_MODEL = 'gemini-3.8-flash'; // gemini-1.5-flash fue retirado por Google

// Versiones anteriores copiaban la clave de .env a esta entrada y después la preferían sobre .env.
try { localStorage.removeItem('serums_ai_active_api_key'); } catch { /* sin almacenamiento local */ }

function hostOf(url) {
  try { return new URL(url).hostname; } catch { return ''; }
}

export function getStoredAiKey() {
  try {
    const raw = localStorage.getItem(AI_KEY_STORAGE);
    return (raw ? String(JSON.parse(raw) || '').trim() : '') || DEFAULT_API_KEY;
  } catch {
    return DEFAULT_API_KEY;
  }
}

// Determinar proveedor de IA: la clave de .env va a VITE_AI_BASE_URL; las demás se reconocen por su prefijo
export function detectAiProvider(apiKey = '') {
  const key = apiKey.trim();
  if (key && key === ENV_AI_KEY && !ENV_AI_IS_GROQ) return 'openai';
  if (key.startsWith('gsk_')) return 'groq';
  if (key.startsWith('AIzaSy')) return 'gemini';
  if (key.startsWith('nvapi-')) return 'nvidia';
  return 'nvidia'; // Por defecto
}

/**
 * Parser JSON resiliente que repara automaticamente anomalias de sintaxis comunes de LLM:
 * 1. Llaves sin cerrar en objetos internos (ej. options: { A: '...', correctAnswer: '...')
 * 2. Comillas no escapadas o comas sobrantes al final
 * 3. Extractor regex de emergencia si falla el parseo estandar
 */
// Explicación escrita a medias (respuesta cortada por el límite de tokens): se conserva lo legible
function rescueTruncatedExplanation(text) {
  const m = String(text || '').match(/"explanation"\s*:\s*"([\s\S]*)$/);
  if (!m) return '';
  const partial = m[1]
    .split(/"\s*,\s*"(?:pearl|references|whyThisQuestion|category)"/)[0]
    .replace(/["}\s\\]+$/, '');
  if (partial.length < 40) return '';
  return `${partial.replace(/\\n/g, '\n').replace(/\\"/g, '"')}…`;
}

function parseResilientAiJson(rawContent, defaultCategory = 'salud_publica') {
  if (!rawContent || typeof rawContent !== 'string') {
    throw new Error('La IA devolvió una respuesta vacía.');
  }

  let text = rawContent.trim();

  // Limpiar bloques de codigo markdown si estan presentes
  if (text.includes('```json')) {
    text = text.split('```json')[1].split('```')[0].trim();
  } else if (text.includes('```')) {
    text = text.split('```')[1].split('```')[0].trim();
  }

  // Encontrar la primera { y la ultima }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  // Si la IA llegó a su límite de tokens, la explicación queda a medias DESPUÉS de la última }: se rescata
  const truncatedExp = rescueTruncatedExplanation(firstBrace !== -1 ? text.slice(firstBrace) : text);
  const withRescue = (parsed) => (parsed.explanation || !truncatedExp ? parsed : { ...parsed, explanation: truncatedExp });
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.substring(firstBrace, lastBrace + 1);
  }

  // 1. Intento directo con JSON.parse
  try {
    const parsed = JSON.parse(text);
    if (parsed && parsed.question && parsed.options) {
      return sanitizeParsedObject(withRescue(parsed), defaultCategory);
    }
  } catch (e1) {
    // Continuar a auto-reparacion
  }

  // 2. Auto-reparaciones sintacticas
  let repaired = text;

  // Reparar objeto "options" sin cerrar
  repaired = repaired.replace(/"options"\s*:\s*\{([^}]+?)(,\s*"correctAnswer")/g, '"options": {$1}$2');

  // Reparar llave de cierre faltante al final
  if (!repaired.endsWith('}')) {
    repaired = repaired + '}';
  }

  // Reparar comas sobrantes
  repaired = repaired.replace(/,\s*([}\]])/g, '$1');

  try {
    const parsed = JSON.parse(repaired);
    if (parsed && parsed.question) {
      return sanitizeParsedObject(withRescue(parsed), defaultCategory);
    }
  } catch (e2) {
    // Continuar a extraccion por expresiones regulares
  }

  // 3. Extraccion de emergencia con Regex multilínea
  const extractField = (pattern) => {
    const match = text.match(pattern);
    return match ? match[1].replace(/\\"/g, '"').trim() : '';
  };

  const question = extractField(/"question"\s*:\s*"([^"]+)"/) || extractField(/"question"\s*:\s*`([^`]+)`/);
  const optA = extractField(/"A"\s*:\s*"([^"]+)"/);
  const optB = extractField(/"B"\s*:\s*"([^"]+)"/);
  const optC = extractField(/"C"\s*:\s*"([^"]+)"/);
  const optD = extractField(/"D"\s*:\s*"([^"]+)"/);
  const ans = extractField(/"correctAnswer"\s*:\s*"([A-D])"/);
  const why = extractField(/"whyThisQuestion"\s*:\s*"([^"]+)"/);
  const exp = extractField(/"explanation"\s*:\s*"([\s\S]*?)"(?=\s*,\s*"(?:pearl|references|whyThisQuestion|category)")/) || extractField(/"explanation"\s*:\s*"([^"]+)"/) || truncatedExp;
  const pearl = extractField(/"pearl"\s*:\s*"([^"]+)"/);
  const ref = extractField(/"references"\s*:\s*"([^"]+)"/);

  if (question && optA && optB) {
    return {
      question,
      options: {
        A: optA,
        B: optB,
        C: optC || 'Conducta alternativa no recomendada',
        D: optD || 'Manejo en EESS de mayor complejidad'
      },
      correctAnswer: ans || 'A',
      category: defaultCategory,
      whyThisQuestion: why || 'Evalúa la capacidad de toma de decisiones clínicas y aplicación de la norma MINSA en el primer nivel.',
      explanation: exp || 'Justificación clínica y fundamentación basada en la Norma Técnica de Salud aplicable para el primer nivel de atención del MINSA.',
      pearl: pearl || 'Prioriza siempre la aplicación rigurosa de las Normas Técnicas MINSA vigentes.',
      references: ref || ''
    };
  }

  throw new Error('La IA generó una respuesta incompleta. Por favor, intenta generar nuevamente.');
}

function shuffleOptionsAndAnswer(options, correctAnswer) {
  const letters = ['A', 'B', 'C', 'D'];
  const correctText = options[correctAnswer] || options['A'];
  
  const entries = letters.map(l => ({ letter: l, text: options[l] || `Opción ${l}` }));
  
  // Algoritmo de barajado Fisher-Yates
  for (let i = entries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [entries[j], entries[i]] = [entries[i], entries[j]];
  }

  const newOptions = {};
  let newCorrectAnswer = 'A';
  letters.forEach((l, idx) => {
    newOptions[l] = entries[idx].text;
    if (entries[idx].text === correctText) {
      newCorrectAnswer = l;
    }
  });

  return { options: newOptions, correctAnswer: newCorrectAnswer };
}

function sanitizeParsedObject(parsed, defaultCategory) {
  const baseOptions = parsed.options || {
    A: 'Opción A',
    B: 'Opción B',
    C: 'Opción C',
    D: 'Opción D'
  };
  const baseCorrectAnswer = parsed.correctAnswer || 'A';
  
  // Barajar opciones para asegurar distribucion uniforme y equilibrada de claves A, B, C y D
  const { options: shuffledOptions, correctAnswer: shuffledAnswer } = shuffleOptionsAndAnswer(baseOptions, baseCorrectAnswer);

  return {
    question: parsed.question,
    options: shuffledOptions,
    correctAnswer: shuffledAnswer,
    category: parsed.category || defaultCategory,
    whyThisQuestion: parsed.whyThisQuestion || 'Evalúa el razonamiento clínico y la aplicación de la Norma Técnica en el primer nivel de atención.',
    explanation: parsed.explanation || 'Justificación clínica basada en las Normas Técnicas de Salud y guías de práctica clínica del MINSA.',
    pearl: parsed.pearl || 'Perla de estudio de alto rendimiento calibrada para el Examen SERUMS.',
    references: parsed.references || ''
  };
}

export function getAiProviderLabel(apiKey = '') {
  if (!apiKey.trim()) return 'IA del servidor';
  const provider = detectAiProvider(apiKey);
  if (provider === 'openai') return ENV_AI_HOST || 'IA compatible con OpenAI';
  return provider === 'groq' ? 'Groq LPU' : provider === 'gemini' ? 'Google Gemini' : 'NVIDIA NIM';
}

// Los modelos que razonan (Qwen, DeepSeek) pueden devolver su borrador entre <think> y </think>.
function stripReasoning(text) {
  return text.replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, '').trim();
}

// Si el proveedor limita el uso e indica cuánto esperar, se dice en español; el resto se muestra tal cual.
function describeApiError(providerName, status, detail) {
  const wait = /try again in ((?:\d+(?:\.\d+)?[hms])+)/i.exec(String(detail))?.[1];
  if (status === 429 && wait) return `${providerName} llegó a su límite de uso por ahora. Vuelve a intentarlo en ${wait}.`;
  return `Error en ${providerName} API (${status}): ${detail}`;
}

async function readErrorDetail(response) {
  const errText = await response.text();
  try {
    const parsed = JSON.parse(errText);
    return parsed?.error?.message || parsed?.error || parsed?.detail || parsed?.message || errText;
  } catch {
    return errText;
  }
}

// ---------------------------------------------------------------------------
// Ritmo de peticiones: el plan gratuito de Groq admite pocos tokens por minuto, así que
// las llamadas van en fila, una a la vez, y cada una sale 1 minuto después de la respuesta anterior.
// ---------------------------------------------------------------------------
export const AI_COOLDOWN_MS = 60 * 1000;
const AI_LAST_RESPONSE_KEY = 'serums_ai_last_response_at';

let lastAiResponseAt = 0;
try { lastAiResponseAt = Number(localStorage.getItem(AI_LAST_RESPONSE_KEY)) || 0; } catch { /* sin almacenamiento */ }
let aiRequestInFlight = false;
let aiRequestQueue = Promise.resolve();
const aiActivityListeners = new Set();

// nextSlotAt: momento a partir del cual se puede enviar la siguiente petición
export function getAiActivity() {
  return { inFlight: aiRequestInFlight, nextSlotAt: lastAiResponseAt + AI_COOLDOWN_MS };
}

export function subscribeAiActivity(listener) {
  aiActivityListeners.add(listener);
  return () => aiActivityListeners.delete(listener);
}

function emitAiActivity() {
  const snapshot = getAiActivity();
  aiActivityListeners.forEach((listener) => {
    try { listener(snapshot); } catch { /* un oyente roto no frena a los demás */ }
  });
}

// La pausa aplica a Groq y a la función de servidor (que también usa Groq)
function needsAiCooldown(apiKey) {
  const key = (apiKey || DEFAULT_API_KEY).trim();
  return !key || detectAiProvider(key) === 'groq';
}

function createAbortError() {
  const err = new Error('Petición cancelada.');
  err.name = 'AbortError';
  return err;
}

async function requestCompletion(options) {
  if (!needsAiCooldown(options.apiKey)) return requestCompletionNow(options);

  const run = aiRequestQueue.then(async () => {
    const wait = lastAiResponseAt + AI_COOLDOWN_MS - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    // Una pre-generación descartada mientras esperaba su turno no gasta la petición
    if (options.signal?.aborted) throw createAbortError();

    aiRequestInFlight = true;
    emitAiActivity();
    try {
      return await requestCompletionNow(options);
    } finally {
      aiRequestInFlight = false;
      lastAiResponseAt = Date.now();
      try { localStorage.setItem(AI_LAST_RESPONSE_KEY, String(lastAiResponseAt)); } catch { /* sin almacenamiento */ }
      emitAiActivity();
    }
  });

  aiRequestQueue = run.catch(() => {});
  return run;
}

// Envía un prompt al proveedor que corresponda y devuelve el texto de la respuesta.
async function requestCompletionNow({ systemPrompt, userPrompt, apiKey, maxTokens = 2000, json = true, temperature = 0.2 }) {
  const activeKey = (apiKey || DEFAULT_API_KEY).trim();

  if (!activeKey) {
    // Sin clave propia: función de servidor (requiere sesión iniciada en Supabase)
    const client = getSupabaseClient();
    const { data } = client ? await client.auth.getSession() : { data: null };
    const accessToken = data?.session?.access_token;
    if (!accessToken) {
      throw new Error('Inicia sesión o ingresa tu propia clave de IA en "⚙️ Claves" para generar preguntas.');
    }

    let response;
    try {
      response = await fetch(SERVER_AI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ system: systemPrompt, user: userPrompt, maxTokens, json, temperature })
      });
    } catch (netErr) {
      throw new Error(`No se pudo conectar con la IA del servidor (${netErr.message}).`);
    }

    const isJson = (response.headers.get('content-type') || '').includes('application/json');
    if (!isJson) {
      throw new Error('La IA del servidor no está disponible en este entorno. Ingresa tu propia clave gratuita de Groq en "⚙️ Claves".');
    }
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload?.error || `Error de la IA del servidor (${response.status}).`);
    }
    return payload?.content || '';
  }

  const provider = detectAiProvider(activeKey);

  if (provider === 'groq' || provider === 'openai') {
    const isGroq = provider === 'groq';
    const providerName = isGroq ? 'Groq' : ENV_AI_HOST || 'la IA configurada';
    const send = (outputTokens) => fetch(`${isGroq ? GROQ_BASE_URL : ENV_AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${activeKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: isGroq ? GROQ_MODEL : ENV_AI_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature,
        max_tokens: outputTokens,
        ...(json ? { response_format: { type: 'json_object' } } : {})
      })
    }).catch((err) => {
      throw new Error(`Fallo de conexión con ${providerName}: ${err.message}`);
    });

    let response = await send(maxTokens);
    if (!response.ok) {
      const detail = await readErrorDetail(response);
      // Groq rechaza de entrada una petición si estima que su respuesta supera el límite de tokens de salida
      // por minuto del modelo (en el plan gratuito, 1,000 para qwen/qwen3.8-27b). Se reintenta una vez con ese tope.
      const outputLimit = Number(/request too large[\s\S]*?output tokens[\s\S]*?limit (\d+)/i.exec(detail)?.[1]);
      if (response.status !== 429 || !(outputLimit > 0 && outputLimit < maxTokens)) {
        throw new Error(describeApiError(providerName, response.status, detail));
      }
      response = await send(outputLimit);
      if (!response.ok) {
        throw new Error(describeApiError(providerName, response.status, await readErrorDetail(response)));
      }
    }
    const data = await response.json();
    return stripReasoning(data.choices?.[0]?.message?.content || '');
  }

  if (provider === 'gemini') {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': activeKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ parts: [{ text: userPrompt }] }],
        generationConfig: {
          ...(json ? { responseMimeType: 'application/json' } : {}),
          temperature,
          // Los modelos Gemini 3 "piensan" antes de responder y consumen tokens de salida
          maxOutputTokens: Math.max(maxTokens, 4096)
        }
      })
    }).catch((err) => {
      throw new Error(`Fallo de conexión con Gemini: ${err.message}`);
    });

    if (!response.ok) {
      throw new Error(`Error en Google Gemini API (${response.status}): ${await readErrorDetail(response)}`);
    }
    const data = await response.json();
    return (data.candidates?.[0]?.content?.parts || []).map((part) => part.text || '').join('');
  }

  // NVIDIA NIM (vía proxy /api/nvidia de Vite/Netlify por CORS)
  const response = await fetch('/api/nvidia/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${activeKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature,
      max_tokens: Math.min(maxTokens, 1500)
    })
  }).catch((err) => {
    throw new Error(`Error de conexión con la IA (${err.message}). Verifica tu conexión.`);
  });

  if (!response.ok) {
    if (response.status === 504) {
      throw new Error('El servidor de IA tardó en responder (504 Gateway Timeout). Por favor, presiona "Generar Pregunta" nuevamente.');
    }
    throw new Error(`Error en API NVIDIA (${response.status}): ${await readErrorDetail(response)}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

function fillCareer(template, career) {
  return template
    .replaceAll('{{CAREER}}', career.name)
    .replaceAll('{{ROLE}}', career.role)
    .replaceAll('{{FOCUS}}', career.focus);
}

export async function generateSingleQuestion({
  category = 'all',
  difficulty = 'standard',
  topic = '',
  apiKey = getStoredAiKey(),
  careerId = 'medicina',
  signal
}) {
  const career = CAREERS[careerId] || CAREERS.medicina;
  const isMedicine = career.id === 'medicina';
  const cleanTopic = sanitizeInput(topic || '', { maxLength: 120 });

  // Norma del tema: la que corresponde a lo escrito o, sin tema, una de las más preguntadas en 2026
  let normTopic = null;
  if (isMedicine) {
    if (cleanTopic) {
      normTopic = findNormTopic(cleanTopic);
    } else if (Math.random() < TREND_TOPIC_SHARE) {
      normTopic = pickTrendingTopic(category);
    }
  }

  let promptTopic = '';
  if (cleanTopic) {
    promptTopic = `específicamente sobre el tema: "${cleanTopic}"`;
  } else if (normTopic) {
    promptTopic = `sobre un tema de alta frecuencia en los exámenes SERUMS recientes: "${normTopic.topic}"`;
  } else if (category && category !== 'all' && AI_PROMPTS.categoryTopics[category]) {
    promptTopic = `obligatoriamente sobre el bloque oficial: "${AI_PROMPTS.categoryTopics[category]}"`;
    if (!isMedicine) {
      promptTopic += `, desde el rol y las competencias de un(a) ${career.role}`;
    }
  } else if (!isMedicine && career.topics.length > 0) {
    const randomTopic = career.topics[Math.floor(Math.random() * career.topics.length)];
    promptTopic = `centrado en un tema de alto rendimiento para ${career.name}: "${randomTopic.topic}"`;
  } else {
    // Seleccionar semilla aleatoria para garantizar maxima variedad tematica entre generaciones consecutivas
    const randomSeed = TEMARIO_TOPIC_SEEDS[Math.floor(Math.random() * TEMARIO_TOPIC_SEEDS.length)];
    promptTopic = `centrado en una situación clínica o normativa de alto rendimiento: "${randomSeed}"`;
  }

  const randomLocation = getRandomPeruLocation();
  const locationInstruction = `Ambientada OBLIGATORIAMENTE en: ${randomLocation.eess} de la ${randomLocation.diresa}, provincia de ${randomLocation.province}, distrito de ${randomLocation.district} (${randomLocation.geo}).`;

  const difficultyDesc = AI_PROMPTS.difficultyDescriptions[difficulty] || difficulty;
  const baseSystemPrompt = isMedicine ? AI_PROMPTS.systemPrompt : fillCareer(AI_PROMPTS.careerSystemPrompt, career);
  const systemPrompt = `${baseSystemPrompt}\n\nPOLÍTICA DE CITAS: usa solo las fuentes oficiales que se entreguen en el contexto de esta pregunta. Si no se proporciona una fuente concreta, deja "references" como cadena vacía. Nunca inventes números de norma, artículos, numerales, páginas, fechas ni enlaces.`;
  const examName = isMedicine
    ? 'pregunta clínica oficial de alta dificultad para el Examen Nacional SERUMS de Medicina del Perú 2026-II'
    : `pregunta de alta dificultad para la Evaluación SERUMS de ${career.name} del Perú, dirigida a un(a) ${career.role}`;
  const normContext = buildNormContext(normTopic);
  const recoveredPages = isMedicine
    ? await retrieveOfficialDocumentPages(cleanTopic || normTopic?.topic || '', normTopic)
    : [];
  const recoveredDocumentContext = recoveredPages.length
    ? `\n\nEXTRACTOS DE DOCUMENTOS OFICIALES MINSA (recuperados por tema; pueden tener errores de OCR, así que omite cualquier dato que no sea legible con claridad):\n${recoveredPages.map((page) => `- ${page.citation}, página PDF ${page.page}: ${page.text.replace(/\s+/g, ' ').slice(0, 1450)}`).join('\n')}\nCita únicamente los documentos y páginas listados aquí; no inventes numerales ni atribuyas a estas páginas información que no aparece en el extracto. En "references" indica la norma y su página PDF cuando el extracto respalde la respuesta.\n`
    : '';
  const vaccineCoverageNote = normTopic?.id === 'inmunizaciones' && !recoveredPages.some((page) => page.sourceId === 'nts246')
    ? '\nCOBERTURA DOCUMENTAL: la NTS 246-MINSA/DGIESP-2026 es la norma vigente; su texto íntegro aún no está en este índice. La NTS 196 y sus preguntas antiguas fueron reemplazadas por la RM 561-2026-MINSA. No formules edades, dosis, intervalos, calendarios ni contraindicaciones del esquema actual sin un extracto recuperado de la NTS 246. Si los extractos recuperados son de la NTS 242, limita la tarjeta a cadena de frío y cita solo esa página.\n'
    : '';
  const citationInstruction = `${normContext ? `\n\n${normContext}\n` : ''}${recoveredDocumentContext}${normContext || recoveredPages.length
    ? 'Usa solo las citas autorizadas y recuperadas. No inventes artículos, numerales, páginas, fechas ni enlaces.\n'
    : 'No se recuperó una fuente normativa para este tema: no inventes referencias ni números de NTS; devuelve "references" vacío.\n'}${vaccineCoverageNote}`;
  const userPrompt = `Formula 1 ${examName}.
${locationInstruction}
${promptTopic}
(Nivel de complejidad: ${difficulty} - ${difficultyDesc}).${citationInstruction}
REGLA CRÍTICA: "explanation" es obligatorio: justificación de la clave y una línea de descarte por cada distractor, respetando la extensión máxima (la respuesta completa debe caber en 900 tokens). No atribuyas afirmaciones clínicas o normativas a una fuente que no se te haya entregado.
Genera DIRECTAMENTE el JSON completo con las claves en este orden: question, options (A, B, C, D), correctAnswer, explanation, pearl, references, whyThisQuestion, category.`;

  const rawContent = await requestCompletion({ systemPrompt, userPrompt, apiKey, maxTokens: 2000, json: true, signal });

  const defaultCategory = (category !== 'all' ? category : 'salud_publica');
  const parsed = parseResilientAiJson(rawContent, defaultCategory);
  const retrievedCitations = [...new Set(recoveredPages.map((page) => `${page.citation}, página PDF ${page.page}`))];
  const referenceSourceIds = [...new Set(recoveredPages.length
    ? recoveredPages.map((page) => page.sourceId)
    : (normTopic?.id === 'inmunizaciones' ? [] : (normTopic?.sourceIds || [])))];

  return {
    id: `ai-gen-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    year: `Generado con IA (${getAiProviderLabel(apiKey || DEFAULT_API_KEY)})`,
    career: career.id,
    number: 1,
    question: parsed.question,
    options: parsed.options,
    correctAnswer: parsed.correctAnswer,
    category: parsed.category,
    difficulty,
    page: 1,
    pearl: parsed.pearl,
    explanation: parsed.explanation,
    whyThisQuestion: parsed.whyThisQuestion,
    references: retrievedCitations.join('; ') || (normTopic?.id !== 'inmunizaciones' && normTopic?.sourceIds?.length ? normTopic.norma : ''),
    referenceSourceIds
  };
}

// Explica una pregunta oficial (cuya clave ya se conoce) con IA.
export async function explainOfficialQuestion({ question, careerId = 'medicina', apiKey = getStoredAiKey() }) {
  const career = CAREERS[careerId] || CAREERS.medicina;
  const options = question.options || {};
  const userPrompt = `Pregunta del examen oficial SERUMS ${question.year || ''}:
${question.question}

A) ${options.A || ''}
B) ${options.B || ''}
C) ${options.C || ''}
D) ${options.D || ''}

Clave oficial del MINSA: ${question.correctAnswer}) ${options[question.correctAnswer] || ''}
Explica la respuesta siguiendo exactamente el formato indicado.`;

  const text = await requestCompletion({
    systemPrompt: fillCareer(AI_PROMPTS.explainSystemPrompt, career),
    userPrompt,
    apiKey,
    maxTokens: 1500,
    json: false,
    temperature: 0.1
  });

  const clean = text.replace(/\*\*/g, '').trim();
  if (!clean) throw new Error('La IA devolvió una respuesta vacía. Intenta nuevamente.');
  return clean;
}

// Generar mini reto con estricta proteccion de creditos y tasa de peticiones (maximo 2 preguntas)
export async function generateExamBatch({
  totalQuestions = 2,
  category = 'all',
  difficulty = 'standard',
  topic = '',
  apiKey = getStoredAiKey(),
  careerId = 'medicina',
  onProgress
}) {
  const clampedTotal = Math.min(Math.max(1, totalQuestions), 2);
  const questions = [];

  for (let i = 0; i < clampedTotal; i++) {
    if (onProgress) {
      onProgress(i + 1, clampedTotal);
    }
    
    const question = await generateSingleQuestion({
      category,
      difficulty,
      topic,
      apiKey,
      careerId
    });

    question.number = i + 1;
    questions.push(question);
    // La pausa entre la 1.ª y la 2.ª pregunta la pone la fila de peticiones (1 minuto con Groq)
  }

  return questions;
}
