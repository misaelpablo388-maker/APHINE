<script setup>
import Blackjack from "./Blackjack.vue";
const verBlackjack = ref(false);
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useCarritoStore } from "../store/carrito.js";
import {
  detenerAmbienteAleatorio,
  detenerMusicaFondo,
  iniciarAmbienteAleatorio,
  iniciarMusicaFondo,
  playAddCart,
  playClick,
  playEasterEgg,
  playHover,
  reproducirPistaAleatoria,
} from "../utils/soundFx.js";

const toquesSecretos = ref(0);
const modoOverclock = ref(false);
let resetToquesTimer = null;

const productoSecreto = {
  id: 999,
  nombre: "GARRA SLUG CORRUPTA!!",
  categoria: "Consolas",
  marca: "APHINE LABS",
  precioRegular: 9999999,
  precioDescuento: 0,
  calificacion: 5.0,
  distintivo: "GARRA CORRUPTA",
  imagen: "/productos/easteregg.gif",
  especificaciones: ["Overclock Unlocked", "Edición Única", "00-OG"],
};

function activarBotonOculto(event) {
  // Si ya está activo, un clic lo apaga/enciende
  if (modoOverclock.value) {
    modoOverclock.value = false;
    playClick();
    productoAgregado.value = "Modo estándar restaurado";
    notificacion.value = true;
    return;
  }

  toquesSecretos.value++;
  playHover();

  clearTimeout(resetToquesTimer);
  resetToquesTimer = setTimeout(() => {
    toquesSecretos.value = 0;
  }, 1800);

  if (toquesSecretos.value >= 5) {
    toquesSecretos.value = 0;
    modoOverclock.value = true;
    playEasterEgg();
    reproducirPistaAleatoria();

    if (event) {
      crearDestello(event.clientX, event.clientY);
    }

    productoAgregado.value =
      "OVERCLOCK DESBLOQUEADO — Artículo secreto disponible";
    notificacion.value = true;
  }
}

const carritoStore = useCarritoStore();
const { agregarProducto } = carritoStore;

const busqueda = ref("");
const categoriaSeleccionada = ref("Todos");
const notificacion = ref(false);
const productoAgregado = ref("");
const canvasRef = ref(null);

// Coloca aquí la ruta de tu imagen cuando la agregues (ej. '/productos/banner.webp')
const heroImagen = "/productos/logo.png";

const categorias = [
  "Todos",
  "Celulares",
  "Consolas",
  "Laptops",
  "Monitores",
  "Componentes",
  "Audífonos",
  "Teclado",
  "Ratones",
  "Controles",
  "Figuras",
  "Juegos",
  "Accesorios",
];

const formatoPrecio = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
});

