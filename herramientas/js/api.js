"use strict";
/**
 * Fuente en TypeScript: se compila a herramientas/js/api.js con `npm run build:ts`.
 * Edita aqui, no el .js generado.
 */
window.HerrApi = (() => {
    const RUTA = 'php/api.php';
    let token = null;
    async function peticion(accion, { metodo = 'GET', params = {}, cuerpo = null } = {}) {
        const url = new URL(RUTA, document.baseURI);
        url.searchParams.set('accion', accion);
        Object.entries(params).forEach(([clave, valor]) => {
            if (valor !== undefined && valor !== null && valor !== '') {
                url.searchParams.set(clave, String(valor));
            }
        });
        window.HerrUI?.progreso?.(true);
        try {
            const cabeceras = { Accept: 'application/json' };
            const opciones = {
                method: metodo,
                credentials: 'same-origin',
                headers: cabeceras,
            };
            if (metodo !== 'GET') {
                cabeceras['Content-Type'] = 'application/json';
                if (token) {
                    cabeceras['X-CSRF-Token'] = token;
                }
                opciones.body = JSON.stringify(cuerpo ?? {});
            }
            let respuesta;
            try {
                respuesta = await fetch(url, opciones);
            }
            catch {
                throw new Error('No se pudo conectar con el servidor. Revisa tu red o avisa al area de sistemas.');
            }
            let json = null;
            try {
                json = await respuesta.json();
            }
            catch {
                json = null;
            }
            if (json && json.csrf) {
                token = json.csrf;
            }
            if (!respuesta.ok || !json || json.ok === false) {
                const error = new Error((json && json.error) || `Error ${respuesta.status} del servidor.`);
                error.estado = respuesta.status;
                if (respuesta.status === 401) {
                    window.HerrUI?.mostrarPantalla?.('sesion', error.message);
                }
                throw error;
            }
            return json.data;
        }
        finally {
            window.HerrUI?.progreso?.(false);
        }
    }
    return {
        get: (accion, params = {}) => peticion(accion, { params }),
        post: (accion, cuerpo = {}) => peticion(accion, { metodo: 'POST', cuerpo }),
    };
})();
