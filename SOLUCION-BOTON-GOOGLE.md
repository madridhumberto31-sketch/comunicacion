# 🔧 Solución - Botón de Google no funciona

## 📋 **DIAGNÓSTICO PASO A PASO**

### **Paso 1: Prueba Básica**
1. Abre `test-simple.html` en tu navegador
2. Presiona **F12** para abrir Developer Tools
3. Ve a la pestaña **Console**
4. Haz clic en "Continuar con Google"
5. **Copia y pega TODOS los mensajes** que aparezcan en la consola

### **Paso 2: Verificaciones Comunes**

#### **🌐 Problema de Dominio**
Si ves error `auth/unauthorized-domain`:
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto `aplicacion-web-1c1d9`
3. Ve a **Authentication > Settings > Authorized domains**
4. Agrega estos dominios:
   - `localhost`
   - `127.0.0.1` 
   - Tu dominio actual (si es diferente)

#### **🚫 Popup Bloqueado**
Si ves error `auth/popup-blocked`:
1. En tu navegador, busca el ícono de popup bloqueado (🚫) en la barra de direcciones
2. Haz clic y selecciona "Permitir popups"
3. Recarga la página e intenta de nuevo

#### **📶 Problema de Red**
Si ves error `auth/network-request-failed`:
1. Verifica tu conexión a internet
2. Desactiva temporalmente antivirus/firewall
3. Prueba en modo incógnito
4. Prueba en otro navegador

### **Paso 3: Firebase Console - Verificación**

#### **🔑 Authentication Habilitado**
1. Ve a Firebase Console > tu proyecto
2. **Authentication > Sign-in method**
3. Verifica que **Google** esté **habilitado**
4. Si no está habilitado:
   - Haz clic en "Google"
   - Toggle "Enable"
   - Guarda los cambios

#### **🌍 Dominios Autorizados**
En **Authentication > Settings > Authorized domains**, debe incluir:
```
localhost
127.0.0.1
aplicacion-web-1c1d9.firebaseapp.com
```

### **Paso 4: Soluciones Alternativas**

#### **🔄 Opción 1: Reiniciar Firebase**
```javascript
// En la consola del navegador (F12), pega esto:
localStorage.clear();
sessionStorage.clear();
location.reload();
```

#### **🔄 Opción 2: Modo Redirect (en lugar de popup)**
Si los popups no funcionan, podemos cambiar a modo redirect:

1. Abre `app-simple.js`
2. Cambia `signInWithPopup` por `signInWithRedirect`
3. Guarda y prueba

#### **🔄 Opción 3: URL Local**
Prueba abrir el archivo como servidor local:
1. Instala Live Server (extensión de VS Code)
2. O usa Python: `python -m http.server 8000`
3. Abre `http://localhost:8000/test-simple.html`

### **Paso 5: Errores Comunes y Soluciones**

| Error | Causa | Solución |
|-------|-------|----------|
| `auth/popup-blocked` | Popup bloqueado | Permitir popups en el navegador |
| `auth/unauthorized-domain` | Dominio no autorizado | Agregar dominio en Firebase Console |
| `auth/network-request-failed` | Sin internet/firewall | Verificar conexión |
| `auth/popup-closed-by-user` | Usuario cerró popup | Intentar de nuevo |
| `Module not found` | Problema de imports | Verificar que sea HTTPS o localhost |

## 🚨 **SOLUCIÓN RÁPIDA - Si nada funciona**

### **Opción Emergency: Login Manual**
Si el botón de Google sigue sin funcionar, puedo crear un sistema de login temporal:

1. **Login con Email/Password**
2. **Login con código de verificación**
3. **Login offline (solo local)**

## 📞 **NECESITO TU FEEDBACK**

**Para ayudarte mejor, necesito que me digas:**

1. **¿Qué aparece en la consola** cuando haces clic en el botón?
2. **¿En qué navegador** estás probando? (Chrome, Firefox, Edge, Safari)
3. **¿Cómo abres el archivo?** (doble clic, servidor local, etc.)
4. **¿Hay algún ícono de popup bloqueado** en la barra de direcciones?
5. **¿Funciona la página `test-google.html`**?

## 🎯 **ARCHIVOS PARA PROBAR**

1. **`test-simple.html`** - Versión más simple (prueba esto primero)
2. **`test-google.html`** - Test con CDN de Firebase 
3. **`index.html`** - Aplicación completa

**Pruébalos en este orden y dime cuál funciona y cuál no.**

## ✅ **VERIFICACIÓN FINAL**

Una vez que funcione el login, verás:
- Mensaje "¡Login exitoso!" en la página
- Información del usuario (nombre, email)
- Logs verdes en la consola

¡Dime qué encuentras y te ayudo a solucionarlo! 🚀