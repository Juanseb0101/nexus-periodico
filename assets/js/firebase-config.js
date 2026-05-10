/* ============================================================
   NEXUS — firebase-config.js
   Inicialización de Firebase (versión compat — CDN, sin módulos)
   Depende de: firebase-app-compat.js, firebase-auth-compat.js,
               firebase-firestore-compat.js (cargados via CDN)
   ============================================================ */

// Configuración del proyecto NEXUS en Firebase
const firebaseConfig = {
  apiKey:            "AIzaSyA-ggQib6FEcEopFf1411SLEjNqgbOSQs0",
  authDomain:        "nexus-periodico.firebaseapp.com",
  projectId:         "nexus-periodico",
  storageBucket:     "nexus-periodico.firebasestorage.app",
  messagingSenderId: "791610488550",
  appId:             "1:791610488550:web:05e469cb718f1f393aed27"
};

// Inicializar Firebase (versión compat — sin módulos ES)
firebase.initializeApp(firebaseConfig);

// Instancias globales disponibles para auth.js y firestore.js
const fbAuth = firebase.auth();
const fbDB   = firebase.firestore();

// Persistencia de sesión: el usuario sigue logueado
// aunque cierre y vuelva a abrir el navegador
fbAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
