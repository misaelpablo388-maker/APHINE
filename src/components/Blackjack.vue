<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  playAlienBlip,
  playBjBlackjack,
  playBjLose,
  playBjWin,
  playCardDeal,
  playChipClick,
  playClick,
  playHover,
} from "../utils/soundFx.js";

const emit = defineEmits(["volver"]);

const palos = ["♠", "♥", "♦", "♣"];
const rangos = [
  { label: "A", valor: 11 },
  { label: "2", valor: 2 },
  { label: "3", valor: 3 },
  { label: "4", valor: 4 },
  { label: "5", valor: 5 },
  { label: "6", valor: 6 },
  { label: "7", valor: 7 },
  { label: "8", valor: 8 },
  { label: "9", valor: 9 },
  { label: "10", valor: 10 },
  { label: "J", valor: 10 },
  { label: "Q", valor: 10 },
  { label: "K", valor: 10 },
];

const fichasDisponibles = [50, 100, 250, 500];

const mazo = ref([]);
const manoJugador = ref([]);
const manoCrupier = ref([]);
const fase = ref("apostando"); // 'apostando' | 'jugando' | 'crupier' | 'finalizado'
const mensaje = ref("Elige tu ficha y reparte para empezar.");
const estadoResultado = ref("neutral"); // 'ganaste' | 'perdiste' | 'empate' | 'neutral'

const saldo = ref(1000);
const mejorSaldo = ref(1000);
const apuestaBase = ref(100);
const apuestaActual = ref(100);
const racha = ref(0);
const manosJugadas = ref(0);

// Estado del marciano 8-bit
const humorMarciano = ref("normal"); // 'normal' | 'burla' | 'enojado' | 'pensando'
const textoMarcianoVisible = ref("");
const marcianoHablando = ref(false);
let typewriterTimer = null;
const timeoutsActivos = [];

const dialogos = {
  bienvenida: [
    "Bienvenido a la Mesa 21. Aquí no hay checkpoints ni guardado rápido.",
    "¿Listo para donar tus créditos? Prometo gastarlos en más VRAM.",
    "Dificultad: Legendaria. Pon tus fichas si no te da miedo el RNG.",
  ],
  apuestaAlta: [
    "Uy, apostando fuerte... se nota que no es dinero real.",
    "¡ALL-IN mental! O subes de rango o desinstalas.",
    "Me gusta esa avaricia. Así duele más el Game Over.",
  ],
  inicioMano: [
    "Cartas en la mesa. A ver si tu cerebro corre a 60 FPS.",
    "Mano repartida. No le eches la culpa al ping si pierdes.",
    "Tu turno, pro player. ¿Pides o te acobardas?",
  ],
  pedirCarta: [
    "¿Otra carta? Te encanta caminar por el borde sin guardar partida.",
    "Rezándole al dios del RNG...",
    "Pídele otra, anda... quiero ver cómo explota ese 21.",
    "Apretando botones a ver qué pasa, clásico de botón-masher.",
  ],
  doblar: [
    "¡Doblaste! O eres un genio táctico o te vas directo al lobby.",
    "x2 en la mesa. Huele a clip épico... o a fail histórico.",
    "Sin miedo al éxito ni a la bancarrota. Respeto, pero igual vas a perder.",
  ],
  turnoCrupier: [
    "A ver qué trae la casa... prepárate para la cinemática final.",
    "Mi turno. Activando algoritmo completamente legal...",
    "Déjame enseñarte cómo juega una IA de verdad.",
  ],
  bust: [
    "YOU DIED. Tanto RGB en tu setup y no pudiste contar hasta 21.",
    "Skill issue de manual. Te pasaste y ni el lag te salva.",
    "GG EZ. ¿Quieres que te active el modo historia para que no sufras?",
    "Te pasaste de 21. Clippeado y directo a los peores fails de la semana.",
  ],
  pierde: [
    "La casa siempre gana. Puedes ir a llorar al foro de soporte.",
    "Speedrun de derrota completado en tiempo récord.",
    "Qué buena mano tenías... para perder. Vuelve cuando subas de nivel.",
    "Te gané con el control desconectado. ¿Revancha o ragequit?",
  ],
  gana: [
    "Puro RNG roto. En el próximo parche te nerfean esa suerte.",
    "Eso fue 99% suerte y 1% darle clic al botón equivocado.",
    "Ni tú te crees esa mano. Hasta un NPC en modo fácil la ganaba.",
    "Pura suerte de principiante. Mi código tuvo un lagazo, admítelo.",
    "Ganaste por pura casualidad cósmica. No te creas pro todavía.",
  ],
  racha: [
    "¿Otra vez? Seguro tienes un mod menú abierto en otra pestaña.",
    "Reportado por uso ilegal de suerte. Esto ya parece aimbot de cartas.",
    "Qué racha tan sospechosa... voy a revisar tu archivo soundFx.js.",
  ],
  blackjack: [
    "¡¿21 NATURAL?! Reportado al admin por cheats descarados.",
    "Claro, claro... seguro editaste el código fuente antes de jugar.",
    "Puro milagro del RNG. Toma tu pago 3:2, pero que conste que fue suerte.",
  ],
  empate: [
    "Empate. Más aburrido que una partida con 300 de ping.",
    "Nadie gana, nadie pierde. Puro relleno de episodio.",
    "Empatados. Ni un golpe crítico salió en esta ronda.",
  ],
  bancarrota: [
    "Saldo en $0. GAME OVER. Dale a Respawn porque hoy ando generoso.",
    "Te quedaste sin créditos. Ni en el modo tutorial te dejan tan pobre.",
  ],
  picado: [
    "¡Oye! Deja de picarme, no soy un botón de turbo.",
    "¿Buscas otro easter egg? Concéntrate en tus cartas, crack.",
    "Si me sigues dando clic te voy a repartir puro 10 y 6.",
    "Manos fuera del sprite, que te bajo los FPS.",
  ],
};

