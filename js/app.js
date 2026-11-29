const formulario = document.querySelector(".formulario-pedido");

if (formulario) {
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // Evita que la página se recargue sola al enviar

    const nombre = document.getElementById("nombre").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();

    // Número del local en formato internacional para WhatsApp (Venezuela: 58 + número sin el 0 inicial)
    const numeroWhatsApp = "584243031239";

    const textoPedido =
      `Hola D'Copa's Bar Rest, soy *${nombre}*.\n` +
      `Teléfono: ${telefono}\n` +
      `Pedido / consulta: ${mensaje}`;

    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(textoPedido)}`;

    window.open(urlWhatsApp, "_blank");
  });
}