const productos = [
  {
    id: 1,
    nombre: "ASUS ProArt P16",
    categoria: "Laptops",
    marca: "ASUS X NVIDIA",
    precioRegular: 120000,
    precioDescuento: 111578,
    calificacion: 4.8,
    distintivo: "Lo top de tecnología",
    imagen: "/productos/spark.jpg",
    especificaciones: [
      "28 GB RAM + 2 TB SSD",
      "RTX Spark N1X",
      'pantalla táctil 14" 3K OLED a 120 Hz',
    ],
  },
  {
    id: 2,
    nombre: "XBOX 25 aniversario",
    categoria: "Consolas",
    marca: "Microsoft",
    precioRegular: 25999,
    precioDescuento: 21999,
    calificacion: 4.8,
    distintivo: "Coleccionable",
    imagen: "/productos/xbox25.png",
    especificaciones: ["Edición especial", "4K HDR 120FPS", "1TB"],
  },
  {
    id: 3,
    nombre: "REDMAGIC 12 PRO",
    categoria: "Celulares",
    marca: "REDMAGIC",
    precioRegular: 26253,
    precioDescuento: 24500,
    calificacion: 4.7,
    distintivo: "Gaming",
    imagen: "/productos/redmagic.webp",
    especificaciones: [
      "16 GB RAM + 1 TB",
      "Refrigeracion Liquida",
      "Qualcomm Snapdragon 8 Elite Extreme Gen 6 de 2 nm",
    ],
  },
  {
    id: 4,
    nombre: "Samsung S27U",
    categoria: "Celulares",
    marca: "Samsung",
    precioRegular: 50000,
    precioDescuento: 48999,
    calificacion: 4.9,
    distintivo: "Popular",
    imagen: "/productos/S27U.webp",
    especificaciones: [
      "Qualcomm Snapdragon 8 Elite Gen 5 for Galaxy",
      "1TB + 16GB",
      "Dynamic LTPO AMOLED 2X de 6.9 pulgadas",
    ],
  },
  {
    id: 5,
    nombre: "Motolora Signature 27",
    categoria: "Celulares",
    marca: "Motorola",
    precioRegular: 37999,
    precioDescuento: 34999,
    calificacion: 4.9,
    distintivo: "Oferta",
    imagen: "/productos/S27.avif",
    especificaciones: [
      "Batería de 7,000 mAh",
      "Snapdragon 8 Elite Extreme Gen 6",
      "Panel AMOLED alrededor de 6.7–6.8 pulgadas con resolución Super HD (1.5K), 120 Hz",
      "Dolby Vision / HDR10+",
      "Compatibilidad con GrapheneOS",
    ],
  },
  {
    id: 6,
    nombre: "Xiaomi 18 Pro",
    categoria: "Celulares",
    marca: "Xiaomi",
    precioRegular: 30999,
    precioDescuento: 29999,
    calificacion: 4.6,
    distintivo: "Destacado",
    imagen: "/productos/mi18p.png",
    especificaciones: [
      "Snapdragon 8 Elite Extreme Gen 6 (2 nm)",
      " panel AMOLED LTPO de 6.9 pulgadas (2624 × 1208 px), tasa de refresco de hasta 120 Hz, brillo máximo de 4,000 nits y función de privacidad integrada.",
      "16 GB de RAM LPDDR5X + 1TB UFS 4.1",
    ],
  },
  {
    id: 7,
    nombre: "BlackWidow V4 75% edición Xbox",
    categoria: "Teclado",
    marca: "Razer",
    precioRegular: 3500,
    precioDescuento: 5399,
    calificacion: 4.8,
    distintivo: "Gaming | Edición especial",
    imagen: "/productos/blackwidow.webp",
    especificaciones: [
      "Teclado mecánico Razer BlackWidow V4 75%",
      "Ratón inalámbrico Razer Basilisk V3 Pro 35K",
      "Auriculares inalámbricos Razer Hammerhead V3 X HyperSpeed",
    ],
  },
  {
    id: 8,
    nombre: "VANGUARD PRO 96",
    categoria: "teclado",
    marca: "corsair",
    precioRegular: 3169,
    precioDescuento: 2999,
    calificacion: 4.5,
    distintivo: "Popular",
    imagen: "/productos/tcp.png",
    especificaciones: [
      "Interruptores magnéticos (Hall Effect)",
      "Baja latencia y funciones gaming",
      'Pantalla: LCD IPS de 1,9" (320 x 170 píxeles)',
    ],
  },
  {
    id: 9,
    nombre: "Arzopa Z1FC",
    categoria: "Monitores",
    marca: "Arzopa",
    precioRegular: 3300,
    precioDescuento: 3250,
    calificacion: 4.6,
    distintivo: "Popular",
    imagen: "/productos/arzopa.webp",
    especificaciones: [
      'Pantalla: 16.1" IPS LCD, resolución Full HD 1920 x 1080p, relación de aspecto 16:9, acabado mate antirreflejos',
      "Tasa de refresco y respuesta: Hasta 144 Hz y tiempo de respuesta reportado de 13 ms",
      "Portatil y ligero: 1.2 kg, grosor de 9 mm, compatible con VESA 75 x 75 mm",
    ],
  },
  {
    id: 10,
    nombre: "Acer Predator 21X",
    categoria: "Laptops",
    marca: "Acer",
    precioRegular: 250000,
    precioDescuento: 245000,
    calificacion: 4.7,
    distintivo: "Gaming | Raro",
    imagen: "/productos/predator.webp",
    especificaciones: [
      " Intel Core i7-7820HK (7.ª generación, desbloqueado para overclocking, hasta 3.9 GHz)",
      "Dos tarjetas NVIDIA GeForce GTX 1080 en configuración SLI (8 GB GDDR5X cada una)",
      "64 GB DDR4 + 1TB SSD",
    ],
  },
  {
    id: 11,
    nombre: "Logitech G PRO X 2 Superlight",
    categoria: "Ratones",
    marca: "Logitech",
    precioRegular: 4500,
    precioDescuento: 4399,
    calificacion: 4.8,
    distintivo: "Gaming",
    imagen: "/productos/lt.webp",
    especificaciones: ["Sensor: Óptico HERO 2", "44 000 DPI", "+888 IPS"],
  },
  {
    id: 12,
    nombre: "Procesador Intel Core 5-235 14 núcleos",
    categoria: "Componentes",
    marca: "Intel",
    precioRegular: 7700,
    precioDescuento: 7450,
    calificacion: 4.5,
    distintivo: "Popular",
    imagen: "/productos/i5.avif",
    especificaciones: ["5.0 GHz", "14 núcleos", "LGA 1851 y DDR5"],
  },
  {
    id: 13,
    nombre: "k89",
    categoria: "Audífonos",
    marca: "Novamos",
    precioRegular: 800,
    precioDescuento: 756,
    calificacion: 4.9,
    distintivo: "Gaming",
    imagen: "/productos/k89.png",
    especificaciones: [
      "Bluetooth 5.0",
      "Cancelación de ruido activa",
      "Baja latencia y sonido envolvente 7.1",
      "Batería de larga duración",
    ],
  },
  {
    id: 14,
    nombre: "Gears of War: E-Day Edición limitada con XBOX Design Lab",
    categoria: "Controles",
    marca: "Microsoft",
    precioRegular: 4000,
    precioDescuento: 3599,
    calificacion: 4.8,
    distintivo: "Gaming | Edición especial",
    imagen: "/productos/xboxcon.png",
    especificaciones: [
      "Incluye el Presagio Carmesí al centro",
      "Compatibilidad con XBOX Series X|S, Android, PC",
      "Personalización de botones y perfiles de juego",
    ],
  },
  {
    id: 15,
    nombre: "Gears of War: E-Day Edición limitada",
    categoria: "Controles",
    marca: "Microsoft",
    precioRegular: 3689,
    precioDescuento: 3499,
    calificacion: 4.9,
    distintivo: "Coleccionable | Edición limitada",
    imagen: "/productos/xboxcon2.png",
    especificaciones: [
      "Botón X en rojo transparente",
      "Compatibilidad con XBOX Series X|S, Android, PC",
      "Personalización de botones y perfiles de juego",
    ],
  },
  {
    id: 16,
    nombre: "Control xbox 25 aniversario",
    categoria: "Controles",
    marca: "Microsoft",
    precioRegular: 3500,
    precioDescuento: 2299,
    calificacion: 4.8,
    distintivo: "Coleccionable | Edición limitada",
    imagen: "/productos/xboxcon25.png",
    especificaciones: [
      "Verde Transparente",
      "Compatibilidad con XBOX Series X|S, Android, PC",
      "Version de colección 25 aniversario",
    ],
  },
  {
    id: 17,
    nombre: "XBOX Clasic Green Shell",
    categoria: "Consolas",
    marca: "Microsoft",
    precioRegular: 6700,
    precioDescuento: 6999,
    calificacion: 4.9,
    distintivo: "Coleccionable | Edición limitada",
    imagen: "/productos/xboxoriginal.webp",
    especificaciones: [
      "Lector de DVD integrado",
      "Original",
      "2 Controles Incluidos!!!",
    ],
  },
  {
    id: 18,
    nombre: "XBOX ONE FAT",
    categoria: "Consolas",
    marca: "Microsoft",
    precioRegular: 8000,
    precioDescuento: 6599,
    calificacion: 4.9,
    distintivo: "Coleccionable | Edición limitada",
    imagen: "/productos/fat.webp",
    especificaciones: [
      "Lector de DVD integrado",
      "1TB",
      "1 Control Incluido!!!",
    ],
  },
  {
    id: 19,
    nombre: "Samsung Odyssey G9",
    categoria: "Monitores",
    marca: "Samsung",
    precioRegular: 30999,
    precioDescuento: 29303,
    calificacion: 4.9,
    distintivo: "Gaming | Entretenimiento",
    imagen: "/productos/g9.avif",
    especificaciones: ["OLED", '49"', "DQHD", "144Hz", "Display Curvo"],
  },
  {
    id: 20,
    nombre: "kz edx pro x",
    categoria: "Audífonos",
    marca: "KZ",
    precioRegular: 999,
    precioDescuento: 850,
    calificacion: 4.8,
    distintivo: "Gaming | Música",
    imagen: "/productos/kz.png",
    especificaciones: [
      "Respuesta de frecuencia: 20 Hz – 40 kHz",
      "Impedancia: 23 Ω (±3 Ω)",
      "Alambricos",
      "Sensibilidad: 108 dB (±2–3 dB)",
      "Microfono incorporado",
    ],
  },
  {
    id: 21,
    nombre: "T-WOLF X3",
    categoria: "Ratones",
    marca: "T-WOLF",
    precioRegular: 999,
    precioDescuento: 768,
    calificacion: 4.8,
    distintivo: "Gaming | Shooter",
    imagen: "/productos/x3.avif",
    especificaciones: [
      "20000 DPI",
      "Diseño Calado",
      "3 modos",
      "4 Botones",
      "RGB",
    ],
  },
  {
    id: 22,
    nombre: "ROG Zephyrus Duo",
    categoria: "Laptops",
    marca: "ASUS",
    precioRegular: 61999,
    precioDescuento: 59999,
    calificacion: 4.9,
    distintivo: "Gaming",
    imagen: "/productos/rog.png",
    especificaciones: [
      'Dos paneles OLED ROG Nebula HDR de 16" (16:10), resolución 3K (2880 × 1800), 120 Hz, 0.2 ms de respuesta, brillo máximo de 1100 nits, 100% DCI-P3, validación Pantone y soporte táctil / stylus',
      "Procesador Intel Core Ultra 9 386H (16 núcleos, hasta 4.9 GHz, NPU de hasta 50 TOPS) y GPU NVIDIA GeForce RTX 5070 Ti (12 GB GDDR7) o RTX 5090 (24 GB GDDR7)",
      "32 GB o 64 GB de RAM LPDDR5X y SSD NVMe de 1 TB o 2 TB",
    ],
  },
  {
    id: 23,
    nombre: "WF-C510",
    categoria: "Audífonos",
    marca: "SONY",
    precioRegular: 999,
    precioDescuento: 856,
    calificacion: 4.9,
    distintivo: "Musica",
    imagen: "/productos/sony.webp",
    especificaciones: [
      "Bluetooth 5.3 multipunto",
      "diafragmas de 6 mm, mejora digital DSEE, 360 Reality Audio, modo de sonido ambiente con Voice Focus y ecualizador desde la app de Sony",
      "Carga rápida de 5 minutos para 1 hora extra",
    ],
  },
  {
    id: 24,
    nombre: "Ryzen Threadripper PRO 9995WX ",
    categoria: "Componentes",
    marca: "AMD",
    precioRegular: 710999,
    precioDescuento: 699700,
    calificacion: 4.9,
    distintivo: "HPC",
    imagen: "/productos/amd.avif",
    especificaciones: [
      "Zen 5 (4 nm), 96 núcleos y 192 hilos",
      "2.5 GHz base y hasta 5.4 GHz turbo",
      "384 MB de caché L3 y 96 MB de caché L2",
      "DDR5 RDIMM de 8 canales hasta 6400 MT/s con soporte ECC",
      "350 W (requiere refrigeración robusta y multiplicador desbloqueado para overclocking)",
    ],
  },
  {
    id: 25,
    nombre: "RTX 5090",
    categoria: "Componentes",
    marca: "NVIDIA",
    precioRegular: 190999,
    precioDescuento: 187699,
    calificacion: 4.9,
    distintivo: "HPC | IA",
    imagen: "/productos/5090.png",
    especificaciones: [
      "Núcleos CUDA: 21,760",
      "Memoria: 32 GB GDDR7 con interfaz de 512 bits",
      "Consumo (TDP): 575 W (fuente recomendada de 950 W o 1000 W)",
    ],
  },
  {
    id: 26,
    nombre: "S.T.A.L.K.E.R. Figure",
    categoria: "Figuras",
    marca: "Etsy",
    precioRegular: 5000,
    precioDescuento: 4899,
    calificacion: 4.9,
    distintivo: "Decoracion | Colección",
    imagen: "/productos/st.webp",
    especificaciones: ["Monolith", "Plastico Duro"],
  },
  {
    id: 27,
    nombre: "Detector Eco",
    categoria: "Figuras",
    marca: "UkrainDev",
    precioRegular: 2999,
    precioDescuento: 1799,
    calificacion: 4.9,
    distintivo: "Juego | Coleccion",
    imagen: "/productos/eco.jpg",
    especificaciones: ["Metal", "Luz Incorporada", "Sensor de Precencia"],
  },
  {
    id: 28,
    nombre: "Marcus Fenix Statue",
    categoria: "Figuras",
    marca: "WICKED",
    precioRegular: 3999,
    precioDescuento: 2899,
    calificacion: 4.9,
    distintivo: "Juego | Coleccion",
    imagen: "/productos/wow.jpg",
    especificaciones: ["Plastico Duro", "Marcus", "Pintada a Mano"],
  },
  {
    id: 29,
    nombre: "Alice Liddell Doll AMR",
    categoria: "Figuras",
    marca: "Etsy",
    precioRegular: 2678,
    precioDescuento: 2599,
    calificacion: 4.9,
    distintivo: "Juego | Coleccion",
    imagen: "/productos/alice.webp",
    especificaciones: ["Plastico", "Coleccion", "Epica"],
  },
  {
    id: 30,
    nombre: "Cargador IronMan",
    categoria: "Accesorios",
    marca: "Steren",
    precioRegular: 1000,
    precioDescuento: 899,
    calificacion: 5.0,
    distintivo: "Accesorio",
    imagen: "/productos/iron.png",
    especificaciones: ["Carga Rapida", "Resistente", "Inalámbrico"],
  },
  {
    id: 31,
    nombre: "Gears Of War E-Day Premium Edition",
    categoria: "Juegos",
    marca: "Microsoft",
    precioRegular: 2999,
    precioDescuento: 1131,
    calificacion: 5.0,
    distintivo: "Juego | Coleccion",
    imagen: "/productos/wowe.webp",
    especificaciones: [
      "Disco",
      "XBOX Series S|X and Windows Devices",
      "Incluye Monedas y Coleccionables",
    ],
  },
  {
    id: 32,
    nombre: "S.T.A.L.K.E.R. 2 Heart Of Chernobyl",
    categoria: "Juegos",
    marca: "Microsoft",
    precioRegular: 999,
    precioDescuento: 799,
    calificacion: 5.0,
    distintivo: "Juego | Coleccion",
    imagen: "/productos/st2.jpg",
    especificaciones: [
      "Disco",
      "XBOX Series S|X and Windows Devices",
      "Radiacion Gama",
    ],
  },
  {
    id: 33,
    nombre: "Amicia y Hugo Figura",
    categoria: "Figuras",
    marca: "H3LL CREATOR",
    precioRegular: 999,
    precioDescuento: 799,
    calificacion: 5.0,
    distintivo: "Juego | Coleccion",
    imagen: "/productos/ah.webp",
    especificaciones: ["Luz", "Plastico Duro", "Ratas"],
  },
  {
    id: 34,
    nombre: "A Plague Tale: Requiem",
    categoria: "Juegos",
    marca: "Microsoft",
    precioRegular: 599,
    precioDescuento: 399,
    calificacion: 5.0,
    distintivo: "Juego",
    imagen: "/productos/plague.jpg",
    especificaciones: ["Disco", "Aventura", "Ratas"],
  },
  {
    id: 35,
    nombre: "Senua´s Saga Hellblade II",
    categoria: "Juegos",
    marca: "Microsoft",
    precioRegular: 999,
    precioDescuento: 899,
    calificacion: 5.0,
    distintivo: "Juego",
    imagen: "/productos/senua.avif",
    especificaciones: ["Disco", "Aventura", "Vikingos"],
  },
  {
    id: 36,
    nombre: "ASUS ROG ALLY X",
    categoria: "Consolas",
    marca: "Microsoft X ASUS",
    precioRegular: 30999,
    precioDescuento: 28999,
    calificacion: 5.0,
    distintivo: "Portatil",
    imagen: "/productos/ally.png",
    especificaciones: [
      "AMD Ryzen AI Z2 Extreme con NPU",
      " 24 GB LPDDR5X y SSD M.2 2280 PCIe Gen4 de 1 TB (ampliable), más ranura microSD UHS-II",
      "7 pulgadas FHD (1920 x 1080), 120 Hz, 500 nits y FreeSync Premium",
    ],
  },
  {
    id: 37,
    nombre: "Lava Lamp",
    categoria: "Accesorios",
    marca: "Steren",
    precioRegular: 1000,
    precioDescuento: 899,
    calificacion: 5.0,
    distintivo: "Accesorio",
    imagen: "/productos/linterna.gif",
    especificaciones: ["Cera Liquida", "Naranja", "Conección AC"],
  },
  {
    id: 38,
    nombre: "Mausepad Gamer",
    categoria: "Accesorios",
    marca: "Steren",
    precioRegular: 699,
    precioDescuento: 499,
    calificacion: 3.0,
    distintivo: "Suave",
    imagen: "/productos/pad.png",
    especificaciones: ["Largo", "RGB", "USB"],
  },
  {
    id: 39,
    nombre: "Base Cooler para Laptops",
    categoria: "Accesorios",
    marca: "Steren",
    precioRegular: 400,
    precioDescuento: 346,
    calificacion: 4.0,
    distintivo: "Accesorio",
    imagen: "/productos/cooler.png",
    especificaciones: ["2 Ventiladores", "USB", "Luz Azul"],
  },
  {
    id: 40,
    nombre: "Multicontacto con Supresor de Picos",
    categoria: "Accesorios",
    marca: "Steren",
    precioRegular: 499,
    precioDescuento: 300,
    calificacion: 5.0,
    distintivo: "Seguridad | Conector",
    imagen: "/productos/multi.png",
    especificaciones: ["3 Enchufes", "USB A y C", "De Pared"],
  },
  {
    id: 41,
    nombre: "Multicontacto con Supresor de Picos",
    categoria: "Accesorios",
    marca: "Steren",
    precioRegular: 567,
    precioDescuento: 499,
    calificacion: 3.0,
    distintivo: "Seguridad | Conector",
    imagen: "/productos/multi.webp",
    especificaciones: ["6 Enchufes", "2 USB A", "De Pared"],
  },
  {
    id: 42,
    nombre: "UPS No Break",
    categoria: "Accesorios",
    marca: "epcom",
    precioRegular: 4000,
    precioDescuento: 3389,
    calificacion: 5.0,
    distintivo: "Seguridad",
    imagen: "/productos/ups.webp",
    especificaciones: [
      "15000VA/900w",
      "6 Tomas NEMA 5-15R",
      "Batería: 2 x 12V/8 Ah",
    ],
  },
  {
    id: 43,
    nombre: "Ryzen 9 9950X3D2 Dual Edition",
    categoria: "Componentes",
    marca: "AMD",
    precioRegular: 21999,
    precioDescuento: 19679,
    calificacion: 5.0,
    distintivo: "Gaming",
    imagen: "/productos/amd.webp",
    especificaciones: [
      "4.3 GHz base y hasta 5.6 GHz turbo",
      " Socket AM5, PCIe 5.0, memoria DDR5 y gráficos integrados AMD Radeon",
      "16 núcleos y 32 hilos (arquitectura Zen 5)",
    ],
  },
  {
    id: 44,
    nombre: "DDR5 DRAM VENGEANCE 2 de 16 GB 6000MHz",
    categoria: "Componentes",
    marca: "Corsair",
    precioRegular: 12999,
    precioDescuento: 11709,
    calificacion: 5.0,
    distintivo: "Gaming",
    imagen: "/productos/ram.avif",
    especificaciones: [
      "32 GB de RAM",
      "6000MHz",
      "CL38",
    ],
  },
  {
    id: 45,
    nombre: "ROG Strix X870E-H",
    categoria: "Componentes",
    marca: "ROG",
    precioRegular: 14999,
    precioDescuento: 13678,
    calificacion: 5.0,
    distintivo: "Gaming",
    imagen: "/productos/tm.png",
    especificaciones: [
      "PCIe® 5.0 x16, dos puertos USB4® Tipo -C y WiFi 7",
      "Icónicos colores y gráficos de Miku ",
      "Compatible con Ryzen",
    ],
  },
  {
    id: 46,
    nombre: "Natsuki Chibi Figure",
    categoria: "Accesorios",
    marca: "teamsalvato",
    precioRegular: 1399,
    precioDescuento: 1200,
    calificacion: 5.0,
    distintivo: "Tsundere",
    imagen: "/productos/natsuki.webp",
    especificaciones: [
      "hmmph",
      "Anime",
      "Cupcakes",
      "Gato"
    ],
  }
];

