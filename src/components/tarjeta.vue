<script setup>
import { ref } from 'vue'

const isFollowing = ref(false)
</script>

<template>
  <!-- Contenedor centrado con ancho máximo -->
  <v-container class="fill-height justify-center">
    <!-- Fila del sistema Grid -->
    <v-row justify="center">
      <!-- Columna adaptativa: 12 cols en móvil, 6 en pantalla mediana, 4 en grande -->
      <v-col cols="12" sm="8" md="6" lg="4">
        
        <!-- v-card: componente principal de tarjeta -->
        <v-card class="mx-auto rounded-xl" elevation="8">
          
          <!-- Imagen de portada con v-img -->
          <v-img
            height="140"
            src="https://picsum.photos/500/300?random=1"
            cover
            class="align-end text-white"
          >
            <!-- Título superpuesto sobre la imagen con degradado -->
            <v-card-title class="bg-gradient-to-t">
              Misael Falcon
            </v-card-title>
          </v-img>

          <!-- v-avatar: foto de perfil circular con la imagen.jpg -->
          <div class="d-flex justify-center mt-n8">
            <v-avatar size="80" color="surface" class="elevation-4">
              <v-img src="/images/zombiemc.jpg" alt="Zombie MC" cover />
            </v-avatar>
          </div>

          <!-- Contenido de la tarjeta -->
          <v-card-text class="text-center pt-2">
            <h3 class="text-h6 font-weight-bold">Misael Falcon</h3>
            <p class="text-subtitle-2 text-medium-emphasis mb-3">
              Desarrolladora Frontend & UI/UX
            </p>

            <!-- Chips para etiquetas o habilidades -->
            <div class="d-flex justify-center ga-1 mb-4">
              <v-chip size="small" color="primary" variant="tonal">Vue 3</v-chip>
              <v-chip size="small" color="secondary" variant="tonal">Vuetify</v-chip>
              <v-chip size="small" color="success" variant="tonal">CSS</v-chip>
            </div>

            <!-- Estadísticas básicas en Grid interno -->
            <v-row class="my-2 border-top border-bottom py-2">
              <v-col cols="6">
                <div class="text-h6 font-weight-bold">1M</div>
                <div class="text-caption text-medium-emphasis">Seguidores</div>
              </v-col>
              <v-col cols="6">
                <div class="text-h6 font-weight-bold">67</div>
                <div class="text-caption text-medium-emphasis">Proyectos</div>
              </v-col>
            </v-row>
          </v-card-text>

          <!-- Acciones/Botones al pie de la tarjeta -->
          <v-card-actions class="px-4 pb-4">
            <v-btn
              block
              size="large"
              :color="isFollowing ? 'grey-lighten-2' : 'primary'"
              :variant="isFollowing ? 'outlined' : 'flat'"
              :prepend-icon="isFollowing ? 'mdi-check' : 'mdi-account-plus'"
              @click="isFollowing = !isFollowing"
            >
              {{ isFollowing ? 'Siguiendo' : 'Seguir' }}
            </v-btn>
          </v-card-actions>

        </v-card>

      </v-col>
    </v-row>
  </v-container>
  
</template>