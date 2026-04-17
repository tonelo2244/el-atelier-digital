'use strict';

/**
 * Capa de persistencia sobre localStorage.
 * Expuesto como window.Storage.
 */
(function () {
    const STORAGE_KEY = 'digital-atelier:notes';

    function readFromStorage() {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return [];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('No se pudieron leer las notas almacenadas.', error);
            return [];
        }
    }

    function writeToStorage(notes) {
        try {
            const serialized = JSON.stringify(notes);
            window.localStorage.setItem(STORAGE_KEY, serialized);
            return true;
        } catch (error) {
            console.error('No se pudieron guardar las notas.', error);
            return false;
        }
    }

    function clearStorage() {
        try {
            window.localStorage.removeItem(STORAGE_KEY);
            return true;
        } catch (error) {
            console.error('No se pudo borrar el almacenamiento.', error);
            return false;
        }
    }

    window.Storage = {
        getNotes: readFromStorage,
        saveNotes: writeToStorage,
        clearNotes: clearStorage
    };
})();
