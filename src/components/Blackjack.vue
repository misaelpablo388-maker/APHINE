<script setup>
import { computed, onMounted, ref } from "vue";
import {
  playAddCart,
  playClick,
  playHover,
  playRemove,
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

const mazo = ref([]);
const manoJugador = ref([]);
const manoCrupier = ref([]);
const fase = ref("jugando"); // 'jugando' | 'finalizado'
const mensaje = ref("Tu turno: pide carta o plántate.");
const estadoResultado = ref("neutral"); // 'ganaste' | 'perdiste' | 'empate' | 'neutral'
const saldo = ref(1000);
const apuesta = ref(100);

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
  // Fisher-Yates shuffle
  for (let i = nueva.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
  }
  return nueva;
}

function sacarCarta() {
  if (mazo.value.length < 8) {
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
  if (fase.value === "jugando" && manoCrupier.value.length > 1) {
    return manoCrupier.value[0].valor;
  }
  return calcularPuntos(manoCrupier.value);
});

function finalizarRonda(resultado, texto, multiplicador = 0) {
  fase.value = "finalizado";
  estadoResultado.value = resultado;
  mensaje.value = texto;

  if (multiplicador > 0) {
    saldo.value += Math.round(apuesta.value * multiplicador);
    playAddCart();
  } else if (resultado === "empate") {
    saldo.value += apuesta.value;
    playClick();
  } else {
    playRemove();
  }
}

function iniciarRonda() {
  if (saldo.value <= 0) {
    saldo.value = 1000;
  }
  if (apuesta.value > saldo.value) {
    apuesta.value = Math.max(25, Math.floor(saldo.value / 4) || saldo.value);
  }

  saldo.value -= apuesta.value;
  mazo.value = crearBaraja();
  manoJugador.value = [sacarCarta(), sacarCarta()];
  manoCrupier.value = [sacarCarta(), sacarCarta()];
  fase.value = "jugando";
  estadoResultado.value = "neutral";

  const pj = calcularPuntos(manoJugador.value);
  const pc = calcularPuntos(manoCrupier.value);

  if (pj === 21 && pc === 21) {
    finalizarRonda("empate", "Doble Blackjack — Empate.", 1);
  } else if (pj === 21) {
    finalizarRonda("ganaste", "¡BLACKJACK! Pago 3:2.", 2.5);
  } else {
    mensaje.value = "Tu turno: pide carta o plántate.";
  }
}

function pedirCarta() {
  if (fase.value !== "jugando") return;
  playClick();
  manoJugador.value.push(sacarCarta());

  const pj = calcularPuntos(manoJugador.value);
  if (pj > 21) {
    finalizarRonda("perdiste", `Te pasaste de 21 (${pj}). Gana la casa.`, 0);
  } else if (pj === 21) {
    plantarse();
  }
}

function plantarse() {
  if (fase.value !== "jugando") return;
  playClick();
  fase.value = "finalizado";

  while (calcularPuntos(manoCrupier.value) < 17) {
    manoCrupier.value.push(sacarCarta());
  }

  const pj = calcularPuntos(manoJugador.value);
  const pc = calcularPuntos(manoCrupier.value);

  if (pc > 21 || pj > pc) {
    finalizarRonda(
      "ganaste",
      pc > 21
        ? `El crupier se pasó (${pc}). ¡Ganaste!`
        : `Ganaste ${pj} contra ${pc}.`,
      2,
    );
  } else if (pj < pc) {
    finalizarRonda("perdiste", `El crupier gana con ${pc} vs ${pj}.`, 0);
  } else {
    finalizarRonda("empate", `Empate a ${pj} puntos.`, 1);
  }
}

function doblarApuesta() {
  if (
    fase.value !== "jugando" ||
    manoJugador.value.length !== 2 ||
    saldo.value < apuesta.value
  )
    return;
  playClick();
  saldo.value -= apuesta.value;
  apuesta.value *= 2;
  manoJugador.value.push(sacarCarta());

  if (calcularPuntos(manoJugador.value) > 21) {
    finalizarRonda(
      "perdiste",
      `Doblado y pasado de 21 (${calcularPuntos(manoJugador.value)}).`,
      0,
    );
    return;
  }
  plantarse();
}

