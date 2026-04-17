'use strict';

/**
 * Lógica de negocio para las notas.
 * Expuesto como window.Notes.
 */
(function () {
    let notes = [];

    function generateId() {
        return 'n_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    }

    function nowIso() {
        return new Date().toISOString();
    }

    function persist() {
        window.Storage.saveNotes(notes);
    }

    function load() {
        notes = window.Storage.getNotes();
        return notes;
    }

    function getAll() {
        return notes.slice();
    }

    function getActive() {
        return notes.filter(function (note) { return !note.trashed; });
    }

    function getById(id) {
        for (let i = 0; i < notes.length; i += 1) {
            if (notes[i].id === id) {
                return notes[i];
            }
        }
        return null;
    }

    function create(data) {
        const note = {
            id: generateId(),
            title: (data.title || '').trim(),
            content: (data.content || '').trim(),
            tags: normalizeTags(data.tags),
            image: data.image || null,
            imageId: data.imageId || null,
            imageLabel: data.imageLabel || null,
            favorite: false,
            trashed: false,
            createdAt: nowIso(),
            updatedAt: nowIso()
        };
        notes.unshift(note);
        persist();
        return note;
    }

    function update(id, data) {
        const note = getById(id);
        if (!note) {
            return null;
        }
        note.title = (data.title || '').trim();
        note.content = (data.content || '').trim();
        note.tags = normalizeTags(data.tags);
        note.image = data.image || null;
        note.imageId = data.imageId || null;
        note.imageLabel = data.imageLabel || null;
        note.updatedAt = nowIso();
        persist();
        return note;
    }

    function moveToTrash(id) {
        const note = getById(id);
        if (!note) {
            return null;
        }
        note.trashed = true;
        note.updatedAt = nowIso();
        persist();
        return note;
    }

    function restore(id) {
        const note = getById(id);
        if (!note) {
            return null;
        }
        note.trashed = false;
        note.updatedAt = nowIso();
        persist();
        return note;
    }

    function removePermanent(id) {
        const before = notes.length;
        notes = notes.filter(function (note) { return note.id !== id; });
        persist();
        return notes.length !== before;
    }

    function toggleFavorite(id) {
        const note = getById(id);
        if (!note) {
            return null;
        }
        note.favorite = !note.favorite;
        note.updatedAt = nowIso();
        persist();
        return note;
    }

    function clearAll() {
        notes = [];
        window.Storage.clearNotes();
    }

    function normalizeTags(input) {
        if (!input) {
            return [];
        }
        let list = [];
        if (Array.isArray(input)) {
            list = input;
        } else if (typeof input === 'string') {
            list = input.split(',');
        }
        const seen = {};
        const result = [];
        for (let i = 0; i < list.length; i += 1) {
            const raw = String(list[i] || '').trim().toLowerCase();
            if (raw && !seen[raw]) {
                seen[raw] = true;
                result.push(raw);
            }
        }
        return result;
    }

    function getAllTags() {
        const seen = {};
        const result = [];
        for (let i = 0; i < notes.length; i += 1) {
            if (notes[i].trashed) {
                continue;
            }
            const tags = notes[i].tags || [];
            for (let j = 0; j < tags.length; j += 1) {
                const tag = tags[j];
                if (!seen[tag]) {
                    seen[tag] = true;
                    result.push(tag);
                }
            }
        }
        result.sort();
        return result;
    }

    function filter(options) {
        const opts = options || {};
        const view = opts.view || 'all';
        const tag = opts.tag || null;
        const query = (opts.query || '').trim().toLowerCase();

        return notes.filter(function (note) {
            if (view === 'trash') {
                if (!note.trashed) { return false; }
            } else {
                if (note.trashed) { return false; }
                if (view === 'favorites' && !note.favorite) {
                    return false;
                }
            }

            if (tag && (!note.tags || note.tags.indexOf(tag) === -1)) {
                return false;
            }

            if (query) {
                const haystack = (note.title + ' ' + note.content + ' ' + (note.tags || []).join(' ')).toLowerCase();
                if (haystack.indexOf(query) === -1) {
                    return false;
                }
            }

            return true;
        });
    }

    function validate(data) {
        const errors = {};
        const title = (data.title || '').trim();
        const content = (data.content || '').trim();

        if (!title) {
            errors.title = 'El título es obligatorio.';
        } else if (title.length > 80) {
            errors.title = 'El título no puede superar los 80 caracteres.';
        }

        if (!content) {
            errors.content = 'El contenido no puede estar vacío.';
        } else if (content.length > 5000) {
            errors.content = 'El contenido es demasiado largo (máximo 5000 caracteres).';
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors: errors
        };
    }

    window.Notes = {
        load: load,
        getAll: getAll,
        getActive: getActive,
        getById: getById,
        getAllTags: getAllTags,
        create: create,
        update: update,
        moveToTrash: moveToTrash,
        restore: restore,
        removePermanent: removePermanent,
        toggleFavorite: toggleFavorite,
        clearAll: clearAll,
        filter: filter,
        validate: validate,
        normalizeTags: normalizeTags
    };
})();
