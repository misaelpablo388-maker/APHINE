import { ref, watch } from "vue";
export const sonidoActivo = ref(true);

let audioCtx = null;

function getContext() {
  if (!sonidoActivo.value || typeof window === "undefined") return null;

  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

export function toggleSonido() {
  sonidoActivo.value = !sonidoActivo.value;
  if (sonidoActivo.value) {
    playClick();
  }
}

// Fanfarria retro de 8-bit al desbloquear el easter egg
export function playEasterEgg() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const secuencia = [
    { freq: 330, dur: 0.07, delay: 0 },
    { freq: 392, dur: 0.07, delay: 0.075 },
    { freq: 659.25, dur: 0.08, delay: 0.15 },
    { freq: 523.25, dur: 0.08, delay: 0.23 },
    { freq: 587.33, dur: 0.08, delay: 0.31 },
    { freq: 783.99, dur: 0.28, delay: 0.39 },
  ];

  secuencia.forEach(({ freq, dur, delay }) => {
    const start = now + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.04, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
}

// Ruta de tu música de fondo en bucle dentro de public/
const RUTA_MUSICA_FONDO = "/audio/wows.mp3";

let musicaInstancia = null;
let musicaHabilitada = false;
let unlockListenersActivos = false;

function crearMusicaSiNoExiste() {
  if (musicaInstancia || typeof window === "undefined") return musicaInstancia;

  const audio = new Audio(RUTA_MUSICA_FONDO);
  audio.loop = true;
  audio.volume = 0.5; // Volumen suave de fondo (0.0 a 1.0)
  musicaInstancia = audio;
  return audio;
}

function intentarReproducirMusica() {
  if (!musicaHabilitada || !sonidoActivo.value) return;

  const audio = crearMusicaSiNoExiste();
  if (!audio) return;

  audio.play().catch(() => {
    // Si el navegador bloquea por falta de interacción previa,
    // se disparará automáticamente en el primer clic/tecla
    registrarDesbloqueoPorInteraccion();
  });
}

function registrarDesbloqueoPorInteraccion() {
  if (unlockListenersActivos || typeof window === "undefined") return;
  unlockListenersActivos = true;

  const desbloquear = () => {
    unlockListenersActivos = false;
    window.removeEventListener("pointerdown", desbloquear);
    window.removeEventListener("keydown", desbloquear);
    intentarReproducirMusica();
  };

  window.addEventListener("pointerdown", desbloquear, { once: true });
  window.addEventListener("keydown", desbloquear, { once: true });
}

watch(sonidoActivo, (activo) => {
  if (!musicaInstancia) return;

  if (activo && musicaHabilitada) {
    intentarReproducirMusica();
  } else {
    musicaInstancia.pause();
  }
});

export function iniciarMusicaFondo() {
  musicaHabilitada = true;
  intentarReproducirMusica();
}

export function detenerMusicaFondo() {
  musicaHabilitada = false;
  if (musicaInstancia) {
    musicaInstancia.pause();
    musicaInstancia.currentTime = 0;
  }
}

// Lista de pistas .mp4 en public/ (puedes poner 1 o varias)
const pistasAmbientales = ["/audio/xbox.mp3", "/audio/papers.mp3"];

let ambienteActivo = false;
let timerAmbiente = null;
let audioActual = null;
let ultimaPista = "";

function elegirPistaAleatoria() {
  if (pistasAmbientales.length === 0) return "";
  if (pistasAmbientales.length === 1) return pistasAmbientales[0];

  const candidatas = pistasAmbientales.filter((p) => p !== ultimaPista);
  const elegida = candidatas[Math.floor(Math.random() * candidatas.length)];
  ultimaPista = elegida;
  return elegida;
}

function programarSiguienteReproduccion() {
  clearTimeout(timerAmbiente);
  if (!ambienteActivo) return;

  // Intervalo aleatorio entre 15,000 ms (15s) y 25,000 ms (25s)
  const esperaMs = 15000 + Math.random() * 10000;

  timerAmbiente = setTimeout(() => {
    reproducirPistaAleatoria();
    programarSiguienteReproduccion();
  }, esperaMs);
}

export function reproducirPistaAleatoria() {
  if (!sonidoActivo.value || typeof window === "undefined") return;

  const src = elegirPistaAleatoria();
  if (!src) return;

  try {
    if (audioActual) {
      audioActual.pause();
      audioActual.currentTime = 0;
    }

    const audio = new Audio(src);
    audio.volume = 0.25; // Ajusta el volumen a tu gusto (0.0 a 1.0)
    audioActual = audio;

    audio.play().catch(() => {
      // Si el navegador bloquea antes de la primera interacción,
      // se reintentará en el siguiente ciclo tras interactuar
    });
  } catch {
    // Evita romper la app si el archivo aún no existe o el formato no es compatible
  }
}

export function iniciarAmbienteAleatorio() {
  if (ambienteActivo) return;
  ambienteActivo = true;
  programarSiguienteReproduccion();
}

export function detenerAmbienteAleatorio() {
  ambienteActivo = false;
  clearTimeout(timerAmbiente);
  if (audioActual) {
    audioActual.pause();
    audioActual.currentTime = 0;
  }
}

// Micro-tick cristalino al pasar por botones/filtros
export function playHover() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(1350, now);
  osc.frequency.exponentialRampToValueAtTime(1800, now + 0.025);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.018, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.035);
}

