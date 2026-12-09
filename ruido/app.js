'use strict';
const $ = (id) => document.getElementById(id);
const NIVELES = [
  { hasta: 0.5, cara: '😊', msg: '¡Muy bien!', clase: '', color: 'var(--verde)' },
  { hasta: 0.85, cara: '😐', msg: 'Bajemos un poco', clase: 'medio', color: 'var(--amarillo)' },
  { hasta: Infinity, cara: '😣', msg: '¡Mucho ruido!', clase: 'alto', color: 'var(--rojo)' },
];
const cfg = JSON.parse(localStorage.getItem('cfg') || '{}');
let sens = cfg.sens || 5, limite = cfg.limite || 70, alarma = !!cfg.alarma;
let ctx = null, analizador = null, flujo = null, buf = null;
let nivel = 0, pausado = false, veces = 0, encima = false, desdeEncima = 0, ultimaAlarma = 0;

function guardarCfg() { localStorage.setItem('cfg', JSON.stringify({ sens, limite, alarma })); }

async function empezar() {
  $('error').classList.add('oculto');
  try {
    flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    $('error').textContent = e.name === 'NotAllowedError'
      ? 'No se dio permiso para usar el micrófono. Permitilo desde el ícono del candado o de la cámara en la barra de direcciones y volvé a intentar.'
      : 'No se encontró un micrófono que funcione en esta computadora.';
    $('error').classList.remove('oculto');
    return;
  }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const fuente = ctx.createMediaStreamSource(flujo);
  analizador = ctx.createAnalyser();
  analizador.fftSize = 2048;
  buf = new Float32Array(analizador.fftSize);
  fuente.connect(analizador);
  $('inicio').classList.add('oculto');
  $('medidor').classList.remove('oculto');
  setInterval(medir, 50); // intervalo fijo: sigue contando aunque la pestaña quede atrás
}

function medir() {
  if (!analizador) return;
  if (!pausado) {
    analizador.getFloatTimeDomainData(buf);
    let s = 0;
    for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    const rms = Math.sqrt(s / buf.length);
    // dB relativos → 0..100, ajustado por sensibilidad
    const db = 20 * Math.log10(rms + 1e-8);            // ~ -90 (silencio) a 0 (máximo)
    const piso = -70 + (sens - 5) * 5;                    // más sensibilidad = piso más bajo
    const objetivo = Math.max(0, Math.min(100, ((db - piso) / (-piso - 10)) * 100));
    nivel += (objetivo - nivel) * (objetivo > nivel ? 0.5 : 0.12);
    pintar();
  }
}

function pintar() {
  const frac = nivel / limite;
  const n = NIVELES.find((x) => frac < x.hasta);
  $('relleno').style.width = nivel.toFixed(1) + '%';
  $('relleno').style.background = n.color;
  $('barraMeter').setAttribute('aria-valuenow', Math.round(nivel));
  if ($('cara').textContent !== n.cara) $('cara').textContent = n.cara;
  if ($('mensaje').textContent !== n.msg) $('mensaje').textContent = n.msg;
  document.body.classList.toggle('medio', n.clase === 'medio');
  document.body.classList.toggle('alto', n.clase === 'alto');
  // Cuenta una vez cada vez que se pasa del límite por más de medio segundo
  const ahora = performance.now();
  if (nivel >= limite) {
    if (!encima) { encima = true; desdeEncima = ahora; }
    else if (desdeEncima && ahora - desdeEncima > 500) {
      desdeEncima = 0; veces++;
      $('contador').textContent = 'Veces que se pasó del límite: ' + veces;
      if (alarma && ahora - ultimaAlarma > 3000) { ultimaAlarma = ahora; pitido(); }
    }
  } else if (nivel < limite * 0.85) { encima = false; }
}

function pitido() {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = 660;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.65);
}

function marcarLimite() { $('marcaLimite').style.left = `calc(${limite}% - 2px)`; }

$('empezar').addEventListener('click', empezar);
$('sens').value = sens;
$('limite').value = limite;
$('sens').addEventListener('input', (e) => { sens = +e.target.value; guardarCfg(); });
$('limite').addEventListener('input', (e) => { limite = +e.target.value; marcarLimite(); guardarCfg(); });
const pintarAlarma = () => { $('alarma').setAttribute('aria-pressed', String(alarma)); $('alarma').textContent = alarma ? '🔔 Alarma' : '🔕 Alarma'; };
$('alarma').addEventListener('click', () => { alarma = !alarma; guardarCfg(); pintarAlarma(); if (ctx && ctx.state === 'suspended') ctx.resume(); });
$('cero').addEventListener('click', () => { veces = 0; $('contador').textContent = 'Veces que se pasó del límite: 0'; });
$('pausa').addEventListener('click', () => {
  pausado = !pausado;
  $('pausa').textContent = pausado ? '▶ Seguir' : '⏸ Pausar';
  if (pausado) { nivel = 0; pintar(); }
});
async function pantallaCompleta() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (e) { /* no permitido */ }
}
$('pantalla').addEventListener('click', pantallaCompleta);
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input')) return;
  if (e.key === 'f' || e.key === 'F') pantallaCompleta();
});
window.addEventListener('pagehide', () => { if (flujo) flujo.getTracks().forEach((t) => t.stop()); });
marcarLimite(); pintarAlarma();
