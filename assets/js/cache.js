/* ============================================================
   NEXUS — cache.js
   Sistema de caché con localStorage para optimizar el uso
   de la API (500 solicitudes diarias máx.)
   Prefijo "nexus_" en todas las keys para evitar colisiones.
   ============================================================ */

const CacheManager = (() => {
  'use strict';

  const PREFIX = 'nexus_';

  /* ─── Helpers internos ────────────────────── */

  /**
   * Construye la key completa con prefijo.
   * @param {string} key 
   * @returns {string}
   */
  function _prefixedKey(key) {
    return PREFIX + key;
  }

  /**
   * Obtiene el objeto almacenado sin parsear validaciones.
   * @param {string} key 
   * @returns {object|null}
   */
  function _getRawEntry(key) {
    try {
      const raw = localStorage.getItem(_prefixedKey(key));
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('[CacheManager] Error al leer caché:', key, e);
      return null;
    }
  }

  /* ─── API Pública ─────────────────────────── */

  /**
   * Guarda datos en caché con timestamp y duración configurable.
   * @param {string}  key               - Clave identificadora
   * @param {*}       data              - Datos a almacenar
   * @param {number}  minutosExpiracion - Tiempo en minutos antes de expirar
   */
  function set(key, data, minutosExpiracion) {
    try {
      const entry = {
        data:      data,
        timestamp: Date.now(),
        expiry:    minutosExpiracion * 60 * 1000 // convertir a ms
      };
      localStorage.setItem(_prefixedKey(key), JSON.stringify(entry));
    } catch (e) {
      console.warn('[CacheManager] Error al guardar caché:', key, e);
      // Si localStorage está lleno, limpiar caché vieja e intentar de nuevo
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        clearAll();
        try {
          const entry = {
            data:      data,
            timestamp: Date.now(),
            expiry:    minutosExpiracion * 60 * 1000
          };
          localStorage.setItem(_prefixedKey(key), JSON.stringify(entry));
        } catch (e2) {
          console.error('[CacheManager] No se pudo guardar tras limpiar caché:', e2);
        }
      }
    }
  }

  /**
   * Recupera datos si no han expirado. Retorna null si expiraron o no existen.
   * @param {string} key 
   * @returns {*|null}
   */
  function get(key) {
    const entry = _getRawEntry(key);
    if (!entry) return null;

    const ahora = Date.now();
    const expirado = (ahora - entry.timestamp) > entry.expiry;

    if (expirado) {
      // Limpiar entrada expirada
      clear(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Recupera datos incluso si han expirado (para fallback en errores 429).
   * @param {string} key
   * @returns {*|null}
   */
  function getStale(key) {
    const entry = _getRawEntry(key);
    return entry ? entry.data : null;
  }

  /**
   * Elimina una entrada específica del caché.
   * @param {string} key 
   */
  function clear(key) {
    try {
      localStorage.removeItem(_prefixedKey(key));
    } catch (e) {
      console.warn('[CacheManager] Error al eliminar caché:', key, e);
    }
  }

  /**
   * Elimina TODA la caché de NEXUS (solo keys con prefijo "nexus_").
   */
  function clearAll() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch (e) {
      console.warn('[CacheManager] Error al limpiar toda la caché:', e);
    }
  }

  /**
   * Retorna true si la clave existe y NO ha expirado.
   * @param {string} key 
   * @returns {boolean}
   */
  function isValid(key) {
    const entry = _getRawEntry(key);
    if (!entry) return false;

    const ahora = Date.now();
    return (ahora - entry.timestamp) <= entry.expiry;
  }

  /* ─── Interfaz pública ────────────────────── */
  return {
    set,
    get,
    getStale,
    clear,
    clearAll,
    isValid
  };

})();
