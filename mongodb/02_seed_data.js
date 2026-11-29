// ROLLY - Datos iniciales. Idempotente: usa upsert por SKU.
const productos = [
  { sku:"ROLLY-001", nombre:"Zapatilla urbana clásica", marca:"Rolly", modelo:"Urban One", talla:40, color:"Blanco", categoria:"Urbana", precio:19990, stock:35, stockMinimo:10 },
  { sku:"ROLLY-002", nombre:"Zapatilla deportiva", marca:"Rolly", modelo:"Run Flex", talla:41, color:"Negro", categoria:"Deportiva", precio:28990, stock:50, stockMinimo:10 },
  { sku:"ROLLY-003", nombre:"Zapatilla casual", marca:"Rolly", modelo:"Street Low", talla:39, color:"Gris", categoria:"Casual", precio:17990, stock:24, stockMinimo:10 },
  { sku:"ROLLY-004", nombre:"Zapatilla entrenamiento", marca:"Rolly", modelo:"Train Pro", talla:42, color:"Azul", categoria:"Deportiva", precio:31990, stock:18, stockMinimo:10 },
  { sku:"ROLLY-005", nombre:"Zapatilla urbana", marca:"Rolly", modelo:"City Walk", talla:38, color:"Beige", categoria:"Urbana", precio:22990, stock:42, stockMinimo:10 },
  { sku:"ROLLY-006", nombre:"Zapatilla running ligera", marca:"Rolly", modelo:"Air Run", talla:43, color:"Rojo", categoria:"Deportiva", precio:29990, stock:60, stockMinimo:10 },
  { sku:"ROLLY-007", nombre:"Zapatilla skate", marca:"Rolly", modelo:"Board X", talla:40, color:"Negro", categoria:"Urbana", precio:24990, stock:15, stockMinimo:10 },
  { sku:"ROLLY-008", nombre:"Zapatilla casual lona", marca:"Rolly", modelo:"Canvas", talla:37, color:"Verde", categoria:"Casual", precio:15990, stock:28, stockMinimo:10 },
  { sku:"ROLLY-009", nombre:"Zapatilla deportiva amortiguada", marca:"Rolly", modelo:"Comfort Run", talla:44, color:"Gris", categoria:"Deportiva", precio:30990, stock:75, stockMinimo:10 },
  { sku:"ROLLY-010", nombre:"Zapatilla urbana premium", marca:"Rolly", modelo:"Metro Plus", talla:42, color:"Blanco", categoria:"Urbana", precio:26990, stock:100, stockMinimo:10 }
];
for (const p of productos) {
  db.productos.updateOne({ sku: p.sku }, { $set: { ...p, activo: true }, $setOnInsert: { createdAt: new Date() } }, { upsert: true });
}
print("Productos cargados/actualizados: " + db.productos.countDocuments());
