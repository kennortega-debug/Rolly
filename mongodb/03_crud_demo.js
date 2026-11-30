// ROLLY - CRUD sobre modelo y variante embebida.
// Ejecutar despues de 01_create_model.js y 02_seed_data.js.
const skuDemo = "DEMO-CRUD-001";

// CREATE: crea un modelo con dos variantes dentro del mismo documento.
db.productos.updateOne(
  { sku:skuDemo },
  { $set:{
      nombre:"Modelo demostracion CRUD", marca:"Rolly", modelo:"Demo Variant", categoria:"Prueba",
      precio:18000, atributos:{ tipoSuela:"Goma", impermeable:true },
      variantes:[{talla:39,color:"Negro",stock:20,stockMinimo:10},{talla:40,color:"Azul",stock:12,stockMinimo:10}],
      activo:true, updatedAt:new Date()
    },
    $setOnInsert:{ createdAt:new Date() }
  },
  { upsert:true }
);
print("CREATE - documento completo con variantes:");
printjson(db.productos.findOne({sku:skuDemo}));

// READ: consulta una ficha y proyecta solo variantes con stock disponible.
print("READ - ficha de producto y variantes:");
printjson(db.productos.findOne(
  {sku:skuDemo},
  {sku:1,nombre:1,marca:1,modelo:1,precio:1,variantes:1}
));
print("READ - modelos con alguna variante de talla 40 y color Azul:");
printjson(db.productos.find(
  {variantes:{$elemMatch:{talla:40,color:"Azul",stock:{$gt:0}}}},
  {sku:1,nombre:1,"variantes.$":1}
).toArray());

// UPDATE: modifica el stock de una combinación concreta talla/color.
db.productos.updateOne(
  {sku:skuDemo},
  {$set:{"variantes.$[v].stock":18,updatedAt:new Date()}},
  {arrayFilters:[{"v.talla":40,"v.color":"Azul"}]}
);
print("UPDATE - variante talla 40 / Azul:");
printjson(db.productos.findOne({sku:skuDemo}));

// DELETE: elimina exclusivamente el documento temporal de demostración.
const borrado = db.productos.deleteOne({sku:skuDemo});
print("DELETE - modelos temporales eliminados: " + borrado.deletedCount);
