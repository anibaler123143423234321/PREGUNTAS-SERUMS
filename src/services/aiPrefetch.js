import { generateSingleQuestion } from './aiService';

// Pre-generación del Generador IA: mientras el usuario lee una pregunta se prepara UNA más
// (nunca más de una) con las mismas opciones. La pausa de 1 minuto entre peticiones la pone
// la fila de aiService, así que aquí solo se pide y se guarda el resultado.
//
// El estado vive fuera del componente para no perderse al cambiar de pestaña.

const listeners = new Set();

let state = {
  key: null, // opciones con las que se pidió (área|dificultad|tema|carrera)
  status: 'idle', // idle | pending | ready | error
  question: null,
  error: '',
  promise: null
};

let controller = null;

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => {
    try { listener(state); } catch { /* un oyente roto no frena a los demás */ }
  });
}

export function getPrefetchState() {
  return state;
}

export function subscribePrefetch(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function buildPrefetchKey({ category, difficulty, topic, careerId }) {
  return [category || 'all', difficulty || 'standard', String(topic || '').trim().toLowerCase(), careerId || 'medicina'].join('|');
}

// Pide la siguiente pregunta en segundo plano si no hay ya una (lista o en camino) con estas opciones
export function requestPrefetch(params) {
  const key = buildPrefetchKey(params);
  if (state.key === key && (state.status === 'pending' || state.status === 'ready')) {
    return state.promise;
  }

  discardPrefetch();
  const ownController = new AbortController();
  controller = ownController;

  const promise = generateSingleQuestion({ ...params, signal: ownController.signal })
    .then((question) => {
      if (controller === ownController) {
        setState({ status: 'ready', question, error: '' });
      }
      return question;
    })
    .catch((err) => {
      if (controller === ownController && err?.name !== 'AbortError') {
        setState({ status: 'error', question: null, error: err?.message || 'No se pudo preparar la siguiente pregunta.' });
      }
      throw err;
    });

  // Evita avisos de promesa sin manejar cuando nadie espera la pre-generación
  promise.catch(() => {});

  setState({ key, status: 'pending', question: null, error: '', promise });
  return promise;
}

// Entrega la pregunta lista (si coincide con las opciones actuales) y deja el hueco libre
export function takePrefetched(params) {
  const key = buildPrefetchKey(params);
  if (state.status !== 'ready' || state.key !== key) return null;
  const { question } = state;
  controller = null;
  setState({ key: null, status: 'idle', question: null, error: '', promise: null });
  return question;
}

// Promesa de la pre-generación en camino con estas opciones (o null)
export function getPendingPrefetch(params) {
  const key = buildPrefetchKey(params);
  return state.key === key && state.status === 'pending' ? state.promise : null;
}

// Cancela la pre-generación (si aún espera turno no llega a gastar la petición)
export function discardPrefetch() {
  if (controller) controller.abort();
  controller = null;
  if (state.status !== 'idle' || state.key) {
    setState({ key: null, status: 'idle', question: null, error: '', promise: null });
  }
}
