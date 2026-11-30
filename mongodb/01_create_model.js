// ROLLY - EP3 MongoDB: modelo documental orientado a catálogo y variantes.
// Ejecutar: mongosh "mongodb://localhost:27017/rolly" mongodb/01_create_model.js
// No elimina colecciones ni datos. Los productos agrupan sus variantes en un arreglo.

const schemas = {
  productos: {
    bsonType: "object",
    required: ["sku", "nombre", "marca", "modelo", "categoria", "precio", "variantes", "activo", "createdAt"],
    properties: {
      sku: { bsonType: "string" },
      nombre: { bsonType: "string" },
      marca: { bsonType: "string" },
      modelo: { bsonType: "string" },
      categoria: { bsonType: "string" },
      precio: { bsonType: ["int", "long", "double", "decimal"], minimum: 15000, maximum: 32000 },
      atributos: { bsonType: "object" },
      variantes: {
        bsonType: "array", minItems: 1,
        items: {
          bsonType: "object",
          required: ["talla", "color", "stock", "stockMinimo"],
          properties: {
            talla: { bsonType: ["int", "long"], minimum: 20, maximum: 50 },
            color: { bsonType: "string" },
            stock: { bsonType: ["int", "long"], minimum: 0, maximum: 100 },
            stockMinimo: { bsonType: ["int", "long"], minimum: 10, maximum: 30 }
          }
        }
      },
      activo: { bsonType: "bool" },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" }
    }
  },
  ventas: {
    bsonType: "object",
    required: ["numero", "fecha", "estado", "items", "total"],
    properties: {
      numero: { bsonType: "string" }, fecha: { bsonType: "date" },
      estado: { enum: ["ABIERTA", "CERRADA", "ANULADA"] },
      items: { bsonType: "array", minItems: 1, items: {
        bsonType: "object",
        required: ["productoId", "sku", "nombre", "talla", "color", "cantidad", "precioUnitario", "subtotal"],
        properties: {
          productoId: { bsonType: "objectId" }, sku: { bsonType: "string" },
          nombre: { bsonType: "string" }, talla: { bsonType: ["int", "long"] },
          color: { bsonType: "string" }, cantidad: { bsonType: ["int", "long"], minimum: 1 },
          precioUnitario: { bsonType: ["int", "long", "double", "decimal"], minimum: 15000, maximum: 32000 },
          subtotal: { bsonType: ["int", "long", "double", "decimal"], minimum: 1 }
        }
      }},
      total: { bsonType: ["int", "long", "double", "decimal"], minimum: 0 }
    }
  },
  movimientos_inventario: {
    bsonType: "object",
    required: ["productoId", "sku", "talla", "color", "tipo", "cantidad", "stockAnterior", "stockNuevo", "fecha"],
    properties: {
      productoId: { bsonType: "objectId" }, sku: { bsonType: "string" },
      talla: { bsonType: ["int", "long"] }, color: { bsonType: "string" },
      tipo: { enum: ["ENTRADA", "SALIDA", "AJUSTE"] },
      cantidad: { bsonType: ["int", "long"], minimum: 1 },
      stockAnterior: { bsonType: ["int", "long"] }, stockNuevo: { bsonType: ["int", "long"] },
      fecha: { bsonType: "date" }, observacion: { bsonType: "string" }
    }
  },
  alertas_reposicion: {
    bsonType: "object",
    required: ["productoId", "sku", "nombre", "talla", "color", "stockDetectado", "stockMinimo", "cantidadSugerida", "inversionEstimada", "urgencia", "fecha"],
    properties: {
      productoId: { bsonType: "objectId" }, sku: { bsonType: "string" }, nombre: { bsonType: "string" },
      talla: { bsonType: ["int", "long"] }, color: { bsonType: "string" },
      stockDetectado: { bsonType: ["int", "long"] }, stockMinimo: { bsonType: ["int", "long"] },
      cantidadSugerida: { bsonType: ["int", "long"] },
      inversionEstimada: { bsonType: ["int", "long", "double", "decimal"] },
      urgencia: { enum: ["ALTA", "MEDIA"] }, fecha: { bsonType: "date" }
    }
  },
  auditoria: {
    bsonType: "object",
    required: ["coleccion", "operacion", "fecha", "usuario", "detalle"],
    properties: {
      coleccion: { bsonType: "string" },
      operacion: { enum: ["INSERT", "UPDATE", "DELETE", "VENTA"] },
      documentoId: { bsonType: ["objectId", "null"] },
      fecha: { bsonType: "date" }, usuario: { bsonType: "string" }, detalle: { bsonType: "string" }
    }
  }
};

for (const [name, schema] of Object.entries(schemas)) {
  const options = { validator: { $jsonSchema: schema }, validationLevel: "strict", validationAction: "error" };
  if (!db.getCollectionNames().includes(name)) db.createCollection(name, options);
  else db.runCommand({ collMod: name, ...options });
}

db.productos.createIndex({ sku: 1 }, { unique: true });
db.productos.createIndex({ categoria: 1, "variantes.stock": 1 });
db.productos.createIndex({ "variantes.talla": 1, "variantes.color": 1 });
db.ventas.createIndex({ numero: 1 }, { unique: true });
db.ventas.createIndex({ fecha: -1 });
db.movimientos_inventario.createIndex({ productoId: 1, talla: 1, color: 1, fecha: -1 });
db.alertas_reposicion.createIndex({ productoId: 1, talla: 1, color: 1, fecha: -1 });
db.auditoria.createIndex({ fecha: -1 });

print("Modelo documental ROLLY listo. Colecciones: " + db.getCollectionNames().join(", "));
