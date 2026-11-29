// Genera dist/calculadora-con-catalogo.html (index.html + catálogo de Siigo incrustado).
// SOLO LEE ../siigo-facturas/catalogo-siigo-nov.json (o el que indiques como argumento). No modifica nada allí.
// catalogo-datos.js (junto a index.html) es el catálogo que carga la página publicada (publicado sin protección por decisión de Ricardo, 2026-11-28).
// dist/ es la variante de un solo archivo y no se sube a Git.
const fs = require('fs'), path = require('path');
const origen = process.argv[2] || path.join(__dirname, '..', 'siigo-facturas', 'catalogo-siigo-nov.json');
const cat = JSON.parse(fs.readFileSync(origen, 'utf8').replace(/^﻿/, ''));
const filas = cat.filter((p) => p.active && p.type === 'Product').map((p) => {
  const iva = ((p.taxes || []).find((t) => t.type === 'IVA') || {}).percentage || 0;
  const pl = p.prices && p.prices[0] && p.prices[0].price_list && p.prices[0].price_list[0];
  return [p.code, p.name, Number(iva), pl ? pl.value : 0];
});
fs.writeFileSync(path.join(__dirname, 'catalogo-datos.js'), 'window.CATALOGO=' + JSON.stringify(filas) + ';\n');
const marca = '<script>\n// <calculo>';
const base = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
if (!base.includes(marca)) throw new Error('No se encontró el marcador en index.html');
const logo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'logo.jpg')).toString('base64');
const html = base.replace('src="logo.jpg"', 'src="' + logo + '"').replace(marca, '<script>window.CATALOGO=' + JSON.stringify(filas) + ';</script>\n' + marca);
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'calculadora-con-catalogo.html'), html);
console.log('Productos incluidos:', filas.length, '-> dist/calculadora-con-catalogo.html');
