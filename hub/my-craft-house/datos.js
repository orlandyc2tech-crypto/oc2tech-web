// Opciones del diseñador y del pedido. Revisado el 24 de diciembre de 2026.
export const CORREO = "mycrafthouse@gmail.com";

export const PIEZAS = [{ id: "sticker", texto: "Sticker" }, { id: "taza", texto: "Taza" }];

export const FORMAS = [
  { id: "redondo", texto: "Redondo" }, { id: "ondas", texto: "Con ondas" }, { id: "corazon", texto: "Corazón" },
  { id: "cuadrado", texto: "Cuadrado" }, { id: "etiqueta", texto: "Etiqueta" }, { id: "contorno", texto: "Al contorno" },
];

export const LETRAS = [
  { id: "redonda", texto: "Redonda", familia: "Baloo 2", peso: 700, archivo: "baloo2" },
  { id: "cursiva", texto: "Cursiva", familia: "Pacifico", peso: 400, archivo: "pacifico" },
  { id: "mano", texto: "A mano", familia: "Caveat Brush", peso: 400, archivo: "caveat-brush" },
  { id: "clasica", texto: "Clásica", familia: "Abril Fatface", peso: 400, archivo: "abril-fatface" },
];

export const COLORES = [
  { id: "blanco", texto: "blanco", hex: "#FFFFFF" }, { id: "rosado", texto: "rosado", hex: "#FFB3C7" },
  { id: "frambuesa", texto: "frambuesa", hex: "#C2185B" }, { id: "rojo", texto: "rojo", hex: "#D62828" },
  { id: "naranja", texto: "naranja", hex: "#FF7A1A" }, { id: "amarillo", texto: "amarillo", hex: "#FFD23F" },
  { id: "menta", texto: "menta", hex: "#A6E3CB" }, { id: "verde", texto: "verde", hex: "#1E7A4C" },
  { id: "celeste", texto: "celeste", hex: "#8FD0F5" }, { id: "azul", texto: "azul", hex: "#1D4ED8" },
  { id: "morado", texto: "morado", hex: "#6D28A8" }, { id: "ciruela", texto: "ciruela", hex: "#3A1030" },
];

// Los de la plancha de la portada. Tocar uno lo abre en el diseñador.
export const MUESTRAS = [
  { pieza: "sticker", forma: "ondas", texto: "Luna cumple 5", letra: "redonda", fondo: "amarillo", tinta: "frambuesa", dibujo: "pastel" },
  { pieza: "sticker", forma: "corazon", texto: "Te quiero, abuela", letra: "cursiva", fondo: "frambuesa", tinta: "blanco", dibujo: "ninguno" },
  { pieza: "sticker", forma: "contorno", texto: "Feliz día", letra: "mano", fondo: "azul", tinta: "blanco", dibujo: "sol" },
  { pieza: "sticker", forma: "etiqueta", texto: "Gracias por venir", letra: "clasica", fondo: "menta", tinta: "ciruela", dibujo: "flor" },
  { pieza: "sticker", forma: "redondo", texto: "Baby Leo", letra: "redonda", fondo: "celeste", tinta: "ciruela", dibujo: "globo" },
];

export const OCASIONES = [
  { id: "cumple", texto: "Cumpleaños" }, { id: "baby", texto: "Baby shower" }, { id: "bautizo", texto: "Bautizo" },
  { id: "quince", texto: "Quinceañera" }, { id: "boda", texto: "Boda" }, { id: "grado", texto: "Graduación" },
  { id: "negocio", texto: "Un negocio" }, { id: "regalo", texto: "Un regalo" }, { id: "otra", texto: "Otra" },
];

export const PRODUCTOS = [
  { id: "recuerdos", texto: "Recuerdos para fiestas" }, { id: "stickers", texto: "Stickers" }, { id: "tazas", texto: "Tazas" },
  { id: "toppers", texto: "Cake toppers" }, { id: "cajas", texto: "Cajas de dulces" }, { id: "snacks", texto: "Envolturas de snacks" },
  { id: "shadow", texto: "Shadow boxes" }, { id: "vasos", texto: "Vasos tipo snowglobe" }, { id: "pulover", texto: "Pulóveres" },
];