function programarTimeout(fn, ms) {
  const id = setTimeout(() => {
    const idx = timeoutsActivos.indexOf(id);
    if (idx !== -1) timeoutsActivos.splice(idx, 1);
    fn();
  }, ms);
  timeoutsActivos.push(id);
  return id;
}

function limpiarTimers() {
  clearInterval(typewriterTimer);
  while (timeoutsActivos.length) {
    clearTimeout(timeoutsActivos.pop());
  }
}

function elegirFrase(categoria) {
  const lista = dialogos[categoria] || dialogos.bienvenida;
  return lista[Math.floor(Math.random() * lista.length)];
}

function hablarMarciano(categoria, humor = "normal") {
  const frase = elegirFrase(categoria);
  humorMarciano.value = humor;
  clearInterval(typewriterTimer);
  textoMarcianoVisible.value = "";
  marcianoHablando.value = true;

  let i = 0;
  typewriterTimer = setInterval(() => {
    i++;
    textoMarcianoVisible.value = frase.slice(0, i);

    if (i % 3 === 1 && frase[i - 1] !== " ") {
      playAlienBlip(humor);
    }

    if (i >= frase.length) {
      clearInterval(typewriterTimer);
      marcianoHablando.value = false;
    }
  }, 22);
}

function picarMarciano() {
  playAlienBlip("enojado");
  hablarMarciano("picado", "enojado");
}

function crearBaraja() {
  const nueva = [];
  for (const palo of palos) {
    for (const r of rangos) {
      nueva.push({
        id: `${r.label}-${palo}-${Math.random().toString(36).slice(2, 7)}`,
        label: r.label,
        palo,
        valor: r.valor,
        esRoja: palo === "♥" || palo === "♦",
      });
    }
  }
  for (let i = nueva.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
  }
  return nueva;
}

function sacarCarta() {
  if (mazo.value.length < 10) {
    mazo.value = crearBaraja();
  }
  return mazo.value.pop();
}

function calcularPuntos(cartas) {
  let total = 0;
  let ases = 0;

  for (const carta of cartas) {
    total += carta.valor;
    if (carta.label === "A") ases++;
  }

  while (total > 21 && ases > 0) {
    total -= 10;
    ases--;
  }

  return total;
}

const puntosJugador = computed(() => calcularPuntos(manoJugador.value));

