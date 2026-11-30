import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useCarritoStore = defineStore('carrito', () => {
    const items = ref([])

    const totalArticulos = computed(() =>
        items.value.reduce((acc, item) => acc + Number(item.cantidad ?? 1), 0)
    )

    const totalCompra = computed(() =>
        items.value.reduce((acc, item) => {
            const precio = Number(item.precioDescuento ?? item.precioRegular ?? 0)
            const cantidad = Number(item.cantidad ?? 1)
            return acc + precio * cantidad
        }, 0)
    )

    function agregarProducto(producto) {
        items.value.push({
            ...producto,
            cantidad: Number(producto.cantidad ?? 1)
        })
    }

    function eliminarProducto(index) {
        items.value.splice(index, 1)
    }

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