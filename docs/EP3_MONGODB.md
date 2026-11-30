# ROLLY — Modelo documental MongoDB para EP3

## 1. Contexto del negocio
ROLLY administra modelos de zapatillas con variantes por talla y color, cada una con stock y stock mínimo. Vendedores consultan disponibilidad exacta; bodega necesita valorización y alertas. En el modelo Oracle, producto, marca, categoría, variante y stock se distribuían en tablas relacionadas; recuperar la ficha completa podía requerir JOIN.

## 2. Justificación de MongoDB
Se selecciona MongoDB porque el patrón de acceso del catálogo requiere el modelo y sus variantes juntos. Un documento por modelo contiene atributos, precio y arreglo de variantes. Esto simplifica la lectura consolidada, la consulta por talla/color y la evolución de atributos. No implica superioridad universal ni rendimiento medido.

## 3. Relacional y NoSQL
- **Relacional (Oracle):** tablas, claves primarias/foráneas, SQL, JOIN, restricciones y transacciones ACID. Ventajas: integridad referencial y relaciones complejas. Desventajas en este caso: reconstrucción de la ficha mediante varias uniones.
- **Documental (MongoDB):** documentos BSON y arreglos; apropiado para catálogos y atributos variables.
- **Clave-valor (Redis):** caché, sesiones y acceso directo por clave.
- **Columnas anchas (Cassandra/HBase):** telemetría y eventos distribuidos.
- **Grafos (Neo4j):** redes, rutas, recomendaciones y relaciones complejas.

## 4. Modelo de datos
Base: `rolly`. Colecciones:
- `productos`: un documento por modelo; arreglo `variantes` con talla, color, stock y stock mínimo.
- `ventas`: cabecera y arreglo `items`; cada ítem conserva SKU, nombre, talla, color y precio unitario histórico.
- `movimientos_inventario`: entradas, salidas y ajustes por variante.
- `alertas_reposicion`: alertas por modelo/talla/color.
- `auditoria`: estructura para eventos; la captura automática debe integrarse en la aplicación.

### Diagrama lógico
~~~mermaid
erDiagram
  PRODUCTOS ||--o{ VENTAS : "referencia logica"
  PRODUCTOS ||--o{ MOVIMIENTOS_INVENTARIO : "productoId"
  PRODUCTOS ||--o{ ALERTAS_REPOSICION : "productoId"
  PRODUCTOS { ObjectId _id string sku string nombre number precio array variantes }
  VENTAS { string numero date fecha array items number total }
  MOVIMIENTOS_INVENTARIO { ObjectId productoId string talla string color string tipo }
  ALERTAS_REPOSICION { ObjectId productoId string talla string color number stockDetectado }
  AUDITORIA { string coleccion string operacion date fecha }
~~~
Las referencias son lógicas, no claves foráneas impuestas por MongoDB. Los ítems de venta se embeben como snapshot histórico.

## 5. Reglas de negocio
- Precio CLP $15.000–$32.000; talla 20–50.
- Stock 0–100; stock mínimo 10–30.
- Alerta si stock <= 20; urgencia ALTA si <= 15.
- Reposición sugerida: max(0, 2 × stock mínimo − stock actual).
- Estados de venta: ABIERTA, CERRADA, ANULADA; movimientos: ENTRADA, SALIDA, AJUSTE.

JSON Schema valida tipos y rangos por documento. La unicidad talla/color dentro del arreglo y las referencias entre colecciones requieren lógica de aplicación.

## 6. Ejecución
Requisitos: MongoDB activo y `mongosh` instalado. Desde la raíz del repositorio:
~~~bash
mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
mongosh "mongodb://localhost:27017/rolly" mongodb/02_seed_data.js
mongosh "mongodb://localhost:27017/rolly" mongodb/03_crud_demo.js
mongosh "mongodb://localhost:27017/rolly" mongodb/04_consultas_y_agregaciones.js
mongosh "mongodb://localhost:27017/rolly" mongodb/05_validacion.js
~~~

| Archivo | Función |
|---|---|
| `01_create_model.js` | Colecciones, validadores e índices |
| `02_seed_data.js` | Diez modelos con variantes; upsert por SKU |
| `03_crud_demo.js` | CRUD de producto y venta temporal con aserciones |
| `04_consultas_y_agregaciones.js` | Catálogo, disponibilidad, valorización y alertas |
| `05_validacion.js` | Comprobación de colecciones, modelos, variantes y rangos |

## 7. Evidencias requeridas
Después de ejecutar, capturar: colecciones creadas; conteo de modelos y variantes; CREATE, READ, UPDATE y DELETE; valorización y alertas; mensaje `VALIDACIÓN OK`. Los scripts se han preparado, pero no se declara ejecución real en MongoDB. Agregar capturas reales después de correrlos. No se presentan benchmarks.

## 8. Limitaciones y trabajo futuro
MongoDB no aplica claves foráneas. Venta + descuento de stock + movimiento requiere transacción multidocumento en replica set o clúster compatible. Auditoría está modelada, pero la escritura automática no está integrada. Trabajo futuro: API, servicios transaccionales, auditoría y pruebas de carga comparativas.

## 9. Guion de defensa
1. Problema: JOIN para reconstruir producto, variante y stock.
2. Decisión: documento por modelo con variantes embebidas.
3. Consulta: `$elemMatch` y `arrayFilters`.
4. Analítica: `$unwind` y `$group`.
5. Límites: referencias lógicas, snapshots y transacciones multidocumento.
