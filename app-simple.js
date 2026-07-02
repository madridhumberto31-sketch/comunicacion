// Versión simplificada para debug del botón de Google

console.log('🚀 Iniciando app simple...');

// Importar Firebase
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';

// Configuración Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAcRQSGlBBsBucSIgGQbAi9oRiwSI60pC4",
    authDomain: "aplicacion-web-1c1d9.firebaseapp.com",
    projectId: "aplicacion-web-1c1d9",
    storageBucket: "aplicacion-web-1c1d9.firebasestorage.app",
    messagingSenderId: "76883148031",
    appId: "1:76883148031:web:433d45ad43e2f8d412a0ca"
};

// Inicializar Firebase
console.log('🔥 Inicializando Firebase...');
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
console.log('✅ Firebase inicializado');

// Elementos DOM
let googleLoginBtn, debugStatus, testBtn, debugInfo;

// Función para mostrar estado
function updateDebugStatus(message, isError = false) {
    console.log(message);
    if (debugStatus) {
        debugStatus.textContent = message;
        debugStatus.style.color = isError ? 'red' : 'green';
    }
}

// Inicializar cuando DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM cargado');
    
    // Obtener elementos
    googleLoginBtn = document.getElementById('google-login-btn');
    debugStatus = document.getElementById('debug-status');
    testBtn = document.getElementById('test-btn');
    debugInfo = document.getElementById('debug-info');
    
    updateDebugStatus('DOM cargado correctamente');
    
    // Verificar elementos
    console.log('Botón Google:', googleLoginBtn);
    console.log('Debug Status:', debugStatus);
    
    if (!googleLoginBtn) {
        updateDebugStatus('❌ ERROR: No se encontró el botón de Google', true);
        return;
    }
    
    updateDebugStatus('✅ Botón de Google encontrado');
    
    // Configurar botón de test
    if (testBtn) {
        testBtn.style.display = 'block';
        testBtn.addEventListener('click', () => {
            debugInfo.style.display = debugInfo.style.display === 'none' ? 'block' : 'none';
        });
    }
    
    // Configurar botón de Google
    googleLoginBtn.addEventListener('click', async (e) => {
        console.log('🚀 Botón presionado');
        e.preventDefault();
        
        updateDebugStatus('🔑 Iniciando login con Google...');
        
        // Cambiar estado del botón
        const originalText = googleLoginBtn.innerHTML;
        googleLoginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Conectando...';
        googleLoginBtn.disabled = true;
        
        try {
            updateDebugStatus('📂 Abriendo popup...');
            const result = await signInWithPopup(auth, googleProvider);
            
            updateDebugStatus('✅ ¡Login exitoso!');
            console.log('Usuario:', result.user);
            
            // Mostrar información del usuario
            alert(`¡Hola ${result.user.displayName}!\nEmail: ${result.user.email}\n\n¡El login funciona correctamente!`);
            
        } catch (error) {
            console.error('❌ Error:', error);
            updateDebugStatus(`❌ Error: ${error.code}`, true);
            
            let errorMessage = 'Error desconocido';
            
            switch (error.code) {
                case 'auth/popup-blocked':
                    errorMessage = 'Popup bloqueado. Habilita popups para este sitio.';
                    break;
                case 'auth/popup-closed-by-user':
                    errorMessage = 'Popup cerrado. Intenta de nuevo.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Error de red. Verifica tu conexión.';
                    break;
                case 'auth/unauthorized-domain':
                    errorMessage = 'Dominio no autorizado en Firebase.';
                    break;
                default:
                    errorMessage = error.message;
            }
            
            alert('Error en el login:\n' + errorMessage);
            
        } finally {
            // Restaurar botón
            googleLoginBtn.innerHTML = originalText;
            googleLoginBtn.disabled = false;
        }
    });
    
    updateDebugStatus('✅ Event listeners configurados');
});

console.log('✅ Script cargado completamente');