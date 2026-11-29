# ROLLY — Adaptación de SQL a MongoDB para Evaluación Parcial N.º 3

## 1. Introducción y contexto de negocio

ROLLY es una tienda de zapatillas que necesita administrar su catálogo, controlar existencias, registrar ventas, mantener trazabilidad de movimientos, detectar necesidades de reposición y conservar una bitácora de auditoría. La versión anterior del repositorio implementaba este dominio en Oracle Database mediante SQL y PL/SQL.

Esta adaptación incorpora MongoDB como base de datos NoSQL documental. El objetivo de la EP3 es diseñar e implementar un modelo no relacional y demostrar su manipulación mediante operaciones CRUD, tal como solicita la pauta.

### Alcance de esta adaptación

- Modelar productos, ventas, movimientos, alertas y auditoría en MongoDB.
- Aplicar validación de documentos mediante JSON Schema.
- Definir índices para búsquedas habituales.
- Cargar los diez productos de ejemplo del modelo relacional.
- Demostrar Create, Read, Update y Delete con datos de demostración.
- Generar consultas de valorización, inventario por categoría y alertas de reposición.

La entrega no afirma que exista una aplicación web/API conectada a MongoDB: los artefactos incluidos son scripts ejecutables con mongosh y documentación para la demostración académica.

## 2. Datos a procesar e información relevante

| Área | Datos de entrada | Información generada |
|---|---|---|
| Catálogo | SKU, nombre, marca, modelo, talla, color, categoría, precio, stock y mínimo | Inventario disponible y valorización |
| Ventas | Fecha, estado y productos/cantidades/precios | Total de venta e historial de ítems |
| Inventario | Producto, tipo, cantidad y stock antes/después | Historial de entradas, salidas y ajustes |
| Reposición | Stock actual, stock mínimo y precio | Cantidad sugerida, inversión y urgencia |
| Auditoría | Colección, operación, usuario, fecha y detalle | Trazabilidad de cambios |

### Reglas de negocio conservadas

- Precio de producto: CLP $15.000 a $32.000.
- Stock: 10 a 100 unidades.
- Talla: 20 a 50.
- Stock mínimo: 10 a 30 unidades.
- Estados de venta: ABIERTA, CERRADA o ANULADA.
- Movimientos: ENTRADA, SALIDA o AJUSTE.
- Alerta de reposición: productos con stock igual o inferior a 20; el objetivo de reposición es dos veces el stock mínimo.
- Urgencia ALTA para stock igual o inferior a 15; MEDIA para el resto de los productos bajo el umbral.

## 3. Bases relacionales y no relacionales

### Modelo relacional

Una base relacional organiza la información en tablas con filas y columnas. Las relaciones se representan mediante claves primarias y foráneas, y las consultas suelen combinar tablas mediante JOIN. Es apropiada cuando se necesitan relaciones estrictas, integridad referencial y transacciones complejas entre múltiples entidades.

**Ventajas:** integridad referencial, esquema estructurado, SQL estandarizado y transacciones ACID maduras.  
**Desventajas:** cambios de esquema pueden requerir migraciones; las consultas que reconstruyen agregados relacionados pueden necesitar varios JOIN.

### Modelo no relacional documental

MongoDB almacena documentos BSON agrupados en colecciones. Los documentos de una colección pueden tener estructura flexible, con validadores opcionales para imponer reglas. Los datos relacionados que se consultan juntos pueden embebirse en un mismo documento; los datos con crecimiento independiente pueden mantenerse en colecciones separadas y relacionarse por ObjectId.

**Ventajas:** estructura flexible, documentos cercanos al dominio, embebido de datos consultados juntos y escalabilidad horizontal.  
**Desventajas:** la integridad referencial entre colecciones no se impone automáticamente; la duplicación exige definir una estrategia de actualización; el diseño incorrecto puede producir documentos grandes o inconsistencias.

### Comparación y aplicabilidad

| Criterio | Relacional (Oracle) | Documental (MongoDB) |
|---|---|---|
| Unidad principal | Fila en tabla | Documento BSON |
| Relaciones | PK/FK y JOIN | Embebidos o referencias |
| Esquema | Definido por tablas | Flexible, con validación opcional |
| Consultas | SQL | MQL y agregaciones |
| Consistencia | Transacciones ACID | Atomicidad por documento y transacciones multidocumento en despliegues compatibles |
| Uso típico | ERP, contabilidad, banca | Catálogos, perfiles, contenido, eventos y aplicaciones con datos variables |

