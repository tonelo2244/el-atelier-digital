'use strict';

/**
 * Renderizado DOM sin usar innerHTML.
 * Expuesto como window.Render.
 */
(function () {
    function createElement(tag, className, textContent) {
        const element = document.createElement(tag);
        if (className) {
            element.className = className;
        }
        if (textContent !== undefined && textContent !== null) {
            element.textContent = String(textContent);
        }
        return element;
    }

    function formatDate(iso) {
        if (!iso) {
            return '';
        }
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) {
            return '';
        }
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMin = Math.floor(diffMs / 60000);
        const diffH = Math.floor(diffMin / 60);
        const diffDays = Math.floor(diffH / 24);

        if (diffMin < 1) { return 'Hace un instante'; }
        if (diffMin < 60) { return 'Hace ' + diffMin + ' min'; }
        if (diffH < 24) { return 'Hace ' + diffH + ' h'; }
        if (diffDays === 1) { return 'Ayer'; }
        if (diffDays < 7) { return 'Hace ' + diffDays + ' días'; }

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return day + '/' + month + '/' + year;
    }

    function clearChildren(element) {
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
    }

    function buildNoteCard(note, handlers) {
        const card = createElement('article', 'note-card');
        card.dataset.id = note.id;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        if (note.image) {
            const thumb = createElement('div', 'note-card__thumb');
            const img = document.createElement('img');
            img.src = note.image;
            img.alt = note.imageLabel ? 'Imagen: ' + note.imageLabel : 'Imagen de la nota';
            img.loading = 'lazy';
            thumb.appendChild(img);
            card.appendChild(thumb);
        }

        if (note.tags && note.tags.length > 0) {
            const tagsWrap = createElement('div', 'note-card__tags');
            for (let i = 0; i < note.tags.length; i += 1) {
                const tag = createElement('span', 'note-card__tag', note.tags[i]);
                tagsWrap.appendChild(tag);
            }
            card.appendChild(tagsWrap);
        }

        const title = createElement('h3', 'note-card__title', note.title || 'Sin título');
        card.appendChild(title);

        const content = createElement('p', 'note-card__content', note.content || '');
        card.appendChild(content);

        const footer = createElement('div', 'note-card__footer');

        const dateLabel = note.trashed
            ? 'Eliminada ' + formatDate(note.updatedAt).toLowerCase()
            : 'Editada ' + formatDate(note.updatedAt).toLowerCase();
        const date = createElement('span', 'note-card__date', dateLabel);
        footer.appendChild(date);

        const actions = createElement('div', 'note-card__actions');

        if (!note.trashed) {
            const favClass = note.favorite
                ? 'note-card__action note-card__action--favorite-active'
                : 'note-card__action';
            const favBtn = createElement('button', favClass);
            favBtn.type = 'button';
            favBtn.title = note.favorite ? 'Quitar de favoritas' : 'Añadir a favoritas';
            favBtn.setAttribute('aria-label', favBtn.title);
            favBtn.textContent = note.favorite ? '\u2605' : '\u2606';
            favBtn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                if (handlers && typeof handlers.onFavorite === 'function') {
                    handlers.onFavorite(note.id);
                }
            });
            actions.appendChild(favBtn);

            const editBtn = createElement('button', 'note-card__action');
            editBtn.type = 'button';
            editBtn.title = 'Editar nota';
            editBtn.setAttribute('aria-label', 'Editar nota');
            editBtn.textContent = '\u270E';
            editBtn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                if (handlers && typeof handlers.onEdit === 'function') {
                    handlers.onEdit(note.id);
                }
            });
            actions.appendChild(editBtn);

            const delBtn = createElement('button', 'note-card__action');
            delBtn.type = 'button';
            delBtn.title = 'Mover a la papelera';
            delBtn.setAttribute('aria-label', 'Mover a la papelera');
            delBtn.textContent = '\u2715';
            delBtn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                if (handlers && typeof handlers.onDelete === 'function') {
                    handlers.onDelete(note.id);
                }
            });
            actions.appendChild(delBtn);
        } else {
            const restoreBtn = createElement('button', 'note-card__action');
            restoreBtn.type = 'button';
            restoreBtn.title = 'Restaurar nota';
            restoreBtn.setAttribute('aria-label', 'Restaurar nota');
            restoreBtn.textContent = '\u21BA';
            restoreBtn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                if (handlers && typeof handlers.onRestore === 'function') {
                    handlers.onRestore(note.id);
                }
            });
            actions.appendChild(restoreBtn);

            const destroyBtn = createElement('button', 'note-card__action');
            destroyBtn.type = 'button';
            destroyBtn.title = 'Eliminar definitivamente';
            destroyBtn.setAttribute('aria-label', 'Eliminar definitivamente');
            destroyBtn.textContent = '\u2715';
            destroyBtn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                if (handlers && typeof handlers.onDestroy === 'function') {
                    handlers.onDestroy(note.id);
                }
            });
            actions.appendChild(destroyBtn);
        }

        footer.appendChild(actions);
        card.appendChild(footer);

        if (!note.trashed) {
            card.addEventListener('click', function (event) {
                event.preventDefault();
                if (handlers && typeof handlers.onEdit === 'function') {
                    handlers.onEdit(note.id);
                }
            });
            card.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    if (handlers && typeof handlers.onEdit === 'function') {
                        handlers.onEdit(note.id);
                    }
                }
            });
        }

        return card;
    }

    function renderNotes(container, notes, handlers) {
        clearChildren(container);
        for (let i = 0; i < notes.length; i += 1) {
            container.appendChild(buildNoteCard(notes[i], handlers));
        }
    }

    function renderTagFilter(container, tags, activeTag, onToggle) {
        clearChildren(container);
        if (!tags || tags.length === 0) {
            const empty = createElement('p', 'tag-filter__empty', 'Todavía no hay etiquetas.');
            container.appendChild(empty);
            return;
        }
        for (let i = 0; i < tags.length; i += 1) {
            const tag = tags[i];
            const isActive = tag === activeTag;
            const className = isActive
                ? 'tag-filter__item tag-filter__item--active'
                : 'tag-filter__item';
            const chip = createElement('button', className, tag);
            chip.type = 'button';
            chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            chip.addEventListener('click', function (event) {
                event.preventDefault();
                if (typeof onToggle === 'function') {
                    onToggle(tag);
                }
            });
            container.appendChild(chip);
        }
    }

    function renderTagChips(container, tags, onRemove) {
        clearChildren(container);
        for (let i = 0; i < tags.length; i += 1) {
            const tag = tags[i];
            const chip = createElement('span', 'tags-input__chip');
            const label = createElement('span', null, tag);
            chip.appendChild(label);

            const removeBtn = createElement('button', 'tags-input__remove', '\u00D7');
            removeBtn.type = 'button';
            removeBtn.setAttribute('aria-label', 'Quitar etiqueta ' + tag);
            removeBtn.addEventListener('click', function (event) {
                event.preventDefault();
                if (typeof onRemove === 'function') {
                    onRemove(tag);
                }
            });
            chip.appendChild(removeBtn);

            container.appendChild(chip);
        }
    }

    function showToast(message, variant) {
        const container = document.getElementById('toast-container');
        if (!container) {
            return;
        }
        const className = 'toast toast--' + (variant || 'info');
        const toast = createElement('div', className, message);
        toast.setAttribute('role', 'status');
        container.appendChild(toast);
        window.setTimeout(function () {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(2rem)';
            toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            window.setTimeout(function () {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 260);
        }, 2800);
    }

    function setError(field, errorElement, message) {
        if (message) {
            field.classList.add('form__control--error');
            errorElement.textContent = message;
            errorElement.hidden = false;
        } else {
            field.classList.remove('form__control--error');
            errorElement.textContent = '';
            errorElement.hidden = true;
        }
    }

    function renderSelectedImage(container, image) {
        clearChildren(container);
        if (!image) {
            const placeholder = createElement('span', 'image-field__placeholder', 'Sin imagen');
            container.appendChild(placeholder);
            return;
        }
        const img = document.createElement('img');
        img.src = image.src;
        img.alt = image.label || 'Imagen seleccionada';
        container.appendChild(img);
    }

    function buildImageTile(image, selectedId, handlers) {
        const btn = createElement('button', 'image-picker__item');
        btn.type = 'button';
        btn.title = image.label || '';
        btn.setAttribute('aria-label', 'Seleccionar imagen ' + (image.label || ''));
        btn.setAttribute('aria-pressed', selectedId === image.id ? 'true' : 'false');
        if (selectedId === image.id) {
            btn.classList.add('image-picker__item--selected');
        }

        const img = document.createElement('img');
        img.src = image.src;
        img.alt = image.label || '';
        img.loading = 'lazy';
        btn.appendChild(img);

        if (image.label) {
            const caption = createElement('span', 'image-picker__caption', image.label);
            btn.appendChild(caption);
        }

        btn.addEventListener('click', function (event) {
            event.preventDefault();
            if (handlers && typeof handlers.onSelect === 'function') {
                handlers.onSelect(image);
            }
        });

        if (image.type === 'user' && handlers && typeof handlers.onRemove === 'function') {
            const removeBtn = createElement('span', 'image-picker__remove', '\u00D7');
            removeBtn.setAttribute('role', 'button');
            removeBtn.setAttribute('tabindex', '0');
            removeBtn.setAttribute('aria-label', 'Eliminar imagen ' + (image.label || ''));
            removeBtn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                handlers.onRemove(image);
            });
            removeBtn.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    handlers.onRemove(image);
                }
            });
            btn.appendChild(removeBtn);
        }

        return btn;
    }

    function renderImagePickerSection(container, images, selectedId, handlers, emptyMessage) {
        clearChildren(container);
        if (!images || images.length === 0) {
            if (emptyMessage) {
                const empty = createElement('p', 'image-picker__empty', emptyMessage);
                container.appendChild(empty);
            }
            return;
        }
        for (let i = 0; i < images.length; i += 1) {
            container.appendChild(buildImageTile(images[i], selectedId, handlers));
        }
    }

    function buildUploadTile(onUpload) {
        const tile = createElement('button', 'image-picker__upload');
        tile.type = 'button';
        tile.setAttribute('aria-label', 'Subir nueva imagen');

        const icon = createElement('span', 'image-picker__upload-icon', '+');
        icon.setAttribute('aria-hidden', 'true');
        tile.appendChild(icon);

        const label = createElement('span', null, 'Subir imagen');
        tile.appendChild(label);

        tile.addEventListener('click', function (event) {
            event.preventDefault();
            if (typeof onUpload === 'function') {
                onUpload();
            }
        });
        return tile;
    }

    window.Render = {
        renderNotes: renderNotes,
        renderTagFilter: renderTagFilter,
        renderTagChips: renderTagChips,
        renderSelectedImage: renderSelectedImage,
        renderImagePickerSection: renderImagePickerSection,
        buildUploadTile: buildUploadTile,
        showToast: showToast,
        clearChildren: clearChildren,
        setError: setError,
        formatDate: formatDate
    };
})();
