# 👟 ROLLY — Gestión de inventario y ventas con MongoDB

Proyecto académico de una tienda de zapatillas. El repositorio conserva los scripts Oracle SQL/PLSQL de la evaluación anterior y añade una implementación documental MongoDB para la Evaluación Parcial N.º 3 (EP3).

## Tecnología EP3

- **Base NoSQL:** MongoDB (modelo documental BSON).
- **Shell:** mongosh.
- **Base de datos:** `rolly`.
- **Colecciones:** `productos`, `ventas`, `movimientos_inventario`, `alertas_reposicion`, `auditoria`.

## Contexto y reglas de negocio

ROLLY administra un catálogo de zapatillas, existencias, ventas, movimientos de inventario, reposición y auditoría. Se conservan estas reglas: precio entre CLP $15.000 y $32.000; stock entre 10 y 100; talla entre 20 y 50; stock mínimo entre 10 y 30. Las alertas consideran stock <= 20 y urgencia alta cuando stock <= 15.

## Estructura

| Ruta | Descripción |
|---|---|
| `01_tablas_rolly.sql`, `02_bloque_plsql.sql`, `03_objetos_plsql_ev2.sql` | Implementación Oracle de la evaluación anterior; se mantienen como antecedente SQL. |
| `mongodb/01_create_model.js` | Crea/actualiza colecciones, validadores JSON Schema e índices. |
| `mongodb/02_seed_data.js` | Carga los diez productos iniciales de forma repetible (upsert). |
| `mongodb/03_crud_demo.js` | Demuestra Create, Read, Update y Delete con un documento temporal. |
| `mongodb/04_consultas_y_agregaciones.js` | Valorización, alertas de reposición y resumen por categoría. |
| `docs/EP3_MONGODB.md` | Informe: contexto, comparación SQL/NoSQL, modelo, CRUD, desafíos, conclusión, anexos y guion de presentación. |

## Ejecución MongoDB

Requisitos: MongoDB activo y `mongosh` instalado.

```bash
mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
mongosh "mongodb://localhost:27017/rolly" mongodb/02_seed_data.js
mongosh "mongodb://localhost:27017/rolly" mongodb/03_crud_demo.js
mongosh "mongodb://localhost:27017/rolly" mongodb/04_consultas_y_agregaciones.js
```

Los scripts de modelo y carga inicial son repetibles y no eliminan el catálogo. La demostración CRUD elimina solamente el documento temporal `DEMO-CRUD-001`. No se requiere ejecutar los scripts Oracle para la EP3.

## Decisiones de modelado

- Los ítems de cada venta se embeben en `ventas.items` porque se consultan junto a la cabecera y deben conservar nombre/precio histórico.
- Movimientos, alertas y auditoría se separan porque tienen ciclo de vida e historial propios.
- Se utilizan ObjectId como referencias; MongoDB no impone claves foráneas automáticamente.
- Los validadores JSON Schema controlan tipos y rangos; las reglas que involucran varias colecciones deben verificarse en la lógica de aplicación.

## Alcance y limitaciones

Esta rama agrega el modelo, datos de ejemplo, CRUD, agregaciones y documentación para la EP3. No incorpora todavía una API ni una interfaz de usuario. La venta transaccional con descuento de stock y registro simultáneo de movimiento requiere implementar transacciones en un replica set o clúster compatible. La auditoría está modelada como colección, pero su captura automática debe integrarse en la lógica de aplicación.

Para el detalle de la pauta, ejemplos y guion, revisar [docs/EP3_MONGODB.md](docs/EP3_MONGODB.md).