// Normaliza tildes y mayúsculas para evitar fallos al filtrar
function normalizar(texto = "") {
  return texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const productosFiltrados = computed(() => {
  const consulta = normalizar(busqueda.value);
  const catActual = normalizar(categoriaSeleccionada.value);
  const listaBase = modoOverclock.value
    ? [productoSecreto, ...productos]
    : productos;

  return listaBase.filter((producto) => {
    const coincideCategoria =
      catActual === "todos" || normalizar(producto.categoria) === catActual;

    const coincideBusqueda =
      !consulta ||
      normalizar(
        `${producto.nombre} ${producto.marca} ${producto.categoria}`,
      ).includes(consulta);

    return coincideCategoria && coincideBusqueda;
  });
});

function seleccionarCategoria(categoria) {
  categoriaSeleccionada.value = categoria;
  playClick();
}

// Micro-partículas minimalistas en Canvas (polvo sutil + destello al agregar)
let animationFrameId = null;
const burstParticles = [];

function crearDestello(x, y) {
  const colores = ["#a3ff7a", "#ffffff", "#d8ffc7"];
  for (let i = 0; i < 14; i++) {
    const angulo = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
    const velocidad = 1.6 + Math.random() * 3.4;
    burstParticles.push({
      x,
      y,
      vx: Math.cos(angulo) * velocidad,
      vy: Math.sin(angulo) * velocidad - 0.8,
      size: 1.2 + Math.random() * 1.8,
      alpha: 0.9,
      decay: 0.025 + Math.random() * 0.015,
      color: colores[i % colores.length],
    });
  }
}

function agregarAlCarrito(producto, event) {
  agregarProducto(producto);
  playAddCart();

  if (event) {
    crearDestello(event.clientX, event.clientY);
  }

  productoAgregado.value = producto.nombre;
  notificacion.value = true;
}

// Reflejo especular discreto sobre cada tarjeta
function onCardMove(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--mx",
    `${event.clientX - rect.left}px`,
  );
  event.currentTarget.style.setProperty(
    "--my",
    `${event.clientY - rect.top}px`,
  );
}

