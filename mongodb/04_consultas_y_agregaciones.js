// ROLLY - Consultas de negocio y agregaciones MongoDB.

// 1. Valorizacion total del inventario (stock * precio).
print("Valorizacion de bodega:");
printjson(db.productos.aggregate([
  { $group:{ _id:null, unidades:{ $sum:"$stock" }, valorizacion:{ $sum:{ $multiply:["$stock","$precio"] } } } },
  { $project:{ _id:0, unidades:1, valorizacion:1 } }
]).toArray());

// 2. Generar alertas de reposicion: stock <= 20, objetivo 2 * stockMinimo.
const fecha = new Date();
const alertas = db.productos.aggregate([
  { $match:{ activo:true, $expr:{ $lte:["$stock", 20] } } },
  { $project:{
      productoId:"$_id", sku:1, nombre:1, stockDetectado:"$stock",
      cantidadSugerida:{ $max:[{ $subtract:[{ $multiply:["$stockMinimo",2] }, "$stock"] }, 0] },
      precio:1
  } },
  { $set:{
      inversionEstimada:{ $multiply:["$cantidadSugerida","$precio"] },
      urgencia:{ $cond:[{ $lte:["$stockDetectado",15] }, "ALTA", "MEDIA"] },
      fecha:fecha
  } },
  { $project:{ precio:0 } }
]).toArray();
if (alertas.length) {
  db.alertas_reposicion.deleteMany({});
  db.alertas_reposicion.insertMany(alertas);
}
print("Alertas generadas: " + alertas.length);
printjson(db.alertas_reposicion.find().sort({ stockDetectado:1 }).toArray());

// 3. Productos por categoria.
print("Inventario por categoria:");
printjson(db.productos.aggregate([
  { $group:{ _id:"$categoria", productos:{ $sum:1 }, unidades:{ $sum:"$stock" }, valor:{ $sum:{ $multiply:["$stock","$precio"] } } } },
  { $sort:{ _id:1 } }
]).toArray());