const puntosCrupierVisible = computed(() => {
  if (manoCrupier.value.length === 0) return 0;
  if (fase.value === "jugando" && manoCrupier.value.length > 1) {
    return manoCrupier.value[0].valor;
  }
  return calcularPuntos(manoCrupier.value);
});

const puedeCambiarApuesta = computed(
  () => fase.value === "apostando" || fase.value === "finalizado",
);

const puedeDoblar = computed(
  () =>
    fase.value === "jugando" &&
    manoJugador.value.length === 2 &&
    saldo.value >= apuestaActual.value,
);

function seleccionarApuesta(monto) {
  if (!puedeCambiarApuesta.value || saldo.value <= 0) return;
  const ajustada = Math.min(monto, saldo.value);
  apuestaBase.value = ajustada;
  apuestaActual.value = ajustada;
  playChipClick();

  if (ajustada >= saldo.value || ajustada >= 500) {
    hablarMarciano("apuestaAlta", "burla");
  }
}

function apostarTodo() {
  if (!puedeCambiarApuesta.value || saldo.value <= 0) return;
  apuestaBase.value = saldo.value;
  apuestaActual.value = saldo.value;
  playChipClick();
  hablarMarciano("apuestaAlta", "burla");
}

function pedirRespawn() {
  playBjWin();
  saldo.value = 1000;
  apuestaBase.value = 100;
  apuestaActual.value = 100;
  racha.value = 0;
  fase.value = "apostando";
  manoJugador.value = [];
  manoCrupier.value = [];
  estadoResultado.value = "neutral";
  mensaje.value = "Respawn completado (+$1,000). A ver si esta vez duras más.";
  hablarMarciano("bienvenida", "burla");
}

function finalizarRonda(
  resultado,
  texto,
  multiplicador = 0,
  categoriaDialogo = null,
) {
  fase.value = "finalizado";
  estadoResultado.value = resultado;
  mensaje.value = texto;
  manosJugadas.value++;

  if (multiplicador > 0) {
    const premio = Math.round(apuestaActual.value * multiplicador);
    saldo.value += premio;
    if (saldo.value > mejorSaldo.value) {
      mejorSaldo.value = saldo.value;
    }
    racha.value++;

    if (multiplicador === 2.5) {
      playBjBlackjack();
      hablarMarciano("blackjack", "enojado");
    } else {
      playBjWin();
      hablarMarciano(
        racha.value >= 3 ? "racha" : categoriaDialogo || "gana",
        "enojado",
      );
    }
  } else if (resultado === "empate") {
    saldo.value += apuestaActual.value;
    playClick();
    hablarMarciano("empate", "normal");
  } else {
    racha.value = 0;
    playBjLose();
    if (saldo.value <= 0) {
      hablarMarciano("bancarrota", "burla");
    } else {
      hablarMarciano(categoriaDialogo || "pierde", "burla");
    }
  }

  // Reajusta la apuesta base si el saldo quedó por debajo
  if (saldo.value > 0 && apuestaBase.value > saldo.value) {
    apuestaBase.value = saldo.value;
  }
}

function iniciarRonda() {
  if (fase.value === "jugando" || fase.value === "crupier") return;
  if (saldo.value <= 0) {
    pedirRespawn();
    return;
  }

  const apuestaElegida = Math.min(apuestaBase.value, saldo.value);
  apuestaActual.value = apuestaElegida;
  saldo.value -= apuestaElegida;

  if (mazo.value.length < 15) {
    mazo.value = crearBaraja();
  }

  manoJugador.value = [sacarCarta(), sacarCarta()];
  manoCrupier.value = [sacarCarta(), sacarCarta()];
  fase.value = "jugando";
  estadoResultado.value = "neutral";
  playCardDeal();

  const pj = calcularPuntos(manoJugador.value);
  const pc = calcularPuntos(manoCrupier.value);

  if (pj === 21 && pc === 21) {
    finalizarRonda(
      "empate",
      "Doble Blackjack (21 vs 21) — Empate.",
      1,
      "empate",
    );
  } else if (pj === 21) {
    finalizarRonda(
      "ganaste",
      "¡BLACKJACK NATURAL! Pago 3:2.",
      2.5,
      "blackjack",
    );
  } else {
    mensaje.value = "Tu turno: pide carta, plántate o dobla.";
    hablarMarciano("inicioMano", "normal");
  }
}