onMounted(() => {
  iniciarAmbienteAleatorio();
  iniciarMusicaFondo();
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const canvas = canvasRef.value;
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dustParticles = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cantidad = Math.min(
      34,
      Math.max(16, Math.floor((width * height) / 48000)),
    );
    dustParticles = Array.from({ length: cantidad }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.08 - Math.random() * 0.18,
      radius: 0.8 + Math.random() * 1.3,
      alpha: 0.12 + Math.random() * 0.24,
      accent: Math.random() > 0.72,
    }));
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function renderLoop() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dustParticles.length; i++) {
      const p = dustParticles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -8) {
        p.y = height + 8;
        p.x = Math.random() * width;
      }
      if (p.x < -8) p.x = width + 8;
      if (p.x > width + 8) p.x = -8;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.accent
        ? `rgba(163, 255, 122, ${p.alpha})`
        : `rgba(255, 255, 255, ${p.alpha * 0.75})`;
      ctx.fill();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.95;
      b.vy = b.vy * 0.95 + 0.08;
      b.alpha -= b.decay;

      if (b.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.restore();
    }

    animationFrameId = requestAnimationFrame(renderLoop);
  }

  animationFrameId = requestAnimationFrame(renderLoop);

  onUnmounted(() => {
    detenerAmbienteAleatorio();
    detenerMusicaFondo();
    window.removeEventListener("resize", resizeCanvas);
  });
});

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
});
</script>

