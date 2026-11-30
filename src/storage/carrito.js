
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useCarritoStore = defineStore('carrito', () => {

  // Lista de productos agregados al carrito
  const items = ref([])

  // Cantidad total de productos
  const totalArticulos = computed(() => {
    return items.value.length
  })

  // Importe total de la compra
  const totalCompra = computed(() => {
    return items.value.reduce((total, item) => {
      return total + Number(
        item.precioDescuento ??
        item.precioRegular ??
        item.precio ??
        item.discountPrice ??
        0
      )
    }, 0)
  })

  // Agregar un producto al carrito
  function agregarProducto(producto) {
    items.value.push(producto)
  }

  // Eliminar un producto del carrito por su posición
  function eliminarProducto(index) {
    items.value.splice(index, 1)
  }

  // Vaciar completamente el carrito
  function vaciarCarrito() {
    items.value = []
  }

  return {
    items,
    totalArticulos,
    totalCompra,
    agregarProducto,
    eliminarProducto,
    vaciarCarrito
  }
})