Para ROLLY, MongoDB resulta conveniente porque una venta contiene un conjunto de líneas que normalmente se consulta junto con la cabecera. Por ello, los ítems se embeben en el documento de venta. El historial de movimientos y la auditoría crecen independientemente, por lo que se conservan en colecciones separadas. Los productos se referencian mediante ObjectId desde ventas, movimientos y alertas; en las líneas de venta también se guarda una copia de SKU, nombre y precio como fotografía histórica de la operación.

No se sostiene que MongoDB sea siempre superior a Oracle: si el requisito principal fuera integridad referencial estricta y transacciones complejas entre muchas entidades, el modelo relacional seguiría siendo una alternativa adecuada.

## 4. Tipos de modelos NoSQL y elección

- **Clave-valor:** pares clave/valor; útil para caché y sesiones.
- **Documental:** documentos JSON/BSON; útil para catálogos y agregados de negocio.
- **Columnar o familias de columnas:** datos distribuidos por familias; útil para grandes volúmenes analíticos.
- **Grafos:** nodos y aristas; útil para redes y relaciones complejas.

Se elige el modelo documental de MongoDB porque los atributos del catálogo pueden evolucionar y una venta se representa naturalmente como un documento con ítems embebidos.

## 5. Modelo MongoDB implementado

Base de datos: `rolly`.

| Colección | Contenido | Estrategia |
|---|---|---|
| `productos` | Catálogo, precio, talla y stock | Documento independiente |
| `ventas` | Cabecera y arreglo `items` | Ítems embebidos; referencia al producto |
| `movimientos_inventario` | Entradas, salidas y ajustes | Colección independiente con `productoId` |
| `alertas_reposicion` | Stock detectado, sugerencia, inversión y urgencia | Colección independiente |
| `auditoria` | Operación, usuario, fecha y detalle | Colección independiente |

### Ejemplo de documento de producto

```javascript
{
  _id: ObjectId("..."),
  sku: "ROLLY-001",
  nombre: "Zapatilla urbana clásica",
  marca: "Rolly",
  modelo: "Urban One",
  talla: 40,
  color: "Blanco",
  categoria: "Urbana",
  precio: 19990,
  stock: 35,
  stockMinimo: 10,
  activo: true,
  createdAt: ISODate("...")
}
```

### Ejemplo de venta con ítems embebidos

```javascript
{
  numero: "V-0001",
  fecha: ISODate("..."),
  estado: "CERRADA",
  items: [{
    productoId: ObjectId("..."),
    sku: "ROLLY-001",
    nombre: "Zapatilla urbana clásica",
    cantidad: 2,
    precioUnitario: 19990,
    subtotal: 39980
  }],
  total: 39980
}
```

Los validadores JSON Schema establecen campos obligatorios, tipos, rangos de precio/stock/talla y valores permitidos para estados, movimientos y urgencias. Se crean índices únicos para SKU y número de venta, y compuestos para búsquedas de categoría/stock e historial por producto/fecha.

## 6. Manipulación CRUD

Los scripts se ejecutan en orden:

1. `mongodb/01_create_model.js`: crea o actualiza colecciones, validadores e índices; no elimina datos.
2. `mongodb/02_seed_data.js`: inserta/actualiza diez productos mediante upsert por SKU; puede repetirse.
3. `mongodb/03_crud_demo.js`: demuestra Create, Read, Update y Delete sobre un producto temporal `DEMO-CRUD-001`; elimina solo ese documento temporal.
4. `mongodb/04_consultas_y_agregaciones.js`: calcula valorización, genera alertas y agrupa inventario por categoría.

### Ejemplos CRUD

**Create**
```javascript
db.productos.insertOne({
  sku: "ROLLY-011", nombre: "Zapatilla de prueba", marca: "Rolly",
  modelo: "Demo", talla: 40, color: "Negro", categoria: "Urbana",
  precio: 18000, stock: 20, stockMinimo: 10, activo: true,
  createdAt: new Date()
});
```

**Read**
```javascript
db.productos.find({ categoria: "Urbana", stock: { $lte: 20 } });
```

**Update**
```javascript
db.productos.updateOne(
  { sku: "ROLLY-011" },
  { $set: { precio: 19000, color: "Azul" } }
);
```

**Delete**
```javascript
db.productos.deleteOne({ sku: "ROLLY-011" });
```

### Información generada

