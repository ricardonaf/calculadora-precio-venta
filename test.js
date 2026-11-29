// Pruebas de la lógica de cálculo (extrae el bloque <calculo> de index.html). Uso: node test.js
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const src = html.split('// <calculo>')[1].split('// </calculo>')[0];
const { calcular, redondear } = new Function(src + '; return { calcular, redondear };')();
const near = (a, b, m) => assert(Math.abs(a - b) < 1e-3, `${m}: ${a} != ${b}`);

// margen 25 % sobre costo 1000 sin IVA, IVA 19 %: neto 1333,33 -> 1586,67 -> sube a 1600
let r = calcular({ costo: 1000, costoIncluyeIva: false, iva: 19, metodo: 'margen', valor: 25, paso: 50, dir: 'up' });
near(r.pvpExacto, 1586.6667, 'pvp exacto'); assert.strictEqual(r.pvp, 1600);
assert(r.margenReal > 25 && r.margenReal < 26);
// markup 30 %, costo con IVA 1190 (neto 1000), IVA 19 -> 1300*1.19 = 1547 -> 1550
r = calcular({ costo: 1190, costoIncluyeIva: true, iva: 19, metodo: 'markup', valor: 30, paso: 50, dir: 'up' });
near(r.costoNeto, 1000, 'neto'); assert.strictEqual(r.pvp, 1550); near(r.markupReal, (1550 / 1.19 - 1000) / 10, 'markup real');
// IVA 0 y IVA 5
r = calcular({ costo: 1000, costoIncluyeIva: false, iva: 0, metodo: 'markup', valor: 20, paso: 1, dir: 'near' }); assert.strictEqual(r.pvp, 1200);
r = calcular({ costo: 2000, costoIncluyeIva: false, iva: 5, metodo: 'margen', valor: 20, paso: 100, dir: 'near' }); near(r.pvpExacto, 2625, 'iva5'); assert.strictEqual(r.pvp, 2600);
// redondeos
assert.strictEqual(redondear(1600, 50, 'up'), 1600); assert.strictEqual(redondear(1601, 50, 'up'), 1650);
assert.strictEqual(redondear(1624, 50, 'near'), 1600); assert.strictEqual(redondear(1625, 50, 'near'), 1650);
assert.strictEqual(redondear(1649, 50, 'down'), 1600);
// impoconsumo 8 % + IVA 0: costo 1080 con impoconsumo -> neto 1000; markup 20 % -> 1200 * 1.08 = 1296
r = calcular({ costo: 1080, costoIncluyeIva: false, costoIncluyeIco: true, iva: 0, ico: 8, metodo: 'markup', valor: 20, paso: 1, dir: 'near' });
near(r.costoNeto, 1000, 'neto ico'); assert.strictEqual(r.pvp, 1296); near(r.icoValor, 96, 'ico valor');
// costo sin impoconsumo, precio lo suma: 1000 +20 % = 1200 -> 1296
r = calcular({ costo: 1000, costoIncluyeIva: false, costoIncluyeIco: false, iva: 0, ico: 8, metodo: 'markup', valor: 20, paso: 1, dir: 'near' }); assert.strictEqual(r.pvp, 1296);
// IVA 19 + ico 8, ambos incluidos en el costo 1270 -> neto 1000
r = calcular({ costo: 1270, costoIncluyeIva: true, costoIncluyeIco: true, iva: 19, ico: 8, metodo: 'markup', valor: 0, paso: 1, dir: 'near' }); near(r.costoNeto, 1000, 'neto ambos'); assert.strictEqual(r.pvp, 1270);
// paquete: costo 12000 por 12 unidades -> 1000 por unidad; markup 20 %, IVA 0 -> 1200
r = calcular({ costo: 12000, cantidad: 12, costoIncluyeIva: false, iva: 0, metodo: 'markup', valor: 20, paso: 1, dir: 'near' });
near(r.costoUnidad, 1000, 'costo unidad'); assert.strictEqual(r.pvp, 1200);
// paquete con IVA incluido: 14280 / 12 = 1190 con IVA -> neto 1000 -> 1300*1.19=1547
r = calcular({ costo: 14280, cantidad: 12, costoIncluyeIva: true, iva: 19, metodo: 'markup', valor: 30, paso: 1, dir: 'near' }); near(r.costoNeto, 1000, 'neto paquete'); assert.strictEqual(r.pvp, 1547);
// sin cantidad = 1
r = calcular({ costo: 1000, iva: 0, metodo: 'markup', valor: 20, paso: 1, dir: 'near' }); assert.strictEqual(r.pvp, 1200);
// errores
assert(calcular({ costo: 0, iva: 19, metodo: 'margen', valor: 20, paso: 50, dir: 'up' }).error);
assert(calcular({ costo: 100, iva: 19, metodo: 'margen', valor: 100, paso: 50, dir: 'up' }).error);
assert(calcular({ costo: 100, iva: 19, metodo: 'margen', valor: NaN, paso: 50, dir: 'up' }).error);
console.log('OK: todas las pruebas pasaron');