function pedirCarta() {
  if (fase.value !== "jugando") return;
  playCardDeal();
  manoJugador.value.push(sacarCarta());

  const pj = calcularPuntos(manoJugador.value);
  if (pj > 21) {
    finalizarRonda(
      "perdiste",
      `Te pasaste de 21 (${pj}). Gana la casa.`,
      0,
      "bust",
    );
  } else if (pj === 21) {
    plantarse();
  } else {
    hablarMarciano("pedirCarta", "pensando");
  }
}

function doblarApuesta() {
  if (!puedeDoblar.value) return;
  playChipClick();
  saldo.value -= apuestaActual.value;
  apuestaActual.value *= 2;
  hablarMarciano("doblar", "burla");

  programarTimeout(() => {
    playCardDeal();
    manoJugador.value.push(sacarCarta());

    const pj = calcularPuntos(manoJugador.value);
    if (pj > 21) {
      finalizarRonda("perdiste", `Doblado y pasado de 21 (${pj}).`, 0, "bust");
      return;
    }
    plantarse();
  }, 240);
}

function plantarse() {
  if (fase.value !== "jugando") return;
  playClick();
  fase.value = "crupier";
  mensaje.value = "El crupier revela su carta oculta...";
  hablarMarciano("turnoCrupier", "pensando");

  const resolverTurnoCrupier = () => {
    const pc = calcularPuntos(manoCrupier.value);
    if (pc < 17) {
      programarTimeout(() => {
        playCardDeal();
        manoCrupier.value.push(sacarCarta());
        resolverTurnoCrupier();
      }, 430);
      return;
    }

    programarTimeout(() => {
      const pj = calcularPuntos(manoJugador.value);
      const pcFinal = calcularPuntos(manoCrupier.value);

      if (pcFinal > 21 || pj > pcFinal) {
        finalizarRonda(
          "ganaste",
          pcFinal > 21
            ? `El crupier se pasó (${pcFinal}). ¡Ganaste!`
            : `Ganaste ${pj} contra ${pcFinal}.`,
          2,
          "gana",
        );
      } else if (pj < pcFinal) {
        finalizarRonda(
          "perdiste",
          `El crupier gana con ${pcFinal} contra ${pj}.`,
          0,
          "pierde",
        );
      } else {
        finalizarRonda("empate", `Empate a ${pj} puntos.`, 1, "empate");
      }
    }, 320);
  };

  programarTimeout(resolverTurnoCrupier, 380);
}

function manejarTeclado(e) {
  if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
  const tecla = e.key.toLowerCase();

  if (fase.value === "jugando") {
    if (tecla === "h") pedirCarta();
    else if (tecla === "s") plantarse();
    else if (tecla === "d" && puedeDoblar.value) doblarApuesta();
  } else if (fase.value === "apostando" || fase.value === "finalizado") {
    if (tecla === " " || tecla === "enter") {
      e.preventDefault();
      iniciarRonda();
    }
  }
}

onMounted(() => {
  mazo.value = crearBaraja();
  hablarMarciano("bienvenida", "normal");
  window.addEventListener("keydown", manejarTeclado);
});

onUnmounted(() => {
  limpiarTimers();
  window.removeEventListener("keydown", manejarTeclado);
});
</script>

