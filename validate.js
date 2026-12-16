#!/usr/bin/env node
// Valida data.json: sintaxis JSON, campos requeridos, valores esperados.
const fs = require('fs');

const REQUIRED = ['materia', 'años', 'dia', 'horario', 'lugar', 'profesor', 'observaciones', 'aulaVirtual'];
const DIAS_VALIDOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

function main() {
  let errors = 0;
  let warnings = 0;

  // 1. Leer y parsear JSON
  let data;
  try {
    const raw = fs.readFileSync('data.json', 'utf8');
    data = JSON.parse(raw);
  } catch (e) {
    console.error('❌ JSON inválido:', e.message);
    process.exit(1);
  }

  if (!Array.isArray(data)) {
    console.error('❌ data.json debe ser un array');
    process.exit(1);
  }

  console.log(`📄 ${data.length} registros`);

  // 2. Validar cada registro
  data.forEach((r, i) => {
    const prefix = `  [${i}]`;

    // Campos requeridos
    REQUIRED.forEach(k => {
      if (!(k in r)) {
        console.error(`${prefix} ❌ Falta campo: ${k}`);
        errors++;
      }
    });

    // Día válido
    if (r.dia && !DIAS_VALIDOS.includes(r.dia)) {
      console.error(`${prefix} ❌ Día inválido: "${r.dia}" (esperado: ${DIAS_VALIDOS.join(', ')})`);
      errors++;
    }

    // Horario con formato básico
    if (r.horario && !/^\d{1,2}:\d{2}\s*a\s*\d{1,2}:\d{2}$/.test(r.horario)) {
      console.warn(`${prefix} ⚠️ Horario formato inusual: "${r.horario}"`);
      warnings++;
    }

    // Lugar no vacío
    if (!r.lugar || !r.lugar.trim()) {
      console.warn(`${prefix} ⚠️ Lugar vacío`);
      warnings++;
    }

    // Materia no vacía
    if (!r.materia || !r.materia.trim()) {
      console.error(`${prefix} ❌ Materia vacía`);
      errors++;
    }
  });

  // 3. Duplicados exactos
  const seen = new Set();
  data.forEach((r, i) => {
    const key = JSON.stringify(r);
    if (seen.has(key)) {
      console.warn(`  [${i}] ⚠️ Registro duplicado exacto`);
      warnings++;
    }
    seen.add(key);
  });

  // Resumen
  console.log('');
  if (errors === 0 && warnings === 0) {
    console.log('✅ Todo OK');
    process.exit(0);
  }
  if (errors > 0) console.log(`❌ ${errors} error(es)`);
  if (warnings > 0) console.log(`⚠️ ${warnings} aviso(s)`);
  process.exit(errors > 0 ? 1 : 0);
}

main();