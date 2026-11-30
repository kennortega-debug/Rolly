# ROLLY — Modelo documental MongoDB para EP3

## 1. Contexto del negocio

ROLLY es una tienda de calzado que administra modelos de zapatillas y sus variantes comerciales. Un mismo modelo puede ofrecerse en distintas tallas (20–50), colores y cantidades disponibles. Para vender correctamente, el personal necesita consultar la ficha del modelo y conocer la disponibilidad de una combinación talla/color; bodega necesita valorizar el inventario y detectar faltantes por variante.

La versión anterior utilizaba Oracle Database y un modelo relacional. En ese diseño, los datos del modelo, marca, categoría, variantes y existencias se representan mediante tablas relacionadas. Al reconstruir la ficha completa o consultar variantes disponibles, la aplicación debe combinar esas entidades mediante JOIN.

## 2. Motivo del cambio a MongoDB

La migración se justifica por el patrón de acceso del catálogo ROLLY: la ficha del modelo y sus variantes normalmente se necesitan juntas. En MongoDB se almacena un documento por modelo de zapatilla y un arreglo variantes con cada combinación de talla, color, stock y stock mínimo.

Esto permite recuperar la ficha completa con una lectura del documento, sin reconstruirla mediante JOIN entre tablas. También permite consultar una combinación exacta mediante operadores de arreglos como $elemMatch y actualizar el stock de una variante mediante arrayFilters.

La decisión no implica que MongoDB sea universalmente más rápido o superior a Oracle. La ventaja esperada se refiere a simplificar el patrón de lectura y actualización del catálogo de ROLLY. No se ha realizado un benchmark de rendimiento.

### Beneficios para el negocio

1. **Consulta consolidada del catálogo:** una lectura de producto devuelve atributos, precio y todas sus variantes.
2. **Consulta de disponibilidad por talla y color:** las variantes se filtran dentro del documento del modelo.
3. **Flexibilidad de atributos:** pueden incorporarse campos como tipo de suela, impermeabilidad, material o edición limitada sin rediseñar todas las colecciones.
4. **Valorización precisa de bodega:** el cálculo considera las unidades de cada variante multiplicadas por el precio del modelo.
5. **Trazabilidad de ventas:** cada ítem guarda una fotografía de SKU, nombre, talla, color y precio unitario histórico, aunque el catálogo cambie posteriormente.

## 3. Modelo relacional frente al documental

| Criterio | Oracle relacional | MongoDB documental |
|---|---|---|
| Producto y variantes | Datos distribuidos en tablas relacionadas | Un documento de modelo con arreglo de variantes |
| Ficha completa | Puede requerir JOIN | Una lectura del documento |
| Disponibilidad talla/color | Cruce de tablas de variantes y stock | Filtro con $elemMatch |
| Actualizar stock | Actualización sobre la fila relacionada | Actualización de elemento del arreglo |
| Nuevos atributos | Cambios de esquema/tablas según diseño | Campos adicionales en documentos |
| Detalle histórico de venta | Tabla de detalle relacionada | Arreglo items embebido con snapshot |

Oracle sigue siendo apropiado cuando la prioridad es la integridad referencial estricta y las transacciones complejas entre numerosas entidades. MongoDB se selecciona aquí por la forma en que ROLLY consulta y administra el catálogo de modelos y variantes.

## 4. Diseño documental implementado

Base de datos: rolly.

### Colección productos

Un documento representa un modelo comercial. Los atributos comunes y el precio se guardan una sola vez; el arreglo variantes contiene las variantes físicas.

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
  ],
  activo: true,
  createdAt: ISODate("...")
}
~~~

El SKU identifica el modelo. La combinación talla/color identifica una variante dentro del documento. El stock es propio de cada variante; no se mantiene un stock global duplicado en el modelo.

### Colección ventas

La cabecera y el arreglo items se almacenan juntos. Cada ítem incluye productoId como referencia y conserva SKU, nombre, talla, color y precio unitario como fotografía histórica de la venta.

### Colecciones independientes

- movimientos_inventario: movimientos por producto y variante (talla/color), con stock anterior y nuevo.
- alertas_reposicion: alertas identificadas por producto y variante.
- auditoria: registro de operaciones, usuario, fecha y detalle.

Estas colecciones mantienen su propio historial y ciclo de vida.

## 5. Reglas y validaciones

- Precio por modelo: CLP $15.000 a $32.000.
- Talla: 20 a 50.
- Stock por variante: 0 a 100 unidades. Se permite cero para representar una variante agotada.
- Stock mínimo por variante: 10 a 30 unidades.
- Alerta: variante con stock igual o inferior a 20.
- Objetivo de reposición: dos veces el stock mínimo.
- Urgencia ALTA: stock igual o inferior a 15; MEDIA: resto de variantes bajo el umbral.
- Estados de venta: ABIERTA, CERRADA o ANULADA.
- Tipos de movimiento: ENTRADA, SALIDA o AJUSTE.

