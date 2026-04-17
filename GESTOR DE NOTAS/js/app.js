'use strict';

/**
 * Punto de entrada de la aplicación.
 * Coordina Storage, Notes y Render con los eventos del DOM.
 */
(function () {
    const LAYOUT_KEY = 'digital-atelier:layout';

    const state = {
        view: 'all',
        activeTag: null,
        query: '',
        editingId: null,
        modalTags: [],
        modalImage: null,
        pendingConfirm: null,
        layout: 'grid'
    };

    const dom = {};

    function cacheDom() {
        dom.notesGrid = document.getElementById('notes-grid');
        dom.emptyState = document.getElementById('empty-state');
        dom.tagFilter = document.getElementById('tag-filter');
        dom.searchInput = document.getElementById('search-input');
        dom.createBtn = document.getElementById('create-btn');
        dom.resetBtn = document.getElementById('reset-btn');
        dom.viewToggle = document.getElementById('view-toggle');
        dom.workspaceSubtitle = document.getElementById('workspace-subtitle');

        dom.navLinks = document.querySelectorAll('.nav__link');

        dom.modal = document.getElementById('note-modal');
        dom.modalTitle = document.getElementById('modal-title');
        dom.submitLabel = document.getElementById('submit-label');
        dom.noteForm = document.getElementById('note-form');
        dom.noteId = document.getElementById('note-id');
        dom.noteTitle = document.getElementById('note-title');
        dom.noteContent = document.getElementById('note-content');
        dom.noteTagsInput = document.getElementById('note-tags');
        dom.tagsInputList = document.getElementById('tags-input-list');
        dom.errorTitle = document.getElementById('error-title');
        dom.errorContent = document.getElementById('error-content');

        dom.imageFieldPreview = document.getElementById('image-field-preview');
        dom.imageClearBtn = document.getElementById('image-clear-btn');
        dom.imagePickerDefaults = document.getElementById('image-picker-defaults');
        dom.imagePickerUser = document.getElementById('image-picker-user');
        dom.imageUploadInput = document.getElementById('image-upload-input');

        dom.confirmDialog = document.getElementById('confirm-dialog');
        dom.confirmTitle = document.getElementById('confirm-title');
        dom.confirmText = document.getElementById('confirm-text');
        dom.confirmAccept = document.getElementById('confirm-accept');
    }

    function render() {
        const filtered = window.Notes.filter({
            view: state.view,
            tag: state.activeTag,
            query: state.query
        });

        const handlers = {
            onEdit: openEditModal,
            onDelete: askDelete,
            onFavorite: handleToggleFavorite,
            onRestore: handleRestore,
            onDestroy: askDestroy
        };

        window.Render.renderNotes(dom.notesGrid, filtered, handlers);

        if (filtered.length === 0) {
            dom.emptyState.hidden = false;
            updateEmptyState();
        } else {
            dom.emptyState.hidden = true;
        }

        window.Render.renderTagFilter(
            dom.tagFilter,
            window.Notes.getAllTags(),
            state.activeTag,
            handleTagFilter
        );

        updateSubtitle(filtered.length);
        updateNavActive();
    }

    function updateEmptyState() {
        const title = dom.emptyState.querySelector('.empty-state__title');
        const text = dom.emptyState.querySelector('.empty-state__text');
        if (!title || !text) { return; }

        if (state.query) {
            title.textContent = 'Sin resultados';
            text.textContent = 'No hemos encontrado notas para "' + state.query + '".';
            return;
        }
        if (state.activeTag) {
            title.textContent = 'Sin notas con esa etiqueta';
            text.textContent = 'Prueba con otra etiqueta o crea una nota nueva.';
            return;
        }
        if (state.view === 'favorites') {
            title.textContent = 'Aún no tienes favoritas';
            text.textContent = 'Marca una nota con la estrella para verla aquí.';
            return;
        }
        if (state.view === 'trash') {
            title.textContent = 'La papelera está vacía';
            text.textContent = 'Las notas eliminadas aparecerán aquí.';
            return;
        }
        title.textContent = 'Aquí todavía no hay notas';
        text.textContent = 'Crea tu primera nota para comenzar.';
    }

    function updateSubtitle(count) {
        let label = '';
        const plural = count === 1 ? 'nota' : 'notas';
        if (state.view === 'favorites') {
            label = count + ' ' + plural + ' favoritas.';
        } else if (state.view === 'trash') {
            label = count + ' ' + plural + ' en la papelera.';
        } else {
            label = count + ' ' + plural + ' activas.';
        }
        dom.workspaceSubtitle.textContent = label;
    }

    function updateNavActive() {
        dom.navLinks.forEach(function (link) {
            if (link.dataset.view === state.view) {
                link.classList.add('nav__link--active');
            } else {
                link.classList.remove('nav__link--active');
            }
        });
    }

    function handleNavClick(event) {
        event.preventDefault();
        const target = event.currentTarget;
        const view = target.dataset.view;
        if (!view) { return; }
        state.view = view;
        state.activeTag = null;
        render();
    }

    function handleSearchInput(event) {
        state.query = event.target.value || '';
        render();
    }

    function handleTagFilter(tag) {
        state.activeTag = state.activeTag === tag ? null : tag;
        render();
    }

    /* ===== Modal de creación / edición ===== */

    function openCreateModal() {
        state.editingId = null;
        state.modalTags = [];
        state.modalImage = null;
        dom.modalTitle.textContent = 'Crear nota';
        dom.submitLabel.textContent = 'Guardar nota';
        dom.noteId.value = '';
        dom.noteTitle.value = '';
        dom.noteContent.value = '';
        dom.noteTagsInput.value = '';
        window.Render.renderTagChips(dom.tagsInputList, state.modalTags, removeModalTag);
        window.Render.setError(dom.noteTitle, dom.errorTitle, '');
        window.Render.setError(dom.noteContent, dom.errorContent, '');
        renderImagePicker();
        showModal(dom.modal);
        window.setTimeout(function () { dom.noteTitle.focus(); }, 60);
    }

    function openEditModal(id) {
        const note = window.Notes.getById(id);
        if (!note) { return; }
        state.editingId = id;
        state.modalTags = (note.tags || []).slice();
        state.modalImage = note.image
            ? { id: note.imageId || null, src: note.image, label: note.imageLabel || '' }
            : null;
        dom.modalTitle.textContent = 'Editar nota';
        dom.submitLabel.textContent = 'Actualizar nota';
        dom.noteId.value = note.id;
        dom.noteTitle.value = note.title;
        dom.noteContent.value = note.content;
        dom.noteTagsInput.value = '';
        window.Render.renderTagChips(dom.tagsInputList, state.modalTags, removeModalTag);
        window.Render.setError(dom.noteTitle, dom.errorTitle, '');
        window.Render.setError(dom.noteContent, dom.errorContent, '');
        renderImagePicker();
        showModal(dom.modal);
        window.setTimeout(function () { dom.noteTitle.focus(); }, 60);
    }

    function renderImagePicker() {
        const selectedId = state.modalImage ? state.modalImage.id : null;
        window.Render.renderSelectedImage(dom.imageFieldPreview, state.modalImage);
        dom.imageClearBtn.hidden = !state.modalImage;

        const pickHandlers = {
            onSelect: function (image) {
                state.modalImage = { id: image.id, src: image.src, label: image.label || '' };
                renderImagePicker();
            },
            onRemove: function (image) {
                askRemoveUserImage(image);
            }
        };

        window.Render.renderImagePickerSection(
            dom.imagePickerDefaults,
            window.ImageLibrary.getDefaults(),
            selectedId,
            pickHandlers,
            null
        );

        const userImages = window.ImageLibrary.getUserImages();
        window.Render.renderImagePickerSection(
            dom.imagePickerUser,
            userImages,
            selectedId,
            pickHandlers,
            null
        );
        const uploadTile = window.Render.buildUploadTile(function () {
            dom.imageUploadInput.click();
        });
        dom.imagePickerUser.appendChild(uploadTile);
        if (userImages.length === 0) {
            const hint = document.createElement('p');
            hint.className = 'image-picker__empty';
            hint.textContent = 'Todavía no has subido imágenes.';
            dom.imagePickerUser.insertBefore(hint, uploadTile);
        }
    }

    function handleClearImage(event) {
        event.preventDefault();
        state.modalImage = null;
        renderImagePicker();
    }

    function handleImageUpload(event) {
        const input = event.target;
        const file = input.files && input.files[0];
        input.value = '';
        if (!file) { return; }
        window.ImageLibrary.readFileAsDataUrl(file)
            .then(function (dataUrl) {
                const entry = window.ImageLibrary.addUserImage({
                    label: file.name.replace(/\.[^.]+$/, ''),
                    src: dataUrl
                });
                if (entry) {
                    state.modalImage = { id: entry.id, src: entry.src, label: entry.label };
                    renderImagePicker();
                    window.Render.showToast('Imagen subida.', 'success');
                }
            })
            .catch(function (error) {
                window.Render.showToast(error.message || 'No se pudo subir la imagen.', 'error');
            });
    }

    function askRemoveUserImage(image) {
        openConfirm(
            'Eliminar imagen',
            '¿Quieres eliminar la imagen "' + (image.label || 'sin título') + '" de tu biblioteca?',
            function () {
                window.ImageLibrary.removeUserImage(image.id);
                if (state.modalImage && state.modalImage.id === image.id) {
                    state.modalImage = null;
                }
                renderImagePicker();
                window.Render.showToast('Imagen eliminada de tu biblioteca.', 'info');
            }
        );
    }

    function closeModal() {
        hideModal(dom.modal);
        state.editingId = null;
        state.modalTags = [];
    }

    function showModal(element) {
        element.hidden = false;
        element.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function hideModal(element) {
        element.hidden = true;
        element.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function handleTagsKeydown(event) {
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            commitTagFromInput();
        } else if (event.key === 'Backspace' && !dom.noteTagsInput.value && state.modalTags.length > 0) {
            state.modalTags.pop();
            window.Render.renderTagChips(dom.tagsInputList, state.modalTags, removeModalTag);
        }
    }

    function handleTagsBlur() {
        if (dom.noteTagsInput.value.trim()) {
            commitTagFromInput();
        }
    }

    function commitTagFromInput() {
        const raw = dom.noteTagsInput.value;
        const normalized = window.Notes.normalizeTags(raw);
        for (let i = 0; i < normalized.length; i += 1) {
            if (state.modalTags.indexOf(normalized[i]) === -1) {
                state.modalTags.push(normalized[i]);
            }
        }
        dom.noteTagsInput.value = '';
        window.Render.renderTagChips(dom.tagsInputList, state.modalTags, removeModalTag);
    }

    function removeModalTag(tag) {
        state.modalTags = state.modalTags.filter(function (t) { return t !== tag; });
        window.Render.renderTagChips(dom.tagsInputList, state.modalTags, removeModalTag);
    }

    function handleFormSubmit(event) {
        event.preventDefault();

        if (dom.noteTagsInput.value.trim()) {
            commitTagFromInput();
        }

        const data = {
            title: dom.noteTitle.value,
            content: dom.noteContent.value,
            tags: state.modalTags,
            image: state.modalImage ? state.modalImage.src : null,
            imageId: state.modalImage ? state.modalImage.id : null,
            imageLabel: state.modalImage ? state.modalImage.label : null
        };

        const check = window.Notes.validate(data);
        window.Render.setError(dom.noteTitle, dom.errorTitle, check.errors.title || '');
        window.Render.setError(dom.noteContent, dom.errorContent, check.errors.content || '');

        if (!check.valid) {
            window.Render.showToast('Revisa los campos marcados en rojo.', 'error');
            return;
        }

        if (state.editingId) {
            window.Notes.update(state.editingId, data);
            window.Render.showToast('Nota actualizada.', 'success');
        } else {
            window.Notes.create(data);
            window.Render.showToast('Nota creada.', 'success');
        }

        closeModal();
        render();
    }

    /* ===== Confirmaciones ===== */

    function openConfirm(title, message, onAccept) {
        dom.confirmTitle.textContent = title;
        dom.confirmText.textContent = message;
        state.pendingConfirm = onAccept;
        showModal(dom.confirmDialog);
    }

    function closeConfirm() {
        hideModal(dom.confirmDialog);
        state.pendingConfirm = null;
    }

    function handleConfirmAccept(event) {
        event.preventDefault();
        const action = state.pendingConfirm;
        closeConfirm();
        if (typeof action === 'function') {
            action();
        }
    }

    function askDelete(id) {
        const note = window.Notes.getById(id);
        if (!note) { return; }
        openConfirm(
            'Mover a la papelera',
            '¿Seguro que quieres mover "' + note.title + '" a la papelera?',
            function () {
                window.Notes.moveToTrash(id);
                window.Render.showToast('Nota movida a la papelera.', 'info');
                render();
            }
        );
    }

    function askDestroy(id) {
        const note = window.Notes.getById(id);
        if (!note) { return; }
        openConfirm(
            'Eliminar definitivamente',
            'Esta acción no se puede deshacer. ¿Quieres eliminar "' + note.title + '" para siempre?',
            function () {
                window.Notes.removePermanent(id);
                window.Render.showToast('Nota eliminada definitivamente.', 'info');
                render();
            }
        );
    }

    function handleToggleFavorite(id) {
        const note = window.Notes.toggleFavorite(id);
        if (note) {
            const msg = note.favorite ? 'Añadida a favoritas.' : 'Quitada de favoritas.';
            window.Render.showToast(msg, 'success');
            render();
        }
    }

    function handleRestore(id) {
        window.Notes.restore(id);
        window.Render.showToast('Nota restaurada.', 'success');
        render();
    }

    function handleResetAll(event) {
        event.preventDefault();
        openConfirm(
            'Reiniciar todos los datos',
            'Se borrarán todas las notas de forma permanente. ¿Continuar?',
            function () {
                window.Notes.clearAll();
                state.view = 'all';
                state.activeTag = null;
                state.query = '';
                dom.searchInput.value = '';
                window.Render.showToast('Datos reiniciados.', 'info');
                render();
            }
        );
    }

    /* ===== Listeners globales ===== */

    function attachEvents() {
        dom.createBtn.addEventListener('click', function (event) {
            event.preventDefault();
            openCreateModal();
        });

        dom.resetBtn.addEventListener('click', handleResetAll);

        dom.viewToggle.addEventListener('click', handleToggleLayout);

        dom.searchInput.addEventListener('input', handleSearchInput);

        dom.navLinks.forEach(function (link) {
            link.addEventListener('click', handleNavClick);
        });

        dom.noteForm.addEventListener('submit', handleFormSubmit);
        dom.noteTagsInput.addEventListener('keydown', handleTagsKeydown);
        dom.noteTagsInput.addEventListener('blur', handleTagsBlur);

        dom.imageClearBtn.addEventListener('click', handleClearImage);
        dom.imageUploadInput.addEventListener('change', handleImageUpload);

        const closeModalElements = document.querySelectorAll('[data-close-modal]');
        closeModalElements.forEach(function (el) {
            el.addEventListener('click', function (event) {
                event.preventDefault();
                closeModal();
            });
        });

        const closeConfirmElements = document.querySelectorAll('[data-close-confirm]');
        closeConfirmElements.forEach(function (el) {
            el.addEventListener('click', function (event) {
                event.preventDefault();
                closeConfirm();
            });
        });

        dom.confirmAccept.addEventListener('click', handleConfirmAccept);

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                if (!dom.confirmDialog.hidden) {
                    closeConfirm();
                } else if (!dom.modal.hidden) {
                    closeModal();
                }
            }
        });
    }

    function handleToggleLayout(event) {
        event.preventDefault();
        state.layout = state.layout === 'grid' ? 'list' : 'grid';
        persistLayout();
        applyLayout();
    }

    function persistLayout() {
        try {
            window.localStorage.setItem(LAYOUT_KEY, state.layout);
        } catch (error) {
            console.warn('No se pudo guardar la preferencia de vista.', error);
        }
    }

    function loadLayout() {
        try {
            const saved = window.localStorage.getItem(LAYOUT_KEY);
            if (saved === 'grid' || saved === 'list') {
                state.layout = saved;
            }
        } catch (error) {
            state.layout = 'grid';
        }
    }

    function applyLayout() {
        const isList = state.layout === 'list';
        dom.notesGrid.classList.toggle('notes--list', isList);
        dom.notesGrid.classList.toggle('notes--grid', !isList);
        dom.viewToggle.classList.toggle('view-toggle--active', isList);
        dom.viewToggle.setAttribute('aria-pressed', isList ? 'true' : 'false');
        dom.viewToggle.setAttribute(
            'aria-label',
            isList ? 'Cambiar a vista de tarjetas' : 'Cambiar a vista de lista'
        );
    }

    function init() {
        cacheDom();
        window.Notes.load();
        loadLayout();
        attachEvents();
        applyLayout();
        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
