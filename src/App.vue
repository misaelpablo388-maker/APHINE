<script setup>
import navBar from './components/navBar.vue'
</script>

<template>
  <v-app>
    <navBar />

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>