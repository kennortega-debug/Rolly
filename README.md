# 👟 ROLLY — Gestión de inventario y ventas con MongoDB

Proyecto académico de una tienda de zapatillas. Se conservan los scripts Oracle SQL/PLSQL de la evaluación anterior y se incorpora en feature/ep3-mongodb un modelo documental para EP3.

## Contexto de negocio y justificación NoSQL

En ROLLY, un mismo modelo de zapatilla se vende en diferentes tallas y colores, cada combinación con sus propias existencias. En el modelo relacional, reconstruir la ficha completa y consultar disponibilidad puede requerir JOIN entre producto, variante y stock.

La adaptación MongoDB representa cada modelo como un documento y agrupa sus variantes en el arreglo variantes. Así, una lectura recupera la ficha, los colores, las tallas y el stock de cada combinación. También se facilita la incorporación de atributos específicos de nuevas líneas de calzado. No se afirma una mejora de rendimiento medida: la justificación es la adecuación del modelo documental al patrón de acceso del catálogo.

## Tecnología EP3

- MongoDB (documentos BSON) y mongosh.
- Base de datos: rolly.
- Colecciones: productos, ventas, movimientos_inventario, alertas_reposicion, auditoria.

## Modelo de catálogo

~~~javascript
{
  sku: "ROLLY-001",
  nombre: "Zapatilla urbana clásica",
  marca: "Rolly",
  modelo: "Urban One",
  categoria: "Urbana",
  precio: 19990,
  atributos: { material: "Sintético", tipoSuela: "Goma" },
  variantes: [
    { talla: 39, color: "Blanco", stock: 20, stockMinimo: 10 },
    { talla: 40, color: "Blanco", stock: 35, stockMinimo: 10 },
    { talla: 41, color: "Negro", stock: 18, stockMinimo: 10 }
  ]
}
~~~

El SKU identifica el modelo; talla y color identifican cada variante. Ventas conserva los ítems embebidos con precio histórico. Movimientos y alertas registran el producto y la variante correspondiente.

## Estructura

| Ruta | Descripción |
|---|---|
| 01_tablas_rolly.sql, 02_bloque_plsql.sql, 03_objetos_plsql_ev2.sql | Implementación Oracle anterior, conservada como antecedente. |
| mongodb/01_create_model.js | Colecciones, validadores JSON Schema e índices. |
| mongodb/02_seed_data.js | Diez modelos con variantes embebidas; upsert repetible por SKU. |
| mongodb/03_crud_demo.js | CRUD y actualización de una variante con arrayFilters. |
| mongodb/04_consultas_y_agregaciones.js | Catálogo, disponibilidad, valorización, alertas por variante y resumen por categoría. |
| docs/EP3_MONGODB.md | Justificación, comparación SQL/NoSQL, modelo, ejecución, limitaciones y guion de defensa. |

## Ejecución local

Requisitos: MongoDB activo y mongosh instalado.

~~~bash
mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
mongosh "mongodb://localhost:27017/rolly" mongodb/02_seed_data.js
mongosh "mongodb://localhost:27017/rolly" mongodb/03_crud_demo.js
mongosh "mongodb://localhost:27017/rolly" mongodb/04_consultas_y_agregaciones.js
~~~

Los scripts de modelo y carga inicial son repetibles y no eliminan el catálogo. CRUD crea y elimina solo el documento temporal DEMO-CRUD-001. Las alertas se regeneran en la colección de alertas para reflejar el estado actual del inventario.

## Reglas principales

- Precio por modelo: CLP $15.000–$32.000.
- Talla: 20–50.
- Stock por variante: 0–100; se admite cero para variantes agotadas.
- Stock mínimo: 10–30.
- Alerta de reposición: stock <= 20; objetivo: dos veces el stock mínimo.
- Urgencia ALTA si stock <= 15; MEDIA para el resto bajo el umbral.

## Alcance y limitaciones

No se incorpora todavía una API ni una interfaz de usuario. MongoDB no impone claves foráneas entre colecciones; la aplicación debe validar las referencias. La operación transaccional que descuente stock y registre venta y movimiento requiere un replica set o clúster compatible. La auditoría está modelada, pero su captura automática debe integrarse en la lógica de aplicación.

Los scripts no se han ejecutado contra una instancia MongoDB en esta adaptación; deben correrse localmente o en Atlas y capturarse sus resultados para la demostración.