<template>
  <main class="minimal-store" :class="{ 'is-overclock': modoOverclock }">
    <!-- FONDO ATMOSFÉRICO MINIMALISTA -->
    <div class="bg-stage" aria-hidden="true">
      <div class="top-light"></div>
      <div class="ambient-glow"></div>
      <div class="dot-matrix"></div>
    </div>

    <canvas ref="canvasRef" class="dust-canvas" aria-hidden="true"></canvas>

    <v-container class="store-shell">
      <!-- VISTA BLACKJACK -->
      <Blackjack v-if="verBlackjack" @volver="verBlackjack = false" />

      <!-- VISTA TIENDA -->
      <template v-else>
        <!-- HERO EDITORIAL -->
        <section class="hero-card glass-panel" @mousemove="onCardMove">
          <div class="hero-copy">
            <div class="hero-kicker">
              <span class="pulse-dot"></span>
              GAMECORE EDITION — 2026
            </div>

            <h1>
              Más allá de la<br />
              <span>tecnología.</span>
            </h1>

            <p>
              Hardware, consolas, periféricos y coleccionables seleccionados
              para un setup limpio y sin distracciones.
            </p>

            <div class="hero-actions">
              <v-btn
                href="#catalogo"
                class="primary-pill"
                rounded="pill"
                size="large"
                elevation="0"
                append-icon="mdi-arrow-down"
                @mouseenter="playHover"
                @click="playClick"
              >
                Ver catálogo
              </v-btn>

              <button
                v-if="modoOverclock"
                type="button"
                class="blackjack-pill"
                @mouseenter="playHover"
                @click="
                  playClick();
                  verBlackjack = true;
                "
              >
                <v-icon icon="mdi-cards-playing-outline" size="16" />
                <span>Jugar Blackjack</span>
              </button>

              <span class="hero-note">
                <v-icon icon="mdi-check-decagram-outline" size="16" />
                {{ productos.length }} artículos disponibles
              </span>
            </div>
          </div>

          <div class="hero-specs">
            <!-- ZONA VACÍA PARA CARGAR IMAGEN -->
            <div class="hero-image-slot">
              <img
                v-if="heroImagen"
                :src="heroImagen"
                alt="APHINE"
                class="hero-custom-img"
              />
              <div
                v-else
                class="hero-slot-empty"
                aria-label="Zona disponible para imagen"
              ></div>
            </div>

            <div class="stat-tile">
              <span class="stat-label">CATEGORÍAS</span>
              <strong>{{ categorias.length - 1 }}</strong>
            </div>

            <div class="stat-tile">
              <span class="stat-label">CURADURÍA</span>
              <strong>Tech &amp; Gaming</strong>
            </div>

            <!-- BOTÓN OCULTO 8-BIT (5 clics rápidos para desbloquear) -->
            <button
              type="button"
              class="stat-tile pixel-tile secret-trigger"
              :title="modoOverclock ? 'Desactivar Overclock' : ''"
              @click="activarBotonOculto($event)"
            >
              <div class="pixel-stars">
                <span class="px-star s1"></span>
                <span class="px-star s2"></span>
                <span class="px-star s3"></span>
                <span class="px-star s4"></span>
              </div>

              <div class="pixel-runner">
                <!-- Frame 1 -->
                <svg
                  class="pixel-sprite sprite-a"
                  viewBox="0 0 11 8"
                  shape-rendering="crispEdges"
                >
                  <rect x="2" y="0" width="1" height="1" />
                  <rect x="8" y="0" width="1" height="1" />
                  <rect x="3" y="1" width="1" height="1" />
                  <rect x="7" y="1" width="1" height="1" />
                  <rect x="2" y="2" width="7" height="1" />
                  <rect x="1" y="3" width="2" height="1" />
                  <rect x="4" y="3" width="3" height="1" />
                  <rect x="8" y="3" width="2" height="1" />
                  <rect x="0" y="4" width="11" height="1" />
                  <rect x="0" y="5" width="1" height="1" />
                  <rect x="2" y="5" width="7" height="1" />
                  <rect x="10" y="5" width="1" height="1" />
                  <rect x="0" y="6" width="1" height="1" />
                  <rect x="2" y="6" width="1" height="1" />
                  <rect x="8" y="6" width="1" height="1" />
                  <rect x="10" y="6" width="1" height="1" />
                  <rect x="3" y="7" width="2" height="1" />
                  <rect x="6" y="7" width="2" height="1" />
                </svg>

                <!-- Frame 2 -->
                <svg
                  class="pixel-sprite sprite-b"
                  viewBox="0 0 11 8"
                  shape-rendering="crispEdges"
                >
                  <rect x="2" y="0" width="1" height="1" />
                  <rect x="8" y="0" width="1" height="1" />
                  <rect x="0" y="1" width="1" height="1" />
                  <rect x="3" y="1" width="1" height="1" />
                  <rect x="7" y="1" width="1" height="1" />
                  <rect x="10" y="1" width="1" height="1" />
                  <rect x="0" y="2" width="1" height="1" />
                  <rect x="2" y="2" width="7" height="1" />
                  <rect x="10" y="2" width="1" height="1" />
                  <rect x="0" y="3" width="3" height="1" />
                  <rect x="4" y="3" width="3" height="1" />
                  <rect x="8" y="3" width="3" height="1" />
                  <rect x="1" y="4" width="9" height="1" />
                  <rect x="2" y="5" width="7" height="1" />
                  <rect x="2" y="6" width="1" height="1" />
                  <rect x="8" y="6" width="1" height="1" />
                  <rect x="1" y="7" width="1" height="1" />
                  <rect x="9" y="7" width="1" height="1" />
                </svg>
              </div>

              <span class="pixel-tag">
                {{ modoOverclock ? "OVERCLOCK ON" : "8-BIT" }}
              </span>
            </button>
          </div>
        </section>

        <!-- CATÁLOGO -->
        <section id="catalogo" class="catalog">
          <div class="catalog-header">
            <div>
              <span class="section-eyebrow">CATÁLOGO</span>
              <h2>Selección actual</h2>
            </div>

            <v-text-field
              v-model="busqueda"
              class="minimal-search"
              placeholder="Buscar producto o marca..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              rounded="pill"
              hide-details
              clearable
            />
          </div>

          <!-- FILTROS DE CATEGORÍAS -->
          <div class="category-strip-wrap">
            <div class="category-strip" role="tablist" aria-label="Categorías">
              <button
                v-for="categoria in categorias"
                :key="categoria"
                type="button"
                role="tab"
                class="cat-chip"
                :class="{ 'is-active': categoriaSeleccionada === categoria }"
                :aria-selected="categoriaSeleccionada === categoria"
                @mouseenter="playHover"
                @click="seleccionarCategoria(categoria)"
              >
                {{ categoria }}
              </button>
            </div>

            <span class="result-counter">
              {{ productosFiltrados.length }}
              {{ productosFiltrados.length === 1 ? "resultado" : "resultados" }}
            </span>
          </div>

          <!-- GRID DE PRODUCTOS -->
          <div v-if="productosFiltrados.length" class="product-grid">
            <article
              v-for="producto in productosFiltrados"
              :key="producto.id"
              class="product-card glass-panel"
              @mousemove="onCardMove"
              @mouseenter="playHover"
            >
              <!-- ESCENARIO DE IMAGEN (LISTO PARA PNG/WEBP SIN FONDO) -->
              <div class="product-stage">
                <div class="stage-header">
                  <span class="badge-soft">{{ producto.distintivo }}</span>
                  <span class="badge-category">{{ producto.categoria }}</span>
                </div>

                <div class="stage-media">
                  <img
                    v-if="producto.imagen"
                    :src="producto.imagen"
                    :alt="producto.nombre"
                    loading="lazy"
                  />

                  <div v-else class="media-placeholder">
                    <v-icon icon="mdi-cube-outline" size="42" />
                  </div>
                </div>
              </div>

              <!-- INFORMACIÓN -->
              <div class="product-body">
                <div class="meta-row">
                  <span class="brand-name">{{ producto.marca }}</span>
                  <span class="rating-pill">
                    <v-icon icon="mdi-star" size="13" />
                    {{ producto.calificacion }}
                  </span>
                </div>

                <h3 class="product-title">{{ producto.nombre }}</h3>

                <div class="spec-row">
                  <span v-for="spec in producto.especificaciones" :key="spec">
                    {{ spec }}
                  </span>
                </div>

                <div class="card-footer">
                  <div class="price-block">
                    <span class="price-old">
                      {{ formatoPrecio.format(producto.precioRegular) }}
                    </span>
                    <strong class="price-now">
                      {{ formatoPrecio.format(producto.precioDescuento) }}
                    </strong>
                  </div>

                  <button
                    type="button"
                    class="cart-action"
                    @click="agregarAlCarrito(producto, $event)"
                  >
                    <v-icon icon="mdi-plus" size="17" />
                    <span>Agregar</span>
                  </button>
                </div>
              </div>
            </article>
          </div>

          <!-- ESTADO VACÍO -->
          <div v-else class="empty-state glass-panel">
            <v-icon icon="mdi-package-variant-closed" size="38" />
            <h3>Sin productos en esta selección</h3>
            <p>
              Aún no hay artículos que coincidan con tu búsqueda o categoría.
            </p>
            <button
              type="button"
              class="reset-btn"
              @click="
                categoriaSeleccionada = 'Todos';
                busqueda = '';
                playClick();
              "
            >
              Ver todo el catálogo
            </button>
          </div>
        </section>
      </template>

      <!-- FOOTER -->
      <footer class="minimal-footer">
        <span>APHINE</span>
        <span>Más allá de la tecnología</span>
      </footer>
    </v-container>

    <!-- NOTIFICACIÓN -->
    <v-snackbar
      v-model="notificacion"
      color="transparent"
      elevation="0"
      location="bottom end"
      timeout="2400"
    >
      <div class="toast-glass">
        <span class="toast-check">
          <v-icon icon="mdi-check" size="14" />
        </span>
        <span
          ><strong>{{ productoAgregado }}</strong> añadido al carrito</span
        >
      </div>
    </v-snackbar>
  </main>