// Gota líquida al cambiar filtro o presionar botón
export function playClick() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.08);
}

// Acorde de cristal luminoso al agregar al carrito
export function playAddCart() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notas = [587.33, 880, 1174.66, 1479.98]; // D5 - A5 - D6 - F#6

  notas.forEach((freq, i) => {
    const start = now + i * 0.042;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = i % 2 === 0 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.048, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.34);
  });
}

// Burbuja suave descendente al quitar del carrito
export function playRemove() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.11);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.13);
}

// Brillo etéreo al abrir el carrito
export function playMenuOpen() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [660, 990].forEach((freq, idx) => {
    const start = now + idx * 0.035;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, start + 0.12);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.03, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.16);
  });
}

// Sonido seco de carta repartiéndose sobre la mesa
export function playCardDeal() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duracion = 0.065;
  const bufferSize = Math.floor(ctx.sampleRate * duracion);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const envolvente = Math.pow(1 - i / bufferSize, 2.2);
    data[i] = (Math.random() * 2 - 1) * envolvente;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(750, now + duracion);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duracion);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + duracion);
}

// Choque metálico/cristalino al elegir ficha de apuesta
export function playChipClick() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [2100, 2750].forEach((freq, idx) => {
    const start = now + idx * 0.022;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.032, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.06);
  });
}

// Blip retro de voz 8-bit cuando habla el marciano
export function playAlienBlip(tono = "normal") {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const base = tono === "enojado" ? 230 : tono === "burla" ? 520 : 380;
  const variacion = (Math.random() - 0.5) * 90;

  osc.type = "square";
  osc.frequency.setValueAtTime(base + variacion, now);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(120, base + variacion * 0.6),
    now + 0.032,
  );

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.013, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.04);
}

// Victoria normal en Blackjack
export function playBjWin() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notas = [523.25, 659.25, 783.99, 1046.5];

  notas.forEach((freq, i) => {
    const start = now + i * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.05, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.26);
  });
}

// Fanfarria épica 8-bit al sacar 21 natural (Blackjack)
export function playBjBlackjack() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notas = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];

  notas.forEach((freq, i) => {
    const start = now + i * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = i % 2 === 0 ? "square" : "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.042, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      start + (i === notas.length - 1 ? 0.42 : 0.16),
    );

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.45);
  });
}

// Derrota / Bust estilo 8-bit descendente
export function playBjLose() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notas = [
    { freq: 349.23, dur: 0.12, delay: 0 },
    { freq: 311.13, dur: 0.12, delay: 0.12 },
    { freq: 277.18, dur: 0.14, delay: 0.24 },
    { freq: 220.0, dur: 0.34, delay: 0.38 },
  ];

  notas.forEach(({ freq, dur, delay }) => {
    const start = now + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.92, start + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.036, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + dur + 0.03);
  });
}