<template>
  <section class="bj-wrap">
    <div class="bj-panel" :class="`mood-${humorMarciano}`">
      <!-- CABECERA -->
      <div class="bj-top">
        <div>
          <span class="bj-kicker">APHINE ARCADE // MESA 21 OVERCLOCK</span>
          <h2>Blackjack <span class="bj-tag-pro">PRO</span></h2>
        </div>

        <div class="bj-stats">
          <div class="bj-chip">
            <span>SALDO</span>
            <strong>${{ saldo }}</strong>
          </div>
          <div class="bj-chip">
            <span>APUESTA</span>
            <strong
              >${{
                fase === "jugando" || fase === "crupier"
                  ? apuestaActual
                  : apuestaBase
              }}</strong
            >
          </div>
          <div class="bj-chip" :class="{ 'is-hot': racha >= 2 }">
            <span>RACHA</span>
            <strong>{{ racha }}x</strong>
          </div>
          <div class="bj-chip d-none d-sm-flex">
            <span>RÉCORD</span>
            <strong>${{ mejorSaldo }}</strong>
          </div>
        </div>
      </div>

      <!-- MARCIANO 8-BIT COMENTARISTA -->
      <div class="alien-console">
        <button
          type="button"
          class="alien-avatar"
          :class="[`is-${humorMarciano}`, { 'is-talking': marcianoHablando }]"
          title="No me piques..."
          @click="picarMarciano"
        >
          <!-- Frame 1 -->
          <svg
            class="alien-svg frame-a"
            viewBox="0 0 11 8"
            shape-rendering="crispEdges"
          >
            <rect x="2" y="0" width="1" height="1" />
            <rect x="8" y="0" width="1" height="1" />
            <rect x="3" y="1" width="1" height="1" />
            <rect x="7" y="1" width="1" height="1" />
            <rect x="2" y="2" width="7" height="1" />
            <rect x="1" y="3" width="2" height="1" />
            <rect x="4" y="3" width="3" height="1" />
            <rect x="8" y="3" width="2" height="1" />
            <rect x="0" y="4" width="11" height="1" />
            <rect x="0" y="5" width="1" height="1" />
            <rect x="2" y="5" width="7" height="1" />
            <rect x="10" y="5" width="1" height="1" />
            <rect x="0" y="6" width="1" height="1" />
            <rect x="2" y="6" width="1" height="1" />
            <rect x="8" y="6" width="1" height="1" />
            <rect x="10" y="6" width="1" height="1" />
            <rect x="3" y="7" width="2" height="1" />
            <rect x="6" y="7" width="2" height="1" />
          </svg>

          <!-- Frame 2 -->
          <svg
            class="alien-svg frame-b"
            viewBox="0 0 11 8"
            shape-rendering="crispEdges"
          >
            <rect x="2" y="0" width="1" height="1" />
            <rect x="8" y="0" width="1" height="1" />
            <rect x="0" y="1" width="1" height="1" />
            <rect x="3" y="1" width="1" height="1" />
            <rect x="7" y="1" width="1" height="1" />
            <rect x="10" y="1" width="1" height="1" />
            <rect x="0" y="2" width="1" height="1" />
            <rect x="2" y="2" width="7" height="1" />
            <rect x="10" y="2" width="1" height="1" />
            <rect x="0" y="3" width="3" height="1" />
            <rect x="4" y="3" width="3" height="1" />
            <rect x="8" y="3" width="3" height="1" />
            <rect x="1" y="4" width="9" height="1" />
            <rect x="2" y="5" width="7" height="1" />
            <rect x="2" y="6" width="1" height="1" />
            <rect x="8" y="6" width="1" height="1" />
            <rect x="1" y="7" width="1" height="1" />
            <rect x="9" y="7" width="1" height="1" />
          </svg>
        </button>

        <div class="alien-bubble">
          <div class="alien-meta">
            <span class="alien-name">CRUPIER X-BIT // IA TÓXICA</span>
            <span class="alien-mood-pill">
              {{
                humorMarciano === "burla"
                  ? "BURLÁNDOSE"
                  : humorMarciano === "enojado"
                    ? "ARDIDO"
                    : humorMarciano === "pensando"
                      ? "CALCULANDO"
                      : "EN LÍNEA"
              }}
            </span>
          </div>
          <p class="alien-speech">
            “{{ textoMarcianoVisible }}”<span
              v-if="marcianoHablando"
              class="typing-cursor"
              >_</span
            >
          </p>
        </div>
      </div>

      <!-- MESA -->
      <div class="bj-table">
        <!-- CRUPIER -->
        <div class="bj-hand-block">
          <div class="bj-hand-head">
            <span>CRUPIER 8-BIT</span>
            <strong>{{ puntosCrupierVisible }} pts</strong>
          </div>
          <div class="bj-cards">
            <template v-if="manoCrupier.length">
              <div
                v-for="(carta, idx) in manoCrupier"
                :key="carta.id"
                class="bj-card deal-in"
                :class="{
                  'is-red': carta.esRoja && !(fase === 'jugando' && idx === 1),
                  'is-hidden': fase === 'jugando' && idx === 1,
                }"
              >
                <template v-if="fase === 'jugando' && idx === 1">
                  <span class="back-mark">A</span>
                </template>
                <template v-else>
                  <span class="c-corner">{{ carta.label }}</span>
                  <span class="c-suit">{{ carta.palo }}</span>
                  <span class="c-corner bottom">{{ carta.label }}</span>
                </template>
              </div>
            </template>
            <div v-else class="bj-card-placeholder">ESPERANDO APUESTA</div>
          </div>
        </div>

        <!-- JUGADOR -->
        <div class="bj-hand-block">
          <div class="bj-hand-head">
            <span>TÚ</span>
            <strong
              :class="{
                'is-bust': puntosJugador > 21,
                'is-21': puntosJugador === 21,
              }"
            >
              {{ puntosJugador }} pts
            </strong>
          </div>
          <div class="bj-cards">
            <template v-if="manoJugador.length">
              <div
                v-for="carta in manoJugador"
                :key="carta.id"
                class="bj-card deal-in"
                :class="{ 'is-red': carta.esRoja }"
              >
                <span class="c-corner">{{ carta.label }}</span>
                <span class="c-suit">{{ carta.palo }}</span>
                <span class="c-corner bottom">{{ carta.label }}</span>
              </div>
            </template>
            <div v-else class="bj-card-placeholder">TU MANO</div>
          </div>
        </div>
      </div>

      <!-- SELECTOR DE FICHAS (disponible antes de repartir o al terminar ronda) -->
      <div v-if="puedeCambiarApuesta && saldo > 0" class="bet-bar">
        <span class="bet-label">FICHAS:</span>
        <div class="bet-chips">
          <button
            v-for="monto in fichasDisponibles"
            :key="monto"
            type="button"
            class="chip-btn"
            :class="{ 'is-selected': apuestaBase === monto }"
            :disabled="saldo < monto"
            @mouseenter="playHover"
            @click="seleccionarApuesta(monto)"
          >
            ${{ monto }}
          </button>
          <button
            type="button"
            class="chip-btn chip-allin"
            :class="{ 'is-selected': apuestaBase === saldo }"
            @mouseenter="playHover"
            @click="apostarTodo"
          >
            ALL-IN
          </button>
        </div>
      </div>

      <!-- MENSAJE DE ESTADO -->
      <div class="bj-status" :class="`res-${estadoResultado}`">
        {{ mensaje }}
      </div>

      <!-- CONTROLES -->
      <div class="bj-actions">
        <template v-if="fase === 'jugando'">
          <button
            type="button"
            class="bj-btn primary"
            @mouseenter="playHover"
            @click="pedirCarta"
          >
            Pedir carta <kbd>H</kbd>
          </button>
          <button
            type="button"
            class="bj-btn"
            @mouseenter="playHover"
            @click="plantarse"
          >
            Plantarse <kbd>S</kbd>
          </button>
          <button
            type="button"
            class="bj-btn"
            :disabled="!puedeDoblar"
            @mouseenter="playHover"
            @click="doblarApuesta"
          >
            Doblar x2 <kbd>D</kbd>
          </button>
        </template>

        <button
          v-else-if="fase === 'crupier'"
          type="button"
          class="bj-btn"
          disabled
        >
          Turno del crupier...
        </button>

        <button
          v-else-if="saldo <= 0"
          type="button"
          class="bj-btn primary"
          @mouseenter="playHover"
          @click="pedirRespawn"
        >
          Respawn (+$1,000)
        </button>

        <button
          v-else
          type="button"
          class="bj-btn primary"
          @mouseenter="playHover"
          @click="iniciarRonda"
        >
          {{ fase === "apostando" ? "Repartir cartas" : "Nueva mano" }}
          <kbd>Space</kbd>
        </button>

        <button
          type="button"
          class="bj-btn ghost"
          @mouseenter="playHover"
          @click="
            playClick();
            emit('volver');
          "
        >
          Volver a la tienda
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bj-wrap {
  padding: 20px 0 40px;
}

