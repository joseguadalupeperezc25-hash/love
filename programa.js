const canvas = document.getElementById("arbol");
const ctx = canvas.getContext("2d");

let ancho, alto, escala;
let centroX, centroY, tamano;

let corazones = [];
let caidas = [];

const colores = [
    "#ff1744", "#ff2e75", "#ff4f91",
    "#ff69a8", "#f72585", "#ff85b8",
    "#ffb6cf", "#e83e8c", "#ff9ebc"
];

// =====================================
// CONFIGURACIÓN
// =====================================

function ajustarCanvas() {

    const rect = canvas.getBoundingClientRect();

    ancho = rect.width;
    alto = rect.height;

    escala = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(ancho * escala);
    canvas.height = Math.round(alto * escala);

    ctx.setTransform(escala, 0, 0, escala, 0, 0);

    const movil = ancho < 600;

    centroX = ancho * (movil ? 0.50 : 0.73);
    centroY = alto * (movil ? 0.43 : 0.35);

    tamano = Math.min(
        ancho * (movil ? 0.34 : 0.24),
        alto * (movil ? 0.17 : 0.22)
    );

    crearCopa();
}

window.addEventListener("resize", ajustarCanvas);


// =====================================
// COPA EN FORMA DE CORAZÓN
// =====================================

function crearCopa() {

    corazones = [];

    for (let i = 0; i < 6500; i++) {

        const x = Math.random() * 2.5 - 1.25;
        const y = Math.random() * 2.5 - 1.25;

        const formula =
            Math.pow(x*x + y*y - 1, 3)
            - x*x*y*y*y;

        if (formula <= 0) {

            corazones.push({
                x,
                y,
                tam: 1.5 + Math.random() * 3.5,
                color: colores[
                    Math.floor(Math.random() * colores.length)
                ],
                fase: Math.random() * Math.PI * 2,
                brillo: Math.random()
            });
        }
    }
}


// =====================================
// DIBUJAR CORAZÓN
// =====================================

function dibujarCorazon(x, y, tam, color, giro = 0) {

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.scale(tam, tam);

    ctx.beginPath();

    ctx.moveTo(0, 0.35);

    ctx.bezierCurveTo(
        -0.9, -0.35,
        -0.9, -1,
        0, -0.65
    );

    ctx.bezierCurveTo(
        0.9, -1,
        0.9, -0.35,
        0, 0.35
    );

    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();

    ctx.restore();
}


// =====================================
// TRONCO Y RAMAS
// =====================================

function dibujarTronco() {

    const x = centroX;
    const y = centroY;
    const s = tamano;

    ctx.save();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Ramas principales

    ctx.strokeStyle = "#176b45";
    ctx.lineWidth = s * 0.065;

    const ramas = [
        [-0.04, 1.25, -0.65, 0.35],
        [0.04, 1.25, 0.65, 0.35],
        [-0.03, 1.05, -0.95, 0.55],
        [0.03, 1.05, 0.95, 0.55],
        [-0.02, 1.15, -0.30, 0.05],
        [0.02, 1.15, 0.30, 0.05]
    ];

    ramas.forEach(r => {

        ctx.beginPath();

        ctx.moveTo(
            x + s * r[0],
            y + s * r[1]
        );

        ctx.quadraticCurveTo(
            x + s * ((r[0] + r[2]) / 2),
            y + s * ((r[1] + r[3]) / 2),
            x + s * r[2],
            y + s * r[3]
        );

        ctx.stroke();
    });

    // Tronco

    ctx.beginPath();

    ctx.moveTo(x - s * 0.13, y + s * 0.65);

    ctx.bezierCurveTo(
        x - s * 0.10, y + s * 1.15,
        x - s * 0.20, y + s * 1.55,
        x - s * 0.32, y + s * 1.75
    );

    ctx.lineTo(x + s * 0.32, y + s * 1.75);

    ctx.bezierCurveTo(
        x + s * 0.20, y + s * 1.55,
        x + s * 0.10, y + s * 1.15,
        x + s * 0.13, y + s * 0.65
    );

    ctx.closePath();

    const gradiente = ctx.createLinearGradient(
        x - s * 0.3, 0,
        x + s * 0.3, 0
    );

    gradiente.addColorStop(0, "#145b3c");
    gradiente.addColorStop(0.4, "#269666");
    gradiente.addColorStop(0.7, "#3bb57c");
    gradiente.addColorStop(1, "#12583b");

    ctx.fillStyle = gradiente;
    ctx.fill();

    // Pequeñas raíces

    ctx.strokeStyle = "#176b45";
    ctx.lineWidth = s * 0.045;

    ctx.beginPath();
    ctx.moveTo(x, y + s * 1.68);
    ctx.quadraticCurveTo(
        x - s * 0.18, y + s * 1.83,
        x - s * 0.42, y + s * 1.80
    );
    ctx.moveTo(x, y + s * 1.68);
    ctx.quadraticCurveTo(
        x + s * 0.18, y + s * 1.83,
        x + s * 0.42, y + s * 1.80
    );
    ctx.stroke();

    ctx.restore();
}