</template>

<style scoped>
.secret-trigger {
  width: 100%;
  text-align: left;
  cursor: default;
  user-select: none;
  transition:
    border-color 220ms ease,
    box-shadow 220ms ease;
}

.secret-trigger:active {
  transform: scale(0.99);
}

/* MODO OVERCLOCK DESBLOQUEADO */
.minimal-store.is-overclock {
  --accent: #6dff3b;
  --accent-dim: rgba(109, 255, 59, 0.22);
  --border: rgba(109, 255, 59, 0.24);
}

.minimal-store.is-overclock .top-light {
  background: radial-gradient(
    ellipse at center,
    rgba(109, 255, 59, 0.28) 0%,
    rgba(35, 160, 65, 0.1) 48%,
    transparent 74%
  );
}

.minimal-store.is-overclock .pixel-runner {
  animation-duration: 1.1s;
}

.minimal-store.is-overclock .pixel-tile {
  border-color: rgba(109, 255, 59, 0.55);
  box-shadow: 0 0 28px rgba(109, 255, 59, 0.2);
}

.minimal-store {
  --bg: #08090a;
  --surface: rgba(255, 255, 255, 0.032);
  --surface-hover: rgba(255, 255, 255, 0.052);
  --border: rgba(255, 255, 255, 0.085);
  --border-strong: rgba(255, 255, 255, 0.17);
  --text: #f3f5f4;
  --muted: #8a948f;
  --accent: #a3ff7a;
  --accent-dim: rgba(163, 255, 122, 0.14);

  position: relative;
  min-height: 100vh;
  padding: 28px 0 48px;
  color: var(--text);
  background: var(--bg);
  overflow-x: hidden;
}

