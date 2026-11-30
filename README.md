# ROLLY — Gestión de inventario y ventas con MongoDB

Proyecto académico BDY1103 EP3. Modelo documental para catálogo de calzado con variantes embebidas. Base rolly; colecciones productos, ventas, movimientos_inventario, alertas_reposicion y auditoria.

## Scripts
- mongodb/01_create_model.js: colecciones, validadores e índices.
- mongodb/02_seed_data.js: diez modelos con variantes.
- mongodb/03_crud_demo.js: CRUD de producto y venta temporales con aserciones.
- mongodb/04_consultas_y_agregaciones.js: consultas, valorización y alertas.
- mongodb/05_validacion.js: validación funcional de datos.
- docs/EP3_MONGODB.md: documentación del modelo y ejecución.

## Ejecutar
Requiere MongoDB activo y mongosh. Ejecutar desde la raíz:

~~~bash
mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
mongosh "mongodb://localhost:27017/rolly" mongodb/02_seed_data.js
mongosh "mongodb://localhost:27017/rolly" mongodb/03_crud_demo.js
mongosh "mongodb://localhost:27017/rolly" mongodb/04_consultas_y_agregaciones.js
mongosh "mongodb://localhost:27017/rolly" mongodb/05_validacion.js
~~~

No se declaran resultados de ejecución ni benchmarks hasta realizar pruebas reales. MongoDB no impone claves foráneas; las referencias se validan en aplicación. La venta integral con descuento de stock y movimiento requiere transacción multidocumento en replica set o clúster compatible.
