# 💊 PharmaMaster - Sistema de Gestión Farmacéutica

Sistema completo de gestión de inventario farmacéutico con control de lotes, vencimientos, trazabilidad y sistema FEFO (First-Expire, First-Out).

## 🚀 Stack Tecnológico

- **Framework:** Next.js 15 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** Bootstrap 5 + React-Bootstrap
- **HTTP Client:** Axios
- **Autenticación:** JWT
- **Backend:** Django REST API

## ✨ Características Principales

- ✅ **Sistema de Autenticación** con JWT
- ✅ **Dashboard** con estadísticas en tiempo real
- ✅ **Gestión de Productos** (CRUD completo)
- ✅ **Gestión de Lotes** con control de vencimientos
- ✅ **Movimientos de Stock** (ingresos, egresos, ajustes)
- ✅ **Historial y Auditoría** completa
- ✅ **Reportes** de productos por vencer
- ✅ **Escáner de Códigos** de barras (EAN-13, GS1)
- ✅ **Sistema FEFO** automático
- ✅ **Interfaz Responsive** mobile-first

## 📦 Instalación

```bash
# Clonar el repositorio
git clone <tu-repositorio>

# Navegar a la carpeta
cd pharma

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local

# Editar .env.local con tu configuración
# NEXT_PUBLIC_API_URL=https://pharma-api-vt24.onrender.com
```

## 🔧 Configuración

### 1. Variables de Entorno

Crea el archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_API_URL=https://pharma-api-vt24.onrender.com
```

### 2. Configurar CORS en Backend

El backend debe permitir requests desde tu frontend. Ver `CONFIGURAR-CORS-BACKEND.md` para instrucciones detalladas.

## 🏃 Ejecutar en Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📖 Documentación

- **ESTRUCTURA-PROYECTO.md** - Estructura de carpetas
- **ENDPOINTS_FRONTEND.md** - Documentación de la API
- **CONFIGURAR-CORS-BACKEND.md** - Configuración de CORS
- **RESUMEN-FRONTEND.md** - Resumen completo del proyecto

## 🔐 Autenticación

El sistema utiliza JWT (JSON Web Tokens):

1. Login en `/login`
2. Token de acceso (30 min de duración)
3. Token de refresh (7 días de duración)
4. Renovación automática de tokens

## 📱 Módulos

### Dashboard
- Estadísticas generales
- Alertas de productos por vencer
- Stock bajo
- Accesos rápidos

### Productos
- Listar con búsqueda y filtros
- Crear nuevo producto
- Editar/Eliminar
- Ver lotes asociados

### Lotes
- Gestión de lotes
- Ingresos de stock
- Egresos de stock
- Ajustes manuales

### Movimientos
- Historial completo
- Filtros por tipo
- Auditoría de cambios

### Reportes
- Productos por vencer
- Filtros personalizables
- Alertas críticas

### Escáner
- Ingreso rápido por código de barras
- Búsqueda de productos
- Creación automática

## 🚀 Build de Producción

```bash
# Crear build
npm run build

# Ejecutar en producción
npm start
```

## 🌐 Deployment

### Vercel (Recomendado)

1. Conecta tu repositorio en Vercel
2. Configura las variables de entorno
3. Deploy automático

### Otras Opciones

- Netlify
- Railway
- Render
- AWS Amplify

## 📝 Scripts Disponibles

```bash
npm run dev      # Desarrollo
npm run build    # Build de producción
npm start        # Servidor de producción
npm run lint     # Linting
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👨‍💻 Autor

Desarrollado con ❤️ por tu equipo

## 🐛 Reporte de Bugs

Si encuentras algún bug, por favor abre un issue en GitHub.

## ⭐ Dale una Estrella

Si este proyecto te fue útil, ¡dale una estrella en GitHub!

---

**Versión:** 1.0.0  
**Fecha:** Octubre 2024
# pharma-front
