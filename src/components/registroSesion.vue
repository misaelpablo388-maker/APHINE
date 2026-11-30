
<script setup>
import { ref, computed } from 'vue'

// Variables reactivas
const username = ref('')
const controluser = ref('')
const email = ref('')

const mensaje = ref('')
const tipoMensaje = ref('success')
const guardando = ref(false)

// Validaciones
const errorUsername = computed(() => {
  if (!username.value.trim()) return 'El nombre no puede estar vacío'
  if (username.value.length < 5) return 'Debe contener al menos 5 caracteres'
  return ''
})

const errorControluser = computed(() => {
  if (!controluser.value.trim()) return 'El número de control no puede estar vacío'
  if (!/^\d{8}$/.test(controluser.value)) {
    return 'El número de control debe contener 8 dígitos'
  }
  return ''
})

const errorEmail = computed(() => {
  if (!email.value.trim()) return 'El correo electrónico no puede estar vacío'

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    return 'Introduce un correo electrónico válido.'
  }

  return ''
})

// Validar formulario
const isFormValid = computed(() => {
  return !errorUsername.value &&
         !errorControluser.value &&
         !errorEmail.value
})

// Enviar datos al servidor
const guardarDatos = async () => {

  if (!isFormValid.value) {
    mensaje.value = 'Revisa los campos del formulario'
    tipoMensaje.value = 'error'
    return
  }

  guardando.value = true
  mensaje.value = ''

  const datos = {
    username: username.value.trim(),
    controluser: controluser.value,
    email: email.value.trim()
  }

  try {
    const respuesta = await fetch('http://localhost:3000/usuarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datos)
    })

    const resultado = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(resultado.mensaje)
    }

    mensaje.value = resultado.mensaje
    tipoMensaje.value = 'success'

    // Limpiar formulario después de guardar
    username.value = ''
    controluser.value = ''
    email.value = ''

  } catch (error) {
    mensaje.value = error.message || 'No se pudo conectar con el servidor'
    tipoMensaje.value = 'error'
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <v-container>
    <v-card>
      <v-card-title>Registro de Sesión</v-card-title>

      <v-card-text>
        <v-text-field
          v-model="username"
          label="Nombre de usuario"
          placeholder="Escribe tu nombre"
          variant="outlined"
          density="comfortable"
          :error-messages="username.length > 0 ? errorUsername : ''"
          required
        />
      </v-card-text>

      <v-card-text>
        <v-text-field
          v-model="controluser"
          label="Número de control"
          placeholder="Escribe tu número de control"
          variant="outlined"
          density="comfortable"
          :error-messages="controluser.length > 0 ? errorControluser : ''"
          required
        />
      </v-card-text>

      <v-card-text>
        <v-text-field
          v-model="email"
          label="Correo electrónico"
          placeholder="Escribe tu correo"
          variant="outlined"
          density="comfortable"
          :error-messages="email.length > 0 ? errorEmail : ''"
          required
        />

        <v-alert
          v-if="isFormValid"
          type="success"
          border="start"
          class="mb-4"
        >
          Todos los campos son válidos.
        </v-alert>

        <v-divider class="my-4">
          <div>
            <p>Nombre: {{ username }}</p>
            <p>Número de control: {{ controluser }}</p>
            <p>Correo: {{ email }}</p>
          </div>
        </v-divider>

        <v-alert
          v-if="mensaje"
          :type="tipoMensaje"
          class="mb-4"
        >
          {{ mensaje }}
        </v-alert>

        <v-btn
          color="primary"
          :disabled="!isFormValid || guardando"
          :loading="guardando"
          @click="guardarDatos"
        >
          Guardar datos en servidor
        </v-btn>

      </v-card-text>
    </v-card>
  </v-container>
</template>

<style scoped>
</style>