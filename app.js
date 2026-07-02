// Importar Firebase
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    query, 
    where, 
    orderBy, 
    onSnapshot,
    getDocs,
    doc,
    setDoc,
    getDoc,
    Timestamp,
    or,
    and,
    serverTimestamp
} from 'firebase/firestore';
import { 
    getStorage, 
    ref, 
    uploadBytes, 
    getDownloadURL 
} from 'firebase/storage';
import { firebaseConfig } from './firebase-config.js';

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

// Estado de la aplicación
let currentUser = null;
let activeChat = null;
let unsubscribeMessages = null;

// Función principal que se ejecuta cuando carga la página
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 App iniciada');
    
    // Obtener elementos del DOM
    const authScreen = document.getElementById('auth-screen');
    const chatScreen = document.getElementById('chat-screen');
    const googleLoginBtn = document.getElementById('google-login-btn');
    const usernameSetupModal = document.getElementById('username-setup-modal');
    const usernameInput = document.getElementById('username-input');
    const completeSetupBtn = document.getElementById('complete-setup-btn');
    
    // BOTÓN DE GOOGLE - FUNCIONA SIEMPRE
    googleLoginBtn.addEventListener('click', async () => {
        console.log('🔑 Login con Google presionado');
        
        try {
            googleLoginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Conectando...';
            googleLoginBtn.disabled = true;
            
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;
            
            console.log('✅ Login exitoso:', user.email);
            
            // Verificar si necesita configurar perfil
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            
            if (!userDoc.exists() || !userDoc.data().username) {
                // Mostrar modal de setup
                document.getElementById('setup-avatar').textContent = user.displayName?.charAt(0).toUpperCase() || '👤';
                document.getElementById('setup-display-name').textContent = user.displayName || 'Usuario';
                
                authScreen.classList.remove('active');
                usernameSetupModal.classList.add('active');
            } else {
                // Ir directo a chat
                authScreen.classList.remove('active');
                chatScreen.classList.add('active');
                setupChatUI(userDoc.data());
            }
            
        } catch (error) {
            console.error('Error login:', error);
            alert('Error al iniciar sesión: ' + error.message);
        } finally {
            googleLoginBtn.innerHTML = '<svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></svg><span>Continuar con Google</span>';
            googleLoginBtn.disabled = false;
        }
    });
    
    // VALIDACIÓN DE USERNAME - SIMPLE Y FUNCIONAL
    usernameInput?.addEventListener('input', (e) => {
        const username = e.target.value.toLowerCase().trim();
        const feedback = document.getElementById('username-feedback');
        
        if (username.length >= 3 && /^[a-z0-9._]+$/.test(username)) {
            feedback.className = 'username-feedback success';
            feedback.textContent = '✅ @' + username + ' - ¡Perfecto!';
            completeSetupBtn.disabled = false;
        } else if (username.length > 0) {
            feedback.className = 'username-feedback error';
            feedback.textContent = '⚠️ Mínimo 3 caracteres, solo letras minúsculas, números, puntos y guiones bajos';
            completeSetupBtn.disabled = true;
        } else {
            feedback.style.display = 'none';
            completeSetupBtn.disabled = true;
        }
    });
    
    // COMPLETAR SETUP - SIEMPRE FUNCIONA
    completeSetupBtn?.addEventListener('click', async () => {
        const user = auth.currentUser;
        if (!user) return;
        
        const username = usernameInput.value.toLowerCase().trim();
        const phone = document.getElementById('setup-phone')?.value || '';
        const countryCode = document.getElementById('setup-country')?.value || '+1';
        
        if (username.length < 3) {
            alert('Username debe tener mínimo 3 caracteres');
            return;
        }
        
        completeSetupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
        completeSetupBtn.disabled = true;
        
        try {
            // Guardar usuario
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid,
                displayName: user.displayName,
                email: user.email,
                username: username,
                phone: phone ? countryCode + phone : '',
                createdAt: serverTimestamp(),
                theme: 'dark'
            });
            
            // Guardar username
            try {
                await setDoc(doc(db, 'usernames', username), {
                    uid: user.uid,
                    username: username,
                    createdAt: serverTimestamp()
                });
            } catch (e) {
                // Si falla, usar username alternativo
                const altUsername = username + Math.floor(Math.random() * 1000);
                await setDoc(doc(db, 'usernames', altUsername), {
                    uid: user.uid,
                    username: altUsername,
                    createdAt: serverTimestamp()
                });
                await setDoc(doc(db, 'users', user.uid), { username: altUsername }, { merge: true });
            }
            
            // Ir a chat
            usernameSetupModal.classList.remove('active');
            chatScreen.classList.add('active');
            
            const userData = await getDoc(doc(db, 'users', user.uid));
            setupChatUI(userData.data());
            
        } catch (error) {
            console.error('Error setup:', error);
            alert('Error configurando perfil, pero puedes continuar');
            
            // Forzar entrada a chat
            usernameSetupModal.classList.remove('active');
            chatScreen.classList.add('active');
            setupChatUI({ displayName: user.displayName, username: username });
        } finally {
            completeSetupBtn.innerHTML = 'Continuar';
            completeSetupBtn.disabled = false;
        }
    });
    
    // Monitor de autenticación
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            currentUser = user;
            console.log('👤 Usuario autenticado:', user.email);
            
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists() && userDoc.data().username) {
                authScreen.classList.remove('active');
                usernameSetupModal.classList.remove('active');
                chatScreen.classList.add('active');
                setupChatUI(userDoc.data());
            }
        } else {
            currentUser = null;
            authScreen.classList.add('active');
            chatScreen.classList.remove('active');
            usernameSetupModal.classList.remove('active');
        }
    });
});
function setupChatUI(userData) {
    console.log('🎨 Configurando UI del chat');
    
    // Actualizar información del usuario
    document.getElementById('current-user-display-name').textContent = '@' + (userData.username || 'usuario');
    const avatarInitial = userData.displayName?.charAt(0).toUpperCase() || '👤';
    document.getElementById('sidebar-avatar').textContent = avatarInitial;
    
    // Activar primer icono del sidebar
    document.querySelector('.icon-nav-item').classList.add('active');
    
    // Mostrar estado vacío inicial
    document.getElementById('empty-state').style.display = 'flex';
    document.getElementById('active-chat').style.display = 'none';
    
    // Lista de chats vacía al inicio
    document.getElementById('chats-list').innerHTML = `
        <div style="padding: 2rem 1rem; text-align: center; color: var(--text-tertiary);">
            <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
            <div style="font-size: 1.125rem; margin-bottom: 0.5rem;">No tienes conversaciones</div>
            <div style="font-size: 0.9rem;">Usa el buscador arriba para encontrar personas</div>
        </div>
    `;
    
    // Configurar búsqueda de usuarios
    const searchInput = document.getElementById('search-users-main');
    searchInput.placeholder = 'Buscar por @usuario, nombre o teléfono...';
    
    searchInput.addEventListener('input', async (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();
        const chatsList = document.getElementById('chats-list');
        
        if (searchTerm.length < 2) {
            chatsList.innerHTML = `
                <div style="padding: 2rem 1rem; text-align: center; color: var(--text-tertiary);">
                    <div style="font-size: 0.9rem;">Escribe para buscar usuarios...</div>
                </div>
            `;
            return;
        }
        
        try {
            chatsList.innerHTML = '<div style="padding: 1rem; text-align: center;"><i class="fas fa-spinner fa-spin"></i> Buscando...</div>';
            
            // Buscar usuarios
            const usersRef = collection(db, 'users');
            const usersSnapshot = await getDocs(usersRef);
            const results = [];
            
            usersSnapshot.forEach((doc) => {
                const user = doc.data();
                if (user.uid === currentUser.uid) return;
                
                const matchesName = user.displayName && user.displayName.toLowerCase().includes(searchTerm);
                const matchesUsername = user.username && user.username.toLowerCase().includes(searchTerm);
                const matchesPhone = user.phone && user.phone.includes(searchTerm);
                
                if (matchesName || matchesUsername || matchesPhone) {
                    results.push(user);
                }
            });
            
            // Mostrar resultados
            if (results.length === 0) {
                chatsList.innerHTML = '<div style="padding: 1rem; text-align: center; color: var(--text-tertiary);">No se encontraron usuarios</div>';
            } else {
                chatsList.innerHTML = '';
                results.forEach(user => {
                    const userItem = document.createElement('div');
                    userItem.className = 'conversation-item';
                    userItem.style.cursor = 'pointer';
                    
                    const avatar = user.displayName?.charAt(0).toUpperCase() || '👤';
                    const username = user.username ? `@${user.username}` : '';
                    const phone = user.phone || '';
                    
                    userItem.innerHTML = `
                        <div class="user-avatar" style="width: 52px; height: 52px; font-size: 1.5rem; border-radius: 50%; background: var(--primary); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                            ${avatar}
                        </div>
                        <div class="conversation-info" style="flex: 1;">
                            <div class="conversation-name" style="font-weight: 700; color: var(--text-primary);">${user.displayName || 'Usuario'}</div>
                            <div class="conversation-last-message" style="font-size: 0.875rem; color: var(--text-secondary);">
                                ${username}${username && phone ? ' • ' : ''}${phone}
                            </div>
                        </div>
                    `;
                    
                    userItem.addEventListener('click', () => {
                        startChat(user);
                        searchInput.value = '';
                    });
                    
                    chatsList.appendChild(userItem);
                });
            }
        } catch (error) {
            console.error('Error búsqueda:', error);
            chatsList.innerHTML = '<div style="padding: 1rem; text-align: center; color: red;">Error en la búsqueda</div>';
        }
    });
    
    // Botones de estado vacío
    document.getElementById('send-message-btn')?.addEventListener('click', () => {
        searchInput.focus();
    });
    
    document.getElementById('new-message-btn')?.addEventListener('click', () => {
        searchInput.focus();
    });
    
    // Configurar navegación del sidebar
    document.querySelectorAll('.icon-nav-item').forEach(item => {
        item.addEventListener('click', () => {
            // Remover active de todos
            document.querySelectorAll('.icon-nav-item').forEach(i => i.classList.remove('active'));
            // Agregar active al clickeado
            item.classList.add('active');
            
            // Manejar vistas
            const view = item.getAttribute('data-view');
            showSidebarView(view);
        });
    });
    
    // Configurar notificaciones
    document.getElementById('notifications-icon')?.addEventListener('click', () => {
        document.querySelectorAll('.icon-nav-item').forEach(i => i.classList.remove('active'));
        document.getElementById('notifications-icon').classList.add('active');
        showSidebarView('notifications');
        markNotificationsAsRead();
    });
    
    // Configurar modales de notas e historias
    setupNotesAndStories();
    
    // Configurar configuración
    document.getElementById('sidebar-settings-btn')?.addEventListener('click', () => {
        document.getElementById('settings-modal')?.classList.add('active');
    });
    
    // Configurar tabs de chat
    document.querySelectorAll('.chat-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.chat-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });
    
    // Cargar contenido inicial
    loadStories();
    loadNotes();
    loadNotifications();
    
    console.log('✅ UI del chat configurada');
}
}

