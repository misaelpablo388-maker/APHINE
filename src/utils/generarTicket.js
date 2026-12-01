function redondearRectangulo(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
}

function dibujarCodigoBarras(ctx, x, y, width, height, seedTexto) {
    let hash = 0
    for (let i = 0; i < seedTexto.length; i++) {
        hash = (hash * 31 + seedTexto.charCodeAt(i)) >>> 0
    }

    let cursorX = x
    const endX = x + width
    let step = 0

    while (cursorX < endX) {
        const bit = (hash >> (step % 24)) & 1
        const barW = bit ? 3 : 1.5
        const gapW = ((hash >> ((step + 3) % 24)) & 1) ? 2.5 : 1.5

        if (cursorX + barW <= endX) {
            ctx.fillStyle = step % 5 === 0 ? 'rgba(163, 255, 122, 0.72)' : 'rgba(243, 245, 244, 0.65)'
            ctx.fillRect(cursorX, y, barW, height)
        }

        cursorX += barW + gapW
        step++
    }
}

export function descargarTicketPng({ items, total, formatoMoneda }) {
    if (!Array.isArray(items) || items.length === 0 || typeof document === 'undefined') {
        return null
    }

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

    const normalizados = items.map((item) => {
        const nombre = item.nombre ?? item.titulo ?? 'Producto APHINE'
        const cantidad = Number(item.cantidad ?? 1)
        const precioUnitario = Number(
            item.precioDescuento ?? item.precio ?? item.precioRegular ?? 0
        )
        const subtotal = precioUnitario * cantidad
        return {
            nombre,
            marca: item.marca ?? '',
            cantidad,
            precioUnitario,
            subtotal
        }
    })

    const totalArticulos = normalizados.reduce((acc, p) => acc + p.cantidad, 0)
    const esSecreto = normalizados.some((p) =>
        p.nombre.toUpperCase().includes('GARRA SLUG') || p.nombre.toUpperCase().includes('NÚCLEO APHINE')
    )

    const width = 540
    const rowHeight = 54
    const height = 390 + normalizados.length * rowHeight

    const canvas = document.createElement('canvas')
    const dpr = 2
    canvas.width = width * dpr
    canvas.height = height * dpr

    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)

    // Fondo oscuro con resplandor verde Liquid Glass
    const bgGrad = ctx.createLinearGradient(0, 0, width, height)
    bgGrad.addColorStop(0, '#0c0f0d')
    bgGrad.addColorStop(0.55, '#080a09')
    bgGrad.addColorStop(1, '#0d140f')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, width, height)

    const glowGrad = ctx.createRadialGradient(width * 0.5, 40, 10, width * 0.5, 40, 290)
    glowGrad.addColorStop(0, esSecreto ? 'rgba(109, 255, 59, 0.28)' : 'rgba(163, 255, 122, 0.16)')
    glowGrad.addColorStop(1, 'rgba(163, 255, 122, 0)')
    ctx.fillStyle = glowGrad
    ctx.fillRect(0, 0, width, 320)

    // Marco del recibo
    const pad = 22
    const cardW = width - pad * 2
    const cardH = height - pad * 2

    redondearRectangulo(ctx, pad, pad, cardW, cardH, 24)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.032)'
    ctx.fill()
    ctx.lineWidth = 1.2
    ctx.strokeStyle = esSecreto ? 'rgba(109, 255, 59, 0.45)' : 'rgba(255, 255, 255, 0.14)'
    ctx.stroke()

    // Cabecera de marca
    ctx.beginPath()
    ctx.arc(pad + 30, pad + 34, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#a3ff7a'
    ctx.fill()

    ctx.fillStyle = '#f3f5f4'
    ctx.font = '800 20px system-ui, -apple-system, sans-serif'
    ctx.fillText('APHINE', pad + 45, pad + 41)

    ctx.fillStyle = '#8a948f'
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'right'
    ctx.fillText(esSecreto ? 'OVERCLOCK RECEIPT' : 'DIGITAL RECEIPT', width - pad - 24, pad + 39)
    ctx.textAlign = 'left'

    ctx.fillStyle = '#8a948f'
    ctx.font = '500 12px system-ui, -apple-system, sans-serif'
    ctx.fillText('Más allá de la tecnología.', pad + 24, pad + 64)

    // Metadata de folio y fecha
    const metaY = pad + 88
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
    redondearRectangulo(ctx, pad + 20, metaY, cardW - 40, 56, 14)
    ctx.fill()

    ctx.fillStyle = '#7e8883'
    ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('FOLIO', pad + 34, metaY + 20)
    ctx.fillText('FECHA', width - pad - 185, metaY + 20)

    ctx.fillStyle = '#a3ff7a'
    ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText(folio, pad + 34, metaY + 40)

    ctx.fillStyle = '#e6ece9'
    ctx.font = '600 11.5px system-ui, -apple-system, sans-serif'
    ctx.fillText(fechaTexto, width - pad - 185, metaY + 40)

    // Encabezado de artículos
    let cursorY = metaY + 82
    ctx.fillStyle = '#8a948f'
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('ARTÍCULO', pad + 24, cursorY)
    ctx.textAlign = 'right'
    ctx.fillText('SUBTOTAL', width - pad - 24, cursorY)
    ctx.textAlign = 'left'

    cursorY += 12
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(pad + 22, cursorY)
    ctx.lineTo(width - pad - 22, cursorY)
    ctx.stroke()
    ctx.setLineDash([])

    // Lista de productos
    cursorY += 24
    normalizados.forEach((prod) => {
        const tituloCorto =
            prod.nombre.length > 34 ? `${prod.nombre.slice(0, 31)}...` : prod.nombre

        ctx.fillStyle = '#f3f5f4'
        ctx.font = '700 13.5px system-ui, -apple-system, sans-serif'
        ctx.fillText(tituloCorto, pad + 24, cursorY)

        ctx.fillStyle = '#8a948f'
        ctx.font = '500 11.5px system-ui, -apple-system, sans-serif'
        ctx.fillText(
            `${prod.cantidad} × ${formatMoney(prod.precioUnitario)}`,
            pad + 24,
            cursorY + 18
        )

        ctx.fillStyle = '#f3f5f4'
        ctx.font = '700 13.5px ui-monospace, SFMono-Regular, Menlo, monospace'
        ctx.textAlign = 'right'
        ctx.fillText(formatMoney(prod.subtotal), width - pad - 24, cursorY + 8)
        ctx.textAlign = 'left'

        cursorY += rowHeight
    })

    // Divisor total
    cursorY += 4
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.beginPath()
    ctx.moveTo(pad + 22, cursorY)
    ctx.lineTo(width - pad - 22, cursorY)
    ctx.stroke()

    cursorY += 28
    ctx.fillStyle = '#8a948f'
    ctx.font = '600 12px system-ui, -apple-system, sans-serif'
    ctx.fillText(`Artículos totales: ${totalArticulos}`, pad + 24, cursorY)

    ctx.fillStyle = '#f3f5f4'
    ctx.font = '700 13px system-ui, -apple-system, sans-serif'
    ctx.fillText('TOTAL', pad + 24, cursorY + 26)

    ctx.fillStyle = '#a3ff7a'
    ctx.font = '800 22px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'right'
    ctx.fillText(formatMoney(total), width - pad - 24, cursorY + 28)
    ctx.textAlign = 'left'

    // Código de barras inferior
    const barcodeY = cursorY + 52
    dibujarCodigoBarras(ctx, pad + 34, barcodeY, cardW - 68, 34, folio)

    ctx.fillStyle = '#7e8883'
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(
        `¡Gracias por tu compra en APHINE! · ${folio}`,
        width / 2,
        barcodeY + 52
    )
    ctx.textAlign = 'left'

    const dataUrl = canvas.toDataURL('image/png')
    const nombreArchivo = `ticket-${folio.toLowerCase()}.png`

    const enlace = document.createElement('a')
    enlace.href = dataUrl
    enlace.download = nombreArchivo
    document.body.appendChild(enlace)
    enlace.click()
    document.body.removeChild(enlace)

    return folio
}