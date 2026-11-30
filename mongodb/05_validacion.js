// ROLLY - Validaciones funcionales posteriores a creación y carga inicial.
const required=["productos","ventas","movimientos_inventario","alertas_reposicion","auditoria"];
const existing=db.getCollectionNames(), missing=required.filter(n=>!existing.includes(n));
if(missing.length)throw new Error("Faltan colecciones: "+missing.join(", "));
const productCount=db.productos.countDocuments();
if(productCount<10)throw new Error("Se esperaban al menos 10 modelos; encontrados: "+productCount);
const v=db.productos.aggregate([{$unwind:"$variantes"},{$group:{_id:null,total:{$sum:1}}}]).toArray();
const variantCount=v.length?v[0].total:0;
if(variantCount<1)throw new Error("No existen variantes cargadas");
const invalidPrice=db.productos.countDocuments({$or:[{precio:{$lt:15000}},{precio:{$gt:32000}}]});
const invalidVariant=db.productos.countDocuments({variantes:{$elemMatch:{$or:[{talla:{$lt:20}},{talla:{$gt:50}},{stock:{$lt:0}},{stock:{$gt:100}},{stockMinimo:{$lt:10}},{stockMinimo:{$gt:30}}]}}});
if(invalidPrice)throw new Error("Precios fuera de rango: "+invalidPrice);
if(invalidVariant)throw new Error("Variantes fuera de rango: "+invalidVariant);
const duplicateSku=db.productos.aggregate([{$group:{_id:"$sku",n:{$sum:1}}},{$match:{n:{$gt:1}}},{$count:"total"}]).toArray();
if(duplicateSku.length)throw new Error("Se detectaron SKU duplicados");
print("VALIDACIÓN OK");
printjson({coleccionesRequeridas:required,modelos:productCount,variantes:variantCount,preciosFueraDeRango:invalidPrice,modelosConVariantesFueraDeRango:invalidVariant,skuDuplicados:0});