.bj-panel {
  max-width: 820px;
  margin: 0 auto;
  padding: 28px 30px;
  border-radius: 28px;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.055),
    rgba(255, 255, 255, 0.02)
  );
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 24px 60px rgba(0, 0, 0, 0.45);
  color: #f3f5f4;
  transition: border-color 280ms ease;
}

.bj-panel.mood-enojado {
  border-color: rgba(163, 255, 122, 0.34);
}

.bj-panel.mood-burla {
  border-color: rgba(255, 110, 110, 0.28);
}

.bj-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 22px;
}

.bj-kicker {
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #8a948f;
}

.bj-top h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
  font-size: 1.85rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.bj-tag-pro {
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(163, 255, 122, 0.14);
  border: 1px solid rgba(163, 255, 122, 0.4);
  color: #a3ff7a;
}

.bj-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.bj-chip {
  display: flex;
  flex-direction: column;
  padding: 9px 14px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.bj-chip span {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #8a948f;
}

.bj-chip strong {
  font-size: 0.96rem;
  color: #a3ff7a;
}

.bj-chip.is-hot {
  border-color: rgba(255, 184, 77, 0.45);
  background: rgba(255, 184, 77, 0.08);
}

.bj-chip.is-hot strong {
  color: #ffc56b;
}

/* CONSOLA DEL MARCIANO 8-BIT */
.alien-console {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding: 14px 16px;
  border-radius: 20px;
  background: rgba(8, 10, 9, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.alien-avatar {
  position: relative;
  width: 64px;
  height: 54px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 16px;
  border: 1px solid rgba(163, 255, 122, 0.3);
  background: radial-gradient(
    circle at 50% 45%,
    rgba(163, 255, 122, 0.16),
    rgba(255, 255, 255, 0.02)
  );
  color: #a3ff7a;
  cursor: pointer;
  transition:
    transform 140ms ease,
    border-color 200ms ease,
    color 200ms ease;
}

.alien-avatar:active {
  transform: scale(0.92);
}

.alien-avatar.is-burla {
  color: #ff8e72;
  border-color: rgba(255, 142, 114, 0.45);
  animation: alienBounce 0.45s ease-in-out infinite;
}

.alien-avatar.is-enojado {
  color: #ff6b81;
  border-color: rgba(255, 107, 129, 0.5);
  animation: alienShake 0.28s linear infinite;
}

.alien-avatar.is-pensando {
  color: #7ee8ff;
  border-color: rgba(126, 232, 255, 0.4);
}

.alien-svg {
  position: absolute;
  width: 36px;
  height: 26px;
  fill: currentColor;
  filter: drop-shadow(0 0 8px currentColor);
}

.alien-svg.frame-a {
  animation: spriteSwapA 0.7s steps(1) infinite;
}

.alien-svg.frame-b {
  animation: spriteSwapB 0.7s steps(1) infinite;
}

.alien-avatar.is-talking .alien-svg.frame-a {
  animation-duration: 0.26s;
}

.alien-avatar.is-talking .alien-svg.frame-b {
  animation-duration: 0.26s;
}

.alien-bubble {
  flex: 1;
  min-width: 0;
}

.alien-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.alien-name {
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: #8a948f;
}

.alien-mood-pill {
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #cdd6d1;
}

.alien-speech {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.45;
  color: #edf2ef;
  min-height: 1.45em;
}

.typing-cursor {
  display: inline-block;
  margin-left: 2px;
  color: #a3ff7a;
  animation: blinkCursor 0.6s steps(1) infinite;
}

/* MESA */
.bj-table {
  display: grid;
  gap: 22px;
  padding: 22px;
  border-radius: 22px;
  background:
    radial-gradient(
      circle at 50% 0%,
      rgba(163, 255, 122, 0.08),
      transparent 72%
    ),
    rgba(255, 255, 255, 0.018);
  border: 1px solid rgba(255, 255, 255, 0.065);
}

.bj-hand-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #8a948f;
  margin-bottom: 12px;
}

.bj-hand-head strong {
  color: #f3f5f4;
}

.bj-hand-head strong.is-bust {
  color: #ff8a8a;
}

.bj-hand-head strong.is-21 {
  color: #a3ff7a;
}

.bj-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 112px;
}

.bj-card-placeholder {
  display: grid;
  place-items: center;
  min-width: 170px;
  height: 112px;
  padding: 0 18px;
  border-radius: 14px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  color: #6b7570;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.bj-card {
  width: 78px;
  height: 112px;
  padding: 9px 10px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(160deg, #ffffff, #e8eeeb);
  color: #0b0e0c;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.38);
  user-select: none;
}

.bj-card.deal-in {
  animation: dealCard 260ms cubic-bezier(0.2, 0.9, 0.25, 1) both;
}

.bj-card.is-red {
  color: #d6384b;
}

.bj-card.is-hidden {
  justify-content: center;
  align-items: center;
  background: linear-gradient(
    135deg,
    rgba(163, 255, 122, 0.2),
    rgba(255, 255, 255, 0.06)
  );
  border: 1px solid rgba(163, 255, 122, 0.35);
  color: #a3ff7a;
}

.back-mark {
  font-weight: 900;
  font-size: 1.4rem;
}

.c-corner {
  font-size: 0.85rem;
  font-weight: 800;
  line-height: 1;
}

.c-corner.bottom {
  align-self: flex-end;
  transform: rotate(180deg);
}

.c-suit {
  align-self: center;
  font-size: 1.65rem;
  line-height: 1;
}

/* FICHAS */
.bet-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.bet-label {
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: #8a948f;
}

.bet-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip-btn {
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #d6ddd9;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 150ms ease;
}

.chip-btn:hover:not(:disabled) {
  border-color: rgba(163, 255, 122, 0.45);
  color: #ffffff;
}

.chip-btn.is-selected {
  background: rgba(163, 255, 122, 0.18);
  border-color: #a3ff7a;
  color: #a3ff7a;
}

.chip-btn.chip-allin.is-selected {
  background: rgba(255, 142, 114, 0.2);
  border-color: #ff8e72;
  color: #ffad99;
}

.chip-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* ESTADO */
.bj-status {
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: 14px;
  text-align: center;
  font-size: 0.84rem;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.bj-status.res-ganaste {
  border-color: rgba(163, 255, 122, 0.4);
  color: #a3ff7a;
}

.bj-status.res-perdiste {
  border-color: rgba(255, 110, 110, 0.35);
  color: #ff9494;
}

/* CONTROLES */
.bj-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.bj-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: #f3f5f4;
  font-size: 0.8rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 180ms ease;
}

.bj-btn kbd {
  font-family: inherit;
  font-size: 0.64rem;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.24);
  opacity: 0.8;
}

.bj-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}

