# 🌟 SocialChat - Red Social de Mensajería Ultra Moderna

## 🎨 DISEÑO DE NIVEL MUNDIAL

Una aplicación con diseño glassmorphism, efectos de neón, animaciones fluidas y una experiencia visual IMPRESIONANTE que rivaliza con las mejores apps del mundo.

### ✨ **CARACTERÍSTICAS VISUALES PREMIUM:**

- 🌈 **Glassmorphism** - Efectos de vidrio esmerilado con blur
- ✨ **Neón & Glow Effects** - Resplandores y sombras de colores
- 🎭 **Animaciones Fluidas** - Transiciones suaves en todo
- 🎨 **5 Temas Dinámicos** - Cambio de color en tiempo real
- 🌊 **Fondo Animado** - Gradientes que se mueven
- 💎 **Transparencias** - Backdrop-filter en todo
- ⚡ **Micro-interacciones** - Hover effects en cada elemento
- 🎯 **Responsive 100%** - Perfecto en cualquier pantalla

### 🚀 **FUNCIONALIDADES COMPLETAS:**
- Mensajes instantáneos
- Envío de imágenes
- Mensajes de voz
- Búsqueda por nombre o teléfono con código de país
- Estados personalizados

### 📸 **Posts Estilo Instagram**
- Sube fotos con descripciones
- Feed de posts en tiempo real
- Likes y comentarios

### 📝 **Sistema de Notas**
- Crea notas personales
- 6 colores diferentes
- Edita y organiza tus notas

### 👤 **Perfil Completo**
- Sube tu foto de perfil
- Selector de país para teléfono
- Estado personalizado
- 5 temas de colores

### 🎨 **Diseño Moderno**
- Interfaz tipo Instagram/WhatsApp
- Animaciones suaves
- 100% responsive
- 5 temas de colores

## 🚀 Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar Firebase

Tu configuración ya está lista en `firebase-config.js`

#### A. Habilitar Authentication
1. Ve a: https://console.firebase.google.com/project/aplicacion-web-1c1d9/authentication/providers
2. Habilita **Email/Password**
3. Habilita **Google**

#### B. Crear Firestore Database
1. Ve a: https://console.firebase.google.com/project/aplicacion-web-1c1d9/firestore
2. Click en "Create database"
3. Selecciona "Start in test mode"
4. Elige ubicación (ej: us-central1)

#### C. Reglas de Firestore
En la pestaña "Rules", pega esto:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Mensajes
    match /messages/{messageId} {
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.senderId || 
         request.auth.uid == resource.data.receiverId);
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.senderId;
    }
    
    // Posts
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.authorId;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
    }
    
    // Notas
    match /notes/{noteId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
  }
}
```

#### D. Habilitar Storage
1. Ve a: https://console.firebase.google.com/project/aplicacion-web-1c1d9/storage
2. Click en "Get Started"
3. Selecciona "Start in test mode"

#### E. Reglas de Storage
En la pestaña "Rules", pega esto:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Avatares
    match /avatars/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == userId &&
        request.resource.size < 5 * 1024 * 1024; // Max 5MB
    }
    
    // Imágenes de chat
    match /images/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == userId &&
        request.resource.size < 10 * 1024 * 1024; // Max 10MB
    }
    
    // Posts
    match /posts/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == userId &&
        request.resource.size < 10 * 1024 * 1024; // Max 10MB
    }
    
    // Audio
    match /audio/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == userId &&
        request.resource.size < 5 * 1024 * 1024; // Max 5MB
    }
  }
}
```

### 3. Ejecutar la aplicación
```bash
npm run dev
```

Abre: http://localhost:5173/

## 🎯 Cómo Usar

### 1. Registro
- Click en "Continuar con Google" (recomendado)
- O completa el formulario:
  - Nombre completo
  - Selecciona tu país 🌍
  - Número de teléfono
  - Email y contraseña

### 2. Configurar Perfil
- Click en tu nombre o en ⚙️
- Sube tu foto de perfil
- Cambia tu número con código de país
- Personaliza tu estado
- Elige tu tema favorito

### 3. Chatear
- Busca por nombre o teléfono
- Envía mensajes de texto
- Envía imágenes 📸
- Graba mensajes de voz 🎤

### 4. Crear Posts
- Click en el botón "Posts" 📸
- Sube una foto
- Escribe una descripción
- ¡Publica!

### 5. Notas
- Click en la pestaña "Notas"
- Crea notas personales
- Elige un color
- Edita cuando quieras

## 🎨 Temas Disponibles

1. **Turquesa** (predeterminado) - Fresco y moderno
2. **Púrpura** - Elegante
3. **Azul** - Profesional
4. **Rosa** - Alegre
5. **Naranja** - Cálido

## 📱 Características Técnicas

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Build**: Vite 5.x
- **Backend**: Firebase
  - Authentication (Email + Google)
  - Firestore (Database)
  - Storage (Archivos)
- **Tiempo Real**: Firestore onSnapshot
- **Multimedia**: WebRTC para grabación de audio

## 🌍 Países Soportados

- 🇺🇸 Estados Unidos (+1)
- 🇲🇽 México (+52)
- 🇦🇷 Argentina (+54)
- 🇨🇱 Chile (+56)
- 🇨🇴 Colombia (+57)
- 🇵🇪 Perú (+51)
- 🇻🇪 Venezuela (+58)
- 🇪🇸 España (+34)
- 🇧🇷 Brasil (+55)

## 🔒 Seguridad

- Autenticación segura con Firebase
- Reglas de seguridad estrictas
- Mensajes cifrados en tránsito
- Storage con límites de tamaño
- Validación en cliente y servidor

## 📦 Estructura

```
social-chat/
├── index.html          # Estructura HTML
├── styles.css          # Estilos modernos
├── app.js              # Lógica completa
├── firebase-config.js  # Config de Firebase
├── package.json        # Dependencias
└── README.md          # Este archivo
```

## 🐛 Solución de Problemas

**No puedo enviar imágenes:**
- Verifica que Storage esté habilitado
- Revisa las reglas de Storage

**No puedo grabar audio:**
- Permite el acceso al micrófono en tu navegador
- Solo funciona en HTTPS o localhost

**Los posts no se cargan:**
- Verifica las reglas de Firestore
- Asegúrate de estar autenticado

## 💡 Tips

1. Usa Google Sign-In para acceso rápido
2. Los códigos de país facilitan encontrar contactos
3. Las notas son privadas, solo tú las ves
4. Los posts son públicos para todos los usuarios
5. Los audios se guardan en formato WebM

## 🚀 Próximas Mejoras

- [ ] Chats grupales
- [ ] Videollamadas
- [ ] Stories temporales
- [ ] Reacciones a mensajes
- [ ] Modo oscuro
- [ ] Notificaciones push
- [ ] App móvil nativa

## 📄 Licencia

MIT License - Úsalo libremente

---

**¡Disfruta SocialChat! 🎉**

Una experiencia completa de red social y mensajería en tiempo real.
