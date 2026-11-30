<script setup>

const message = "hello from home component";
const name = "Misael";

const servidor = ref({
  name: 'Misael',
  control: '24640238',
  carrera: 'TICs',
  estado: 'inscrito', //'inscrito','baja_temporal','especial'
  imagen: '/images/zombiemc.jpg', // Ruta relativa cargada desde public
  ultimaConsulta: new Date('2026-08-24T13:35:00')

})

 const materias = ref ([
  { id: 1, nombre: 'Base de Datos Distribuidas ', calificacion: 95 },
  { id: 2, nombre: 'Telecomunicaciones ', calificacion: 88 },
  { id: 3, nombre: 'Tecnologías Inalámbricas ', calificacion: 92 },
  { id: 4, nombre: 'Administración de Proyectos ', calificacion: 85 },
  { id: 5, nombre: 'Redes de Computadoras ', calificacion: 90 },
  { id: 6, nombre: 'Arquitectura de Computadoras ', calificacion: 87 },
  { nombre: 'Programación Web ', calificacion: 93 }
])

</script>

<template>
  
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">

  <h1>{{ message }}</h1>
  <h2>Welcome, {{ name }}</h2>

<div class="principal">
  <div class="card p-3">
    <div class="server-card">

      <h3>
        Servidor: {{ servidor.name.toUpperCase() }}
      </h3>

      <p>
        <strong>No. Control:</strong> {{ servidor.control }}
      </p>


      <p>
        <strong>Carrera:</strong> {{ servidor.carrera }}
      </p>
        
        

      <h4>
        Última consulta: {{ servidor.ultimaConsulta.toLocaleDateString() }}
      </h4>

      <div>

          <p v-if="servidor.estado === 'inscrito'">🟢 Inscrito</p>
          <p v-else-if="servidor.estado === 'baja_temporal'">🟡 Baja temporal</p>
          <p v-else-if="servidor.estado === 'especial'">🔴 Especial</p>

      </div>



    </div> 

    <div class = materia-list>
      <ul>
        <li v-for = "materia in materias" :key="materia.id">

          <span> {{materia.nombre}}</span>
          <span> {{materia.calificacion}}</span>

          <ul>
               <li v-for="item in lista" :key="item.id">
                   {{ item.nombre }}
               </li>
          </ul>
          
        </li>

      </ul>
    </div>

  </div>

</div>

</template>

<style scoped>

.principal{
 display: flex;
 width: 100%;
 gap: 1rem;
}

.materia-list {
  margin-top: 1rem;
  padding: 1rem;
  border: 1px solid blue;
  border-radius: 8px;
}

.server-card {
  margin-top: 1rem;
  padding: 1rem;
  border: 1px solid blue;
  border-radius: 8px;
}

</style>
