const carrito = [];

const botonesAgregar = document.querySelectorAll(".btn-agregar");
const listaCarrito = document.getElementById("lista-carrito");
const totalCarritoEl = document.getElementById("total-carrito");
const formulario = document.querySelector(".formulario-pedido");

// 1. Escuchar clics en todos los botones "+ Agregar"
botonesAgregar.forEach((boton) => {
  boton.addEventListener("click", () => {
    const nombre = boton.dataset.nombre;
    const precio = parseFloat(boton.dataset.precio);

    agregarAlCarrito(nombre, precio);

    // Feedback visual rápido en el botón
    const textoOriginal = boton.textContent;
    boton.textContent = "✓ Agregado";
    setTimeout(() => {
      boton.textContent = textoOriginal;
    }, 700);
  });
});

function agregarAlCarrito(nombre, precio) {
  const existente = carrito.find((item) => item.nombre === nombre);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ nombre, precio, cantidad: 1 });
  }

  actualizarVistaCarrito();
}

function cambiarCantidad(nombre, cambio) {
  const indice = carrito.findIndex((item) => item.nombre === nombre);
  if (indice === -1) return;

  carrito[indice].cantidad += cambio;

  if (carrito[indice].cantidad <= 0) {
    carrito.splice(indice, 1);
  }

  actualizarVistaCarrito();
}

function actualizarVistaCarrito() {
  if (!listaCarrito || !totalCarritoEl) return;

  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    listaCarrito.innerHTML = '<li class="carrito-vacio">Aún no has agregado productos del menú.</li>';
    totalCarritoEl.textContent = "0.00$";
    return;
  }

  let total = 0;

  carrito.forEach((item) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    const li = document.createElement("li");
    li.className = "item-carrito";
    li.innerHTML = `
      <span><strong>${item.cantidad}x</strong> ${item.nombre} (${subtotal.toFixed(2)}$)</span>
      <div class="controles-cantidad">
        <button type="button" class="btn-cant" data-accion="restar" data-nombre="${item.nombre}">-</button>
        <button type="button" class="btn-cant" data-accion="sumar" data-nombre="${item.nombre}">+</button>
      </div>
    `;
    listaCarrito.appendChild(li);
  });

  totalCarritoEl.textContent = `${total.toFixed(2)}$`;
}

// 2. Delegación de eventos para los botones + y - dentro del resumen
if (listaCarrito) {
  listaCarrito.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".btn-cant");
    if (!boton) return;

    const nombre = boton.dataset.nombre;
    const accion = boton.dataset.accion;

    if (accion === "sumar") cambiarCantidad(nombre, 1);
    if (accion === "restar") cambiarCantidad(nombre, -1);
  });
}

// 3. Envío del pedido por WhatsApp
if (formulario) {
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const nombreCliente = document.getElementById("nombre").value.trim();
    const notaExtra = document.getElementById("mensaje").value.trim();

    if (carrito.length === 0 && notaExtra === "") {
      alert("Por favor agrega al menos un producto del menú o escribe tu consulta.");
      return;
    }

    const numeroWhatsApp = "584243031239";
    const lineasMensaje = [
      `Hola *D'Copa's Bar Rest*, soy *${nombreCliente}*.`,
      ""
    ];

    if (carrito.length > 0) {
      lineasMensaje.push("*Detalle del pedido:*");
      let total = 0;

      carrito.forEach((item) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        lineasMensaje.push(`• ${item.cantidad}x ${item.nombre} — ${subtotal.toFixed(2)} dólares (${subtotal.toFixed(2)}$)`);
      });

      lineasMensaje.push("");
      lineasMensaje.push(`*Total estimado: ${total.toFixed(2)} dólares (${total.toFixed(2)}$)*`);
    }

    if (notaExtra !== "") {
      lineasMensaje.push("");
      lineasMensaje.push(`*Nota / consulta:* ${notaExtra}`);
    }

    const textoFinal = lineasMensaje.join("\n");
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(textoFinal)}`;

    window.open(urlWhatsApp, "_blank");
  });
}

// 4. Filtro rápido por categoría en menú y combos
const botonesFiltro = document.querySelectorAll(".btn-filtro");
const elementosFiltrables = document.querySelectorAll("[data-categoria]");

botonesFiltro.forEach((boton) => {
  boton.addEventListener("click", () => {
    const filtroElegido = boton.dataset.filtro;

    botonesFiltro.forEach((b) => b.classList.remove("activo"));
    boton.classList.add("activo");

    elementosFiltrables.forEach((elemento) => {
      const categoriaElemento = elemento.dataset.categoria;
      const mostrar = filtroElegido === "todos" || filtroElegido === categoriaElemento;
      elemento.classList.toggle("oculto", !mostrar);
    });
  });
});

// 5. Vaciar todo el carrito de un clic
const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito");

if (btnVaciarCarrito) {
  btnVaciarCarrito.addEventListener("click", () => {
    if (carrito.length === 0) return;

    carrito.length = 0;
    actualizarVistaCarrito();
  });
}