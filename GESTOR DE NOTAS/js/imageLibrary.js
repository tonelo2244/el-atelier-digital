'use strict';

/**
 * Biblioteca de imágenes (predeterminadas + subidas por el usuario).
 * Pensada para ampliarse con más categorías en el futuro.
 * Expuesto como window.ImageLibrary.
 */
(function () {
    const USER_IMAGES_KEY = 'digital-atelier:user-images';

    const STROKE = 'stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"';

    const CATEGORY_DEFS = [
        {
            id: 'combustible',
            label: 'Combustible',
            bg: '#fde8cc',
            color: '#b56a1f',
            paths: [
                'M18 52 V18 a3 3 0 0 1 3 -3 h14 a3 3 0 0 1 3 3 V52',
                'M14 52 h30',
                'M22 24 h10',
                'M38 28 l6 4 v14 a3 3 0 0 0 6 0 V22 l-5 -5'
            ]
        },
        {
            id: 'compras',
            label: 'Compras',
            bg: '#d8f1df',
            color: '#1f6a3e',
            paths: [
                'M14 22 h36 l-3 28 a4 4 0 0 1 -4 4 H21 a4 4 0 0 1 -4 -4 Z',
                'M22 22 V16 a10 10 0 0 1 20 0 V22'
            ]
        },
        {
            id: 'casa',
            label: 'Casa',
            bg: '#d8e7f7',
            color: '#1f4a80',
            paths: [
                'M12 30 L32 12 L52 30',
                'M18 28 V52 h28 V28',
                'M27 52 V38 h10 v14'
            ]
        },
        {
            id: 'trabajo',
            label: 'Trabajo',
            bg: '#e4e0f4',
            color: '#4c3a86',
            paths: [
                'M10 22 h44 v28 a2 2 0 0 1 -2 2 H12 a2 2 0 0 1 -2 -2 Z',
                'M24 22 V14 a2 2 0 0 1 2 -2 h12 a2 2 0 0 1 2 2 V22',
                'M10 34 h44'
            ]
        },
        {
            id: 'salud',
            label: 'Salud',
            bg: '#ffd6d6',
            color: '#9b1d2a',
            paths: [
                'M32 52 L16 36 a9 9 0 0 1 16 -10 a9 9 0 0 1 16 10 Z'
            ]
        },
        {
            id: 'viajes',
            label: 'Viajes',
            bg: '#d4ecf7',
            color: '#1f6a80',
            paths: [
                'M10 34 L54 14 L46 36 L30 38 L24 54 L20 40 Z'
            ]
        },
        {
            id: 'comida',
            label: 'Comida',
            bg: '#ffe5cc',
            color: '#b85b1f',
            paths: [
                'M10 28 h44 a0 0 0 0 1 0 0 a20 18 0 0 1 -44 0 Z',
                'M16 40 h32',
                'M20 10 V24 M26 10 V24 M14 10 V24'
            ]
        },
        {
            id: 'pagos',
            label: 'Pagos',
            bg: '#d6f0ea',
            color: '#1f6a60',
            paths: [
                'M8 16 h48 a2 2 0 0 1 2 2 v28 a2 2 0 0 1 -2 2 H8 a2 2 0 0 1 -2 -2 V18 a2 2 0 0 1 2 -2 Z',
                'M6 26 h52',
                'M14 40 h10'
            ]
        },
        {
            id: 'ocio',
            label: 'Ocio',
            bg: '#eadbf4',
            color: '#6b3a86',
            paths: [
                'M26 14 V42',
                'M26 14 L44 10 V36'
            ],
            circles: [
                { cx: 20, cy: 44, r: 6 },
                { cx: 38, cy: 38, r: 6 }
            ]
        },
        {
            id: 'recordatorios',
            label: 'Recordatorios',
            bg: '#fff3cc',
            color: '#a07a1f',
            paths: [
                'M14 44 h36',
                'M18 44 V32 a14 14 0 0 1 28 0 V44',
                'M28 48 a4 4 0 0 0 8 0'
            ]
        }
    ];

    function buildSvgSource(def) {
        let inner = '';
        const paths = def.paths || [];
        for (let i = 0; i < paths.length; i += 1) {
            inner += '<path d="' + paths[i] + '"/>';
        }
        const circles = def.circles || [];
        for (let i = 0; i < circles.length; i += 1) {
            const c = circles[i];
            inner += '<circle cx="' + c.cx + '" cy="' + c.cy + '" r="' + c.r + '"/>';
        }
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
            '<rect width="64" height="64" rx="12" fill="' + def.bg + '"/>' +
            '<g ' + STROKE + ' color="' + def.color + '">' + inner + '</g>' +
            '</svg>';
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }

    const defaults = CATEGORY_DEFS.map(function (def) {
        return {
            id: 'default:' + def.id,
            label: def.label,
            category: def.id,
            type: 'default',
            src: buildSvgSource(def)
        };
    });

    function readUserImages() {
        try {
            const raw = window.localStorage.getItem(USER_IMAGES_KEY);
            if (!raw) { return []; }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('No se pudieron leer las imágenes subidas.', error);
            return [];
        }
    }

    function writeUserImages(list) {
        try {
            window.localStorage.setItem(USER_IMAGES_KEY, JSON.stringify(list));
            return true;
        } catch (error) {
            console.error('No se pudieron guardar las imágenes subidas.', error);
            return false;
        }
    }

    function generateId() {
        return 'user_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    }

    function getDefaults() {
        return defaults.slice();
    }

    function getUserImages() {
        return readUserImages();
    }

    function getAll() {
        return defaults.concat(readUserImages());
    }

    function findById(id) {
        if (!id) { return null; }
        const all = getAll();
        for (let i = 0; i < all.length; i += 1) {
            if (all[i].id === id) { return all[i]; }
        }
        return null;
    }

    function addUserImage(data) {
        if (!data || !data.src) { return null; }
        const list = readUserImages();
        const entry = {
            id: generateId(),
            label: (data.label || 'Imagen propia').trim(),
            type: 'user',
            src: data.src,
            createdAt: new Date().toISOString()
        };
        list.unshift(entry);
        writeUserImages(list);
        return entry;
    }

    function removeUserImage(id) {
        const list = readUserImages();
        const filtered = list.filter(function (item) { return item.id !== id; });
        writeUserImages(filtered);
        return list.length !== filtered.length;
    }

    function readFileAsDataUrl(file) {
        return new Promise(function (resolve, reject) {
            if (!file) {
                reject(new Error('No se ha recibido ningún archivo.'));
                return;
            }
            if (!/^image\//.test(file.type)) {
                reject(new Error('El archivo seleccionado no es una imagen.'));
                return;
            }
            const maxBytes = 1.5 * 1024 * 1024;
            if (file.size > maxBytes) {
                reject(new Error('La imagen es demasiado grande (máx. 1.5 MB).'));
                return;
            }
            const reader = new FileReader();
            reader.onload = function () { resolve(String(reader.result)); };
            reader.onerror = function () { reject(new Error('No se pudo leer la imagen.')); };
            reader.readAsDataURL(file);
        });
    }

    window.ImageLibrary = {
        getDefaults: getDefaults,
        getUserImages: getUserImages,
        getAll: getAll,
        findById: findById,
        addUserImage: addUserImage,
        removeUserImage: removeUserImage,
        readFileAsDataUrl: readFileAsDataUrl
    };
})();
