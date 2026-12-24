// Opciones de «Armen su pedido». Revisado el 24 de diciembre de 2026.
export const CORREO = "admin@oc2techhub.com";

export const SERVICIOS = [
  { id: "web", texto: "Página web", asunto: "una página web", necesita: [
    { id: "nueva", texto: "Página nueva" }, { id: "rehacer", texto: "Rehacer la que tengo" }, { id: "dominio", texto: "Dominio" },
    { id: "textos", texto: "Escribir los textos" }, { id: "google", texto: "Datos para Google" }, { id: "herramienta", texto: "Una herramienta en la página" } ] },
  { id: "video", texto: "Comercial o video", asunto: "un video", necesita: [
    { id: "comercial", texto: "Anuncio del negocio" }, { id: "shorts", texto: "Shorts o Reels" }, { id: "guion", texto: "Guion" },
    { id: "voz", texto: "Voz" }, { id: "montaje", texto: "Montaje de mis clips" } ] },
  { id: "imagen", texto: "Imagen y redes", asunto: "imagen y redes", necesita: [
    { id: "perfil", texto: "Foto de perfil" }, { id: "portadas", texto: "Portadas" }, { id: "publicaciones", texto: "Piezas para publicaciones" }, { id: "volantes", texto: "Volantes" } ] },
  { id: "app", texto: "Aplicación a medida", asunto: "una aplicación a medida", necesita: [
    { id: "papel", texto: "Pasar algo de papel a digital" }, { id: "excel", texto: "Reemplazar un Excel" }, { id: "calculo", texto: "Calcular precios o presupuestos" }, { id: "registro", texto: "Llevar un registro" } ] },
  { id: "nose", texto: "No lo sé todavía", asunto: "una consulta", necesita: [] },
];

export const NEGOCIOS = [
  { id: "comida", texto: "Comida o cafetería" }, { id: "tienda", texto: "Tienda" }, { id: "belleza", texto: "Belleza o salud" },
  { id: "oficios", texto: "Construcción u oficios" }, { id: "profesional", texto: "Servicios profesionales" }, { id: "otro", texto: "Otro" },
];

export const MATERIAL = [
  { id: "logo", texto: "Logo" }, { id: "fotos", texto: "Fotos" }, { id: "videos", texto: "Videos" },
  { id: "textos", texto: "Textos" }, { id: "dominio", texto: "Dominio" }, { id: "redes", texto: "Redes activas" },
  { id: "nada", texto: "Todavía nada" },
];

export const CUANDO = [
  { id: "libre", texto: "Sin prisa" }, { id: "mes", texto: "En el próximo mes" }, { id: "fecha", texto: "Para una fecha" },
];
