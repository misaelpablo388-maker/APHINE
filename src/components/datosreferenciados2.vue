<script setup>
import { ref } from 'vue'

// Estados iniciales
const nombre = ref('')
const nivelExperiencia = ref('Principiante')
const moduloInteres = ref('Backend')
const esPresencial = ref(true) // Binding direccional, inicia en verdadero
const comentarios = ref('')
const comprobante = ref(null)

// Capturar archivo correctamente
const manejarArchivo = (event) => {
  const archivo = event.target.files[0]
  if (archivo) {
    comprobante.value = archivo
  }
}

// Procesar envío
const handleSubmit = () => {
  // 1. Evaluación condicional
  let evaluacion = ''
  if (nivelExperiencia.value === 'Principiante') {
    evaluacion = 'Requiere nivelación básica.'
  } else if (nivelExperiencia.value === 'Intermedio') {
    evaluacion = 'Listo para el taller.'
  } else if (nivelExperiencia.value === 'Avanzado') {
    evaluacion = 'Puede apoyar como líder de equipo.'
  }

  // 2. Construir el objeto con las referencias reactivas (.value)
  const datos = {
    nombre: nombre.value,
    nivelExperiencia: nivelExperiencia.value,
    evaluacion: evaluacion,
    moduloInteres: moduloInteres.value,
    esPresencial: esPresencial.value,
    comentarios: comentarios.value,
    comprobante: comprobante.value ? comprobante.value.name : 'Sin archivo'
  }


  console.log('Datos del registro listos para enviarse:', datos)
}
</script>

<template>
  <div>
    <h2>Registro a Taller de Programación</h2>

    <form @submit.prevent="handleSubmit">
      <div>
        <label>Nombre Completo: </label>
        <input type="text" v-model="nombre" placeholder="Tu nombre" />
      </div>

      <div>
        <label>Nivel de Experiencia: </label>
        <select v-model="nivelExperiencia">
          <option value="Principiante">Principiante</option>
          <option value="Intermedio">Intermedio</option>
          <option value="Avanzado">Avanzado</option>
        </select>
      </div>

      <div>
        <label>Módulo de Interés: </label>
        <label><input type="radio" value="Backend" v-model="moduloInteres" /> Backend</label>
        <label><input type="radio" value="Front end" v-model="moduloInteres" /> Front end</label>
        <label><input type="radio" value="Devops" v-model="moduloInteres" /> Devops</label>
      </div>

      <div>
        <label>
          <input type="checkbox" v-model="esPresencial" /> Asistencia Presencial
        </label>
      </div>

      <div>
        <label>Comentarios o requerimientos especiales:</label>
        <br />
        <textarea v-model="comentarios" placeholder="Escribe aquí..."></textarea>
      </div>

      <div>
        <label>Comprobante de pago o inscripción: </label>
        <input type="file" accept="image/*" @change="manejarArchivo" />
      </div>

      <button type="submit">Confirmar registro</button>
    </form>
  </div>
</template>

<style scoped>
div {
  margin-bottom: 10px;
}
</style>