const CLAVE_CARRITO = "dcopas_carrito_v1";
const NUMERO_WHATSAPP = "584243031239";

let carrito = cargarCarritoGuardado();

const botonesAgregar = document.querySelectorAll(".btn-agregar");
const listaCarrito = document.getElementById("lista-carrito");
const totalCarritoEl = document.getElementById("total-carrito");
const contadorCarritoEl = document.getElementById("contador-carrito");
const formulario = document.querySelector(".formulario-pedido");
const btnCopiarResumen = document.getElementById("btn-copiar-resumen");
const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito");

function cargarCarritoGuardado() {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO);
    if (!guardado) return [];
    const parsed = JSON.parse(guardado);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  } catch {
    // Si el almacenamiento no está disponible, la app sigue funcionando en memoria
  }
}

function formatearPrecioItem(item) {
  if (!Number.isFinite(item.precio) || item.precio <= 0) {
    return "A consultar";
  }
  const subtotal = item.precio * item.cantidad;
  return `${subtotal.toFixed(2)} dólares (${subtotal.toFixed(2)}$)`;
}

function actualizarContadorCarrito() {
  if (!contadorCarritoEl) return;
  const totalUnidades = carrito.reduce((acumulado, item) => acumulado + item.cantidad, 0);
  contadorCarritoEl.textContent = `(${totalUnidades})`;
}

// 1. Escuchar clics en todos los botones de agregar
botonesAgregar.forEach((boton) => {
  boton.addEventListener("click", () => {
    const nombre = boton.dataset.nombre;
    const precio = parseFloat(boton.dataset.precio);

    agregarAlCarrito(nombre, Number.isFinite(precio) ? precio : 0);

    boton.classList.add("agregado-flash");
    setTimeout(() => {
      boton.classList.remove("agregado-flash");
    }, 320);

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

  guardarCarrito();
  actualizarVistaCarrito();
}

function cambiarCantidad(nombre, cambio) {
  const indice = carrito.findIndex((item) => item.nombre === nombre);
  if (indice === -1) return;

  carrito[indice].cantidad += cambio;

  if (carrito[indice].cantidad <= 0) {
    carrito.splice(indice, 1);
  }

  guardarCarrito();
  actualizarVistaCarrito();
}

function actualizarVistaCarrito() {
  actualizarContadorCarrito();

  if (!listaCarrito || !totalCarritoEl) return;

  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    listaCarrito.innerHTML = '<li class="carrito-vacio">Aún no has agregado productos del menú.</li>';
    totalCarritoEl.textContent = "0.00$";
    return;
  }

  let total = 0;

  carrito.forEach((item) => {
    const tienePrecioFijo = Number.isFinite(item.precio) && item.precio > 0;
    const subtotal = tienePrecioFijo ? item.precio * item.cantidad : 0;
    total += subtotal;

    const detalleVisual = tienePrecioFijo
      ? `(${subtotal.toFixed(2)}$)`
      : "(A consultar)";

    const li = document.createElement("li");
    li.className = "item-carrito";
    li.innerHTML = `
      <span><strong>${item.cantidad}x</strong> ${item.nombre} ${detalleVisual}</span>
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

function construirResumenTexto() {
  const nombreInput = document.getElementById("nombre");
  const servicioInput = document.getElementById("tipo-servicio");
  const mensajeInput = document.getElementById("mensaje");

  const nombreCliente = nombreInput ? nombreInput.value.trim() : "";
  const tipoServicio = servicioInput ? servicioInput.value : "En el local (Mesa)";
  const notaExtra = mensajeInput ? mensajeInput.value.trim() : "";

  if (carrito.length === 0 && notaExtra === "") {
    return null;
  }

  const saludoNombre = nombreCliente ? `soy *${nombreCliente}*` : "tengo una solicitud";
  const lineasMensaje = [
    `Hola *D'Copa's Bar Rest*, ${saludoNombre}.`,
    `*Servicio:* ${tipoServicio}`,
    ""
  ];

  if (carrito.length > 0) {
    lineasMensaje.push("*Detalle del pedido:*");
    let total = 0;

    carrito.forEach((item) => {
      const tienePrecioFijo = Number.isFinite(item.precio) && item.precio > 0;
      const subtotal = tienePrecioFijo ? item.precio * item.cantidad : 0;
      total += subtotal;
      lineasMensaje.push(`• ${item.cantidad}x ${item.nombre} — ${formatearPrecioItem(item)}`);
    });

    lineasMensaje.push("");
    lineasMensaje.push(`*Total estimado: ${total.toFixed(2)} dólares (${total.toFixed(2)}$)*`);
  }

  if (notaExtra !== "") {
    lineasMensaje.push("");
    lineasMensaje.push(`*Nota / consulta:* ${notaExtra}`);
  }

  return lineasMensaje.join("\n");
}

// 3. Envío del pedido por WhatsApp
if (formulario) {
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const textoFinal = construirResumenTexto();
    if (!textoFinal) {
      alert("Por favor agrega al menos un producto del menú o escribe tu consulta.");
      return;
    }

    const urlWhatsApp = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(textoFinal)}`;
    window.open(urlWhatsApp, "_blank");
  });
}

// 3b. Copiar resumen al portapapeles
if (btnCopiarResumen) {
  btnCopiarResumen.addEventListener("click", async () => {
    const textoFinal = construirResumenTexto();
    if (!textoFinal) {
      alert("No hay productos ni nota para copiar todavía.");
      return;
    }

    const textoOriginal = btnCopiarResumen.textContent;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textoFinal);
      } else {
        const areaTemp = document.createElement("textarea");
        areaTemp.value = textoFinal;
        areaTemp.setAttribute("readonly", "");
        areaTemp.style.position = "absolute";
        areaTemp.style.left = "-9999px";
        document.body.appendChild(areaTemp);
        areaTemp.select();
        document.execCommand("copy");
        document.body.removeChild(areaTemp);
      }

      btnCopiarResumen.textContent = "✓ Copiado";
      btnCopiarResumen.classList.add("copiado-ok");
      setTimeout(() => {
        btnCopiarResumen.textContent = textoOriginal;
        btnCopiarResumen.classList.remove("copiado-ok");
      }, 1200);
    } catch {
      alert("No se pudo copiar automáticamente; puedes usar Enviar solicitud.");
    }
  });
}

// 4. Filtro rápido por categoría en menú, combos, club house, parrilla y bebidas
const botonesFiltro = document.querySelectorAll(".btn-filtro");
const elementosFiltrables = document.querySelectorAll("[data-categoria]:not(#bebidas [data-categoria]):not(#bebidas)");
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
if (btnVaciarCarrito) {
  btnVaciarCarrito.addEventListener("click", () => {
    if (carrito.length === 0) return;

    carrito.length = 0;
    guardarCarrito();
    actualizarVistaCarrito();
  });
}

// Renderizar carrito persistido al cargar
actualizarVistaCarrito();