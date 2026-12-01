<script setup>
import { ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useCarritoStore } from "../store/carrito.js";
import { descargarTicketPng } from "../utils/generarTicket.js";
import {
  playAddCart,
  playHover,
  playMenuOpen,
  playRemove,
  sonidoActivo,
  toggleSonido,
} from "../utils/soundFx.js";

function finalizarCompra() {
  if (items.value.length === 0) return;

  playAddCart();

  const folio = descargarTicketPng({
    items: items.value,
    total: totalCompra.value,
    formatoMoneda: (valor) => formatoPrecio.format(valor),
  });

  if (folio) {
    vaciarCarrito();
    menuAbierto.value = false;
  }
}

const carritoStore = useCarritoStore();

const { items, totalArticulos, totalCompra } = storeToRefs(carritoStore);
const { eliminarProducto, vaciarCarrito } = carritoStore;

const menuAbierto = ref(false);

watch(menuAbierto, (abierto) => {
  if (abierto) {
    playMenuOpen();
  }
});

function quitarItem(index) {
  playRemove();
  eliminarProducto(index);
}

const formatoPrecio = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
});

function finalizarCompra() {
  if (items.value.length === 0) return;

  playAddCart();

  const folio = descargarTicketTxt({
    items: items.value,
    total: totalCompra.value,
    formatoMoneda: (valor) => formatoPrecio.format(valor),
  });

  if (folio) {
    vaciarCarrito();
    menuAbierto.value = false;
  }
}
</script>

<template>
  <v-app-bar class="minimal-navbar" flat height="66">
    <!-- MARCA -->
    <v-app-bar-title>
      <v-btn
        to="/tienda"
        variant="text"
        rounded="pill"
        class="brand-btn"
        @mouseenter="playHover"
      >
        <span class="brand-dot"></span>
        <span>APH</span>
        <span class="brand-muted">INE</span>
      </v-btn>
    </v-app-bar-title>

    <v-spacer />

    <span class="nav-tagline d-none d-md-inline">
      MÁS ALLÁ DE LA TECNOLOGÍA
    </span>

    <!-- SONIDO -->
    <v-btn
      icon
      size="small"
      class="nav-circle-btn mr-2"
      :class="{ 'is-muted': !sonidoActivo }"
      :aria-label="sonidoActivo ? 'Silenciar efectos' : 'Activar efectos'"
      @mouseenter="playHover"
      @click="toggleSonido"
    >
      <v-icon
        :icon="sonidoActivo ? 'mdi-volume-high' : 'mdi-volume-off'"
        size="18"
      />
    </v-btn>

    <!-- CARRITO -->
    <v-menu
      v-model="menuAbierto"
      location="bottom end"
      :offset="10"
      :close-on-content-click="false"
      transition="fade-transition"
    >
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          rounded="pill"
          height="38"
          class="cart-trigger"
          elevation="0"
          aria-label="Abrir carrito"
          @mouseenter="playHover"
        >
          <v-icon icon="mdi-shopping-outline" size="18" class="mr-2" />
          <span class="cart-trigger-label d-none d-sm-inline">Carrito</span>
          <span v-if="totalArticulos > 0" class="cart-pill-count">
            {{ totalArticulos }}
          </span>
        </v-btn>
      </template>

      <v-card class="minimal-cart-panel" rounded="xl">
        <div class="cart-header">
          <div>
            <span class="cart-heading">Tu carrito</span>
            <small
              >{{ totalArticulos }}
              {{ totalArticulos === 1 ? "artículo" : "artículos" }}</small
            >
          </div>

          <v-icon icon="mdi-shopping-outline" size="19" color="#8a948f" />
        </div>

        <v-divider class="minimal-divider" />

        <!-- VACÍO -->
        <div v-if="items.length === 0" class="empty-cart">
          <v-icon icon="mdi-shopping-outline" size="34" color="#6b7570" />
          <h3>Tu carrito está vacío</h3>
          <p>Agrega productos del catálogo para ver el resumen aquí.</p>
        </div>

        <!-- LISTA -->
        <div v-else class="cart-list">
          <div
            v-for="(item, index) in items"
            :key="`${item.id}-${index}`"
            class="cart-row"
          >
            <div class="cart-thumb">
              <img v-if="item.imagen" :src="item.imagen" :alt="item.nombre" />
              <v-icon
                v-else
                icon="mdi-cube-outline"
                size="20"
                color="#8a948f"
              />
            </div>

            <div class="cart-row-info">
              <span class="cart-row-name">{{ item.nombre }}</span>
              <span class="cart-row-cat">{{ item.categoria }}</span>
            </div>

            <div class="cart-row-end">
              <strong class="cart-row-price">
                {{
                  formatoPrecio.format(
                    Number(item.precioDescuento ?? item.precioRegular ?? 0),
                  )
                }}
              </strong>

              <button
                type="button"
                class="remove-item-btn"
                aria-label="Eliminar producto"
                @click="quitarItem(index)"
              >
                <v-icon icon="mdi-close" size="15" />
              </button>
            </div>
          </div>
        </div>

        <v-divider class="minimal-divider" />

        <!-- TOTAL Y COMPRA -->
        <div class="cart-footer">
          <div class="cart-summary">
            <span class="summary-label">Total</span>
            <strong class="summary-total">
              {{ formatoPrecio.format(totalCompra) }}
            </strong>
          </div>

          <button
            type="button"
            class="checkout-btn"
            :disabled="items.length === 0"
            @mouseenter="playHover"
            @click="finalizarCompra"
          >
            <v-icon icon="mdi-receipt-text-outline" size="17" />
            <span>Comprar y descargar ticket</span>
          </button>
        </div>
      </v-card>
    </v-menu>
  </v-app-bar>
