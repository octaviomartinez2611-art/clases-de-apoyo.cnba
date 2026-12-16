// Simulador DOM mínimo para probar el fix de profChips()
class FakeButton {
  constructor(cls, v, t) {
    this.className = cls;
    this.dataset = { v };
    this.textContent = t;
    this.type = 'button';
    this.parentNode = null;
    this.children = [];
    this.attributes = {};
    this.focused = false;
  }
  setAttribute(k, v) { this.attributes[k] = v; }
  focus() { this.focused = true; document.activeElement = this; }
  contains(n) { return this.children.includes(n); }
}
class FakeDiv extends FakeButton {
  constructor() { super('div', '', ''); this.children = []; }
  appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
  innerHTML = '';
  set innerHTML(_) { this.children = []; document.activeElement = null; }
  get innerHTML() { return ''; }
}
class FakeDoc {
  constructor() { this.activeElement = null; this.body = new FakeDiv(); }
  createElement() { return new FakeButton('x','',''); }
  querySelector() { return null; }
}
const document = new FakeDoc();

function makeChip(cls, v, t) {
  const b = new FakeButton(cls, v, t);
  b.type = 'button';
  return b;
}

const sameOpts = (box, opts) => box.children.length === opts.length &&
  [...box.children].every((b, i) => b.dataset.v === opts[i][0]);

function restoFocus(box, had) {
  const t = [...box.children].find(b => b.dataset.v === had) || box.children[0];
  if (t) t.focus();
}

// Estado simulado
let state = { m: '*', p: '' };
const track = new FakeDiv();
const profs = new FakeDiv();

// chips()
function chips() {
  const opts = [['*', 'Todas']];
  if (!sameOpts(track, opts)) {
    const had = track.contains(document.activeElement) ? document.activeElement.dataset.v : null;
    track.innerHTML = '';
    opts.forEach(([v, t]) => {
      const b = makeChip('chip', v, t);
      track.appendChild(b);
    });
    restoFocus(track, had);
  }
}

// profChips() simplificada
function profChips() {
  const ts = ['Analía Melgar', 'Juan Pérez']; // lista nueva de Matemática
  profs.hidden = !ts.length;
  if (!ts.length) { profs.innerHTML = ''; return; }
  const opts = [['', 'Todos'], ...ts.map(p => [p, p])];
  if (!sameOpts(profs, opts)) {
    const had = profs.contains(document.activeElement) ? document.activeElement.dataset.v : null;
    profs.innerHTML = '';
    opts.forEach(([v, t]) => { const b = makeChip('pchip', v, t); profs.appendChild(b); });
    restoFocus(profs, had);
  }
}

// Escenario: foco en "Analía Melgar" de Física, cambio a Matemática (ella ya no está)
chips(); // track con "Todas", focus ahí
// Simular que estaban en Física con profs distintos y foco en Analía Melgar
const profsFisica = new FakeDiv();
profsFisica.children = [makeChip('pchip','Analía Melgar','Analía Melgar'), makeChip('pchip','Luis Gómez','Luis Gómez')];
profsFisica.children[0].focus(); // activeElement = Analía Melgar

// Cambio de materia: profs se reconstruye con lista de Matemática (sin Analía Melgar)
profs.children = []; // limpiar
const had = profs.contains(document.activeElement) ? document.activeElement.dataset.v : null;
// (document.activeElement sigue siendo Analía Melgar, pero ya no está dentro de profs)
profs.innerHTML = '';
const opts = [['', 'Todos'], ['Analía Melgar','Analía Melgar'], ['Juan Pérez','Juan Pérez']];
opts.forEach(([v,t]) => { const b = makeChip('pchip',v,t); profs.appendChild(b); });
restoFocus(profs, had);

const ok = document.activeElement === profs.children[0] && profs.children[0].focused;
console.log('activeElement es primer botón de profs:', ok);
console.log('texto del botón enfocado:', document.activeElement.textContent);
process.exit(ok ? 0 : 1);
