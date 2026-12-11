/**
 * Utilidades compartidas: iconos, fechas, avisos, sesión y modales.
 * Sin Bootstrap: los modales y toasts son propios del módulo.
 */
const HerrUI = (() => {
    const ICONOS = {
        wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.1 2.1-2.1-2.1z"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
        download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>',
        grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
        users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5"/><path d="M16 5a3.5 3.5 0 0 1 0 6.8"/><path d="M17.5 14.6c2.5.6 4 2.4 4 5.4"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
        check: '<path d="m4 12.5 5 5L20 6.5"/>',
        alerta: '<path d="M12 3 2.5 20h19z"/><path d="M12 9v5"/><path d="M12 17.5h.01"/>',
        info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/>',
        box: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 8v9l9 5 9-5V8"/><path d="M12 13v9"/>',
        editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
        historial: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v5l3 2"/>',
        cerrar: '<path d="M18 6 6 18M6 6l12 12"/>',
        escudo: '<path d="M12 3 4 6v6c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
        flechaIzq: '<path d="m15 18-6-6 6-6"/>',
        flechaDer: '<path d="m9 18 6-6-6-6"/>',
        ojo: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',
        llave: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8-8"/><path d="m15 4 3 3"/><path d="m18 7 2-2"/>',
        filtro: '<path d="M3 5h18"/><path d="M6 12h12"/><path d="M10 19h4"/>',
        flechaAbajo: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>',
    };

    function icono(nombre, tamano = 18) {
        const trazo = ICONOS[nombre] || '';
        return `<svg width="${tamano}" height="${tamano}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazo}</svg>`;
    }

    function escapar(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, (caracter) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        }[caracter]));
    }

    function fecha(valor, soloFecha = false) {
        if (!valor) {
            return '—';
        }

        const coincidencia = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);

        if (!coincidencia) {
            return String(valor);
        }

        const [, anio, mes, dia, hora, minuto] = coincidencia;

        return soloFecha || hora === undefined
            ? `${dia}/${mes}/${anio}`
            : `${dia}/${mes}/${anio} ${hora}:${minuto}`;
    }

    function fechaCorta(valor) {
        if (!valor) {
            return '—';
        }

        const coincidencia = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);

        if (!coincidencia) {
            return String(valor);
        }

        const [, anio, mes, dia, hora, minuto] = coincidencia;
        return hora === undefined ? `${dia}/${mes}/${anio}` : `${dia}/${mes} ${hora}:${minuto}`;
    }

    function hoyISO() {
        const ahora = new Date();
        const mes = String(ahora.getMonth() + 1).padStart(2, '0');
        const dia = String(ahora.getDate()).padStart(2, '0');
        return `${ahora.getFullYear()}-${mes}-${dia}`;
    }

    function sumarDiasISO(dias) {
        const base = new Date();
        base.setDate(base.getDate() + dias);
        const mes = String(base.getMonth() + 1).padStart(2, '0');
        const dia = String(base.getDate()).padStart(2, '0');
        return `${base.getFullYear()}-${mes}-${dia}`;
    }

    function iniciales(nombre) {
        const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean);

        if (!partes.length) {
            return '?';
        }

        const primera = partes[0].charAt(0);
        const segunda = partes.length > 1 ? partes[partes.length - 1].charAt(0) : '';
        return (primera + segunda).toUpperCase();
    }

    function diasRestantes(fechaLimite) {
        if (!fechaLimite) {
            return null;
        }

        const limite = new Date(String(fechaLimite).replace(' ', 'T'));

        if (Number.isNaN(limite.getTime())) {
            return null;
        }

        return Math.ceil((limite.getTime() - Date.now()) / 86400000);
    }

    function chipDias(fechaLimite) {
        const dias = diasRestantes(fechaLimite);

        if (dias === null) {
            return '';
        }

        if (dias < 0) {
            const vencidos = Math.abs(dias);
            return `<span class="herr-dias herr-dias--bad">Vencido hace ${vencidos} día${vencidos === 1 ? '' : 's'}</span>`;
        }

        if (dias === 0) {
            return '<span class="herr-dias herr-dias--bad">Vence hoy</span>';
        }

        const clase = dias <= 2 ? 'herr-dias--warn' : 'herr-dias--ok';
        return `<span class="herr-dias ${clase}">Vence en ${dias} día${dias === 1 ? '' : 's'}</span>`;
    }

    function estadoInfo(estado, vencido = 0) {        if (estado === 'PRESTADA' && Number(vencido) === 1) {
            return { texto: 'Vencida', badge: 'herr-badge--vencida', tarjeta: 'herr-tool--vencida' };
        }

        const mapa = {
            DISPONIBLE: { texto: 'Disponible', badge: 'herr-badge--disponible', tarjeta: 'herr-tool--disponible' },
            PRESTADA: { texto: 'Prestada', badge: 'herr-badge--prestada', tarjeta: 'herr-tool--prestada' },
            MANTENIMIENTO: { texto: 'Mantenimiento', badge: 'herr-badge--mantenimiento', tarjeta: 'herr-tool--mantenimiento' },
            BAJA: { texto: 'Baja', badge: 'herr-badge--baja', tarjeta: 'herr-tool--baja' },
        };

        return mapa[estado] || { texto: estado || '—', badge: 'herr-badge--neutro', tarjeta: '' };
    }

    function tipoMovimiento(tipo) {
        const mapa = {
            ALTA: { texto: 'Alta', badge: 'herr-badge--neutro' },
            PRESTAMO: { texto: 'Préstamo', badge: 'herr-badge--prestada' },
            DEVOLUCION: { texto: 'Devolución', badge: 'herr-badge--disponible' },
            MANTENIMIENTO: { texto: 'Mantenimiento', badge: 'herr-badge--mantenimiento' },
            REACTIVACION: { texto: 'Reactivación', badge: 'herr-badge--disponible' },
            BAJA: { texto: 'Baja', badge: 'herr-badge--baja' },
            EDICION: { texto: 'Edición', badge: 'herr-badge--neutro' },
        };

        return mapa[tipo] || { texto: tipo || '—', badge: 'herr-badge--neutro' };
    }

    function badgeEstado(estado, vencido = 0) {
        const info = estadoInfo(estado, vencido);
        return `<span class="herr-badge ${info.badge}">${escapar(info.texto)}</span>`;
    }

    /** Arma el texto de ubicacion: almacen + estante. */
    function ubicacionTexto(item, porDefecto = 'Sin ubicación') {
        if (!item) {
            return porDefecto;
        }

        const partes = [item.UBICACION, item.UBICACION_ESTANTE].filter(Boolean);
        return partes.length ? partes.join(' · ') : porDefecto;
    }

    /** Colorea un select de estado fisico segun su valor (VERDE/AMARILLO/ROJO). */    function pintarSemaforoSelect(selector) {
        if (!selector) {
            return;
        }

        const valor = selector.value in { VERDE: 1, AMARILLO: 1, ROJO: 1 } ? selector.value : 'VERDE';

        selector.classList.remove('herr-semaforo-select--verde', 'herr-semaforo-select--amarillo', 'herr-semaforo-select--rojo');
        selector.classList.add(`herr-semaforo-select--${valor.toLowerCase()}`);
    }

    /** Engancha el coloreo a uno o varios selects de estado fisico. */
    function conectarSemaforosSelect(raiz = document) {
        raiz.querySelectorAll('.herr-semaforo-select').forEach((selector) => {
            pintarSemaforoSelect(selector);

            if (selector.dataset.semaforoListo === '1') {
                return;
            }

            selector.dataset.semaforoListo = '1';
            selector.addEventListener('change', () => pintarSemaforoSelect(selector));
        });
    }

    function toast(mensaje, tipo = 'ok') {
        const contenedor = document.getElementById('herr-toasts') || document.body;
        const iconoNombre = tipo === 'error' ? 'alerta' : tipo === 'aviso' ? 'info' : 'check';
        const clasesTipo = {
            ok: 'herr-toast--ok',
            error: 'herr-toast--error',
            aviso: 'herr-toast--aviso',
        };
        const aviso = document.createElement('div');
        aviso.className = `herr-toast ${clasesTipo[tipo] || clasesTipo.ok}`;
        aviso.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
        aviso.innerHTML = `${icono(iconoNombre, 16)}<div>${escapar(mensaje)}</div>`;
        contenedor.appendChild(aviso);

        setTimeout(() => {
            aviso.classList.add('herr-toast--saliendo');
            setTimeout(() => aviso.remove(), 220);
        }, tipo === 'error' ? 6000 : 3800);
    }

    function debounce(funcion, espera = 280) {        let temporizador;
        return (...argumentos) => {
            clearTimeout(temporizador);
            temporizador = setTimeout(() => funcion(...argumentos), espera);
        };
    }

    /* ------------------------------ Modales ------------------------------ */

    let modalesAbiertos = 0;

    function abrirModal(id) {
        const modal = document.getElementById(id);

        if (!modal || modal.classList.contains('is-open')) {
            return;
        }

        ocultarTip();

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-abierto');
        modalesAbiertos++;

        requestAnimationFrame(() => modal.classList.add('is-visible'));

        conectarSemaforosSelect(modal);

        const enfocable = modal.querySelector('input:not([type="hidden"]), select, textarea, button');

        if (enfocable) {
            setTimeout(() => enfocable.focus(), 220);
        }
    }

    function cerrarModal(id) {
        const modal = document.getElementById(id);

        if (!modal || !modal.classList.contains('is-open')) {
            return;
        }

        modal.classList.remove('is-visible');
        modal.setAttribute('aria-hidden', 'true');

        setTimeout(() => {
            modal.classList.remove('is-open');
            modalesAbiertos = Math.max(0, modalesAbiertos - 1);

            if (modalesAbiertos === 0) {
                document.body.classList.remove('modal-abierto');
            }
        }, 200);
    }

    document.addEventListener('click', (evento) => {
        const cerrar = evento.target.closest('[data-cerrar-modal]');

        if (!cerrar) {
            return;
        }

        const modal = cerrar.closest('.herr-modal');

        if (modal) {
            cerrarModal(modal.id);
        }
    });

    document.addEventListener('keydown', (evento) => {
        if (evento.key !== 'Escape') {
            return;
        }

        const abiertos = document.querySelectorAll('.herr-modal.is-open');

        if (abiertos.length) {
            cerrarModal(abiertos[abiertos.length - 1].id);
        }
    });

    function confirmar({ titulo = 'Confirmar', mensaje = '', aceptar = 'Aceptar', peligro = false }) {
        return new Promise((resolver) => {
            const id = `herr-confirm-${Date.now()}`;
            const contenedor = document.createElement('div');
            contenedor.className = 'herr-modal';
            contenedor.id = id;
            contenedor.setAttribute('role', 'dialog');
            contenedor.setAttribute('aria-modal', 'true');
            contenedor.setAttribute('aria-label', titulo);
            contenedor.innerHTML = `
                <div class="herr-modal-backdrop" data-cerrar-modal></div>
                <div class="herr-modal-panel" style="max-width:460px;margin-top:12vh">
                    <div class="herr-modal-head">
                        <h2>${escapar(titulo)}</h2>
                        <button type="button" class="herr-modal-close" data-cerrar-modal aria-label="Cerrar">${icono('cerrar', 16)}</button>
                    </div>
                    <div class="herr-modal-body">
                        <p class="text-[12px] leading-relaxed text-slate-600">${escapar(mensaje)}</p>
                    </div>
                    <div class="herr-modal-footer">
                        <button type="button" class="herr-btn herr-btn--ghost" data-cerrar-modal>Cancelar</button>
                        <button type="button" class="herr-btn ${peligro ? 'herr-btn--rojo' : 'herr-btn--primary'}" data-aceptar>${escapar(aceptar)}</button>
                    </div>
                </div>`;

            document.body.appendChild(contenedor);
            abrirModal(id);

            let aceptado = false;
            let resuelto = false;

            contenedor.querySelector('[data-aceptar]').addEventListener('click', () => {
                aceptado = true;
                cerrarModal(id);
            });

            const observador = new MutationObserver(() => {
                if (contenedor.classList.contains('is-open') || resuelto) {
                    return;
                }

                resuelto = true;
                observador.disconnect();

                setTimeout(() => {
                    contenedor.remove();
                    resolver(aceptado);
                }, 220);
            });

            observador.observe(contenedor, { attributes: true, attributeFilter: ['class'] });
        });
    }

    function pedirNota({ titulo = 'Registrar movimiento', mensaje = '', aceptar = 'Guardar', semaforo = 'VERDE', pedirSemaforo = true, notaMinima = 5 }) {
        return new Promise((resolver) => {
            const id = `herr-nota-${Date.now()}`;
            const contenedor = document.createElement('div');
            contenedor.className = 'herr-modal';
            contenedor.id = id;
            contenedor.setAttribute('role', 'dialog');
            contenedor.setAttribute('aria-modal', 'true');
            contenedor.setAttribute('aria-label', titulo);
            contenedor.innerHTML = `
                <div class="herr-modal-backdrop" data-cancelar-nota></div>
                <div class="herr-modal-panel" style="max-width:480px;margin-top:10vh">
                    <div class="herr-modal-head">
                        <div>
                            <h2>${escapar(titulo)}</h2>
                            <p>${escapar(mensaje)}</p>
                        </div>
                        <button type="button" class="herr-modal-close" data-cancelar-nota aria-label="Cerrar">${icono('cerrar', 16)}</button>
                    </div>
                    <form data-form-nota novalidate>
                        <div class="herr-modal-body">
                            <div class="herr-field">
                                <label for="${id}-texto">Nota del movimiento <span class="herr-requerido">*</span></label>
                                <textarea class="herr-textarea" id="${id}-texto" rows="3" maxlength="255" required
                                          placeholder="Explica el motivo del movimiento…"></textarea>
                                <p class="herr-help">Mínimo ${notaMinima} caracteres. Queda guardada en el historial.</p>
                            </div>
                            ${pedirSemaforo ? `
                            <div class="herr-field">
                                <label for="${id}-semaforo">Estado físico</label>
                                <select class="herr-input herr-semaforo-select" id="${id}-semaforo">
                                    <option value="VERDE">Buen estado</option>
                                    <option value="AMARILLO">Regular · requiere atención</option>
                                    <option value="ROJO">Requiere reparación</option>
                                </select>
                            </div>` : ''}
                        </div>
                        <div class="herr-modal-footer">
                            <button type="button" class="herr-btn herr-btn--ghost" data-cancelar-nota>Cancelar</button>
                            <button type="submit" class="herr-btn herr-btn--primary" data-aceptar-nota>${escapar(aceptar)}</button>
                        </div>
                    </form>
                </div>`;

            document.body.appendChild(contenedor);

            const campo = contenedor.querySelector(`#${id}-texto`);
            const selector = contenedor.querySelector(`#${id}-semaforo`);

            if (selector) {
                selector.value = semaforo;
                pintarSemaforoSelect(selector);
                selector.addEventListener('change', () => pintarSemaforoSelect(selector));
            }

            abrirModal(id);

            let resultado = null;
            let resuelto = false;

            contenedor.querySelector('[data-form-nota]').addEventListener('submit', (evento) => {
                evento.preventDefault();

                const texto = campo.value.trim();

                if (texto.length < notaMinima) {
                    campo.focus();
                    campo.classList.add('is-error');
                    return;
                }

                resultado = { nota: texto, semaforo: selector ? selector.value : semaforo };
                cerrarModal(id);
            });

            contenedor.addEventListener('click', (evento) => {
                if (evento.target.closest('[data-cancelar-nota]')) {
                    cerrarModal(id);
                }
            });

            const observador = new MutationObserver(() => {
                if (contenedor.classList.contains('is-open') || resuelto) {
                    return;
                }

                resuelto = true;
                observador.disconnect();

                setTimeout(() => {
                    contenedor.remove();
                    resolver(resultado);
                }, 220);
            });

            observador.observe(contenedor, { attributes: true, attributeFilter: ['class'] });

            setTimeout(() => campo.focus(), 260);
        });
    }

    /* ------------------------------ Sesion ------------------------------ */

    async function iniciarSesion() {
        let sesion;

        try {
            sesion = await HerrApi.get('sesion');
        } catch (error) {
            mostrarPantalla(error.estado === 401 ? 'sesion' : 'error', error.message);
            throw error;
        }

        window.HERR_SESION = sesion;

        document.querySelectorAll('[data-usuario]').forEach((elemento) => {
            const almacen = sesion.almacen ? ` · ${escapar(sesion.almacen)}` : '';
            elemento.innerHTML = `Hola, <strong>${escapar(sesion.nombre || sesion.usuario)}</strong>${almacen}`;
        });

        document.querySelectorAll('[data-solo-admin]').forEach((elemento) => {
            elemento.hidden = !sesion.es_admin;
        });

        return sesion;
    }

    function mostrarPantalla(tipo, mensaje) {
        if (document.querySelector('.herr-sesion-overlay')) {
            return;
        }

        const overlay = document.createElement('div');
        overlay.className = 'herr-sesion-overlay';
        overlay.innerHTML = `
            <div class="herr-sesion-card">
                <div class="herr-brand-icon mx-auto mb-4">${icono('wrench', 24)}</div>
                <h2>${tipo === 'sesion' ? 'Inicia sesión en SIAM' : 'No se pudo cargar el módulo'}</h2>
                <p>${escapar(mensaje)}</p>
                ${tipo === 'sesion'
                    ? '<a class="herr-btn herr-btn--primary" href="../index.html">Ir al inicio de sesión</a>'
                    : '<button type="button" class="herr-btn herr-btn--primary" data-reintentar>Reintentar</button>'}
            </div>`;

        document.body.appendChild(overlay);

        const boton = overlay.querySelector('[data-reintentar]');

        if (boton) {
            boton.addEventListener('click', () => location.reload());
        }
    }

    /* ------------------------------ Extras ------------------------------ */

    function descargarCsv(nombreArchivo, filas) {
        const contenido = '\uFEFF' + filas
            .map((fila) => fila.map((celda) => {
                const texto = String(celda ?? '');
                const seguro = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
                return `"${seguro.replace(/"/g, '""')}"`;
            }).join(';'))
            .join('\r\n');

        const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = nombreArchivo;
        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function fechaArchivo() {
        return hoyISO();
    }

    function animarNumero(elemento, objetivo) {
        const valor = Number(objetivo) || 0;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            elemento.textContent = valor;
            elemento.dataset.valor = String(valor);
            return;
        }

        const inicio = Number(elemento.dataset.valor || 0);
        const duracion = 420;
        const t0 = performance.now();

        function paso(t) {
            const avance = Math.min(1, (t - t0) / duracion);
            const suavizado = 1 - Math.pow(1 - avance, 3);
            elemento.textContent = Math.round(inicio + (valor - inicio) * suavizado);

            if (avance < 1) {
                requestAnimationFrame(paso);
            } else {
                elemento.dataset.valor = String(valor);
            }
        }

        requestAnimationFrame(paso);
    }

    function esAdmin() {
        return Boolean(window.HERR_SESION && window.HERR_SESION.es_admin);
    }

    let progresoPendientes = 0;
    let progresoTemporizador = null;

    function progreso(activo) {
        let barra = document.getElementById('herr-progreso');

        if (!barra) {
            barra = document.createElement('div');
            barra.id = 'herr-progreso';
            barra.className = 'herr-progress';
            barra.setAttribute('aria-hidden', 'true');
            barra.innerHTML = '<span></span>';
            document.body.appendChild(barra);
        }

        if (activo) {
            progresoPendientes++;
            clearTimeout(progresoTemporizador);
            barra.classList.remove('is-done');
            barra.classList.add('is-active');
            return;
        }

        progresoPendientes = Math.max(0, progresoPendientes - 1);

        if (progresoPendientes > 0) {
            return;
        }

        barra.classList.add('is-done');
        progresoTemporizador = setTimeout(() => {
            barra.classList.remove('is-active', 'is-done');
        }, 260);
    }

    /* ------------------------------ Ayuda contextual ------------------------------ */

    let tipElemento = null;
    let tipAncla = null;

    function asegurarTip() {
        if (tipElemento) {
            return tipElemento;
        }

        tipElemento = document.createElement('div');
        tipElemento.className = 'herr-tip';
        tipElemento.setAttribute('role', 'tooltip');
        document.body.appendChild(tipElemento);

        return tipElemento;
    }

    function ocultarTip() {
        if (!tipElemento) {
            return;
        }

        tipElemento.classList.remove('is-visible');

        if (tipAncla) {
            tipAncla.classList.remove('is-open');
            tipAncla.setAttribute('aria-expanded', 'false');
            tipAncla = null;
        }
    }

    function mostrarTip(ancla) {
        if (tipAncla === ancla) {
            ocultarTip();
            return;
        }

        const tip = asegurarTip();

        if (tipAncla) {
            tipAncla.classList.remove('is-open');
            tipAncla.setAttribute('aria-expanded', 'false');
        }

        const titulo = ancla.dataset.ayudaTitulo || 'Ayuda';
        const texto = ancla.dataset.ayuda || '';

        tip.innerHTML = `<strong>${escapar(titulo)}</strong><div>${escapar(texto)}</div>`;
        tip.style.top = '0px';
        tip.style.left = '0px';
        tip.classList.add('is-visible');

        const caja = ancla.getBoundingClientRect();
        const medida = tip.getBoundingClientRect();

        let top = caja.top - medida.height - 10;
        let flecha = 'abajo';

        if (top < 8) {
            top = caja.bottom + 10;
            flecha = 'arriba';
        }

        let left = caja.left + caja.width / 2 - medida.width / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - medida.width - 8));

        const flechaX = Math.max(12, Math.min(caja.left + caja.width / 2 - left - 5, medida.width - 24));

        tip.style.top = `${top}px`;
        tip.style.left = `${left}px`;
        tip.style.setProperty('--flecha-x', `${flechaX}px`);
        tip.dataset.flecha = flecha;

        tipAncla = ancla;
        ancla.classList.add('is-open');
        ancla.setAttribute('aria-expanded', 'true');
    }

    function iniciarAyudas(raiz = document) {
        raiz.querySelectorAll('[data-ayuda]').forEach((elemento) => {
            if (elemento.dataset.ayudaLista === '1') {
                return;
            }

            elemento.dataset.ayudaLista = '1';

            if (elemento.classList.contains('herr-help-dot')) {
                elemento.setAttribute('aria-expanded', 'false');
                elemento.addEventListener('click', (evento) => {
                    evento.preventDefault();
                    evento.stopPropagation();
                    mostrarTip(elemento);
                });
                return;
            }

            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'herr-help-dot';
            boton.textContent = '?';
            boton.dataset.ayuda = elemento.dataset.ayuda || '';
            boton.dataset.ayudaTitulo = elemento.dataset.ayudaTitulo || '';
            boton.setAttribute('aria-label', `Ayuda sobre ${elemento.dataset.ayudaTitulo || 'este campo'}`);
            boton.setAttribute('aria-expanded', 'false');
            boton.addEventListener('click', (evento) => {
                evento.preventDefault();
                evento.stopPropagation();
                mostrarTip(boton);
            });

            elemento.appendChild(boton);
        });
    }

    document.addEventListener('click', (evento) => {
        if (!evento.target.closest('.herr-help-dot')) {
            ocultarTip();
        }
    });

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') {
            ocultarTip();
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
    iniciarAyudas();
    conectarSemaforosSelect();
});    window.addEventListener('resize', ocultarTip);
    window.addEventListener('scroll', ocultarTip, true);

    return {
        icono,
        escapar,
        fecha,
        fechaCorta,
        hoyISO,
        sumarDiasISO,
        iniciales,
        diasRestantes,
        chipDias,
        estadoInfo,
        badgeEstado,
        pintarSemaforoSelect,
        conectarSemaforosSelect,
        ubicacionTexto,
        tipoMovimiento,
        toast,
        debounce,
        iniciarSesion,
        mostrarPantalla,
        abrirModal,
        cerrarModal,
        confirmar,
        pedirNota,
        descargarCsv,
        fechaArchivo,
        animarNumero,
        esAdmin,
        progreso,
        iniciarAyudas,
        ocultarTip,
    };
})();

window.HerrUI = HerrUI;
