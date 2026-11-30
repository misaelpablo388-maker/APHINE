import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Importar estilos globales de Vuetify
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

// Crear instancia de Vuetify
const vuetify = createVuetify({
  components,
  directives,
})

// Crear la app e instalar los plugins por separado
const Pinia = createPinia()
const app = createApp(App)

app.use(Pinia) //Primero usamos Pinia para que esté disponible en toda la aplicación
app.use(router) // Luego usamos el router para que puedas usar los stores de Pinia en tus rutas
app.use(vuetify) // Finalmente usamos Vuetify para los estilos y componentes de la interfaz de usuario

app.mount('#app')