// ROLLY - EP3 MongoDB
// Ejecutar con: mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
// Define colecciones, validadores JSON Schema e indices. No borra datos existentes.

const collections = {
  productos: {
    bsonType: "object",
    required: ["sku", "nombre", "marca", "modelo", "talla", "color", "categoria", "precio", "stock", "stockMinimo", "activo", "createdAt"],
    properties: {
      sku: { bsonType: "string" }, nombre: { bsonType: "string" },
      marca: { bsonType: "string" }, modelo: { bsonType: "string" },
      talla: { bsonType: ["int", "long", "double"], minimum: 20, maximum: 50 },
      color: { bsonType: "string" }, categoria: { bsonType: "string" },
      precio: { bsonType: ["int", "long", "double"], minimum: 15000, maximum: 32000 },
      stock: { bsonType: ["int", "long"], minimum: 10, maximum: 100 },
      stockMinimo: { bsonType: ["int", "long"], minimum: 10, maximum: 30 },
      activo: { bsonType: "bool" }, createdAt: { bsonType: "date" }
    }
  },
  ventas: {
    bsonType: "object",
    required: ["numero", "fecha", "estado", "items", "total"],
    properties: {
      numero: { bsonType: "string" }, fecha: { bsonType: "date" },
      estado: { enum: ["ABIERTA", "CERRADA", "ANULADA"] },
      items: { bsonType: "array", minItems: 1, items: { bsonType: "object",
        required: ["productoId", "sku", "nombre", "cantidad", "precioUnitario", "subtotal"],
        properties: {
          productoId: { bsonType: "objectId" }, sku: { bsonType: "string" },
          nombre: { bsonType: "string" }, cantidad: { bsonType: ["int", "long"], minimum: 1 },
          precioUnitario: { bsonType: ["int", "long", "double"], minimum: 15000, maximum: 32000 },
          subtotal: { bsonType: ["int", "long", "double"], minimum: 1 }
        } } },
      total: { bsonType: ["int", "long", "double"], minimum: 0 }
    }
  },
  movimientos_inventario: {
    bsonType: "object", required: ["productoId", "tipo", "cantidad", "stockAnterior", "stockNuevo", "fecha"],
    properties: {
      productoId: { bsonType: "objectId" }, tipo: { enum: ["ENTRADA", "SALIDA", "AJUSTE"] },
      cantidad: { bsonType: ["int", "long"], minimum: 1 },
      stockAnterior: { bsonType: ["int", "long"] }, stockNuevo: { bsonType: ["int", "long"] },
      fecha: { bsonType: "date" }, observacion: { bsonType: "string" }
    }
  },
  alertas_reposicion: {
    bsonType: "object", required: ["productoId", "sku", "nombre", "stockDetectado", "cantidadSugerida", "inversionEstimada", "urgencia", "fecha"],
    properties: {
      productoId: { bsonType: "objectId" }, sku: { bsonType: "string" }, nombre: { bsonType: "string" },
      stockDetectado: { bsonType: ["int", "long"] }, cantidadSugerida: { bsonType: ["int", "long"] },
      inversionEstimada: { bsonType: ["int", "long", "double"] },
      urgencia: { enum: ["ALTA", "MEDIA"] }, fecha: { bsonType: "date" }
    }
  },
  auditoria: {
    bsonType: "object", required: ["coleccion", "operacion", "fecha", "usuario", "detalle"],
    properties: {
      coleccion: { bsonType: "string" }, operacion: { enum: ["INSERT", "UPDATE", "DELETE", "VENTA"] },
      documentoId: { bsonType: ["objectId", "null"] }, fecha: { bsonType: "date" },
      usuario: { bsonType: "string" }, detalle: { bsonType: "string" }
    }
  }
};

for (const [name, schema] of Object.entries(collections)) {
  if (!db.getCollectionNames().includes(name)) {
    db.createCollection(name, { validator: { $jsonSchema: schema }, validationLevel: "strict", validationAction: "error" });
  } else {
    db.runCommand({ collMod: name, validator: { $jsonSchema: schema }, validationLevel: "strict", validationAction: "error" });
  }
}

db.productos.createIndex({ sku: 1 }, { unique: true });
db.productos.createIndex({ categoria: 1, stock: 1 });
db.ventas.createIndex({ numero: 1 }, { unique: true });
db.ventas.createIndex({ fecha: -1 });
db.movimientos_inventario.createIndex({ productoId: 1, fecha: -1 });
db.alertas_reposicion.createIndex({ productoId: 1, fecha: -1 });
db.auditoria.createIndex({ fecha: -1 });

print("Modelo ROLLY creado/actualizado. Colecciones: " + db.getCollectionNames().join(", "));
