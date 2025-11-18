# 📊 RESUMEN RÁPIDO: Endpoints Web vs Mobile

---

## 🎯 **IMPORTANTE:**
**Los endpoints son los mismos para web y mobile.** La diferencia está en el **uso** que le da cada plataforma.

---

## 🖥️ **PRINCIPALMENTE PARA WEB (Dashboard/Admin)**

### **CRUD de Productos**
```
GET    /api/productos/          Lista completa con tabla
POST   /api/productos/          Formulario crear producto
GET    /api/productos/{id}/     Ver detalle
PUT    /api/productos/{id}/     Formulario editar
DELETE /api/productos/{id}/     Botón eliminar
```

### **CRUD de Lotes**
```
GET    /api/lotes/              Lista completa con tabla
POST   /api/lotes/              Formulario crear lote
GET    /api/lotes/{id}/         Ver detalle
PUT    /api/lotes/{id}/         Formulario editar
```

### **Reportes y Consultas**
```
GET /api/reportes/por_vencer/?dias=30    Alertas de vencimientos
GET /api/movimientos/?tipo=INGRESO       Historial completo
GET /api/movimientos/?lote__producto=5   Auditoría por producto
```

---

## 📱 **PRINCIPALMENTE PARA MOBILE (Operaciones)**

### **Escaneo de códigos**
```
GET /api/scan/{codigo}/
```
**Uso:** Scanner de código de barras → Identifica producto o lote

**Ejemplo:**
```
GET /api/scan/7501234567890/  → Devuelve info del producto
GET /api/scan/LOT2024001/     → Devuelve info del lote
```

---

### **Ingreso rápido (escanear y registrar)**
```
POST /api/productos/ingreso-scan/
Body: {
  "gtin": "7501234567890",
  "numero_lote": "LOT2024001",
  "cantidad": 10,
  "fecha_venc": "2025-12-31",
  "motivo": "Recepción proveedor"
}
```
**Uso:** Recibir mercancía
1. Escanear producto
2. Escanear lote
3. Ingresar cantidad → POST

---

### **Egreso automático FEFO**
```
POST /api/productos/{id}/egreso-fefo/
Body: {
  "cantidad": 5,
  "motivo": "Venta"
}
```
**Uso:** Salida de producto
- El sistema busca automáticamente el lote que vence primero
- No necesitas elegir el lote manualmente

---

### **Movimientos de lote específico**
```
POST /api/lotes/{id}/ingreso/   Agregar stock
POST /api/lotes/{id}/egreso/    Quitar stock
POST /api/lotes/{id}/ajuste/    Corregir inventario
```
**Uso:** Operaciones de almacén

---

## 🔄 **COMPARTIDOS (Web + Mobile)**

```
POST /api/login/                 Autenticación
GET  /api/productos/             Buscar productos
GET  /api/lotes/                 Consultar lotes
GET  /api/movimientos/           Ver historial
```

---

## 📊 **Tabla de uso recomendado**

| Endpoint | Web | Mobile | Descripción |
|----------|-----|--------|-------------|
| `GET /api/productos/` | ⭐⭐⭐ | ⭐ | Dashboard completo vs búsqueda |
| `POST /api/productos/` | ⭐⭐⭐ | ❌ | Formulario web |
| `PUT /api/productos/{id}/` | ⭐⭐⭐ | ❌ | Editar en web |
| `DELETE /api/productos/{id}/` | ⭐⭐ | ❌ | Eliminar en web |
| `GET /api/scan/{codigo}/` | ❌ | ⭐⭐⭐ | Scanner móvil |
| `POST /api/productos/ingreso-scan/` | ⭐ | ⭐⭐⭐ | Recepción rápida |
| `POST /api/productos/{id}/egreso-fefo/` | ⭐ | ⭐⭐⭐ | Salida automática |
| `GET /api/lotes/` | ⭐⭐⭐ | ⭐ | Tabla vs consulta |
| `POST /api/lotes/` | ⭐⭐⭐ | ⭐ | Crear lote |
| `POST /api/lotes/{id}/ingreso/` | ⭐ | ⭐⭐⭐ | Ingreso operativo |
| `POST /api/lotes/{id}/egreso/` | ⭐ | ⭐⭐⭐ | Egreso operativo |
| `POST /api/lotes/{id}/ajuste/` | ⭐ | ⭐⭐⭐ | Ajuste en almacén |
| `GET /api/reportes/por_vencer/` | ⭐⭐⭐ | ⭐ | Reportes web |
| `GET /api/movimientos/` | ⭐⭐⭐ | ⭐⭐ | Auditoría web |
| `POST /api/login/` | ⭐⭐⭐ | ⭐⭐⭐ | Ambos |

**Leyenda:**
- ⭐⭐⭐ = Uso principal
- ⭐⭐ = Uso secundario
- ⭐ = Uso ocasional
- ❌ = No recomendado

---

## 💡 **Flujos típicos**

### **🖥️ WEB - Gestión de inventario:**
```
1. Login              → POST /api/login/
2. Ver productos      → GET /api/productos/
3. Crear producto     → POST /api/productos/
4. Ver alertas        → GET /api/reportes/por_vencer/
5. Ver historial      → GET /api/movimientos/
```

---

### **📱 MOBILE - Recibir mercancía:**
```
1. Escanear GTIN      → GET /api/scan/7501234567890/
2. Escanear lote      → (capturar manualmente)
3. Ingresar cantidad  → (input)
4. Confirmar ingreso  → POST /api/productos/ingreso-scan/
```

---

### **📱 MOBILE - Vender/Salida:**
```
1. Escanear producto  → GET /api/scan/7501234567890/
2. Ingresar cantidad  → (input)
3. Egreso FEFO        → POST /api/productos/{id}/egreso-fefo/
                         (sistema elige lote automáticamente)
```

---

### **📱 MOBILE - Inventario físico:**
```
1. Escanear lote      → GET /api/scan/LOT2024001/
2. Contar stock real  → (input)
3. Ajustar diferencia → POST /api/lotes/{id}/ajuste/
```

---

## 🔗 **Base URL**

```
Desarrollo:  http://localhost:8000
Producción:  https://pharma-api-vt24.onrender.com
```

---

## 📚 **Documentación completa**

Para más detalles, ver:
- `docs/ENDPOINTS_WEB_VS_MOBILE.md` - Guía completa
- `docs/ENDPOINTS_FRONTEND.md` - Referencia de todos los endpoints

---

**Resumen:** La API es la misma, pero web hace gestión/reportes y mobile hace operaciones rápidas con scanner.

---

**Fecha:** 22 de Octubre de 2025  
**Base URL:** http://localhost:8000 (actualmente corriendo con MySQL)

