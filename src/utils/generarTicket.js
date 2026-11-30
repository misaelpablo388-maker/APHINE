export function descargarTicketTxt({ items, total, formatoMoneda }) {
    if (!Array.isArray(items) || items.length === 0) return null

    const ahora = new Date()
    const folio = `APH-${ahora.getFullYear().toString().slice(-2)}${String(
        ahora.getMonth() + 1
    ).padStart(2, '0')}${String(ahora.getDate()).padStart(2, '0')}-${Math.floor(
        1000 + Math.random() * 9000
    )}`

    const fechaTexto = ahora.toLocaleString('es-MX', {
        dateStyle: 'medium',
        timeStyle: 'short'
    })

    const formatMoney = (valor) => {
        if (typeof formatoMoneda === 'function') {
            return formatoMoneda(valor)
        }
        return `$${Number(valor || 0).toFixed(2)}`
    }

    const lineasProductos = items.map((item) => {
        const nombre = item.nombre ?? item.titulo ?? 'Producto APHINE'
        const cantidad = Number(item.cantidad ?? 1)
        const precioUnitario = Number(
            item.precioDescuento ?? item.precio ?? item.precioRegular ?? 0
        )
        const subtotal = precioUnitario * cantidad

        return [
            `- ${nombre}`,
            `  Cant: ${cantidad} x ${formatMoney(precioUnitario)} = ${formatMoney(subtotal)}`
        ].join('\n')
    })

    const totalArticulos = items.reduce(
        (acc, item) => acc + Number(item.cantidad ?? 1),
        0
    )

    const contenido = [
        '========================================',
        '               APHINE',
        '      Más allá de la tecnología.',
        '========================================',
        `Folio:   ${folio}`,
        `Fecha:   ${fechaTexto}`,
        '----------------------------------------',
        'DETALLE DE COMPRA',
        '----------------------------------------',
        ...lineasProductos,
        '----------------------------------------',
        `Artículos totales: ${totalArticulos}`,
        `TOTAL A PAGAR:     ${formatMoney(total)}`,
        '========================================',
        '   ¡Gracias por tu compra en APHINE!',
        '========================================'
    ].join('\n')

    const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const nombreArchivo = `ticket-${folio.toLowerCase()}.txt`

    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = nombreArchivo
    document.body.appendChild(enlace)
    enlace.click()
    document.body.removeChild(enlace)

    setTimeout(() => URL.revokeObjectURL(url), 1000)

    return folio
}