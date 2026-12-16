// Simulador DOM mínimo para reproducir el bug del foco en profChips()
class FakeButton {
  constructor(cls,v,t){
    this.className=cls; this.dataset={v}; this.textContent=t; this.type='button';
    this.parentNode=null; this.children=[]; this.attributes={};
    this.focused=false;
    this.onclick=null;
  }
  setAttribute(k,v){this.attributes[k]=v;}
  focus(){ this.focused=true; FakeDoc.activeElement=this; }
  blur(){ this.focused=false; if(FakeDoc.activeElement===this) FakeDoc.activeElement=FakeDoc.body; }
  contains(el){ return el===this; }
}

class FakeDiv {
  constructor(id){
    this.id=id; this.children=[]; this.innerHTML=''; this.hidden=false;
    this.textContent=''; this.attributes={}; this.role=null; this.ariaLabel=null;
    this.focused=false;
    this.contains=function(el){ return this.children.includes(el); };
    this.appendChild=function(el){ this.children.push(el); el.parentNode=this; return el; };
    this.focus=function(){ this.focused=true; FakeDoc.activeElement=this; };
  }
}

class FakeDoc {
  constructor(){
    this.body=new FakeDiv('body');
    this.activeElement=this.body;
    this.els={};
  }
  getElementById(id){ return this.els[id] || null; }
  createElement(tag){
    if(tag==='button') return new FakeButton();
    return new FakeDiv();
  }
}

const doc=new FakeDoc();
global.document=doc;
global.Element=FakeDiv;

// inyectar el script de index.html (líneas 96 en adelante) con los DATA
const fs=require('fs');
let html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
// quitar la línea que modifica el DOM real (vencida footer) y la que usa document.getElementById al final? las dejamos, usan doc.
// Definir DATA, DAYS, MATS, NOTES, etc. ya vienen del script.

// Ejecutar el script en este contexto
eval(script);

// Ahora simular: foco en un profesor de Castellano y Literatura, luego cambiar a Matemática
state.m='Castellano y Literatura';
chips(); render();

// poner foco en "Analía Melgar" (existe en Castellano)
const profs=doc.getElementById('profs');
let analia=null;
for(const b of profs.children){ if(b.textContent==='Analía Melgar'){analia=b;break;} }
console.log('antes:', doc.activeElement===analia ? 'foco en Analía Melgar' : 'OTRO: '+doc.activeElement.id||doc.activeElement.textContent);
analia.focus();

// Cambiar a Matemática (como hace onclick del chip de materia)
state.m='Matemática'; state.p='';
chips(); render();

console.log('despues de cambiar a Matemática:', doc.activeElement.id||doc.activeElement.textContent, '| focused=', doc.activeElement.focused);
console.log('BUG? activeElement es body:', doc.activeElement===doc.body);
