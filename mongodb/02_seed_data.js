// ROLLY - Datos iniciales con variantes embebidas. Idempotente por SKU de modelo.
const productos = [
  { sku:"ROLLY-001", nombre:"Zapatilla urbana clásica", marca:"Rolly", modelo:"Urban One", categoria:"Urbana", precio:19990,
    atributos:{ material:"Sintético", tipoSuela:"Goma" },
    variantes:[{talla:39,color:"Blanco",stock:20,stockMinimo:10},{talla:40,color:"Blanco",stock:35,stockMinimo:10},{talla:41,color:"Negro",stock:18,stockMinimo:10}] },
  { sku:"ROLLY-002", nombre:"Zapatilla deportiva", marca:"Rolly", modelo:"Run Flex", categoria:"Deportiva", precio:28990,
    atributos:{ material:"Textil", amortiguacion:"Media" },
    variantes:[{talla:40,color:"Negro",stock:30,stockMinimo:10},{talla:41,color:"Negro",stock:50,stockMinimo:10},{talla:42,color:"Azul",stock:22,stockMinimo:10}] },
  { sku:"ROLLY-003", nombre:"Zapatilla casual", marca:"Rolly", modelo:"Street Low", categoria:"Casual", precio:17990,
    atributos:{ material:"Lona" },
    variantes:[{talla:38,color:"Gris",stock:24,stockMinimo:10},{talla:39,color:"Gris",stock:16,stockMinimo:10}] },
  { sku:"ROLLY-004", nombre:"Zapatilla entrenamiento", marca:"Rolly", modelo:"Train Pro", categoria:"Deportiva", precio:31990,
    atributos:{ material:"Malla", impermeable:false },
    variantes:[{talla:41,color:"Azul",stock:18,stockMinimo:10},{talla:42,color:"Azul",stock:12,stockMinimo:10}] },
  { sku:"ROLLY-005", nombre:"Zapatilla urbana", marca:"Rolly", modelo:"City Walk", categoria:"Urbana", precio:22990,
    atributos:{ material:"Cuero sintético" },
    variantes:[{talla:38,color:"Beige",stock:42,stockMinimo:10},{talla:39,color:"Beige",stock:25,stockMinimo:10}] },
  { sku:"ROLLY-006", nombre:"Zapatilla running ligera", marca:"Rolly", modelo:"Air Run", categoria:"Deportiva", precio:29990,
    atributos:{ material:"Textil", amortiguacion:"Alta" },
    variantes:[{talla:42,color:"Rojo",stock:30,stockMinimo:10},{talla:43,color:"Rojo",stock:60,stockMinimo:10}] },
  { sku:"ROLLY-007", nombre:"Zapatilla skate", marca:"Rolly", modelo:"Board X", categoria:"Urbana", precio:24990,
    atributos:{ material:"Lona reforzada" },
    variantes:[{talla:39,color:"Negro",stock:22,stockMinimo:10},{talla:40,color:"Negro",stock:15,stockMinimo:10}] },
  { sku:"ROLLY-008", nombre:"Zapatilla casual lona", marca:"Rolly", modelo:"Canvas", categoria:"Casual", precio:15990,
    atributos:{ material:"Lona", edicion:"Clasica" },
    variantes:[{talla:36,color:"Verde",stock:28,stockMinimo:10},{talla:37,color:"Verde",stock:19,stockMinimo:10}] },
  { sku:"ROLLY-009", nombre:"Zapatilla deportiva amortiguada", marca:"Rolly", modelo:"Comfort Run", categoria:"Deportiva", precio:30990,
    atributos:{ material:"Malla", amortiguacion:"Alta" },
    variantes:[{talla:43,color:"Gris",stock:40,stockMinimo:10},{talla:44,color:"Gris",stock:75,stockMinimo:10}] },
  { sku:"ROLLY-010", nombre:"Zapatilla urbana premium", marca:"Rolly", modelo:"Metro Plus", categoria:"Urbana", precio:26990,
    atributos:{ material:"Cuero", edicion:"Premium" },
    variantes:[{talla:41,color:"Blanco",stock:55,stockMinimo:10},{talla:42,color:"Blanco",stock:100,stockMinimo:10}] }
];
for (const p of productos) {
  db.productos.updateOne(
    { sku:p.sku },
    { $set:{ ...p, activo:true, updatedAt:new Date() }, $setOnInsert:{ createdAt:new Date() } },
    { upsert:true }
  );
}
print("Modelos cargados/actualizados: " + db.productos.countDocuments());
print("Variantes registradas: " + db.productos.aggregate([{ $unwind:"$variantes" },{ $count:"total" }]).toArray()[0].total);