/* =========================================
   FONDO MINIMALISTA CON PROFUNDIDAD
========================================= */
.bg-stage {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.top-light {
  position: absolute;
  top: -220px;
  left: 50%;
  width: 960px;
  height: 520px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(
    ellipse at center,
    rgba(163, 255, 122, 0.11) 0%,
    rgba(130, 195, 175, 0.04) 45%,
    transparent 72%
  );
  filter: blur(48px);
}

.ambient-glow {
  position: absolute;
  right: -140px;
  bottom: -180px;
  width: 580px;
  height: 580px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.04),
    transparent 70%
  );
  filter: blur(60px);
}

.dot-matrix {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(
    rgba(255, 255, 255, 0.075) 1px,
    transparent 1px
  );
  background-size: 32px 32px;
  mask-image: radial-gradient(
    ellipse at 50% 25%,
    rgba(0, 0, 0, 0.55),
    transparent 78%
  );
  -webkit-mask-image: radial-gradient(
    ellipse at 50% 25%,
    rgba(0, 0, 0, 0.55),
    transparent 78%
  );
}

.dust-canvas {
  position: fixed;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.store-shell {
  position: relative;
  z-index: 2;
  max-width: 1240px;
}

/* =========================================
   LIQUID GLASS MINIMALISTA
========================================= */
.glass-panel {
  position: relative;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.05) 0%,
    rgba(255, 255, 255, 0.02) 100%
  );
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid var(--border);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 20px 50px rgba(0, 0, 0, 0.35);
}

.glass-panel::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(
    340px circle at var(--mx, 50%) var(--my, 0%),
    rgba(255, 255, 255, 0.085),
    transparent 65%
  );
  opacity: 0;
  transition: opacity 280ms ease;
  pointer-events: none;
}

.glass-panel:hover::before {
  opacity: 1;
}

/* =========================================
   HERO
========================================= */
.hero-card {
  display: grid;
  grid-template-columns: 1.3fr 0.9fr;
  gap: 36px;
  align-items: center;
  padding: 46px 52px;
  border-radius: 28px;
}

.hero-kicker,
.section-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 12px rgba(163, 255, 122, 0.7);
}

.hero-copy h1 {
  margin: 18px 0 16px;
  font-size: clamp(2.4rem, 4.5vw, 4rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.04;
}

.hero-copy h1 span {
  color: var(--accent);
}

.hero-copy p {
  max-width: 470px;
  color: var(--muted);
  font-size: 0.96rem;
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 30px;
}

.primary-pill {
  background: var(--text) !important;
  color: #090b0a !important;
  font-weight: 700;
  font-size: 0.84rem;
  letter-spacing: -0.01em;
  text-transform: none;
  padding-inline: 24px !important;
  transition:
    transform 200ms ease,
    background 200ms ease;
}

.primary-pill:hover {
  background: var(--accent) !important;
  transform: translateY(-2px);
}

.hero-note {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  font-size: 0.78rem;
}

.hero-note .v-icon {
  color: var(--accent);
}

.hero-specs {
  display: grid;
  gap: 12px;
}

/* ZONA VACÍA PARA CARGAR IMAGEN */
.hero-image-slot {
  position: relative;
  height: 150px;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.14);
}

.hero-slot-empty {
  width: 100%;
  height: 100%;
}

.hero-custom-img {
  max-width: 100%;
  max-height: 100%;
  padding: 12px;
  object-fit: contain;
  filter: drop-shadow(0 12px 22px rgba(0, 0, 0, 0.5));
}

.stat-tile {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.065);
}

.stat-label {
  color: var(--muted);
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.stat-tile strong {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text);
}

/* =========================================
   ANIMACIÓN 8-BIT
========================================= */
.pixel-tile {
  position: relative;
  overflow: hidden;
  min-height: 60px;
  padding: 14px 20px;
  background:
    radial-gradient(
      circle at 50% 50%,
      rgba(163, 255, 122, 0.07),
      transparent 70%
    ),
    rgba(255, 255, 255, 0.022);
}

.pixel-stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.px-star {
  position: absolute;
  width: 3px;
  height: 3px;
  background: rgba(255, 255, 255, 0.45);
  animation: pixelBlink 1.8s steps(2, end) infinite;
}

.px-star.s1 {
  top: 14px;
  left: 16%;
  animation-delay: 0s;
}
.px-star.s2 {
  bottom: 13px;
  left: 36%;
  animation-delay: 0.5s;
  background: rgba(163, 255, 122, 0.55);
}
.px-star.s3 {
  top: 12px;
  right: 28%;
  animation-delay: 1s;
}
.px-star.s4 {
  bottom: 15px;
  right: 18%;
  animation-delay: 1.4s;
  background: rgba(163, 255, 122, 0.45);
}

.pixel-runner {
  position: relative;
  width: 36px;
  height: 26px;
  animation: pixelMarch 3.2s steps(8, end) infinite alternate;
}

.pixel-sprite {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: var(--accent);
  filter: drop-shadow(0 0 8px rgba(163, 255, 122, 0.45));
}