onMounted(() => {
  iniciarRonda();
});
</script>

<template>
  <section class="bj-wrap">
    <div class="bj-panel">
      <!-- CABECERA -->
      <div class="bj-top">
        <div>
          <span class="bj-kicker">APHINE ARCADE // TABLE 21</span>
          <h2>Blackjack</h2>
        </div>

        <div class="bj-stats">
          <div class="bj-chip">
            <span>SALDO</span>
            <strong>${{ saldo }}</strong>
          </div>
          <div class="bj-chip">
            <span>APUESTA</span>
            <strong>${{ apuesta }}</strong>
          </div>
        </div>
      </div>

      <!-- MESA -->
      <div class="bj-table">
        <!-- CRUPIER -->
        <div class="bj-hand-block">
          <div class="bj-hand-head">
            <span>CRUPIER</span>
            <strong>{{ puntosCrupierVisible }} pts</strong>
          </div>
          <div class="bj-cards">
            <div
              v-for="(carta, idx) in manoCrupier"
              :key="carta.id"
              class="bj-card"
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
          </div>
        </div>

        <!-- JUGADOR -->
        <div class="bj-hand-block">
          <div class="bj-hand-head">
            <span>TÚ</span>
            <strong>{{ puntosJugador }} pts</strong>
          </div>
          <div class="bj-cards">
            <div
              v-for="carta in manoJugador"
              :key="carta.id"
              class="bj-card"
              :class="{ 'is-red': carta.esRoja }"
            >
              <span class="c-corner">{{ carta.label }}</span>
              <span class="c-suit">{{ carta.palo }}</span>
              <span class="c-corner bottom">{{ carta.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- MENSAJE -->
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
            Pedir carta
          </button>
          <button
            type="button"
            class="bj-btn"
            @mouseenter="playHover"
            @click="plantarse"
          >
            Plantarse
          </button>
          <button
            type="button"
            class="bj-btn"
            :disabled="manoJugador.length !== 2 || saldo < apuesta"
            @mouseenter="playHover"
            @click="doblarApuesta"
          >
            Doblar
          </button>
        </template>

        <button
          v-else
          type="button"
          class="bj-btn primary"
          @mouseenter="playHover"
          @click="
            apuesta = 100;
            iniciarRonda();
          "
        >
          Nueva mano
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
  max-width: 780px;
  margin: 0 auto;
  padding: 32px;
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
}

.bj-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 28px;
}

.bj-kicker {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #8a948f;
}

.bj-top h2 {
  margin-top: 4px;
  font-size: 1.9rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.bj-stats {
  display: flex;
  gap: 10px;
}

.bj-chip {
  display: flex;
  flex-direction: column;
  padding: 10px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.bj-chip span {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #8a948f;
}

.bj-chip strong {
  font-size: 1rem;
  color: #a3ff7a;
}

.bj-table {
  display: grid;
  gap: 24px;
  padding: 24px;
  border-radius: 22px;
  background:
    radial-gradient(
      circle at 50% 0%,
      rgba(163, 255, 122, 0.07),
      transparent 70%
    ),
    rgba(255, 255, 255, 0.018);
  border: 1px solid rgba(255, 255, 255, 0.065);
}

.bj-hand-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  color: #8a948f;
  margin-bottom: 12px;
}

.bj-hand-head strong {
  color: #f3f5f4;
}

.bj-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 112px;
}

.bj-card {
  width: 78px;
  height: 112px;
  padding: 9px 10px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #f5f7f6;
  color: #0b0e0c;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.35);
  user-select: none;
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

.bj-status {
  margin-top: 20px;
  padding: 12px 16px;
  border-radius: 14px;
  text-align: center;
  font-size: 0.86rem;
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

.bj-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.bj-btn {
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

.bj-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.25);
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

.bj-btn.primary:hover:not(:disabled) {
  background: #b8ff99;
}

.bj-btn.ghost {
  margin-left: auto;
  color: #9aa59f;
}
</style>
