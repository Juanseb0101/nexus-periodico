/* ============================================================
   NEXUS — firestore.js
   Módulo de operaciones con Cloud Firestore
   Maneja artículos guardados y perfil del usuario
   Depende de: firebase-config.js (fbDB)
   ============================================================ */

const Firestore = (() => {
  'use strict';

  /**
   * Guarda un artículo en la subcolección guardados/ del usuario.
   * Evita duplicados verificando si ya existe.
   *
   * @param {string} userId   — UID del usuario
   * @param {Object} articulo — Artículo normalizado
   * @returns {Object} — { exito: true } o { exito: false, error }
   */
  async function guardarArticulo(userId, articulo) {
    if (!userId || !articulo || !articulo.id) {
      return { exito: false, error: 'Datos inválidos' };
    }

    try {
      // Usar el ID del artículo como ID del documento (evita duplicados)
      const docId = _sanitizeDocId(articulo.id);
      const ref = fbDB.collection('usuarios').doc(userId)
                       .collection('guardados').doc(docId);

      // Verificar si ya existe
      const doc = await ref.get();
      if (doc.exists) {
        return { exito: true, yaExistia: true };
      }

      // Guardar artículo
      await ref.set({
        id:            articulo.id,
        titulo:        articulo.titulo || '',
        categoria:     articulo.categoria || '',
        autor:         articulo.autor || '',
        fecha:         articulo.fecha || '',
        imagen:        articulo.imagen || '',
        urlOriginal:   articulo.urlOriginal || '',
        descripcion:   articulo.descripcion || '',
        slug:          articulo.slug || '',
        tiempoLectura: articulo.tiempoLectura || '',
        fechaGuardado: firebase.firestore.FieldValue.serverTimestamp(),
      });

      return { exito: true };

    } catch (error) {
      console.error('[Firestore] Error al guardar artículo:', error);
      return { exito: false, error: error.message };
    }
  }

  /**
   * Elimina un artículo de la subcolección guardados/ del usuario.
   *
   * @param {string} userId    — UID del usuario
   * @param {string} articleId — ID del artículo
   * @returns {Object} — { exito: true } o { exito: false, error }
   */
  async function eliminarArticulo(userId, articleId) {
    if (!userId || !articleId) {
      return { exito: false, error: 'Datos inválidos' };
    }

    try {
      const docId = _sanitizeDocId(articleId);
      await fbDB.collection('usuarios').doc(userId)
                 .collection('guardados').doc(docId).delete();

      return { exito: true };

    } catch (error) {
      console.error('[Firestore] Error al eliminar artículo:', error);
      return { exito: false, error: error.message };
    }
  }

  /**
   * Obtiene todos los artículos guardados del usuario.
   * Ordenados por fecha de guardado descendente.
   *
   * @param {string} userId — UID del usuario
   * @returns {Array} — Array de artículos normalizados
   */
  async function obtenerGuardados(userId) {
    if (!userId) return [];

    try {
      const snapshot = await fbDB.collection('usuarios').doc(userId)
                                  .collection('guardados')
                                  .orderBy('fechaGuardado', 'desc')
                                  .get();

      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id:            data.id,
          titulo:        data.titulo,
          categoria:     data.categoria,
          autor:         data.autor,
          fecha:         data.fecha,
          imagen:        data.imagen,
          urlOriginal:   data.urlOriginal,
          descripcion:   data.descripcion,
          slug:          data.slug,
          tiempoLectura: data.tiempoLectura,
          fechaGuardado: data.fechaGuardado,
        };
      });

    } catch (error) {
      console.error('[Firestore] Error al obtener guardados:', error);
      return [];
    }
  }

  /**
   * Verifica si un artículo está guardado por el usuario.
   *
   * @param {string} userId    — UID del usuario
   * @param {string} articleId — ID del artículo
   * @returns {boolean}
   */
  async function estaGuardado(userId, articleId) {
    if (!userId || !articleId) return false;

    try {
      const docId = _sanitizeDocId(articleId);
      const doc = await fbDB.collection('usuarios').doc(userId)
                              .collection('guardados').doc(docId).get();
      return doc.exists;

    } catch (error) {
      console.warn('[Firestore] Error verificando guardado:', error);
      return false;
    }
  }

  /**
   * Obtiene el perfil del usuario desde Firestore.
   *
   * @param {string} userId — UID del usuario
   * @returns {Object|null} — Datos del perfil
   */
  async function obtenerPerfil(userId) {
    if (!userId) return null;

    try {
      const doc = await fbDB.collection('usuarios').doc(userId).get();
      if (!doc.exists) return null;

      return doc.data();

    } catch (error) {
      console.error('[Firestore] Error al obtener perfil:', error);
      return null;
    }
  }

  /**
   * Actualiza el plan del usuario.
   * Usado desde suscripcion.html (simulado, sin pago real).
   *
   * @param {string} userId   — UID del usuario
   * @param {string} nuevoPlan — 'gratuito' | 'premium' | 'anual'
   * @returns {Object} — { exito: true } o { exito: false, error }
   */
  async function actualizarPlan(userId, nuevoPlan) {
    if (!userId || !nuevoPlan) {
      return { exito: false, error: 'Datos inválidos' };
    }

    try {
      await fbDB.collection('usuarios').doc(userId).update({
        plan: nuevoPlan,
      });

      return { exito: true };

    } catch (error) {
      console.error('[Firestore] Error al actualizar plan:', error);
      return { exito: false, error: error.message };
    }
  }

  /* ── Helper interno ── */

  /**
   * Sanitiza un ID de artículo para usarlo como ID de documento Firestore.
   * Firestore no permite / en IDs de documento.
   * @param {string} id — ID original (puede contener /)
   * @returns {string} — ID sanitizado
   */
  function _sanitizeDocId(id) {
    return (id || '').replace(/\//g, '__');
  }

  /* ── Interfaz pública ── */
  return {
    guardarArticulo,
    eliminarArticulo,
    obtenerGuardados,
    estaGuardado,
    obtenerPerfil,
    actualizarPlan,
  };

})();
