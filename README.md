# Calculadora de precio de venta — El Agrado

Una sola página HTML, sin servidor. Funciona en celular y iPad.

- **Sin catálogo:** abrir `index.html`.
- **Con buscador del catálogo Siigo:** `node build-catalogo.js` (lee en solo lectura `../siigo-facturas/catalogo-siigo-nov.json`) genera `dist/calculadora-con-catalogo.html`. Ese archivo trae datos del cliente: no se sube a Git; compartirlo solo con quien corresponda.
- **Catálogo en la página publicada:** `catalogo-datos.js` (lo genera el mismo script) lo carga `index.html`. Está publicado sin protección por decisión de Ricardo; regenerarlo y volver a subirlo cuando cambie el catálogo de Siigo.
- **Pruebas:** `node test.js`.

Cálculo: costo neto (quita el IVA si el costo lo incluye) → precio sin IVA por margen sobre precio (`costo/(1−m)`) o markup (`costo×(1+k)`) → se suma IVA (19/5/0 %) → se redondea (1/50/100/500/1000; arriba, cercano o abajo). Muestra margen y markup reales tras el redondeo.

No incluye (v1): flete, empaque, comisiones, retenciones.
