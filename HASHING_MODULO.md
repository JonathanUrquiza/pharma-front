# 🔐 Módulo de Hashing - Sistema de Autenticación

## 📋 Índice
1. [¿Qué es el Hashing?](#qué-es-el-hashing)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Flujo de Autenticación](#flujo-de-autenticación)
4. [Implementación en el Backend (Django)](#implementación-en-el-backend-django)
5. [Seguridad y Mejores Prácticas](#seguridad-y-mejores-prácticas)
6. [¿Por qué NO se hace hashing en el Frontend?](#por-qué-no-se-hace-hashing-en-el-frontend)

---

## ¿Qué es el Hashing?

El **hashing** es un proceso criptográfico que convierte datos de entrada (como una contraseña) en una cadena de caracteres de longitud fija llamada **hash**. Esta transformación es:

- ✅ **Unidireccional**: No se puede revertir el hash para obtener la contraseña original
- ✅ **Determinística**: La misma entrada siempre produce el mismo hash
- ✅ **Rápida**: El cálculo es eficiente
- ✅ **Resistente a colisiones**: Es muy difícil que dos contraseñas diferentes produzcan el mismo hash

### Ejemplo Visual:
```
Contraseña original: "miPassword123"
                    ↓ (función hash)
Hash resultante:    "pbkdf2_sha256$260000$abc123...$xyz789..."
```

**⚠️ Importante:** El hash NO es encriptación. La encriptación es reversible, el hashing NO lo es.

---

## Arquitectura del Sistema

Este sistema utiliza una arquitectura **cliente-servidor** donde:

```
┌─────────────────┐                    ┌─────────────────┐
│   FRONTEND       │                    │    BACKEND      │
│   (Next.js)      │                    │   (Django)       │
│                  │                    │                  │
│  - Formularios   │  HTTP POST         │  - Validación    │
│  - UI/UX         │ ────────────────>  │  - Hashing      │
│  - Estado        │  Credenciales      │  - Base de datos│
│                  │  (sin hashing)     │                  │
│                  │                    │                  │
│  NO hace hashing │                    │  SÍ hace hashing│
└─────────────────┘                    └─────────────────┘
```

### Componentes:

1. **Frontend (Next.js)**
   - Ubicación: `src/app/(auth)/login/page.tsx`
   - Responsabilidad: Capturar credenciales del usuario
   - **NO realiza hashing** - Solo envía datos al backend

2. **Backend (Django)**
   - Ubicación: `https://pharma-api-vt24.onrender.com`
   - Responsabilidad: Validar, hashear y almacenar contraseñas
   - **SÍ realiza hashing** - Usa el sistema de autenticación de Django

---

## Flujo de Autenticación

### 1️⃣ **Registro de Usuario (Register)**

```mermaid
sequenceDiagram
    Usuario->>Frontend: Ingresa username, password, email
    Frontend->>Backend: POST /api/register/ {username, password, email}
    Backend->>Backend: Validar datos
    Backend->>Backend: HASH(password) usando PBKDF2
    Backend->>BaseDatos: Guardar usuario + hash
    Backend->>Frontend: Respuesta 201 {success, user}
    Frontend->>Usuario: Redirige al dashboard
```

**Código Frontend:**
```typescript
// src/app/(auth)/register/page.tsx
const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // Envía la contraseña en texto plano (HTTPS la protege)
    await register({
        username: formData.username,
        password: formData.password, // ← Texto plano
        email: formData.email
    });
};
```

**Proceso en el Backend (Django):**
```python
# Backend Django (ejemplo conceptual)
def register_user(username, password, email):
    # Django automáticamente hashea la contraseña
    user = User.objects.create_user(
        username=username,
        password=password,  # Django hashea esto internamente
        email=email
    )
    # La contraseña nunca se guarda en texto plano
    # Se guarda como: pbkdf2_sha256$260000$salt$hash
    return user
```

### 2️⃣ **Login (Inicio de Sesión)**

```mermaid
sequenceDiagram
    Usuario->>Frontend: Ingresa username, password
    Frontend->>Backend: POST /api/login/ {username, password}
    Backend->>BaseDatos: Buscar usuario por username
    Backend->>Backend: Obtener hash almacenado
    Backend->>Backend: HASH(password_ingresada) == hash_almacenado?
    alt Contraseña correcta
        Backend->>Backend: Crear sesión Django
        Backend->>Frontend: Respuesta 200 {success, user}
        Frontend->>Usuario: Redirige al dashboard
    else Contraseña incorrecta
        Backend->>Frontend: Respuesta 401 Unauthorized
        Frontend->>Usuario: Muestra error
    end
```

**Código Frontend:**
```typescript
// src/libs/api/auth.ts
export const login = async (credentials: LoginCredentials) => {
    // Envía credenciales al backend
    const response = await apiClient.post("/api/login/", {
        username: credentials.username,
        password: credentials.password // ← Texto plano (protegido por HTTPS)
    });
    return response.data;
};
```

**Proceso en el Backend (Django):**
```python
# Backend Django (ejemplo conceptual)
def login_user(username, password):
    user = User.objects.get(username=username)
    
    # Django compara el hash automáticamente
    if user.check_password(password):
        # La contraseña ingresada se hashea y compara con el hash almacenado
        login(request, user)  # Crea sesión Django
        return {"success": True, "user": user_data}
    else:
        return {"error": "Credenciales incorrectas"}, 401
```

---

## Implementación en el Backend (Django)

### Algoritmo de Hashing por Defecto

Django usa **PBKDF2 (Password-Based Key Derivation Function 2)** con **SHA-256**:

```
Formato del hash almacenado:
pbkdf2_sha256$260000$salt$hash

Donde:
- pbkdf2_sha256: Algoritmo usado
- 260000: Número de iteraciones (work factor)
- salt: Valor aleatorio único por contraseña
- hash: Resultado del hashing
```

### Características del Hashing de Django:

1. **Salt (Sal) Aleatorio**
   - Cada contraseña tiene un salt único
   - Previene ataques de rainbow tables
   - Ejemplo: `salt = "abc123xyz"` (único por usuario)

2. **Iteraciones (Work Factor)**
   - Por defecto: 260,000 iteraciones (Django 3.1+)
   - Hace el proceso más lento y resistente a fuerza bruta
   - Se puede aumentar para mayor seguridad

3. **Algoritmo PBKDF2**
   - Estándar NIST recomendado
   - Resistente a ataques de fuerza bruta
   - Compatible con diferentes funciones hash (SHA-256, SHA-512)

### Ejemplo de Hash Real:

```
Contraseña: "miPassword123"

Hash almacenado:
pbkdf2_sha256$260000$abc123def456$xyz789uvw012...

Desglose:
├─ Algoritmo: pbkdf2_sha256
├─ Iteraciones: 260000
├─ Salt: abc123def456
└─ Hash: xyz789uvw012...
```

### Proceso de Verificación:

```python
# Pseudocódigo del proceso de verificación
def verify_password(password_input, stored_hash):
    # 1. Extraer componentes del hash almacenado
    algorithm, iterations, salt, hash = stored_hash.split('$')
    
    # 2. Aplicar el mismo proceso al password ingresado
    new_hash = pbkdf2(
        password=password_input,
        salt=salt,
        iterations=int(iterations),
        hash_function=SHA256
    )
    
    # 3. Comparar hashes (comparación constante en tiempo)
    return constant_time_compare(new_hash, hash)
```

---

## Seguridad y Mejores Prácticas

### ✅ Lo que SÍ hace este sistema:

1. **HTTPS/TLS**
   - Las contraseñas se envían cifradas en tránsito
   - Previene interceptación (man-in-the-middle)

2. **Hashing en el Backend**
   - Las contraseñas nunca se almacenan en texto plano
   - Uso de salt único por contraseña
   - Algoritmo robusto (PBKDF2)

3. **Validación de Contraseñas**
   - Longitud mínima (configurado en backend)
   - Complejidad requerida (backend)

4. **Sesiones Seguras**
   - Django maneja sesiones de forma segura
   - Cookies con flags de seguridad (HttpOnly, Secure)

### ⚠️ Lo que NO se debe hacer:

1. **NO hashear en el Frontend**
   - El hash se convertiría en la "contraseña real"
   - Si alguien intercepta el hash, puede usarlo directamente
   - Pierde el propósito del hashing

2. **NO almacenar contraseñas en texto plano**
   - Nunca en la base de datos
   - Nunca en logs
   - Nunca en localStorage del navegador

3. **NO usar algoritmos débiles**
   - ❌ MD5 (obsoleto, vulnerable)
   - ❌ SHA1 (obsoleto, vulnerable)
   - ✅ PBKDF2, bcrypt, argon2 (recomendados)

---

## ¿Por qué NO se hace hashing en el Frontend?

### ❌ Problema del Hashing en el Frontend:

Si hasheamos en el frontend:

```javascript
// ❌ MAL - No hacer esto
const hashedPassword = hash(password); // "abc123..."
fetch('/api/login', {
    body: { username, password: hashedPassword }
});
```

**Problemas:**
1. El hash se convierte en la "contraseña real"
2. Si alguien intercepta el hash, puede usarlo directamente
3. No se puede cambiar el algoritmo sin invalidar todas las contraseñas
4. El salt debe ser conocido por el cliente (menos seguro)

### ✅ Solución Correcta (Backend Hashing):

```javascript
// ✅ BIEN - Hacer esto
fetch('/api/login', {
    body: { username, password: "textoPlano" } // HTTPS protege en tránsito
});
```

**Ventajas:**
1. El hash nunca sale del servidor
2. Se puede cambiar el algoritmo sin afectar al cliente
3. El salt permanece secreto en el servidor
4. Mayor seguridad general

---

## Resumen del Flujo Completo

### Registro:
```
Usuario → Frontend (texto plano) 
       → HTTPS (cifrado en tránsito)
       → Backend (recibe texto plano)
       → Backend hashea (PBKDF2 + salt)
       → Base de datos (solo hash almacenado)
```

### Login:
```
Usuario → Frontend (texto plano)
       → HTTPS (cifrado en tránsito)
       → Backend (recibe texto plano)
       → Backend hashea la contraseña ingresada
       → Backend compara con hash almacenado
       → Si coincide: crea sesión
       → Si no: error 401
```

---

## Referencias Técnicas

### Algoritmos de Hashing Recomendados:

1. **PBKDF2** (usado por Django por defecto)
   - Estándar NIST
   - Configurable (iteraciones)
   - Ampliamente soportado

2. **bcrypt**
   - Diseñado específicamente para contraseñas
   - Work factor incorporado
   - Resistente a GPU attacks

3. **Argon2**
   - Ganador del Password Hashing Competition
   - Más moderno y seguro
   - Requiere más recursos

### Configuración en Django:

```python
# settings.py
PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.PBKDF2PasswordHasher',
    'django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher',
    'django.contrib.auth.hashers.Argon2PasswordHasher',
    'django.contrib.auth.hashers.BCryptSHA256PasswordHasher',
]

# Aumentar iteraciones para mayor seguridad
PASSWORD_HASHERS[0] = 'django.contrib.auth.hashers.PBKDF2PasswordHasher'
PBKDF2_ITERATIONS = 320000  # Más iteraciones = más seguro pero más lento
```

---

## Conclusión

El sistema de hashing en esta aplicación:

✅ **Se realiza en el Backend (Django)** usando PBKDF2 con SHA-256  
✅ **Protege las contraseñas** con salt único y múltiples iteraciones  
✅ **Nunca almacena contraseñas** en texto plano  
✅ **Usa HTTPS** para proteger las contraseñas en tránsito  
✅ **Sigue mejores prácticas** de seguridad  

El frontend solo actúa como interfaz de usuario y **NO realiza ningún proceso de hashing**, lo cual es la práctica correcta y segura.

---

**Última actualización:** 2024  
**Versión del sistema:** Frontend Next.js + Backend Django