.bj-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.bj-btn.primary {
  background: #a3ff7a;
  border-color: #a3ff7a;
  color: #080a09;
  font-weight: 750;
}

.bj-btn.primary kbd {
  background: rgba(8, 10, 9, 0.15);
  color: #080a09;
}

.bj-btn.primary:hover:not(:disabled) {
  background: #b8ff99;
}

.bj-btn.ghost {
  margin-left: auto;
  color: #9aa59f;
}

/* ANIMACIONES */
@keyframes dealCard {
  from {
    opacity: 0;
    transform: translateY(-14px) scale(0.92) rotate(-3deg);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1) rotate(0);
  }
}

@keyframes spriteSwapA {
  0%,
  49.9% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@keyframes spriteSwapB {
  0%,
  49.9% {
    opacity: 0;
  }
  50%,
  100% {
    opacity: 1;
  }
}

@keyframes alienBounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

@keyframes alienShake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-2px);
  }
  75% {
    transform: translateX(2px);
  }
}

@keyframes blinkCursor {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@media (max-width: 600px) {
  .bj-panel {
    padding: 20px 18px;
  }

  .alien-console {
    flex-direction: column;
    align-items: flex-start;
  }

  .bj-btn.ghost {
    margin-left: 0;
    width: 100%;
    justify-content: center;
  }
}
</style>