// =====================================
// COPA ANIMADA
// =====================================

function dibujarCopa(tiempo) {

    corazones.forEach(c => {

        const movimiento =
            Math.sin(tiempo * 0.001 + c.fase) * 1.2;

        const x =
            centroX + c.x * tamano + movimiento;

        const y =
            centroY - c.y * tamano;

        ctx.save();

        ctx.shadowColor = c.color;
        ctx.shadowBlur = c.brillo > 0.85 ? 7 : 1;

        dibujarCorazon(
            x, y, c.tam, c.color
        );

        ctx.restore();
    });

    // Corazones grandes decorativos

    for (let i = 0; i < 24; i++) {

        const angulo = i * 2.4;

        const x =
            centroX + Math.sin(angulo) * tamano * 0.85;

        const y =
            centroY - Math.cos(angulo) * tamano * 0.75;

        const pulso =
            1 + Math.sin(tiempo * 0.002 + i) * 0.15;

        dibujarCorazon(
            x, y, 4.5 * pulso, "#ff4f91"
        );
    }
}


// =====================================
// CORAZONES QUE CAEN
// =====================================

function crearCaida() {

    caidas.push({
        x: centroX + (Math.random() - 0.5) * tamano * 2.5,
        y: centroY - tamano,
        velocidad: 0.8 + Math.random() * 1.8,
        tam: 3 + Math.random() * 4,
        color: colores[
            Math.floor(Math.random() * colores.length)
        ],
        giro: Math.random() * 2,
        rotacion: (Math.random() - 0.5) * 0.025,
        movimiento: Math.random() * 0.8
    });
}

function animarCaidas() {

    if (Math.random() < 0.12 && caidas.length < 90) {
        crearCaida();
    }

    for (let i = caidas.length - 1; i >= 0; i--) {

        const c = caidas[i];

        c.y += c.velocidad;
        c.x += Math.sin(c.y * 0.025) * c.movimiento;
        c.giro += c.rotacion;

        dibujarCorazon(
            c.x, c.y, c.tam, c.color, c.giro
        );

        if (c.y > alto + 20) {
            caidas.splice(i, 1);
        }
    }
}


// =====================================
// DESTELLOS
// =====================================

function dibujarBrillos(tiempo) {

    for (let i = 0; i < 30; i++) {

        const x =
            centroX + Math.sin(i * 4.2) * tamano * 1.35;

        const y =
            centroY + Math.cos(i * 3.1) * tamano * 1.15;

        const brillo =
            (Math.sin(tiempo * 0.002 + i) + 1) / 2;

        ctx.beginPath();

        ctx.arc(
            x, y, 0.7 + brillo * 1.5,
            0, Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(255,255,255,${0.2 + brillo * 0.7})`;

        ctx.fill();
    }
}


// =====================================
// ANIMACIÓN PRINCIPAL
// =====================================

function animar(tiempo) {

    ctx.clearRect(0, 0, ancho, alto);

    dibujarTronco();
    dibujarCopa(tiempo);
    dibujarBrillos(tiempo);
    animarCaidas();

    requestAnimationFrame(animar);
}


// =====================================
// CONTADOR DESDE 29/12/2024
// =====================================

const fechaInicio = new Date(2024, 11, 29, 0, 0, 0);

function actualizarContador() {

    const ahora = new Date();

    const diferencia = Math.max(
        0,
        ahora.getTime() - fechaInicio.getTime()
    );

    const dias = Math.floor(diferencia / 86400000);

    const horas = Math.floor(
        (diferencia % 86400000) / 3600000
    );

    const minutos = Math.floor(
        (diferencia % 3600000) / 60000
    );

    const segundos = Math.floor(
        (diferencia % 60000) / 1000
    );

    document.getElementById("dias").textContent = dias;

    document.getElementById("horas").textContent =
        String(horas).padStart(2, "0");

    document.getElementById("minutos").textContent =
        String(minutos).padStart(2, "0");

    document.getElementById("segundos").textContent =
        String(segundos).padStart(2, "0");
}


// =====================================
// INICIAR TODO
// =====================================

ajustarCanvas();
actualizarContador();

setInterval(actualizarContador, 1000);

requestAnimationFrame(animar);