La agregación de valorización calcula la suma de stock por precio. La generación de alertas busca productos activos con stock <= 20, calcula cuánto falta para llegar a dos veces el stock mínimo y multiplica esa cantidad por el precio. La urgencia es ALTA cuando el stock es <= 15 y MEDIA en los demás casos bajo umbral.

### Desafíos y decisiones

- **Relaciones:** MongoDB no aplica claves foráneas; los scripts conservan ObjectId como referencias y deben validar que el producto exista al registrar ventas o movimientos.
- **Duplicación en ventas:** SKU, nombre y precio se copian dentro del ítem para conservar el dato histórico aunque cambie el catálogo.
- **Validación:** JSON Schema valida la forma y rangos del documento, pero no reemplaza reglas que dependen de otras colecciones.
- **Atomicidad:** una actualización de un documento es atómica. Para descontar stock y registrar venta/movimiento como una sola unidad se debe implementar una transacción en un replica set o clúster compatible; esa integración transaccional no se declara implementada por estos scripts.
- **Auditoría:** la colección está modelada, pero la escritura automática de auditoría desde una aplicación no está conectada en esta entrega; los eventos deben insertarse explícitamente desde el flujo que realice la operación.

## 7. Conclusión e impacto

La adaptación conserva el dominio de ROLLY y lo representa mediante documentos. MongoDB permite almacenar la venta con sus líneas embebidas y mantener por separado el catálogo, movimientos, alertas y auditoría. Los validadores protegen reglas básicas, los índices apoyan consultas frecuentes y las agregaciones generan indicadores útiles para inventario y reposición.

El impacto esperado es facilitar la consulta del catálogo, conocer la valorización de bodega y anticipar reposiciones. Como mejoras futuras se recomienda integrar una API, transacciones para ventas y stock, auditoría automática, autenticación/autorización, pruebas automatizadas y despliegue administrado.

## 8. Anexos y ejecución

### Requisitos

- MongoDB Community Server o MongoDB Atlas.
- MongoDB Shell (`mongosh`).
- Acceso a una base de datos llamada `rolly`.

### Ejecución local

Desde la raíz del repositorio, con MongoDB local activo:

```bash
mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
mongosh "mongodb://localhost:27017/rolly" mongodb/02_seed_data.js
mongosh "mongodb://localhost:27017/rolly" mongodb/03_crud_demo.js
mongosh "mongodb://localhost:27017/rolly" mongodb/04_consultas_y_agregaciones.js
```

En MongoDB Atlas, reemplazar la URI local por la cadena de conexión entregada por Atlas, sin publicar credenciales en Git.

### Verificación manual

```javascript
db.getCollectionNames()
db.productos.countDocuments()
db.productos.find().pretty()
db.alertas_reposicion.find().pretty()
db.productos.aggregate([
  { $group: { _id: null, valorizacion: { $sum: { $multiply: ["$stock", "$precio"] } } } }
])
```

Los resultados efectivos deben capturarse desde la instancia MongoDB utilizada para la presentación. La creación de los archivos en GitHub no ejecuta los scripts ni constituye evidencia de resultados reales.

## 9. Guion de presentación ejecutiva

La presentación debe cubrir los criterios de la situación evaluativa 2: problema y contexto, datos e información, diferencias SQL/NoSQL, justificación del modelo, demostración CRUD y conclusión.

1. **Problema ROLLY:** catálogo y control de stock; riesgo de quiebres y falta de trazabilidad.
2. **Datos del negocio:** productos, ventas, movimientos, alertas y auditoría.
3. **SQL vs NoSQL:** tablas/relaciones frente a documentos/colecciones; ventajas y límites.
4. **Modelo MongoDB:** mostrar las cinco colecciones y explicar por qué los ítems de venta se embeben.
5. **CRUD en vivo:** ejecutar script y mostrar CREATE, READ, UPDATE y DELETE.
6. **Consultas e impacto:** valorización de inventario y alertas de reposición.
7. **Conclusión y mejoras:** beneficios, límites y siguientes pasos.

La pauta asigna 40% de la evaluación a la entrega de encargo y 60% a la presentación. En la rúbrica, los indicadores IE3.1.1, IE3.2.1 e IE3.3.1 corresponden al informe (10%, 15%, 15%); IE3.1.2, IE3.2.2 e IE3.3.2 corresponden a la presentación (20%, 20%, 20%). La demostración debe ejecutarse y explicarse, no limitarse a mostrar código.