Los validadores JSON Schema controlan campos, tipos y rangos. Los índices incluyen SKU único, categoría/stock, talla/color, número de venta único e historial por producto/variante/fecha.

## 6. Scripts y demostraciones

Ejecutar desde la raíz del repositorio, con MongoDB activo y mongosh instalado:

~~~bash
mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
mongosh "mongodb://localhost:27017/rolly" mongodb/02_seed_data.js
mongosh "mongodb://localhost:27017/rolly" mongodb/03_crud_demo.js
mongosh "mongodb://localhost:27017/rolly" mongodb/04_consultas_y_agregaciones.js
~~~

| Script | Propósito |
|---|---|
| mongodb/01_create_model.js | Crea/actualiza las cinco colecciones, validadores e índices; no borra datos. |
| mongodb/02_seed_data.js | Inserta/actualiza diez modelos con varias variantes por SKU (upsert repetible). |
| mongodb/03_crud_demo.js | Demuestra CREATE, READ, UPDATE de una variante con arrayFilters y DELETE de un modelo temporal. |
| mongodb/04_consultas_y_agregaciones.js | Consulta ficha consolidada, disponibilidad talla/color, valorización, alertas por variante y resumen por categoría. |

### Consultas representativas

Ficha de catálogo en una lectura:

~~~javascript
db.productos.findOne(
  { sku: "ROLLY-001" },
  { sku: 1, nombre: 1, precio: 1, atributos: 1, variantes: 1 }
);
~~~

Disponibilidad de una combinación:

~~~javascript
db.productos.find({
  variantes: { $elemMatch: { talla: 40, color: "Blanco", stock: { $gt: 0 } } }
});
~~~

Actualización del stock de una variante:

~~~javascript
db.productos.updateOne(
  { sku: "ROLLY-001" },
  { $inc: { "variantes.$[v].stock": -1 } },
  { arrayFilters: [{ "v.talla": 40, "v.color": "Blanco", "v.stock": { $gt: 0 } }] }
);
~~~

La actualización anterior ilustra la operación sobre la variante; en producción debe acompañarse de validación de disponibilidad, registro del movimiento y transacción de venta.

## 7. Consideraciones y limitaciones

- MongoDB no impone claves foráneas entre colecciones. La aplicación debe comprobar que productoId exista.
- Los datos de venta se duplican deliberadamente como snapshot para preservar el precio y la descripción históricos.
- JSON Schema valida la estructura de cada documento, pero no reglas que dependen de otros documentos.
- La atomicidad de una actualización individual de producto no equivale a una transacción completa de venta. Descontar stock, registrar venta y crear movimiento como una sola unidad requiere una transacción en un replica set o clúster compatible.
- La colección de auditoría está modelada, pero no existe todavía una aplicación que capture automáticamente todos los eventos.
- El arreglo de variantes es adecuado mientras el número de combinaciones por modelo sea acotado. Debe revisarse el diseño si el catálogo crece hasta producir documentos excesivamente grandes.
- Los scripts incluidos no constituyen una API ni una interfaz de usuario; se ejecutan con mongosh.

## 8. Conclusión

El cambio a MongoDB se fundamenta en una necesidad concreta de ROLLY: consultar y administrar modelos de zapatillas cuyas tallas, colores y existencias forman parte de una misma ficha comercial. El documento con variantes embebidas permite recuperar el catálogo de forma consolidada, filtrar disponibilidad por talla/color, actualizar existencias de una variante y valorizar el inventario mediante agregaciones.

La migración busca reducir la complejidad del patrón de consultas del catálogo y facilitar la incorporación de atributos futuros. La conclusión es una decisión de modelado alineada con el dominio, no una afirmación de superioridad universal ni un resultado de pruebas comparativas de rendimiento.

## 9. Guion de defensa

1. **Problema:** en el modelo relacional, la ficha de un modelo y sus variantes se reconstruyen mediante relaciones entre tablas.
2. **Necesidad del negocio:** vendedores y bodega consultan continuamente disponibilidad por talla y color.
3. **Decisión:** MongoDB almacena un documento por modelo y un arreglo de variantes con talla, color, stock y stock mínimo.
4. **Demostración:** mostrar la ficha consolidada, buscar talla/color, actualizar el stock de una variante y ejecutar CRUD.
5. **Impacto:** mostrar valorización y alertas calculadas por variante.
6. **Limitaciones:** explicar referencias entre colecciones, snapshots históricos y necesidad de transacciones para venta y stock.

Los resultados efectivos deben capturarse ejecutando los scripts en una instancia MongoDB. La existencia del código en GitHub no demuestra por sí sola que se haya ejecutado correctamente.