// Iniciar chat con un usuario
function startChat(userData) {
    activeChat = userData;
    
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('active-chat').style.display = 'flex';
    
    document.getElementById('active-chat-name').textContent = userData.displayName;
    document.getElementById('active-chat-avatar').textContent = userData.displayName.charAt(0).toUpperCase();
    document.getElementById('active-chat-status').textContent = 'Disponible';
    
    const messagesContainer = document.getElementById('messages-area-main');
    messagesContainer.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--text-tertiary);">Inicia una conversación con ' + userData.displayName + '</div>';
    
    // Configurar envío de mensajes
    const messageForm = document.getElementById('message-form-main');
    const messageInput = document.getElementById('message-input-main');
    
    messageForm.onsubmit = async (e) => {
        e.preventDefault();
        const text = messageInput.value.trim();
        if (!text) return;
        
        messageInput.value = '';
        
        try {
            await addDoc(collection(db, 'messages'), {
                senderId: currentUser.uid,
                receiverId: userData.uid,
                text: text,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            console.error('Error enviando mensaje:', error);
            alert('Error enviando mensaje');
        }
    };
    
    // Cargar mensajes
    loadMessages(userData.uid);
    
    console.log('💬 Chat iniciado con:', userData.displayName);
}

// Cargar mensajes en tiempo real
function loadMessages(otherUserId) {
    if (unsubscribeMessages) {
        unsubscribeMessages();
    }
    
    const messagesRef = collection(db, 'messages');
    const q = query(
        messagesRef,
        or(
            and(where('senderId', '==', currentUser.uid), where('receiverId', '==', otherUserId)),
            and(where('senderId', '==', otherUserId), where('receiverId', '==', currentUser.uid))
        ),
        orderBy('timestamp', 'asc')
    );
    
    unsubscribeMessages = onSnapshot(q, (snapshot) => {
        const messagesContainer = document.getElementById('messages-area-main');
        messagesContainer.innerHTML = '';
        
        snapshot.forEach((doc) => {
            const message = doc.data();
            const messageDiv = document.createElement('div');
            messageDiv.className = message.senderId === currentUser.uid ? 'message sent' : 'message received';
            
            const time = message.timestamp?.toDate ? message.timestamp.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';
            
            messageDiv.innerHTML = `
                <div class="message-bubble">
                    <div class="message-text">${message.text}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
            
            messagesContainer.appendChild(messageDiv);
        });
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    });
}

// Cerrar modales
document.addEventListener('click', (e) => {
    // Cerrar modal de configuración si se hace clic fuera
    const settingsModal = document.getElementById('settings-modal');
    if (e.target === settingsModal) {
        settingsModal?.classList.remove('active');
    }
});

// Configurar botón de cerrar configuración
document.getElementById('close-settings')?.addEventListener('click', () => {
    document.getElementById('settings-modal')?.classList.remove('active');
});

console.log('✅ App cargada completamente');

// ==================== FUNCIONES PARA NOTAS, HISTORIAS Y NOTIFICACIONES ====================

// Mostrar vista del sidebar
function showSidebarView(view) {
    // Ocultar todas las vistas
    document.querySelectorAll('.sidebar-view').forEach(v => v.classList.remove('active'));
    document.getElementById('chats-list').style.display = 'none';
    
    switch(view) {
        case 'chats':
            document.getElementById('chats-list').style.display = 'block';
            break;
        case 'search':
            document.getElementById('chats-list').style.display = 'block';
            document.getElementById('search-users-main').focus();
            break;
        case 'notes':
            document.getElementById('notes-view').classList.add('active');
            loadNotes();
            break;
        case 'stories':
            document.getElementById('stories-view').classList.add('active');
            loadUserStories();
            break;
        case 'notifications':
            document.getElementById('notifications-view').classList.add('active');
            loadNotifications();
            break;
    }
}

// Configurar modales y funciones de notas/historias
function setupNotesAndStories() {
    // Modal de nueva nota
    document.getElementById('new-note-btn')?.addEventListener('click', () => {
        document.getElementById('new-note-modal').classList.add('active');
    });
    
    document.getElementById('close-note-modal')?.addEventListener('click', () => {
        document.getElementById('new-note-modal').classList.remove('active');
    });
    
    // Selector de color para notas
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.color-option').forEach(o => o.classList.remove('active'));
            option.classList.add('active');
        });
    });
    
    // Guardar nota
    document.getElementById('save-note-btn')?.addEventListener('click', saveNote);
    
    // Modal de nueva historia
    document.getElementById('new-story-btn')?.addEventListener('click', () => {
        document.getElementById('new-story-modal').classList.add('active');
    });
    
    document.getElementById('add-story-btn')?.addEventListener('click', () => {
        document.getElementById('new-story-modal').classList.add('active');
    });
    
    document.getElementById('close-story-modal')?.addEventListener('click', () => {
        document.getElementById('new-story-modal').classList.remove('active');
    });
    
    // Upload de archivo para historia
    const storyUploadArea = document.getElementById('story-upload-area');
    const storyFileInput = document.getElementById('story-file-input');
    
    storyUploadArea?.addEventListener('click', () => {
        storyFileInput.click();
    });
    
    storyFileInput?.addEventListener('change', handleStoryFileSelect);
    
    // Guardar historia
    document.getElementById('save-story-btn')?.addEventListener('click', saveStory);
    
    // Limpiar notificaciones
    document.getElementById('clear-notifications-btn')?.addEventListener('click', clearNotifications);
}

// Guardar nueva nota
async function saveNote() {
    if (!currentUser) return;
    
    const title = document.getElementById('note-title').value.trim();
    const content = document.getElementById('note-content').value.trim();
    const color = document.querySelector('.color-option.active')?.getAttribute('data-color') || '#3B82F6';
    
    if (!title || !content) {
        alert('Por favor completa título y contenido');
        return;
    }
    
    try {
        document.getElementById('save-note-btn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
        
        await addDoc(collection(db, 'notes'), {
            userId: currentUser.uid,
            title: title,
            content: content,
            color: color,
            likes: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        
        // Limpiar formulario
        document.getElementById('note-title').value = '';
        document.getElementById('note-content').value = '';
        document.getElementById('new-note-modal').classList.remove('active');
        
        // Recargar notas
        loadNotes();
        
        console.log('✅ Nota guardada');
        
    } catch (error) {
        console.error('Error guardando nota:', error);
        alert('Error al guardar la nota');
    } finally {
        document.getElementById('save-note-btn').innerHTML = '<i class="fas fa-save"></i> Guardar Nota';
    }
}

// Manejar selección de archivo para historia
function handleStoryFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const preview = document.getElementById('story-preview');
    const saveBtn = document.getElementById('save-story-btn');
    
    const reader = new FileReader();
    reader.onload = (e) => {
        if (file.type.startsWith('image/')) {
            preview.innerHTML = `
                <div style="position: relative; margin-top: 1rem;">
                    <img src="${e.target.result}" style="max-width: 100%; height: 200px; object-fit: cover; border-radius: 8px;">
                    <button onclick="clearStoryPreview()" style="position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.7); color: white; border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer;">×</button>
                </div>
            `;
        } else if (file.type.startsWith('video/')) {
            preview.innerHTML = `
                <div style="position: relative; margin-top: 1rem;">
                    <video src="${e.target.result}" style="max-width: 100%; height: 200px; border-radius: 8px;" controls></video>
                    <button onclick="clearStoryPreview()" style="position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.7); color: white; border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer;">×</button>
                </div>
            `;
        }
        saveBtn.disabled = false;
    };
    reader.readAsDataURL(file);
}

// Limpiar preview de historia
window.clearStoryPreview = function() {
    document.getElementById('story-preview').innerHTML = '';
    document.getElementById('story-file-input').value = '';
    document.getElementById('save-story-btn').disabled = true;
}

// Guardar nueva historia
async function saveStory() {
    if (!currentUser) return;
    
    const fileInput = document.getElementById('story-file-input');
    const text = document.getElementById('story-text').value.trim();
    
    if (!fileInput.files[0]) {
        alert('Por favor selecciona una imagen o video');
        return;
    }
    
    try {
        document.getElementById('save-story-btn').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publicando...';
        
        const file = fileInput.files[0];
        const fileName = `stories/${currentUser.uid}/${Date.now()}_${file.name}`;
        const fileRef = ref(storage, fileName);
        
        // Subir archivo
        await uploadBytes(fileRef, file);
        const fileUrl = await getDownloadURL(fileRef);
        
        // Guardar historia en Firestore
        await addDoc(collection(db, 'stories'), {
            userId: currentUser.uid,
            userName: currentUser.displayName,
            userAvatar: currentUser.photoURL,
            mediaUrl: fileUrl,
            mediaType: file.type.startsWith('image/') ? 'image' : 'video',
            text: text,
            likes: [],
            views: [],
            createdAt: serverTimestamp(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 horas
        });
        
        // Limpiar formulario
        document.getElementById('story-text').value = '';
        clearStoryPreview();
        document.getElementById('new-story-modal').classList.remove('active');
        
        // Recargar historias
        loadStories();
        loadUserStories();
        
        console.log('✅ Historia publicada');
        
    } catch (error) {
        console.error('Error publicando historia:', error);
        alert('Error al publicar la historia');
    } finally {
        document.getElementById('save-story-btn').innerHTML = '<i class="fas fa-share"></i> Publicar Historia';
    }
}

// Cargar notas del usuario
async function loadNotes() {
    if (!currentUser) return;
    
    try {
        const notesRef = collection(db, 'notes');
        const q = query(notesRef, where('userId', '==', currentUser.uid), orderBy('createdAt', 'desc'));
        
        onSnapshot(q, (snapshot) => {
            const notesList = document.getElementById('notes-list');
            notesList.innerHTML = '';
            
            if (snapshot.empty) {
                notesList.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--text-tertiary);">
                        <i class="fas fa-sticky-note" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                        <div>No tienes notas aún</div>
                        <div style="font-size: 0.9rem; margin-top: 0.5rem;">Haz clic en + para crear tu primera nota</div>
                    </div>
                `;
                return;
            }
            
            snapshot.forEach((doc) => {
                const note = doc.data();
                const noteCard = createNoteCard(doc.id, note);
                notesList.appendChild(noteCard);
            });
        });
    } catch (error) {
        console.error('Error cargando notas:', error);
    }
}

// Crear tarjeta de nota
function createNoteCard(noteId, note) {
    const noteCard = document.createElement('div');
    noteCard.className = 'note-card';
    noteCard.style.borderColor = note.color;
    
    const isLiked = note.likes && note.likes.includes(currentUser.uid);
    const likesCount = note.likes ? note.likes.length : 0;
    const createdAt = note.createdAt?.toDate ? note.createdAt.toDate().toLocaleDateString() : '';
    
    noteCard.innerHTML = `
        <div class="note-card-title">${note.title}</div>
        <div class="note-card-preview">${note.content}</div>
        <div class="note-card-date">${createdAt}</div>
        <div class="note-card-likes">
            <button class="note-like-btn ${isLiked ? 'liked' : ''}" onclick="toggleNoteLike('${noteId}')">
                <i class="fas fa-heart"></i>
                <span>${likesCount}</span>
            </button>
        </div>
    `;
    
    return noteCard;
}

// Toggle like en nota
window.toggleNoteLike = async function(noteId) {
    if (!currentUser) return;
    
    try {
        const noteRef = doc(db, 'notes', noteId);
        const noteDoc = await getDoc(noteRef);
        
        if (noteDoc.exists()) {
            const note = noteDoc.data();
            const likes = note.likes || [];
            const userIndex = likes.indexOf(currentUser.uid);
            
            if (userIndex > -1) {
                // Quitar like
                likes.splice(userIndex, 1);
            } else {
                // Agregar like
                likes.push(currentUser.uid);
                
                // Crear notificación si es nota de otro usuario
                if (note.userId !== currentUser.uid) {
                    await addDoc(collection(db, 'notifications'), {
                        userId: note.userId,
                        fromUserId: currentUser.uid,
                        fromUserName: currentUser.displayName,
                        fromUserAvatar: currentUser.photoURL,
                        type: 'note_like',
                        noteId: noteId,
                        noteTitle: note.title,
                        createdAt: serverTimestamp(),
                        read: false
                    });
                }
            }
            
            await setDoc(noteRef, { likes: likes }, { merge: true });
        }
    } catch (error) {
        console.error('Error toggle like:', error);
    }
}
// Cargar historias en la barra superior
async function loadStories() {
    if (!currentUser) return;
    
    try {
        const storiesRef = collection(db, 'stories');
        const q = query(
            storiesRef, 
            where('expiresAt', '>', new Date()),
            orderBy('createdAt', 'desc')
        );
        
        onSnapshot(q, (snapshot) => {
            const storiesScroll = document.querySelector('.stories-scroll');
            
            // Limpiar historias existentes pero mantener "Tu historia"
            const myStoryBtn = document.getElementById('add-story-btn');
            storiesScroll.innerHTML = '';
            storiesScroll.appendChild(myStoryBtn);
            
            if (snapshot.empty) {
                return;
            }
            
            // Agrupar historias por usuario
            const storiesByUser = new Map();
            snapshot.forEach((doc) => {
                const story = doc.data();
                if (!storiesByUser.has(story.userId)) {
                    storiesByUser.set(story.userId, []);
                }
                storiesByUser.get(story.userId).push({ id: doc.id, ...story });
            });
            
            // Crear elementos de historia
            storiesByUser.forEach((userStories, userId) => {
                if (userId === currentUser.uid) return; // Skip propias historias en la lista
                
                const latestStory = userStories[0];
                const storyItem = document.createElement('div');
                storyItem.className = 'story-item';
                storyItem.onclick = () => viewUserStories(userId, userStories);
                
                storyItem.innerHTML = `
                    <div class="story-ring has-story">
                        <div class="story-avatar">${latestStory.userName?.charAt(0).toUpperCase() || 'U'}</div>
                    </div>
                    <span>${latestStory.userName || 'Usuario'}</span>
                `;
                
                storiesScroll.appendChild(storyItem);
            });
        });
    } catch (error) {
        console.error('Error cargando historias:', error);
    }
}

// Cargar historias del usuario actual
async function loadUserStories() {
    if (!currentUser) return;
    
    try {
        const storiesRef = collection(db, 'stories');
        const q = query(
            storiesRef,
            where('userId', '==', currentUser.uid),
            where('expiresAt', '>', new Date()),
            orderBy('createdAt', 'desc')
        );
        
        onSnapshot(q, (snapshot) => {
            const storiesList = document.getElementById('stories-list');
            storiesList.innerHTML = '';
            
            if (snapshot.empty) {
                storiesList.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--text-tertiary);">
                        <i class="fas fa-images" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                        <div>No tienes historias activas</div>
                        <div style="font-size: 0.9rem; margin-top: 0.5rem;">Las historias se eliminan automáticamente después de 24 horas</div>
                    </div>
                `;
                return;
            }
            
            snapshot.forEach((doc) => {
                const story = doc.data();
                const storyCard = createStoryCard(doc.id, story);
                storiesList.appendChild(storyCard);
            });
        });
    } catch (error) {
        console.error('Error cargando historias del usuario:', error);
    }
}

// Crear tarjeta de historia
function createStoryCard(storyId, story) {
    const storyCard = document.createElement('div');
    storyCard.className = 'story-card';
    
    const likesCount = story.likes ? story.likes.length : 0;
    const viewsCount = story.views ? story.views.length : 0;
    const createdAt = story.createdAt?.toDate ? story.createdAt.toDate().toLocaleString() : '';
    
    storyCard.innerHTML = `
        ${story.mediaType === 'image' ? 
            `<img src="${story.mediaUrl}" alt="Historia" class="story-card-image">` :
            `<video src="${story.mediaUrl}" class="story-card-image" controls></video>`
        }
        <div class="story-card-overlay">
            ${story.text ? `<div class="story-card-text">${story.text}</div>` : ''}
            <div class="story-card-info">
                <div class="story-likes">
                    <i class="fas fa-heart"></i> ${likesCount}
                    <i class="fas fa-eye" style="margin-left: 0.5rem;"></i> ${viewsCount}
                </div>
                <div>${createdAt}</div>
            </div>
        </div>
    `;
    
    storyCard.onclick = () => viewStory(storyId, story);
    
    return storyCard;
}

// Ver historia
function viewStory(storyId, story) {
    // Marcar como vista si no es propia
    if (story.userId !== currentUser.uid) {
        markStoryAsViewed(storyId, story);
    }
    
    // Aquí podrías implementar un modal para ver la historia en pantalla completa
    console.log('Ver historia:', story);
}

// Marcar historia como vista
async function markStoryAsViewed(storyId, story) {
    try {
        const views = story.views || [];
        if (!views.includes(currentUser.uid)) {
            views.push(currentUser.uid);
            await setDoc(doc(db, 'stories', storyId), { views: views }, { merge: true });
            
            // Crear notificación de vista
            await addDoc(collection(db, 'notifications'), {
                userId: story.userId,
                fromUserId: currentUser.uid,
                fromUserName: currentUser.displayName,
                fromUserAvatar: currentUser.photoURL,
                type: 'story_view',
                storyId: storyId,
                createdAt: serverTimestamp(),
                read: false
            });
        }
    } catch (error) {
        console.error('Error marcando historia como vista:', error);
    }
}

// Cargar notificaciones
async function loadNotifications() {
    if (!currentUser) return;
    
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc')
        );
        
        onSnapshot(q, (snapshot) => {
            const notificationsList = document.getElementById('notifications-list');
            notificationsList.innerHTML = '';
            
            if (snapshot.empty) {
                notificationsList.innerHTML = `
                    <div style="text-align: center; padding: 2rem; color: var(--text-tertiary);">
                        <i class="fas fa-heart" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                        <div>No tienes notificaciones</div>
                        <div style="font-size: 0.9rem; margin-top: 0.5rem;">Te notificaremos cuando alguien interactúe contigo</div>
                    </div>
                `;
                
                // Actualizar badge
                updateNotificationBadge(0);
                return;
            }
            
            let unreadCount = 0;
            snapshot.forEach((doc) => {
                const notification = doc.data();
                const notificationItem = createNotificationItem(doc.id, notification);
                notificationsList.appendChild(notificationItem);
                
                if (!notification.read) {
                    unreadCount++;
                }
            });
            
            // Actualizar badge
            updateNotificationBadge(unreadCount);
        });
    } catch (error) {
        console.error('Error cargando notificaciones:', error);
    }
}

// Crear item de notificación
function createNotificationItem(notificationId, notification) {
    const notificationItem = document.createElement('div');
    notificationItem.className = `notification-item ${!notification.read ? 'unread' : ''}`;
    
    let notificationText = '';
    let notificationIcon = 'fas fa-heart';
    
    switch (notification.type) {
        case 'note_like':
            notificationText = `${notification.fromUserName} le gustó tu nota "${notification.noteTitle}"`;
            notificationIcon = 'fas fa-heart';
            break;
        case 'story_view':
            notificationText = `${notification.fromUserName} vio tu historia`;
            notificationIcon = 'fas fa-eye';
            break;
        case 'story_like':
            notificationText = `${notification.fromUserName} le gustó tu historia`;
            notificationIcon = 'fas fa-heart';
            break;
        default:
            notificationText = `${notification.fromUserName} interactuó contigo`;
    }
    
    const timeAgo = notification.createdAt?.toDate ? getTimeAgo(notification.createdAt.toDate()) : '';
    const avatar = notification.fromUserName?.charAt(0).toUpperCase() || 'U';
    
    notificationItem.innerHTML = `
        <div class="notification-avatar">${avatar}</div>
        <div class="notification-content">
            <div class="notification-text">${notificationText}</div>
            <div class="notification-time">${timeAgo}</div>
        </div>
        <div class="notification-icon">
            <i class="${notificationIcon}"></i>
        </div>
    `;
    
    notificationItem.onclick = () => {
        if (!notification.read) {
            markNotificationAsRead(notificationId);
        }
    };
    
    return notificationItem;
}

// Actualizar badge de notificaciones
function updateNotificationBadge(count) {
    const badge = document.getElementById('notification-count');
    if (badge) {
        badge.textContent = count > 0 ? count.toString() : '';
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

// Marcar notificación como leída
async function markNotificationAsRead(notificationId) {
    try {
        await setDoc(doc(db, 'notifications', notificationId), { read: true }, { merge: true });
    } catch (error) {
        console.error('Error marcando notificación como leída:', error);
    }
}

// Marcar todas las notificaciones como leídas
async function markNotificationsAsRead() {
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', currentUser.uid),
            where('read', '==', false)
        );
        
        const snapshot = await getDocs(q);
        const batch = [];
        
        snapshot.forEach((docSnap) => {
            batch.push(setDoc(doc(db, 'notifications', docSnap.id), { read: true }, { merge: true }));
        });
        
        await Promise.all(batch);
    } catch (error) {
        console.error('Error marcando notificaciones como leídas:', error);
    }
}

// Limpiar notificaciones
async function clearNotifications() {
    if (!confirm('¿Estás seguro de que quieres eliminar todas las notificaciones?')) {
        return;
    }
    
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(notificationsRef, where('userId', '==', currentUser.uid));
        
        const snapshot = await getDocs(q);
        const batch = [];
        
        snapshot.forEach((docSnap) => {
            batch.push(deleteDoc(doc(db, 'notifications', docSnap.id)));
        });
        
        await Promise.all(batch);
        console.log('✅ Notificaciones eliminadas');
    } catch (error) {
        console.error('Error eliminando notificaciones:', error);
        alert('Error al eliminar notificaciones');
    }
}

// Obtener tiempo relativo
function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
}

console.log('✅ Sistema completo de notas, historias y notificaciones cargado');