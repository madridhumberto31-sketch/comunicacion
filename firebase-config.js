// Configuración de Firebase
export const firebaseConfig = {
  apiKey: "AIzaSyAcRQSGlBBsBucSIgGQbAi9oRiwSI60pC4",
  authDomain: "aplicacion-web-1c1d9.firebaseapp.com",
  projectId: "aplicacion-web-1c1d9",
  storageBucket: "aplicacion-web-1c1d9.firebasestorage.app",
  messagingSenderId: "76883148031",
  appId: "1:76883148031:web:433d45ad43e2f8d412a0ca"
};

/*
PASOS PARA CONFIGURAR FIREBASE:

1. Ve a https://console.firebase.google.com/
2. Crea un nuevo proyecto o selecciona uno existente
3. En la página del proyecto, haz clic en el ícono web (</>)
4. Registra tu aplicación
5. Copia la configuración que te proporciona Firebase
6. Reemplaza los valores arriba con tu configuración

7. Habilita los siguientes servicios en tu proyecto de Firebase:
   
   a) Authentication:
      - Ve a Authentication > Sign-in method
      - Habilita "Email/Password"
   
   b) Firestore Database:
      - Ve a Firestore Database > Create database
      - Selecciona "Start in test mode" (para desarrollo)
      - Escoge una ubicación
   
   c) Reglas de seguridad de Firestore (en la pestaña "Rules"):
      
      rules_version = '2';
      service cloud.firestore {
        match /databases/{database}/documents {
          // Usuarios pueden leer su propio perfil y otros perfiles
          match /users/{userId} {
            allow read: if request.auth != null;
            allow write: if request.auth != null && request.auth.uid == userId;
          }
          
          // Mensajes solo accesibles por los participantes
          match /messages/{messageId} {
            allow read: if request.auth != null && 
              (request.auth.uid == resource.data.senderId || 
               request.auth.uid == resource.data.receiverId);
            allow create: if request.auth != null && 
              request.auth.uid == request.resource.data.senderId;
          }
          
          // Conversaciones solo accesibles por los participantes
          match /conversations/{conversationId} {
            allow read: if request.auth != null && 
              request.auth.uid in resource.data.participants;
            allow write: if request.auth != null && 
              request.auth.uid in request.resource.data.participants;
          }
        }
      }
*/
