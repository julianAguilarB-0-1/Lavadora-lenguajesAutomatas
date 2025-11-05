// ===== Configuración del autómata =====
const alfabeto = ["encender", "llenar", "lavar", "enjuagar", "centrifugar", "apagar"];

const transiciones = {
  apagada: { encender: "encendida" },
  encendida: { llenar: "llenando", apagar: "apagada" },
  llenando: { lavar: "lavando" },
  lavando: { enjuagar: "enjuagando", centrifugar: "centrifugando" },
  enjuagando: { centrifugar: "centrifugando" },
  centrifugando: { apagar: "apagada" }
};

const palabrasAceptadas = [
  { palabra: ["encender", "llenar", "lavar", "enjuagar", "centrifugar", "apagar"], tipo: "Lavado normal" },
  { palabra: ["encender", "llenar", "lavar", "centrifugar", "apagar"], tipo: "Lavado rápido" },
  { palabra: ["encender", "apagar"], tipo: "Encender / Apagar" }
];

let palabra = [];
let estado = "apagada";
let registro = [];
let animando = false;

// ===== Inicialización =====
window.onload = () => {
  initBotones();
  document.getElementById("validarPalabra").onclick = validarPalabra;
  document.getElementById("borrarHistorial").onclick = borrarHistorial;
  actualizarDisplays();
};

// ===== Inicialización de botones =====
function initBotones() {
  const contenedor = document.getElementById('controles');
  contenedor.innerHTML = "";

  // Orden aleatorio (random) del alfabeto
  const random = alfabeto
    .map(a => ({ a, sort: Math.random() }))
    .sort((x, y) => x.sort - y.sort)
    .map(x => x.a);

  // Crear botones en orden aleatorio
  random.forEach(accion => {
    const btn = document.createElement("button");
    btn.textContent = accion.charAt(0).toUpperCase() + accion.slice(1);
    btn.onclick = () => agregarAccion(accion);
    contenedor.appendChild(btn);
  });
}

// ===== Agregar acción =====
function agregarAccion(accion) {
  if (animando) return;
  palabra.push(accion);
  registro.push(accion);
  actualizarDisplays();
}

// ===== Validar palabra =====
function validarPalabra() {
  if (animando || palabra.length === 0) return;

  const estadoTexto = document.getElementById("estadoActual");
  estadoTexto.innerHTML = `<strong>Procesando palabra...</strong>`;

  animando = true;

  ejecutarPalabra(palabra, () => {
    animando = false;

    const winSound = new Audio("../sounds/win.mp3");
    const loseSound = new Audio("../sounds/lose.mp3");

    const coincidencia = palabrasAceptadas.find(p => p.palabra.join(" ") === palabra.join(" "));
    if (coincidencia) {
      estadoTexto.innerHTML = `<strong>${coincidencia.tipo} ✅</strong>`;
      winSound.play();
    } else {
      estadoTexto.innerHTML = `<strong>No sabes lavar 😅 (palabra no aceptada)</strong>`;
      loseSound.play();
    }

    palabra = [];
    estado = "apagada";
    actualizarDisplays();
  });
}

// ===== Ejecutar palabra =====
function ejecutarPalabra(pasos, callback) {
  const lavadora = document.getElementById("lavadora-container");
  const cuerpo = document.getElementById("cuerpo-lavadora");
  const agua = document.getElementById("agua");
  const estadoTexto = document.getElementById("estadoActual");

  limpiarVisualLavadora();

  let i = 0;
  const intervalo = setInterval(() => {
    const accion = pasos[i];
    if (!accion) {
      clearInterval(intervalo);
      callback();
      return;
    }

    estadoTexto.innerHTML = `Ejecutando: <strong>${accion.toUpperCase()}</strong>`;

    if (!transiciones[estado] || !transiciones[estado][accion]) {
      estadoTexto.innerHTML = `<strong>No puedes hacer "${accion}" desde el estado "${estado}" 😅</strong>`;
      clearInterval(intervalo);
      callback();
      return;
    }

    estado = transiciones[estado][accion];
    animarAccion(lavadora, cuerpo, agua, accion);

    i++;
    if (i >= pasos.length) {
      clearInterval(intervalo);
      setTimeout(callback, 1000);
    }
  }, 2000);
}

// ===== Animaciones y sonido por estado =====
function animarAccion(lavadora, cuerpo, agua, accion) {
  lavadora.className = accion;
  reproducirSonidoPip();

  switch (accion) {
    case "encender":
      cuerpo.style.borderColor = "limegreen";
      break;
    case "llenar":
      agua.style.height = "90%";
      break;
    case "lavar":
      cuerpo.style.animation = "vibrar 0.3s infinite alternate";
      agua.style.background = "rgba(0,150,255,0.7)";
      break;
    case "enjuagar":
      cuerpo.style.animation = "vibrarSuave 0.3s infinite alternate";
      agua.style.background = "rgba(135,206,250,0.8)";
      break;
    case "centrifugar":
      cuerpo.style.animation = "rotarTambor 1s linear infinite";
      agua.style.height = "30%";
      break;
    case "apagar":
      cuerpo.style.animation = "none";
      agua.style.height = "0%";
      cuerpo.style.borderColor = "red";
      break;
  }
}

// ===== Reproducir sonido pip =====
function reproducirSonidoPip() {
  const pipSound = new Audio("../sounds/pip.mp3");
  pipSound.currentTime = 0;
  pipSound.play();
}

// ===== Reset visual =====
function limpiarVisualLavadora() {
  const cuerpo = document.getElementById("cuerpo-lavadora");
  const agua = document.getElementById("agua");
  cuerpo.style.animation = "none";
  cuerpo.style.borderColor = "red";
  agua.style.height = "0%";
  agua.style.background = "rgba(173,216,230,0.6)";
}

// ===== Limpiar historial =====
function borrarHistorial() {
  if (animando) return;
  registro = [];
  palabra = [];
  estado = "apagada";
  actualizarDisplays();
  limpiarVisualLavadora();
  document.getElementById("estadoActual").innerHTML = `Estado: <strong>Apagada</strong>`;
}

// ===== Actualizar historial =====
function actualizarDisplays() {
  const lista = document.getElementById("listaHistorial");
  lista.innerHTML = "";
  registro.forEach((item, idx) => {
    const li = document.createElement("li");
    li.textContent = `${idx + 1}. ${item}`;
    lista.appendChild(li);
  });
  document.getElementById("palabraConstruida").innerHTML =
    `Palabra actual: <em>${palabra.join(" ") || "(vacía)"}</em>`;
}
