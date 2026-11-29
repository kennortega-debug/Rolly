// ROLLY - Demostracion CRUD completa y repetible en datos de demostracion.
// Ejecutar despues de 01_create_model.js y 02_seed_data.js.

// CREATE: crear un producto temporal.
db.productos.updateOne(
  { sku: "DEMO-CRUD-001" },
  { $set: { nombre:"Producto demostracion CRUD", marca:"Rolly", modelo:"Demo", talla:40, color:"Negro",
    categoria:"Prueba", precio:18000, stock:20, stockMinimo:10, activo:true },
    $setOnInsert: { createdAt:new Date() } },
  { upsert:true }
);
const demo = db.productos.findOne({ sku:"DEMO-CRUD-001" });
print("CREATE -> " + JSON.stringify(demo));

// READ: consultar por SKU y filtrar por stock bajo.
print("READ por SKU:");
printjson(db.productos.findOne({ sku:"DEMO-CRUD-001" }));
print("READ stock <= 20:");
printjson(db.productos.find({ stock:{ $lte:20 } }, { _id:0, sku:1, nombre:1, stock:1 }).toArray());

// UPDATE: modificar precio y color; mantiene validaciones de la coleccion.
db.productos.updateOne({ sku:"DEMO-CRUD-001" }, { $set:{ precio:19000, color:"Azul" } });
print("UPDATE -> " + JSON.stringify(db.productos.findOne({ sku:"DEMO-CRUD-001" })));

// DELETE: eliminar solamente el documento temporal creado para la demostracion.
const borrado = db.productos.deleteOne({ sku:"DEMO-CRUD-001" });
print("DELETE -> documentos eliminados: " + borrado.deletedCount);
