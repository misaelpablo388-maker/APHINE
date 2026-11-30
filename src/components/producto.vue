<script setup>
import { ref } from 'vue'

// --- DATOS DEL PRODUCTO ---
const product = ref({
  name: 'Smartwatch Titan Pro',
  category: 'WEARABLES / DEPORTES',
  brand: 'TechNova',
  regularPrice: 1899.00,
  discountPrice: 1299.00,
  rating: 4.8,
  // Ruta de imagen de ejemplo (puedes cambiarla por una local en tu carpeta public)
  image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
  specs: ['Pantalla AMOLED 1.4"', 'GPS Integrado', 'Resistencia al Agua 5ATM']
})

// --- ESTADOS REACTIVOS (Interacción Dinámica) ---
const isFavorite = ref(false)
const isAddedToCart = ref(false)

// --- MÉTODOS ---
const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
}

const toggleCart = () => {
  isAddedToCart.value = !isAddedToCart.value
}
</script>

<template>
  <!-- Contenedor principal con Grid Responsivo -->
  <v-container class="fill-height justify-center" fluid>
    <v-row justify="center">
      <!-- Se adapta a diferentes pantallas: celular (12), tablet (8), monitor (6 y 4) -->
      <v-col cols="12" sm="8" md="6" lg="4">
        
        <v-card class="product-card" elevation="8">
          <!-- Contenedor de la Imagen y Botón Flotante de Favoritos -->
          <div class="image-container">
            <v-img
              :src="product.image"
              height="250"
              cover
              alt="Imagen del producto"
            ></v-img>
            
            <!-- Botón de Favoritos Dinámico -->
            <v-btn
              icon
              class="favorite-btn"
              @click="toggleFavorite"
              :color="isFavorite ? 'red' : 'white'"
              variant="elevated"
              size="small"
            >
              <v-icon>{{ isFavorite ? 'mdi-heart' : 'mdi-heart-outline' }}</v-icon>
            </v-btn>
          </div>

          <!-- Cuerpo de la Tarjeta: Detalles del producto -->
          <v-card-text class="pt-4">
            <!-- Categoría y Marca -->
            <div class="d-flex justify-space-between align-center mb-2">
              <span class="category-text font-weight-bold">{{ product.category }}</span>
              <span class="brand-text">Marca: {{ product.brand }}</span>
            </div>

            <!-- Nombre del Producto -->
            <h2 class="text-h5 font-weight-bold mb-2 text-white">{{ product.name }}</h2>

            <!-- Valoración (Estrellas) -->
            <div class="d-flex align-center mb-4">
              <v-rating
                v-model="product.rating"
                color="amber"
                density="compact"
                half-increments
                size="small"
              ></v-rating>
              <span class="ml-2 font-weight-bold text-white">({{ product.rating }})</span>
            </div>

            <!-- Especificaciones Técnicas (Chips) -->
            <div class="mb-4">
              <v-chip
                v-for="(spec, index) in product.specs"
                :key="index"
                class="mr-2 mb-2 spec-chip"
                size="small"
                variant="outlined"
              >
                {{ spec }}
              </v-chip>
            </div>

            <!-- Sección de Precios -->
            <div class="price-section d-flex justify-space-between align-center pa-3 rounded-lg">
              <div>
                <div class="text-caption text-grey-lighten-1">Precio Oferta</div>
                <div class="text-h5 font-weight-bold discount-price">
                  ${{ product.discountPrice }}
                </div>
              </div>
              <div class="text-right">
                <div class="text-caption text-grey-lighten-1">Precio Regular</div>
                <div class="text-subtitle-1 text-decoration-line-through regular-price">
                  ${{ product.regularPrice }}
                </div>
              </div>
            </div>
          </v-card-text>

          <!-- Sección de Acciones: Botón de Compra -->
          <v-card-actions class="pa-4 pt-0">
            <v-btn
              block
              :color="isAddedToCart ? 'success' : 'primary'"
              variant="flat"
              size="large"
              @click="toggleCart"
              class="action-btn"
            >
              <v-icon left class="mr-2">
                {{ isAddedToCart ? 'mdi-check-circle' : 'mdi-cart-plus' }}
              </v-icon>
              {{ isAddedToCart ? 'Añadido al Carrito' : 'Agregar al Carrito' }}
            </v-btn>
          </v-card-actions>
        </v-card>

      </v-col>
    </v-row>
  </v-container>

  <!-- Opción 1: Bolsa de compras (Muy recomendada para tiendas modernas) -->
<v-badge :content="2" color="red">
  <v-icon icon="mdi-shopping" size="large"></v-icon>
</v-badge>

<!-- Opción 2: Cesta/Canasta de supermercado -->
<v-badge :content="5" color="success">
  <v-icon icon="mdi-sho" size="large"></v-icon>
</v-badge>

</template>



<style scoped>
/* Estilos generales de la tarjeta para un tema oscuro elegante */
.product-card {
  background-color: #1e1e1e !important;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #333;
}

/* Contenedor relativo para posicionar el botón de favoritos encima de la imagen */
.image-container {
  position: relative;
}

/* Botón flotante de favoritos */
.favorite-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
}

/* Textos informativos */
.category-text {
  color: #42a5f5; /* Azul llamativo para la categoría */
  font-size: 0.85rem;
  letter-spacing: 0.5px;
}

.brand-text {
  color: #9e9e9e;
  font-size: 0.85rem;
}

/* Estilos de las píldoras de especificaciones */
.spec-chip {
  color: #b0bec5 !important;
  border-color: #455a64 !important;
}

/* Sección de la caja de precios */
.price-section {
  background-color: #2c2c2c; /* Un fondo ligeramente más claro para contrastar */
  border: 1px solid #424242;
}

.discount-price {
  color: #69f0ae; /* Verde neón para resaltar la oferta */
}

.regular-price {
  color: #757575; /* Gris para el precio tachado */
}

/* Ajustes del botón principal */
.action-btn {
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0.5px;
  border-radius: 8px;
}
</style>