</template>

<style scoped>
.minimal-navbar {
  background: rgba(8, 9, 10, 0.72) !important;
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: #f3f5f4;
  padding: 0 20px;
}

.brand-btn {
  color: #f3f5f4;
  font-size: 0.94rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  padding-inline: 10px;
}

.brand-dot {
  width: 8px;
  height: 8px;
  margin-right: 10px;
  border-radius: 50%;
  background: #a3ff7a;
  box-shadow: 0 0 12px rgba(163, 255, 122, 0.7);
}

.brand-muted {
  color: #8a948f;
  font-weight: 600;
}

.nav-tagline {
  margin-right: 18px;
  color: #6f7974;
  font-size: 0.65rem;
  font-weight: 650;
  letter-spacing: 0.16em;
}

.nav-circle-btn {
  color: #d6ddd9 !important;
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.09);
  transition:
    border-color 180ms ease,
    background 180ms ease;
}

.nav-circle-btn:hover {
  background: rgba(255, 255, 255, 0.08) !important;
  border-color: rgba(255, 255, 255, 0.2);
}

.nav-circle-btn.is-muted {
  color: #6b7570 !important;
}

.cart-trigger {
  background: rgba(255, 255, 255, 0.06) !important;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #f3f5f4 !important;
  text-transform: none;
  font-size: 0.78rem;
  font-weight: 600;
  padding-inline: 14px !important;
  transition:
    background 180ms ease,
    border-color 180ms ease;
}

.cart-trigger:hover {
  background: rgba(255, 255, 255, 0.11) !important;
  border-color: rgba(255, 255, 255, 0.22);
}

.cart-pill-count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  margin-left: 8px;
  border-radius: 999px;
  background: #a3ff7a;
  color: #08090a;
  font-size: 0.68rem;
  font-weight: 800;
}
</style>

<!-- Estilos del menú teletransportado -->
<style>
.minimal-cart-panel {
  width: min(390px, calc(100vw - 24px));
  overflow: hidden !important;
  color: #f3f5f4 !important;
  background: rgba(15, 17, 18, 0.88) !important;
  backdrop-filter: blur(28px) saturate(150%);
  -webkit-backdrop-filter: blur(28px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 24px 64px rgba(0, 0, 0, 0.58) !important;
}

.minimal-cart-panel .cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
}

.minimal-cart-panel .cart-header div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.minimal-cart-panel .cart-heading {
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.minimal-cart-panel .cart-header small {
  color: #8a948f;
  font-size: 0.72rem;
}

.minimal-cart-panel .minimal-divider {
  border-color: rgba(255, 255, 255, 0.08);
}

.minimal-cart-panel .empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: 180px;
  padding: 24px;
  gap: 8px;
}

.minimal-cart-panel .empty-cart h3 {
  font-size: 0.9rem;
  font-weight: 650;
}

.minimal-cart-panel .empty-cart p {
  max-width: 230px;
  color: #8a948f;
  font-size: 0.74rem;
  line-height: 1.5;
}

.minimal-cart-panel .cart-list {
  max-height: 320px;
  overflow-y: auto;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.minimal-cart-panel .cart-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.055);
}

.minimal-cart-panel .cart-thumb {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.minimal-cart-panel .cart-thumb img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.minimal-cart-panel .cart-row-info {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.minimal-cart-panel .cart-row-name {
  font-size: 0.8rem;
  font-weight: 650;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.minimal-cart-panel .cart-row-cat {
  font-size: 0.68rem;
  color: #8a948f;
}

.minimal-cart-panel .cart-row-end {
  display: flex;
  align-items: center;
  gap: 6px;
}

.minimal-cart-panel .cart-row-price {
  color: #f3f5f4;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
}

.minimal-cart-panel .remove-item-btn {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: #8a948f;
  cursor: pointer;
  transition:
    background 150ms ease,
    color 150ms ease;
}

.minimal-cart-panel .remove-item-btn:hover {
  background: rgba(255, 99, 99, 0.14);
  color: #ff8a8a;
}

.minimal-cart-panel .cart-footer {
  padding: 16px 20px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.minimal-cart-panel .cart-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.minimal-cart-panel .summary-label {
  color: #8a948f;
  font-size: 0.8rem;
  font-weight: 600;
}

.minimal-cart-panel .summary-total {
  color: #a3ff7a;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.minimal-cart-panel .checkout-btn {
  width: 100%;
  height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 999px;
  border: none;
  background: #a3ff7a;
  color: #08090a;
  font-size: 0.8rem;
  font-weight: 750;
  cursor: pointer;
  transition:
    background 160ms ease,
    transform 160ms ease,
    opacity 160ms ease;
}

.minimal-cart-panel .checkout-btn:hover:not(:disabled) {
  background: #b8ff99;
  transform: translateY(-1px);
}

.minimal-cart-panel .checkout-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
</style>