.sprite-a {
  animation: pixelFrameA 0.7s steps(1, end) infinite;
}

.sprite-b {
  animation: pixelFrameB 0.7s steps(1, end) infinite;
}

.pixel-tag {
  position: relative;
  z-index: 1;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--accent);
  opacity: 0.85;
}

@keyframes pixelMarch {
  0% {
    transform: translateX(0) translateY(0);
  }
  25% {
    transform: translateX(28px) translateY(-2px);
  }
  50% {
    transform: translateX(56px) translateY(0);
  }
  75% {
    transform: translateX(84px) translateY(-2px);
  }
  100% {
    transform: translateX(112px) translateY(0);
  }
}

@keyframes pixelFrameA {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@keyframes pixelFrameB {
  0%,
  49% {
    opacity: 0;
  }
  50%,
  100% {
    opacity: 1;
  }
}

@keyframes pixelBlink {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 0.9;
  }
}

/* =========================================
   CATÁLOGO Y CATEGORÍAS
========================================= */
.catalog {
  padding-top: 64px;
  scroll-margin-top: 84px;
}

.catalog-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 24px;
}

.catalog-header h2 {
  margin-top: 6px;
  font-size: clamp(1.6rem, 2.8vw, 2.2rem);
  font-weight: 750;
  letter-spacing: -0.035em;
}

.minimal-search {
  max-width: 310px;
  min-width: 240px;
}

.minimal-search :deep(.v-field) {
  background: rgba(255, 255, 255, 0.035);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  color: var(--text);
  font-size: 0.85rem;
}

.minimal-search :deep(.v-field__outline) {
  --v-field-border-opacity: 0.12;
  color: #ffffff;
}

.category-strip-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-bottom: 18px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--border);
}

.category-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 0;
  scrollbar-width: none;
}

.category-strip::-webkit-scrollbar {
  display: none;
}

.cat-chip {
  flex: 0 0 auto;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.025);
  color: var(--muted);
  font-size: 0.77rem;
  font-weight: 600;
  letter-spacing: -0.005em;
  cursor: pointer;
  transition: all 180ms ease;
}

.cat-chip:hover {
  color: var(--text);
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
}

.cat-chip.is-active {
  background: var(--text);
  border-color: var(--text);
  color: #08090a;
  font-weight: 700;
}

.result-counter {
  flex-shrink: 0;
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 500;
}

/* =========================================
   TARJETAS DE PRODUCTO
========================================= */
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 24px;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 240ms ease,
    background 240ms ease;
}

.product-card:hover {
  transform: translateY(-5px);
  border-color: var(--border-strong);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.07) 0%,
    rgba(255, 255, 255, 0.025) 100%
  );
}

/* Escenario limpio para renders sin fondo */
.product-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 235px;
  padding: 14px 16px 16px;
  background:
    radial-gradient(
      circle at 50% 60%,
      rgba(255, 255, 255, 0.06),
      transparent 68%
    ),
    rgba(255, 255, 255, 0.015);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.stage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  z-index: 2;
}

.badge-soft,
.badge-category {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.64rem;
  font-weight: 650;
  letter-spacing: 0.02em;
}

.badge-soft {
  background: var(--accent-dim);
  color: var(--accent);
  border: 1px solid rgba(163, 255, 122, 0.22);
}

.badge-category {
  background: rgba(255, 255, 255, 0.05);
  color: #b7c0bc;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.stage-media {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 10px;
}

.stage-media img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  filter: drop-shadow(0 14px 20px rgba(0, 0, 0, 0.5));
  transition:
    transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 320ms ease;
}

.product-card:hover .stage-media img {
  transform: scale(1.06) translateY(-3px);
  filter: drop-shadow(0 18px 26px rgba(0, 0, 0, 0.62));
}

.media-placeholder {
  display: grid;
  place-items: center;
  width: 86px;
  height: 86px;
  border-radius: 22px;
  color: rgba(255, 255, 255, 0.32);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  transition:
    transform 260ms ease,
    color 260ms ease;
}

.product-card:hover .media-placeholder {
  transform: scale(1.05);
  color: var(--accent);
}

.product-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 18px 20px 20px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.72rem;
  color: var(--muted);
}

.brand-name {
  font-weight: 600;
  letter-spacing: 0.02em;
}

.rating-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #d7deda;
  font-weight: 600;
}

.rating-pill .v-icon {
  color: var(--accent);
}

.product-title {
  margin: 8px 0 12px;
  font-size: 1.04rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.spec-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
}

.spec-row span {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.65rem;
  color: #a6b0ab;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.065);
}

.card-footer {
  margin-top: auto;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.065);
}

.price-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.price-old {
  color: #6b7570;
  font-size: 0.72rem;
  text-decoration: line-through;
}

.price-now {
  color: var(--text);
  font-size: 1.24rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.cart-action {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
  font-size: 0.76rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 180ms ease;
}

.cart-action:hover {
  background: var(--accent);
  border-color: var(--accent);
  color: #080a09;
  transform: translateY(-1px);
}

.cart-action:active {
  transform: scale(0.97);
}

/* =========================================
   ESTADO VACÍO Y FOOTER
========================================= */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 64px 24px;
  border-radius: 24px;
  color: var(--muted);
}

.empty-state h3 {
  margin: 14px 0 6px;
  color: var(--text);
  font-size: 1.05rem;
  font-weight: 700;
}

.empty-state p {
  font-size: 0.84rem;
  margin-bottom: 18px;
}

.reset-btn {
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 180ms ease,
    color 180ms ease;
}

.reset-btn:hover {
  background: var(--text);
  color: #08090a;
}

.minimal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 56px;
  padding-top: 22px;
  border-top: 1px solid var(--border);
  color: #6b7570;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
}

.minimal-footer span:first-child {
  color: var(--text);
  font-weight: 800;
}

/* TOAST */
.toast-glass {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 11px 16px;
  border-radius: 999px;
  color: var(--text);
  font-size: 0.8rem;
  background: rgba(18, 21, 20, 0.86);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
}

.toast-check {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--accent);
  color: #08090a;
  flex-shrink: 0;
}

/* =========================================
   RESPONSIVE
========================================= */
@media (max-width: 960px) {
  .hero-card {
    grid-template-columns: 1fr;
    padding: 36px 30px;
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 650px) {
  .hero-card {
    padding: 28px 22px;
  }

  .catalog-header {
    flex-direction: column;
    align-items: stretch;
  }

  .minimal-search {
    max-width: none;
  }

  .category-strip-wrap {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .result-counter {
    align-self: flex-end;
  }

  .product-grid {
    grid-template-columns: 1fr;
  }

  .minimal-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
