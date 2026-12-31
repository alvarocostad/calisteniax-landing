/* Lo único que hay que tocar para cambiar links y videos. */
var CONFIG = {
  // Dirección de Apps Script que guarda las respuestas y manda el mail.
  // Vacía = no se guarda ni se manda nada, y el reporte se muestra en la pantalla.
  ENVIO: "https://script.google.com/macros/s/AKfycbzDOpAfs1m46qoykB0vwc8IZibx4Yi_GQCw4Acn7rhkhmU0TSf5MzIwG-wmFN20sfrz/exec",

  // El video va en partes. Cada persona ve 5: inicio, medio, calistenia, historia e invitación.
  // Se graban 12 clips. "casos" es opcional: se suma cuando haya casos con permiso.
  // Con las partes vacías, la página funciona sin video. Ej: "video/01-inicio.mp4"
  VIDEO: {
    inicio: "",
    medio: { descanso: "", entreno_cero: "", entreno_sinplan: "", comida: "", movimiento: "", precision: "" },
    calistenia: { base: "", avanzado: "" },
    historia: "",
    casos: "",
    invitacion: { llamada: "", otros: "" }
  }
};
