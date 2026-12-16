// Genera la lista estatica que queda dentro de #out: se ve aunque el JS no corra.
const fs = require('fs');
const p = 'index.html';
let html = fs.readFileSync(p, 'utf8');

const m = html.match(/const DATA=(\[[\s\S]*?\]);\r?\n/);
if (!m) throw new Error('no encontre DATA');
const DATA = JSON.parse(m[1]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const MATS = [...new Set(DATA.map(r => r.m))];

function rowHTML(r) {
  const who = r.p ? esc(r.p) : '<span style="color:var(--muted)">Docente sin indicar</span>';
  const yrs = r.a && r.a !== 'Todos' && r.a !== 'Sin precisar'
    ? (/^\d+º año$/.test(r.a) ? 'Año: ' + esc(r.a.replace(' año', '')) : 'Años: ' + esc(r.a))
    : (r.a === 'Todos' ? 'Todos los años' : '');
  const bits = [];
  if (yrs) bits.push(yrs);
  if (r.o) bits.push(esc(r.o));
  if (r.u) bits.push('<a href="' + esc(r.u) + '" target="_blank" rel="noopener">Aula virtual</a>');
  return '<div class="row"><div class="time">' + esc(r.h) + '</div><div class="info">' +
    '<span class="line1">' + who + '</span>' +
    '<span class="sub">' + esc(r.l) + '</span>' +
    (bits.length ? '<span class="sub">' + bits.join(' · ') + '</span>' : '') + '</div></div>';
}

const parts = [];
parts.push('<div class="empty" id="sinjs"><span><strong>Lista completa, sin filtros.</strong> Si tu navegador no ejecuta el script (o tarda en cargar), acá tenés igual todos los días, horarios y aulas. Para filtrar por materia y profesor, recargá la página o probá con otro navegador.</span></div>');

for (const mat of MATS) {
  const rs = DATA.filter(r => r.m === mat);
  const secs = DAYS.map(d => {
    const day = rs.filter(r => r.d === d).sort((a, b) => a.h.localeCompare(b.h));
    if (!day.length) return '';
    return '<div class="dayname">' + d + '</div>' + day.map(rowHTML).join('');
  }).join('');
  parts.push('<section class="day"><div class="mat" style="font-size:15px">' + esc(mat) + '</div>' + secs + '</section>');
}
const fallback = parts.join('\n      ');

const outRe = /(<div id="out" aria-live="polite" style="display:flex;flex-direction:column;gap:8px">)\s*(<\/div>)/;
if (!outRe.test(html)) throw new Error('no encontre el div #out vacio');
html = html.replace(outRe, (_, a, b) => a + '\n      ' + fallback + '\n    ' + b);

// sin JS no sirven los chips: que no queden dos huecos vacios
if (!/<noscript><style>/.test(html)) {
  html = html.replace('</style>\n</head>', '</style>\n<noscript><style>#track,#profs{display:none}</style></noscript>\n</head>');
}

// la fuente de Google no tiene que bloquear el dibujado de la pagina en redes lentas
const fontLink = '<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&display=swap" rel="stylesheet">';
if (html.includes(fontLink)) {
  html = html.replace(fontLink,
    '<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&display=swap" rel="stylesheet" media="print" onload="this.media=\'all\'">\n<noscript><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&display=swap" rel="stylesheet"></noscript>');
}

fs.writeFileSync(p, html);
console.log('filas en DATA:', DATA.length, '| .row en el html:', (html.match(/class="row"/g) || []).length, '| materias:', MATS.length);
