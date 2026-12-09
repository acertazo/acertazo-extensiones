'use strict';
const $ = (id) => document.getElementById(id);
const ATAJOS = [1, 2, 3, 5, 10, 15, 20, 30];
const R = 88, LARGO = 2 * Math.PI * R;
const arco = $('arco');
arco.style.strokeDasharray = LARGO;

let total = 300000;      // duración elegida en ms
let restante = total;    // ms que faltan
let fin = 0;             // momento en que termina (si está corriendo)
let corriendo = false;
let tic = 0;
let sonido = localStorage.getItem('sonido') !== 'no';

function formato(ms) {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  const dos = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${dos(m)}:${dos(ss)}` : `${dos(m)}:${dos(ss)}`;
}

function pintar() {
  const frac = total ? Math.max(0, restante / total) : 0;
  arco.style.strokeDashoffset = LARGO * (1 - frac);
  arco.style.stroke = frac > 0.5 ? 'var(--verde)' : frac > 0.2 ? 'var(--amarillo)' : 'var(--rojo)';
  const txt = formato(restante);
  $('tiempo').textContent = txt;
  document.title = (corriendo ? '⏱ ' + txt + ' · ' : '') + 'Temporizador para el aula';
}

function bucle() {
  restante = Math.max(0, fin - Date.now());
  pintar();
  if (restante <= 0) return terminar();
}

function iniciar() {
  if (restante <= 0) restante = total;
  if (!restante) return;
  corriendo = true;
  fin = Date.now() + restante;
  $('iniciar').textContent = '⏸ Pausa';
  $('estado').textContent = 'Corriendo';
  document.body.classList.remove('fin');
  desbloquearAudio();
  clearInterval(tic);
  tic = setInterval(bucle, 200); // setInterval sigue corriendo aunque la pestaña quede en segundo plano
  bucle();
}

function pausar() {
  corriendo = false;
  clearInterval(tic);
  restante = Math.max(0, fin - Date.now());
  $('iniciar').textContent = '▶ Seguir';
  $('estado').textContent = 'En pausa';
  pintar();
}

function reiniciar() {
  corriendo = false;
  clearInterval(tic);
  restante = total;
  $('iniciar').textContent = '▶ Empezar';
  $('estado').textContent = 'Listo';
  document.body.classList.remove('fin');
  pintar();
}

function fijar(ms) {
  total = Math.min(Math.max(ms, 1000), 3 * 3600000);
  localStorage.setItem('total', total);
  $('min').value = Math.floor(total / 60000);
  $('seg').value = Math.floor((total % 60000) / 1000);
  reiniciar();
}

function terminar() {
  clearInterval(tic);
  corriendo = false;
  restante = 0;
  pintar();
  $('iniciar').textContent = '▶ Empezar';
  $('estado').textContent = '¡Tiempo!';
  document.title = '¡Tiempo! · Temporizador para el aula';
  document.body.classList.add('fin');
  if (sonido) campana();
}

// Sonido generado con Web Audio (sin archivos)
let ctx = null;
function desbloquearAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { ctx = null; }
}
function campana() {
  desbloquearAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime;
  [0, 0.35, 0.7, 1.4, 1.75, 2.1].forEach((d, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = i % 3 === 2 ? 1046 : 880;
    g.gain.setValueAtTime(0.0001, t0 + d);
    g.gain.exponentialRampToValueAtTime(0.4, t0 + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.32);
    o.connect(g).connect(ctx.destination);
    o.start(t0 + d);
    o.stop(t0 + d + 0.35);
  });
}

async function pantallaCompleta() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (e) { /* el navegador no lo permite */ }
}

// Armar atajos
for (const m of ATAJOS) {
  const b = document.createElement('button');
  b.textContent = m + ' min';
  b.addEventListener('click', () => fijar(m * 60000));
  $('atajos').appendChild(b);
}
$('fijar').addEventListener('click', () => fijar(((+$('min').value || 0) * 60 + (+$('seg').value || 0)) * 1000));
for (const id of ['min', 'seg']) $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') $('fijar').click(); });
$('iniciar').addEventListener('click', () => (corriendo ? pausar() : iniciar()));
$('reiniciar').addEventListener('click', reiniciar);
$('mas').addEventListener('click', () => {
  total += 60000;
  if (corriendo) fin += 60000; else restante += 60000;
  pintar();
});
$('pantalla').addEventListener('click', pantallaCompleta);
$('sonido').setAttribute('aria-pressed', String(sonido));
$('sonido').addEventListener('click', () => {
  sonido = !sonido;
  localStorage.setItem('sonido', sonido ? 'si' : 'no');
  $('sonido').setAttribute('aria-pressed', String(sonido));
  $('sonido').textContent = sonido ? '🔔 Sonido' : '🔕 Sin sonido';
  if (sonido) desbloquearAudio();
});
$('sonido').textContent = sonido ? '🔔 Sonido' : '🔕 Sin sonido';
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); corriendo ? pausar() : iniciar(); }
  else if (e.key === 'r' || e.key === 'R') reiniciar();
  else if (e.key === 'f' || e.key === 'F') pantallaCompleta();
});

fijar(+localStorage.getItem('total') || 300000);
