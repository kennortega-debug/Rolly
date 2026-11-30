// ROLLY - Consultas de catálogo, variantes, valorización y reposición.
const fecha = new Date();

// 1. Ficha de catálogo: un documento contiene todos los colores, tallas y stocks.
print("Catalogo completo de un modelo:");
printjson(db.productos.findOne(
  {sku:"ROLLY-001"},
  {sku:1,nombre:1,marca:1,modelo:1,precio:1,atributos:1,variantes:1}
));

// 2. Disponibilidad de una variante exacta.
print("Disponibilidad talla 40 / Blanco:");
printjson(db.productos.find(
  {variantes:{$elemMatch:{talla:40,color:"Blanco",stock:{$gt:0}}}},
  {sku:1,nombre:1,precio:1,"variantes.$":1}
).toArray());

// 3. Valorización de bodega por modelo y total: precio * stock de cada variante.
print("Valorizacion de inventario por modelo:");
printjson(db.productos.aggregate([
  {$unwind:"$variantes"},
  {$group:{
    _id:{sku:"$sku",nombre:"$nombre"},
    unidades:{$sum:"$variantes.stock"},
    valorizacion:{$sum:{$multiply:["$variantes.stock","$precio"]}}
  }},
  {$sort:{"_id.sku":1}}
]).toArray());
print("Valorizacion total:");
printjson(db.productos.aggregate([
  {$unwind:"$variantes"},
  {$group:{_id:null,unidades:{$sum:"$variantes.stock"},valorizacion:{$sum:{$multiply:["$variantes.stock","$precio"]}}}},
  {$project:{_id:0,unidades:1,valorizacion:1}}
]).toArray());

// 4. Alertas a nivel de variante. Se identifica exactamente la talla/color que requiere reposicion.
const alertas = db.productos.aggregate([
  {$match:{activo:true}},
  {$unwind:"$variantes"},
  {$match:{$expr:{$lte:["$variantes.stock",20]}}},
  {$project:{
    _id:0,productoId:"$_id",sku:1,nombre:1,talla:"$variantes.talla",color:"$variantes.color",
    stockDetectado:"$variantes.stock",stockMinimo:"$variantes.stockMinimo",precio:1,
    cantidadSugerida:{$max:[{$subtract:[{$multiply:["$variantes.stockMinimo",2]},"$variantes.stock"]},0]}
  }},
  {$set:{
    inversionEstimada:{$multiply:["$cantidadSugerida","$precio"]},
    urgencia:{$cond:[{$lte:["$stockDetectado",15]},"ALTA","MEDIA"]},
    fecha:fecha
  }},
  {$project:{precio:0}}
]).toArray();
db.alertas_reposicion.deleteMany({});
if(alertas.length) db.alertas_reposicion.insertMany(alertas);
print("Alertas generadas por variante: " + alertas.length);
printjson(db.alertas_reposicion.find().sort({stockDetectado:1}).toArray());

// 5. Resumen de inventario por categoria.
print("Inventario por categoria:");
printjson(db.productos.aggregate([
  {$unwind:"$variantes"},
  {$group:{
    _id:"$categoria",modelos:{$addToSet:"$sku"},
    variantes:{$sum:1},unidades:{$sum:"$variantes.stock"},
    valorizacion:{$sum:{$multiply:["$variantes.stock","$precio"]}}
  }},
  {$project:{modelos:{$size:"$modelos"},variantes:1,unidades:1,valorizacion:1}},
  {$sort:{_id:1}}
]).toArray());
