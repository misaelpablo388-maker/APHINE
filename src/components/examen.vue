<script setup>
import { ref } from 'vue'

const course = ref({
  title: 'Masters en Vue 3 y firebase: Crea aplicaciones web escalables',
  coverImage: '/images/chiikawa.jpg',
  instructor: {
    name: 'Pau | Misael',
    avatar: '/images/ñññ.jpg',
    skills: ['CSS', 'HTML', 'Vuetify', 'Programación Web']
  },

  rating: 4.8,
  students: '1,240',
  regularPrice: 1000,
  level: 'Nivel Intermedio',
  descriptionParagraph1: '(45 horas | 6 modulos | 52 lecciones)',
  descriptionParagraph2: '(Aprende a crear aplicaciones web modernas y escalables.)'
})

const isFavorite = ref(false)
const isEnrolled = ref(false)

const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
}

const toggleEnrollment = () => {
  isEnrolled.value = !isEnrolled.value
}
</script>

<template>
  <v-container class="fill-height justify-center" fluid>
    <v-row justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        
        <v-card class="mx-auto rounded-xl" elevation="8">
          
          <v-img
            height="180"
            :src="course.coverImage"
            cover
            class="position-relative"
          >
            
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

            <v-chip
              class="difficulty-chip font-weight-medium"
              size="small"
              variant="flat"
            >
              <v-icon start size="x-small">mdi-signal-cellular-2</v-icon>
              {{ course.level }}
            </v-chip>
          </v-img>

          <!-- Imagen de usuario (Avatar centrado) -->
          <div class="d-flex justify-center mt-n8 position-relative" style="z-index: 1;">
            <v-avatar size="80" color="surface" class="elevation-4 border-avatar">
              <v-img :src="course.instructor.avatar" :alt="course.instructor.name" />
            </v-avatar>
          </div>

          <v-card-text class="pt-2 text-center">
            
            <h3 class="text-subtitle-1 font-weight-bold text-primary mb-1">
              {{ course.instructor.name }}
            </h3>
            
            
            <h2 class="text-h5 font-weight-bold mb-3">
              {{ course.title }}
            </h2>
            
            <div class="text-center px-2 mb-2">
              <p class="text-body-2 text-medium-emphasis mb-2" style="line-height: 1.6;">
                {{ course.descriptionParagraph1 }}
              </p>
              <p class="text-body-2 text-medium-emphasis" style="line-height: 1.6;">
                {{ course.descriptionParagraph2 }}
              </p>
            </div>
            <div class="d-flex justify-center align-center mb-4">

            
              <v-rating
                v-model="course.rating"
                color="amber"
                density="compact"
                half-increments
                size="small"
              ></v-rating>
              <span class="ml-2 text-caption font-weight-bold">({{ course.rating }})</span>
              <span class="ml-2 text-caption text-medium-emphasis">• {{ course.students }} estudiantes</span>
            </div>
            
            <div class="d-flex flex-wrap justify-center align-center mb-4">
              <v-chip
                v-for="(skill, index) in course.instructor.skills"
                :key="index"
                size="x-small"
                color="secondary"
                variant="tonal"
                class="mx-1 my-1 font-weight-medium"
              >
                {{ skill }}
              </v-chip>

            </div>

          </v-card-text>

          
          <v-card-actions class="px-4 pb-4 pt-0">
            <v-btn
              block
              size="x-large"
              :color="isEnrolled ? 'success' : 'primary'"
              :variant="isEnrolled ? 'tonal' : 'flat'"
              @click="toggleEnrollment"
              class="action-btn d-flex justify-space-between px-4"
            >
              <template v-if="!isEnrolled">
                <div class="d-flex align-center">
                  <v-icon left class="mr-2">mdi-school</v-icon>
                  <span>Inscribirse 😺</span>
                  <v-icon left class="mr-2">mdi-cart</v-icon>
                </div>
                
                <div class="d-flex align-center bg-primary-darken-1 px-2 py-1 rounded">
                  <span class="text-subtitle-1 font-weight-bold text-white">
                    ${{ course.regularPrice }}
                  </span>
                </div>
              </template>

              <template v-else>
                <div class="d-flex align-center mx-auto">
                  <v-icon left class="mr-2">mdi-check-circle</v-icon>
                  <span>Ir a mis clases</span>
                </div>
              </template>
            </v-btn>
          </v-card-actions>

        </v-card>

      </v-col>
    </v-row>
  </v-container>
</template>



<style scoped>
.difficulty-chip {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  background-color: rgba(117, 54, 199, 0.65) !important;
  color: white !important;
  backdrop-filter: blur(4px);
}

.favorite-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
}


.border-avatar {
  border: 4px solid white;
}

.action-btn {
  text-transform: none;
  font-weight: 700;
  letter-spacing: 0.5px;
  border-radius: 12px;
}

.text-white-50 {
  color: rgba(255, 255, 255, 0.7) !important;
}

.bg-primary-darken-1 {
  background-color: rgba(212, 174, 174, 0.15);
}
</style>