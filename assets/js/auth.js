/* ============================================================
   NEXUS — auth.js
   Módulo completo de autenticación con Firebase Auth
   Depende de: firebase-config.js (fbAuth, fbDB)
   ============================================================ */

/* ─── Estado global del usuario ────────────── */
let usuarioActual = null;

/* ─── Observer de sesión ───────────────────── */
fbAuth.onAuthStateChanged((user) => {
  usuarioActual = user;
  Auth.actualizarUI(user);
});

/* ─── Módulo Auth ──────────────────────────── */
const Auth = (() => {
  'use strict';

  /* ── Mapa de errores Firebase → español ── */
  const _errores = {
    'auth/email-already-in-use':    'Este correo ya está registrado.',
    'auth/weak-password':           'La contraseña debe tener al menos 6 caracteres.',
    'auth/invalid-email':           'El correo electrónico no es válido.',
    'auth/user-not-found':          'No existe una cuenta con este correo.',
    'auth/wrong-password':          'Contraseña incorrecta.',
    'auth/invalid-credential':      'Credenciales incorrectas. Verifica tu correo y contraseña.',
    'auth/too-many-requests':       'Demasiados intentos. Intenta más tarde.',
    'auth/popup-closed-by-user':    null, // Ignorar silenciosamente
    'auth/cancelled-popup-request': null,
    'auth/network-request-failed':  'Error de conexión. Verifica tu internet.',
  };

  /**
   * Traduce un código de error de Firebase a mensaje en español.
   * @param {string} code — Código de error de Firebase
   * @returns {string|null} — Mensaje en español o null si debe ignorarse
   */
  function _traducirError(code) {
    if (_errores.hasOwnProperty(code)) return _errores[code];
    return 'Ha ocurrido un error. Intenta de nuevo.';
  }

  /**
   * Muestra un mensaje de error en el contenedor especificado.
   * @param {string} containerId — ID del div de error
   * @param {string} mensaje — Mensaje a mostrar
   */
  function _mostrarError(containerId, mensaje) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.textContent = mensaje;
    el.style.display = 'block';
  }

  /**
   * Oculta el mensaje de error.
   * @param {string} containerId — ID del div de error
   */
  function _ocultarError(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.textContent = '';
    el.style.display = 'none';
  }

  /**
   * Muestra un mensaje de éxito en el contenedor especificado.
   * @param {string} containerId — ID del div de mensaje
   * @param {string} mensaje — Mensaje a mostrar
   */
  function _mostrarExito(containerId, mensaje) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.textContent = mensaje;
    el.className = 'auth-success';
    el.style.display = 'block';
  }

  /* ── Funciones públicas ── */

  /**
   * Registra un nuevo usuario con email y password.
   * Crea el perfil en Firestore y redirige a perfil.html.
   */
  async function registrar(nombre, email, password) {
    _ocultarError('reg-error');

    try {
      // 1. Crear usuario en Firebase Auth
      const cred = await fbAuth.createUserWithEmailAndPassword(email, password);

      // 2. Actualizar displayName
      await cred.user.updateProfile({ displayName: nombre });

      // 3. Crear documento en Firestore
      await fbDB.collection('usuarios').doc(cred.user.uid).set({
        nombre:       nombre,
        email:        email,
        plan:         'gratuito',
        fechaRegistro: new Date().toISOString(),
      });

      // 4. Redirigir al perfil
      window.location.href = 'perfil.html';

    } catch (error) {
      console.warn('[Auth] Error en registro:', error.code);
      const msg = _traducirError(error.code);
      if (msg) _mostrarError('reg-error', msg);
    }
  }

  /**
   * Inicia sesión con email y password.
   */
  async function iniciarSesion(email, password) {
    _ocultarError('login-error');

    try {
      await fbAuth.signInWithEmailAndPassword(email, password);
      window.location.href = 'perfil.html';

    } catch (error) {
      console.warn('[Auth] Error en login:', error.code);
      const msg = _traducirError(error.code);
      if (msg) _mostrarError('login-error', msg);
    }
  }

  /**
   * Inicia sesión con Google (popup).
   * Si es primer login, crea el perfil en Firestore.
   */
  async function iniciarSesionGoogle() {
    _ocultarError('login-error');
    _ocultarError('reg-error');

    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await fbAuth.signInWithPopup(provider);

      // Si es un usuario nuevo, crear documento en Firestore
      if (result.additionalUserInfo && result.additionalUserInfo.isNewUser) {
        await fbDB.collection('usuarios').doc(result.user.uid).set({
          nombre:       result.user.displayName || 'Usuario',
          email:        result.user.email,
          plan:         'gratuito',
          fechaRegistro: new Date().toISOString(),
        });
      }

      window.location.href = 'perfil.html';

    } catch (error) {
      console.warn('[Auth] Error en Google login:', error.code);
      const msg = _traducirError(error.code);
      if (msg) _mostrarError('login-error', msg);
    }
  }

  /**
   * Cierra la sesión del usuario.
   */
  async function cerrarSesion() {
    try {
      await fbAuth.signOut();
      usuarioActual = null;
      window.location.href = 'index.html';
    } catch (error) {
      console.error('[Auth] Error al cerrar sesión:', error);
    }
  }

  /**
   * Envía un correo de recuperación de contraseña.
   */
  async function recuperarPassword(email) {
    _ocultarError('recover-error');

    try {
      await fbAuth.sendPasswordResetEmail(email);
      _mostrarExito('recover-error', 'Te enviamos un enlace de recuperación a tu correo.');

    } catch (error) {
      console.warn('[Auth] Error en recuperación:', error.code);
      const msg = _traducirError(error.code);
      if (msg) _mostrarError('recover-error', msg);
    }
  }

  /**
   * Actualiza la UI en base al estado de sesión.
   * Se llama automáticamente desde onAuthStateChanged.
   * @param {Object|null} user — Usuario de Firebase Auth
   */
  function actualizarUI(user) {
    // ── Sidebar: estado de login ──
    const loginLink = document.querySelector('.sidebar-link[data-page="auth"]');
    const userItem  = document.getElementById('sidebar-user');

    if (user) {
      // Ocultar "Iniciar sesión"
      if (loginLink) loginLink.style.display = 'none';

      // Mostrar item de usuario
      if (userItem) {
        userItem.style.display = 'flex';
        const avatarEl = document.getElementById('sidebar-avatar');
        const nameEl   = document.getElementById('sidebar-username');
        if (avatarEl) {
          avatarEl.textContent = (user.displayName?.[0] || user.email[0]).toUpperCase();
        }
        if (nameEl) {
          nameEl.textContent = user.displayName?.split(' ')[0] || 'Mi perfil';
        }
      }

      // Botón guardar en artículo
      const btnGuardar = document.getElementById('btn-guardar');
      if (btnGuardar) btnGuardar.style.display = '';

    } else {
      // Mostrar "Iniciar sesión"
      if (loginLink) loginLink.style.display = '';

      // Ocultar item de usuario
      if (userItem) userItem.style.display = 'none';

      // Ocultar botón guardar
      const btnGuardar = document.getElementById('btn-guardar');
      if (btnGuardar) btnGuardar.style.display = 'none';
    }
  }

  /**
   * Retorna el usuario actual (para otros módulos).
   * @returns {Object|null}
   */
  function obtenerUsuarioActual() {
    return usuarioActual;
  }

  /* ── Interfaz pública ── */
  return {
    registrar,
    iniciarSesion,
    iniciarSesionGoogle,
    cerrarSesion,
    recuperarPassword,
    actualizarUI,
    obtenerUsuarioActual,
  };

})();
