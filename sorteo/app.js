'use strict';
const $ = (id) => document.getElementById(id);
const CLAVE = 'listas-v1';
const EJEMPLO = 'Ana\nBruno\nCamila\nDiego\nEmma\nFacundo\nGuadalupe\nHernán';

// --- Listas guardadas (solo en este navegador) ---
let datos = cargar();
function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && Array.isArray(d.listas) && d.listas.length) return d;
  } catch (e) { /* datos dañados: se empieza de cero */ }
  return { activa: 0, listas: [{ nombre: 'Mi clase', texto: EJEMPLO, salieron: [] }] };
}
function guardar() { localStorage.setItem(CLAVE, JSON.stringify(datos)); }
const lista = () => datos.listas[datos.activa];
const nombres = () => [...new Set(lista().texto.split('\n').map((s) => s.trim()).filter(Boolean))];

function pintarListas() {
  const sel = $('listas');
  sel.replaceChildren(...datos.listas.map((l, i) => {
    const o = document.createElement('option');
    o.value = i; o.textContent = l.nombre || 'Sin nombre';
    return o;
  }));
  sel.value = datos.activa;
  $('nombreLista').value = lista().nombre;
  $('nombres').value = lista().texto;
  contar();
  pintarSalieron();
}
function contar() {
  const n = nombres().length;
  $('cuenta').textContent = n === 1 ? '1 nombre' : `${n} nombres`;
}

$('listas').addEventListener('change', (e) => { datos.activa = +e.target.value; guardar(); pintarListas(); });
$('nueva').addEventListener('click', () => {
  datos.listas.push({ nombre: 'Lista ' + (datos.listas.length + 1), texto: '', salieron: [] });
  datos.activa = datos.listas.length - 1; guardar(); pintarListas(); $('nombres').focus();
});
$('borrar').addEventListener('click', () => {
  if (!confirm(`¿Borrar la lista «${lista().nombre}»?`)) return;
  datos.listas.splice(datos.activa, 1);
  if (!datos.listas.length) datos.listas.push({ nombre: 'Mi clase', texto: '', salieron: [] });
  datos.activa = 0; guardar(); pintarListas();
});
$('nombreLista').addEventListener('input', (e) => {
  lista().nombre = e.target.value; guardar();
  $('listas').options[datos.activa].textContent = e.target.value || 'Sin nombre';
});
$('nombres').addEventListener('input', (e) => {
  lista().texto = e.target.value;
  const hay = new Set(nombres());
  lista().salieron = lista().salieron.filter((n) => hay.has(n));
  guardar(); contar(); pintarSalieron();
});

// --- Azar sin sesgo ---
function azar(n) {
  const a = new Uint32Array(1), lim = Math.floor(0x100000000 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}
function mezclar(v) {
  const c = v.slice();
  for (let i = c.length - 1; i > 0; i--) { const j = azar(i + 1); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}

// --- Modos ---
let modo = 'uno', girando = false;
document.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => {
  modo = b.dataset.modo;
  document.querySelectorAll('[data-modo]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
  $('opEquipos').classList.toggle('oculto', modo !== 'equipos');
  $('reponer').classList.toggle('oculto', modo !== 'sin');
  $('equipos').classList.add('oculto');
  $('pantallaRes').classList.remove('oculto', 'listo');
  $('pantallaRes').textContent = 'Tocá «Sortear»';
  pintarSalieron();
}));

function pintarSalieron() {
  const s = lista().salieron, p = $('salieron');
  p.classList.toggle('oculto', modo !== 'sin' || !s.length);
  const quedan = nombres().length - s.length;
  p.textContent = `Ya salieron (${s.length}): ${s.join(', ')}. Quedan ${quedan}.`;
}

function animar(pool, elegido) {
  return new Promise((listo) => {
    const res = $('pantallaRes');
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    res.classList.remove('listo'); res.classList.add('girando');
    let paso = 0; const pasos = reducido ? 1 : 15;
    const t = () => {
      if (paso++ < pasos) {
        res.textContent = pool[azar(pool.length)];
        setTimeout(t, 40 + paso * paso * 0.6);
      } else {
        res.textContent = elegido;
        res.classList.remove('girando'); res.classList.add('listo');
        listo();
      }
    };
    t();
  });
}

async function sortear() {
  if (girando) return;
  const todos = nombres();
  const res = $('pantallaRes');
  if (!todos.length) { res.textContent = 'Escribí los nombres en la lista'; return; }
  girando = true;
  try {
    if (modo === 'uno') {
      await animar(todos, todos[azar(todos.length)]);
    } else if (modo === 'sin') {
      const quedan = todos.filter((n) => !lista().salieron.includes(n));
      if (!quedan.length) { res.textContent = '¡Ya salieron todos!'; return; }
      const e = quedan[azar(quedan.length)];
      await animar(quedan, e);
      lista().salieron.push(e); guardar(); pintarSalieron();
    } else {
      armarEquipos(todos);
    }
  } finally { girando = false; }
}

function armarEquipos(todos) {
  const cant = Math.max(1, +$('cantidad').value || 2);
  const k = $('tipo').value === 'por' ? Math.ceil(todos.length / cant) : Math.min(cant, todos.length);
  const grupos = Array.from({ length: k }, () => []);
  mezclar(todos).forEach((n, i) => grupos[i % k].push(n));
  const cont = $('equipos');
  cont.replaceChildren(...grupos.map((g, i) => {
    const d = document.createElement('div'); d.className = 'equipo';
    const h = document.createElement('h3'); h.textContent = `Equipo ${i + 1}`;
    const ol = document.createElement('ol');
    g.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ol.appendChild(li); });
    d.append(h, ol); return d;
  }));
  $('pantallaRes').classList.add('oculto');
  cont.classList.remove('oculto');
}

$('sortear').addEventListener('click', sortear);
$('reponer').addEventListener('click', () => {
  lista().salieron = []; guardar(); pintarSalieron();
  $('pantallaRes').textContent = 'Tocá «Sortear»'; $('pantallaRes').classList.remove('listo');
});
async function pantallaCompleta() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (e) { /* no permitido */ }
}
$('pantalla').addEventListener('click', pantallaCompleta);
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea, select')) return;
  if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); sortear(); }
  else if (e.key === 'f' || e.key === 'F') pantallaCompleta();
});

pintarListas();
