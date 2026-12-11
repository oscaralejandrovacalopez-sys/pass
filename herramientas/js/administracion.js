/**
 * Administracion del inventario: herramientas, categorias y personal de SIAM.
 */
const Admin = {
    sesion: null,
    herramientas: [],
    categorias: [],
    ubicaciones: [],
    usuarios: [],
    q: '',
    qPersonal: '',
    codigoManual: false,
};

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
    try {
        Admin.sesion = await HerrUI.iniciarSesion();
    } catch {
        return;
    }

    if (!Admin.sesion.es_admin) {
        document.getElementById('admin-contenido').hidden = true;
        document.getElementById('admin-restringido').hidden = false;
        document.querySelector('.herr-head-actions').hidden = true;
        return;
    }

    conectarEventos();

    const parametros = new URLSearchParams(location.search);
    activarTab(parametros.get('tab') || 'herramientas');

    try {
        await cargarTodo();
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }

    if (parametros.get('nueva') === '1') {
        abrirHerramienta();
    }

    if (parametros.get('editar')) {
        const herramienta = Admin.herramientas.find((item) => item.ID_HERRAMIENTA === Number(parametros.get('editar')));

        if (herramienta) {
            abrirHerramienta(herramienta);
        }
    }
}

function conectarEventos() {
    document.querySelectorAll('[data-tab]').forEach((boton) => {
        boton.addEventListener('click', () => activarTab(boton.dataset.tab));
    });

    document.getElementById('btn-nueva-herramienta').addEventListener('click', () => abrirHerramienta());
    document.getElementById('btn-nueva-categoria').addEventListener('click', () => abrirCategoria());

    document.getElementById('admin-buscar-herramientas').addEventListener('input', HerrUI.debounce((evento) => {
        Admin.q = evento.target.value.trim();
        cargarHerramientas().catch((error) => HerrUI.toast(error.message, 'error'));
    }, 300));

    document.getElementById('admin-buscar-personal').addEventListener('input', HerrUI.debounce((evento) => {
        Admin.qPersonal = evento.target.value.trim();
        cargarPersonal().catch((error) => HerrUI.toast(error.message, 'error'));
    }, 300));

    document.getElementById('tabla-herramientas').addEventListener('click', manejarAccionHerramienta);
    document.getElementById('tabla-categorias').addEventListener('click', manejarAccionCategoria);
    document.getElementById('tabla-personal').addEventListener('click', (evento) => {
        const enlace = evento.target.closest('[data-personal-id]');

        if (enlace) {
            location.href = `index.html?q=${encodeURIComponent(enlace.dataset.nomina)}`;
        }
    });

    document.getElementById('form-herramienta').addEventListener('submit', guardarHerramienta);
    document.getElementById('form-categoria').addEventListener('submit', guardarCategoria);

    document.querySelectorAll('.herr-semaforo-select').forEach((selector) => {
        selector.addEventListener('change', () => aplicarSemaforoAdmin(selector, selector.value));
    });

    conectarCodigoYUbiacion();
}

/* ------------------------------------------------------------------ */
/* Codigo sugerido, vista previa QR/barras y ubicaciones de SIAM       */
/* ------------------------------------------------------------------ */

function conectarCodigoYUbiacion() {
    const codigo = document.getElementById('herr-codigo');
    const estante = document.getElementById('herr-ubicacion-estante');
    const sugerir = document.getElementById('btn-sugerir-codigo');

    codigo.addEventListener('input', () => {
        codigo.value = codigo.value.toUpperCase();
        Admin.codigoManual = true;
        pintarVistaPreviaCodigo();
    });

    sugerir.addEventListener('click', () => sugerirCodigo(true));

    document.getElementById('herr-nombre').addEventListener('input', () => {
        if (!Admin.codigoManual) {
            sugerirCodigo(false);
        }
    });

    document.getElementById('herr-categoria').addEventListener('change', () => {
        if (!Admin.codigoManual) {
            sugerirCodigo(false);
        }
    });

    estante.addEventListener('focus', () => cargarEstantes(estante.value));
    estante.addEventListener('input', HerrUI.debounce(() => cargarEstantes(estante.value), 260));
}

async function sugerirCodigo(forzar) {
    const nombre = document.getElementById('herr-nombre').value.trim();
    const categoria = document.getElementById('herr-categoria');
    const textoCategoria = categoria.selectedOptions[0]?.textContent || '';

    if (!forzar && nombre.length < 3 && !textoCategoria) {
        return;
    }

    try {
        const sugerencia = await HerrApi.get('sugerir_codigo', {
            nombre,
            categoria: textoCategoria.includes('Sin categoría') ? '' : textoCategoria,
        });

        if (!sugerencia.codigo) {
            return;
        }

        const campo = document.getElementById('herr-codigo');
        campo.value = sugerencia.codigo;
        Admin.codigoManual = false;
        pintarVistaPreviaCodigo();

        if (forzar) {
            HerrUI.toast(`Código sugerido: ${sugerencia.codigo}`);
        }
    } catch (error) {
        if (forzar) {
            HerrUI.toast(error.message, 'error');
        }
    }
}

function pintarVistaPreviaCodigo() {
    const codigo = document.getElementById('herr-codigo').value.trim();
    const texto = document.getElementById('herr-preview-texto');
    const contenedor = document.getElementById('campo-preview-codigo');
    const lienzo = document.getElementById('herr-preview-qr');
    const barras = document.getElementById('herr-preview-barras');

    texto.textContent = codigo || 'Escribe el código para ver la vista previa';
    contenedor.classList.toggle('is-vacio', !codigo);

    if (!codigo) {
        const contexto = lienzo.getContext('2d');
        contexto.clearRect(0, 0, lienzo.width, lienzo.height);
        barras.innerHTML = '';
        return;
    }

    if (typeof QRious === 'function') {
        new QRious({ element: lienzo, value: codigo, size: 118, level: 'M', background: '#ffffff', foreground: '#1F4675' });
    }

    if (typeof JsBarcode === 'function') {
        try {
            JsBarcode(barras, codigo, {
                format: 'CODE128',
                displayValue: false,
                height: 56,
                width: 2,
                margin: 0,
                lineColor: '#1F4675',
            });
        } catch (error) {
            barras.innerHTML = '';
        }
    }
}

async function cargarEstantes(filtro) {
    const lista = document.getElementById('herr-ubicacion-opciones');

    try {
        const respuesta = await HerrApi.get('estantes', { q: (filtro || '').trim(), limite: 40 });
        lista.innerHTML = (respuesta.items || []).map((item) =>
            `<option value="${HerrUI.escapar(item.NOMBRE)}">${HerrUI.escapar(item.NOMBRE)}</option>`).join('');
    } catch (error) {
        lista.innerHTML = '';
    }
}

function activarTab(nombre) {
    document.querySelectorAll('[data-tab]').forEach((boton) => {
        boton.classList.toggle('is-active', boton.dataset.tab === nombre);
    });

    document.querySelectorAll('[data-panel]').forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.panel === nombre);
    });
}

async function cargarTodo() {
    pintarEsqueletos();

    const [herramientas, categorias, ubicaciones, usuarios] = await Promise.all([
        HerrApi.get('herramientas', { incluir_baja: 1, q: Admin.q }),
        HerrApi.get('categorias'),
        HerrApi.get('ubicaciones'),
        HerrApi.get('usuarios', { incluir_inactivos: 1, q: Admin.qPersonal }),
    ]);

    Admin.herramientas = herramientas.items;
    Admin.categorias = categorias;
    Admin.ubicaciones = ubicaciones;
    Admin.usuarios = usuarios;

    pintarHerramientas();
    pintarCategorias();
    pintarPersonal();
}

async function cargarHerramientas() {
    const herramientas = await HerrApi.get('herramientas', { incluir_baja: 1, q: Admin.q });
    Admin.herramientas = herramientas.items;
    pintarHerramientas();
}

async function cargarPersonal() {
    Admin.usuarios = await HerrApi.get('usuarios', { incluir_inactivos: 1, q: Admin.qPersonal });
    pintarPersonal();
}

function pintarEsqueletos() {
    ['tabla-herramientas', 'tabla-categorias', 'tabla-personal'].forEach((id) => {
        document.getElementById(id).innerHTML = Array.from({ length: 4 }, () => `
            <tr><td colspan="8"><div class="herr-skeleton" style="height:32px"></div></td></tr>`).join('');
    });
}

function pintarHerramientas() {
    const cuerpo = document.getElementById('tabla-herramientas');
    const vacio = document.getElementById('vacio-herramientas-admin');

    if (!Admin.herramientas.length) {
        cuerpo.innerHTML = '';
        vacio.hidden = false;
        vacio.innerHTML = `${HerrUI.icono('box', 30)}<div class="mt-2">No hay herramientas que coincidan con la búsqueda.</div>`;
        return;
    }

    vacio.hidden = true;

    cuerpo.innerHTML = Admin.herramientas.map((herramienta) => {
        const info = HerrUI.estadoInfo(herramienta.ESTADO, herramienta.VENCIDO);
        const calibracionVencida = herramienta.CALIBRACION && herramienta.CALIBRACION < HerrUI.hoyISO();
        const detalle = [herramienta.MARCA, herramienta.MODELO, herramienta.NUM_SERIE].filter(Boolean);
        const botones = [];

        botones.push(`<button type="button" class="herr-btn herr-btn--ghost herr-btn--sm" data-admin-accion="editar" data-id="${herramienta.ID_HERRAMIENTA}">Editar</button>`);
        botones.push(`<button type="button" class="herr-btn herr-btn--ghost herr-btn--sm" data-admin-accion="ficha" data-id="${herramienta.ID_HERRAMIENTA}">Ficha</button>`);

        if (herramienta.ESTADO === 'DISPONIBLE') {
            botones.push(`<button type="button" class="herr-btn herr-btn--ambar herr-btn--sm" data-admin-accion="mantenimiento" data-id="${herramienta.ID_HERRAMIENTA}">Mantenimiento</button>`);
            botones.push(`<button type="button" class="herr-btn herr-btn--rojo herr-btn--sm" data-admin-accion="baja" data-id="${herramienta.ID_HERRAMIENTA}">Baja</button>`);
        } else if (herramienta.ESTADO === 'MANTENIMIENTO') {
            botones.push(`<button type="button" class="herr-btn herr-btn--verde herr-btn--sm" data-admin-accion="reactivar-mantenimiento" data-id="${herramienta.ID_HERRAMIENTA}">Reactivar</button>`);
            botones.push(`<button type="button" class="herr-btn herr-btn--rojo herr-btn--sm" data-admin-accion="baja" data-id="${herramienta.ID_HERRAMIENTA}">Baja</button>`);
        } else if (herramienta.ESTADO === 'BAJA') {
            botones.push(`<button type="button" class="herr-btn herr-btn--verde herr-btn--sm" data-admin-accion="reactivar-baja" data-id="${herramienta.ID_HERRAMIENTA}">Reactivar</button>`);
        }

        return `
            <tr>
                <td><span class="herr-code">${HerrUI.escapar(herramienta.CODIGO)}</span></td>
                <td>
                    <div class="herr-nombre">${HerrUI.escapar(herramienta.NOMBRE)}</div>
                    ${detalle.length ? `<div class="herr-muted">${detalle.map((valor) => HerrUI.escapar(valor)).join(' · ')}</div>` : ''}
                    <div class="mt-1.5 flex flex-wrap items-center gap-2.5">
                        ${semaforoAdminHtml(herramienta.SEMAFORO)}
                        ${Number(herramienta.PERIODICIDAD_SEMANAS) > 0
                            ? `<span class="herr-muted">Cada ${Number(herramienta.PERIODICIDAD_SEMANAS)} sem.</span>`
                            : ''}
                    </div>
                </td>
                <td>${HerrUI.escapar(herramienta.CATEGORIA || '—')}</td>
                <td>${HerrUI.badgeEstado(herramienta.ESTADO, herramienta.VENCIDO)}</td>
                <td>${HerrUI.escapar(herramienta.UBICACION || '—')}</td>
                <td>${HerrUI.escapar(herramienta.UBICACION_ESTANTE || '—')}</td>
                <td class="herr-nowrap ${calibracionVencida ? 'font-bold text-bad' : ''}">
                    ${herramienta.CALIBRACION ? HerrUI.fecha(herramienta.CALIBRACION, true) : '—'}
                </td>
                <td class="herr-acciones">${botones.join(' ')}</td>
            </tr>`;
    }).join('');
}

function pintarCategorias() {
    const cuerpo = document.getElementById('tabla-categorias');
    const vacio = document.getElementById('vacio-categorias-admin');

    if (!Admin.categorias.length) {
        cuerpo.innerHTML = '';
        vacio.hidden = false;
        vacio.innerHTML = `${HerrUI.icono('filtro', 30)}<div class="mt-2">Aún no hay categorías registradas.</div>`;
        return;
    }

    vacio.hidden = true;

    cuerpo.innerHTML = Admin.categorias.map((categoria) => `
        <tr>
            <td class="herr-nombre">${HerrUI.escapar(categoria.NOMBRE)}</td>
            <td class="herr-muted">${HerrUI.escapar(categoria.DESCRIPCION || '—')}</td>
            <td>${categoria.HERRAMIENTAS}</td>
            <td>${categoria.ACTIVO
                ? '<span class="herr-badge herr-badge--disponible">Activa</span>'
                : '<span class="herr-badge herr-badge--baja">Inactiva</span>'}</td>
            <td class="herr-acciones">
                <button type="button" class="herr-btn herr-btn--ghost herr-btn--sm" data-cat-accion="editar" data-id="${categoria.ID_CATEGORIA}">Editar</button>
                ${categoria.ACTIVO
                    ? `<button type="button" class="herr-btn herr-btn--rojo herr-btn--sm" data-cat-accion="baja" data-id="${categoria.ID_CATEGORIA}">Desactivar</button>`
                    : `<button type="button" class="herr-btn herr-btn--verde herr-btn--sm" data-cat-accion="reactivar" data-id="${categoria.ID_CATEGORIA}">Reactivar</button>`}
            </td>
        </tr>`).join('');
}

function pintarPersonal() {
    const cuerpo = document.getElementById('tabla-personal');
    const vacio = document.getElementById('vacio-personal-admin');

    if (!Admin.usuarios.length) {
        cuerpo.innerHTML = '';
        vacio.hidden = false;
        vacio.innerHTML = `${HerrUI.icono('users', 30)}<div class="mt-2">No hay personal que coincida con la búsqueda.</div>`;
        return;
    }

    vacio.hidden = true;

    cuerpo.innerHTML = Admin.usuarios.map((usuario) => `
        <tr>
            <td><span class="herr-code">${HerrUI.escapar(usuario.NOMINA)}</span></td>
            <td class="herr-nombre">${HerrUI.escapar(usuario.NOMBRE)}</td>
            <td>${HerrUI.escapar(usuario.PUESTO || '—')}</td>
            <td>${HerrUI.escapar(usuario.DEPARTAMENTO || '—')}</td>
            <td>${usuario.PRESTAMOS > 0
                ? `<button type="button" class="herr-badge herr-badge--prestada cursor-pointer" data-personal-id="${usuario.ID_USUARIO}" data-nomina="${HerrUI.escapar(usuario.NOMINA)}" title="Ver herramientas prestadas">${usuario.PRESTAMOS}</button>`
                : '0'}</td>
            <td>${usuario.ACTIVO
                ? '<span class="herr-badge herr-badge--disponible">Activo</span>'
                : '<span class="herr-badge herr-badge--baja">Inactivo</span>'}</td>
        </tr>`).join('');
}

/* ------------------------------------------------------------------ */
/* Acciones de herramientas                                            */
/* ------------------------------------------------------------------ */

async function manejarAccionHerramienta(evento) {
    const boton = evento.target.closest('[data-admin-accion]');

    if (!boton) {
        return;
    }

    const id = Number(boton.dataset.id);
    const herramienta = Admin.herramientas.find((item) => item.ID_HERRAMIENTA === id);

    if (!herramienta) {
        return;
    }

    switch (boton.dataset.adminAccion) {
        case 'editar':
            abrirHerramienta(herramienta);
            break;
        case 'ficha':
            location.href = `index.html?ficha=${id}`;
            break;
        case 'mantenimiento': {
            const datos = await HerrUI.pedirNota({
                titulo: 'Enviar a mantenimiento',
                mensaje: `"${herramienta.NOMBRE}" dejará de estar disponible hasta que la reactives.`,
                aceptar: 'Enviar a mantenimiento',
                semaforo: herramienta.SEMAFORO,
            });

            if (datos) {
                await ejecutarAccion('mantenimiento', { id_herramienta: id, observaciones: datos.nota, semaforo: datos.semaforo });
            }
            break;
        }
        case 'reactivar-mantenimiento': {
            const datos = await HerrUI.pedirNota({
                titulo: 'Reactivar herramienta',
                mensaje: `¿Confirmas que "${herramienta.NOMBRE}" ya está lista para usarse?`,
                aceptar: 'Reactivar',
                semaforo: herramienta.SEMAFORO,
            });

            if (datos) {
                await ejecutarAccion('reactivar_mantenimiento', { id_herramienta: id, observaciones: datos.nota, semaforo: datos.semaforo });
            }
            break;
        }
        case 'baja': {
            const datos = await HerrUI.pedirNota({
                titulo: 'Dar de baja',
                mensaje: `"${herramienta.NOMBRE}" saldrá del inventario activo. Desaparecerá de las listas en 30 días; su historial se conserva.`,
                aceptar: 'Dar de baja',
                semaforo: herramienta.SEMAFORO,
            });

            if (datos) {
                await ejecutarAccion('baja_herramienta', { id, observaciones: datos.nota, semaforo: datos.semaforo });
            }
            break;
        }
        case 'reactivar-baja': {
            const datos = await HerrUI.pedirNota({
                titulo: 'Reactivar herramienta',
                mensaje: `"${herramienta.NOMBRE}" volverá al inventario como disponible.`,
                aceptar: 'Reactivar',
                semaforo: herramienta.SEMAFORO,
            });

            if (datos) {
                await ejecutarAccion('reactivar_baja', { id, observaciones: datos.nota, semaforo: datos.semaforo });
            }
            break;
        }
    }
}

async function ejecutarAccion(accion, cuerpo) {
    try {
        await HerrApi.post(accion, cuerpo);
        HerrUI.toast('Cambio guardado.');
        await cargarTodo();
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

const SEMAFOROS_ADMIN = {
    VERDE: { texto: 'Buen estado', clase: 'herr-semaforo--verde' },
    AMARILLO: { texto: 'Requiere atención', clase: 'herr-semaforo--amarillo' },
    ROJO: { texto: 'Requiere reparación', clase: 'herr-semaforo--rojo' },
};

function aplicarSemaforoAdmin(selector, valor) {
    const clave = SEMAFOROS_ADMIN[valor] ? valor : 'VERDE';

    if (!selector) {
        return;
    }

    selector.value = clave;
    selector.classList.remove('herr-semaforo-select--verde', 'herr-semaforo-select--amarillo', 'herr-semaforo-select--rojo');
    selector.classList.add(`herr-semaforo-select--${clave.toLowerCase()}`);
}

function semaforoAdminHtml(valor) {
    const info = SEMAFOROS_ADMIN[valor] || SEMAFOROS_ADMIN.VERDE;
    return `<span class="herr-semaforo ${info.clase}">${info.texto}</span>`;
}

/* ------------------------------------------------------------------ */
/* Modal de herramienta                                                */
/* ------------------------------------------------------------------ */

function abrirHerramienta(herramienta = null) {
    activarTab('herramientas');
    document.getElementById('form-herramienta').reset();
    Admin.codigoManual = Boolean(herramienta);

    document.getElementById('herr-id').value = herramienta ? herramienta.ID_HERRAMIENTA : '';
    document.getElementById('herramienta-modal-titulo').textContent = herramienta ? 'Editar herramienta' : 'Nueva herramienta';
    document.getElementById('herr-guardar').textContent = herramienta ? 'Guardar cambios' : 'Guardar herramienta';

    document.getElementById('herr-codigo').value = herramienta?.CODIGO || '';
    document.getElementById('herr-nombre').value = herramienta?.NOMBRE || '';
    document.getElementById('herr-marca').value = herramienta?.MARCA || '';
    document.getElementById('herr-modelo').value = herramienta?.MODELO || '';
    document.getElementById('herr-serie').value = herramienta?.NUM_SERIE || '';
    document.getElementById('herr-calibracion').value = herramienta?.CALIBRACION || '';
    document.getElementById('herr-periodicidad').value = herramienta?.PERIODICIDAD_SEMANAS || '';
    aplicarSemaforoAdmin(document.getElementById('herr-semaforo'), herramienta?.SEMAFORO);
    document.getElementById('herr-descripcion').value = herramienta?.DESCRIPCION || '';
    document.getElementById('herr-notas').value = herramienta?.NOTAS || '';

    const ubicacion = document.getElementById('herr-ubicacion');
    const opcionesAlmacen = (Admin.ubicaciones || []).map((item) =>
        `<option value="${HerrUI.escapar(item.NOMBRE)}">${HerrUI.escapar(item.NOMBRE)}</option>`);

    if (herramienta?.UBICACION && !(Admin.ubicaciones || []).some((item) => item.NOMBRE === herramienta.UBICACION)) {
        opcionesAlmacen.push(`<option value="${HerrUI.escapar(herramienta.UBICACION)}">${HerrUI.escapar(herramienta.UBICACION)}</option>`);
    }

    ubicacion.innerHTML = '<option value="">Sin almacén</option>' + opcionesAlmacen.join('');
    ubicacion.value = herramienta?.UBICACION || '';

    const estante = document.getElementById('herr-ubicacion-estante');
    estante.value = herramienta?.UBICACION_ESTANTE || '';
    cargarEstantes(estante.value);
    pintarVistaPreviaCodigo();

    const select = document.getElementById('herr-categoria');
    const activas = Admin.categorias.filter((categoria) => categoria.ACTIVO === 1);
    const opciones = activas.map((categoria) =>
        `<option value="${categoria.ID_CATEGORIA}">${HerrUI.escapar(categoria.NOMBRE)}</option>`);

    if (herramienta && herramienta.ID_CATEGORIA && !activas.some((categoria) => categoria.ID_CATEGORIA === herramienta.ID_CATEGORIA)) {
        opciones.push(`<option value="${herramienta.ID_CATEGORIA}">${HerrUI.escapar(herramienta.CATEGORIA || 'Categoría inactiva')} (inactiva)</option>`);
    }

    select.innerHTML = '<option value="">Sin categoría</option>' + opciones.join('');
    select.value = herramienta?.ID_CATEGORIA ? String(herramienta.ID_CATEGORIA) : '';

    HerrUI.abrirModal('modal-herramienta');
}

async function guardarHerramienta(evento) {
    evento.preventDefault();

    const boton = document.getElementById('herr-guardar');
    const id = Number(document.getElementById('herr-id').value) || null;
    const codigo = document.getElementById('herr-codigo').value.trim();
    const nombre = document.getElementById('herr-nombre').value.trim();
    const semanas = Number(document.getElementById('herr-periodicidad').value);

    if (!codigo || !nombre) {
        HerrUI.toast('Captura el código y el nombre de la herramienta.', 'error');
        return;
    }

    if (!semanas || semanas < 1 || semanas > 520) {
        HerrUI.toast('Indica cada cuántas semanas se le da mantenimiento (obligatorio, 1 a 520).', 'aviso');
        document.getElementById('herr-periodicidad').focus();
        return;
    }

    const cuerpo = {
        codigo,
        nombre,
        id_categoria: document.getElementById('herr-categoria').value || null,
        marca: document.getElementById('herr-marca').value.trim(),
        modelo: document.getElementById('herr-modelo').value.trim(),
        num_serie: document.getElementById('herr-serie').value.trim(),
        ubicacion_almacen: document.getElementById('herr-ubicacion').value,
        ubicacion_estante: document.getElementById('herr-ubicacion-estante').value.trim(),
        calibracion: document.getElementById('herr-calibracion').value,
        periodicidad_semanas: document.getElementById('herr-periodicidad').value || null,
        semaforo: document.getElementById('herr-semaforo').value,
        descripcion: document.getElementById('herr-descripcion').value.trim(),
        notas: document.getElementById('herr-notas').value.trim(),
    };

    if (id) {
        cuerpo.id = id;
    }

    boton.disabled = true;
    boton.textContent = 'Guardando…';

    try {
        await HerrApi.post(id ? 'editar_herramienta' : 'crear_herramienta', cuerpo);
        HerrUI.cerrarModal('modal-herramienta');
        HerrUI.toast(id ? 'Herramienta actualizada.' : 'Herramienta registrada.');
        await cargarTodo();
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    } finally {
        boton.disabled = false;
        boton.textContent = id ? 'Guardar cambios' : 'Guardar herramienta';
    }
}

/* ------------------------------------------------------------------ */
/* Categorias                                                          */
/* ------------------------------------------------------------------ */

async function manejarAccionCategoria(evento) {
    const boton = evento.target.closest('[data-cat-accion]');

    if (!boton) {
        return;
    }

    const id = Number(boton.dataset.id);
    const categoria = Admin.categorias.find((item) => item.ID_CATEGORIA === id);

    if (!categoria) {
        return;
    }

    if (boton.dataset.catAccion === 'editar') {
        abrirCategoria(categoria);
        return;
    }

    if (boton.dataset.catAccion === 'baja') {
        if (await HerrUI.confirmar({
            titulo: 'Desactivar categoría',
            mensaje: `La categoría "${categoria.NOMBRE}" dejará de aparecer en los filtros. Solo es posible si no tiene herramientas activas.`,
            aceptar: 'Desactivar',
            peligro: true,
        })) {
            await ejecutarAccion('baja_categoria', { id });
        }
        return;
    }

    await ejecutarAccion('reactivar_categoria', { id });
}

function abrirCategoria(categoria = null) {
    activarTab('categorias');
    document.getElementById('form-categoria').reset();
    document.getElementById('cat-id').value = categoria ? categoria.ID_CATEGORIA : '';
    document.getElementById('categoria-modal-titulo').textContent = categoria ? 'Editar categoría' : 'Nueva categoría';
    document.getElementById('cat-guardar').textContent = categoria ? 'Guardar cambios' : 'Guardar categoría';
    document.getElementById('cat-nombre').value = categoria?.NOMBRE || '';
    document.getElementById('cat-descripcion').value = categoria?.DESCRIPCION || '';
    HerrUI.abrirModal('modal-categoria');
}

async function guardarCategoria(evento) {
    evento.preventDefault();

    const boton = document.getElementById('cat-guardar');
    const id = Number(document.getElementById('cat-id').value) || null;
    const nombre = document.getElementById('cat-nombre').value.trim();

    if (!nombre) {
        HerrUI.toast('Captura el nombre de la categoría.', 'error');
        return;
    }

    const cuerpo = { nombre, descripcion: document.getElementById('cat-descripcion').value.trim() };

    if (id) {
        cuerpo.id = id;
    }

    boton.disabled = true;
    boton.textContent = 'Guardando…';

    try {
        await HerrApi.post(id ? 'editar_categoria' : 'crear_categoria', cuerpo);
        HerrUI.cerrarModal('modal-categoria');
        HerrUI.toast(id ? 'Categoría actualizada.' : 'Categoría registrada.');
        await cargarTodo();
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    } finally {
        boton.disabled = false;
        boton.textContent = id ? 'Guardar cambios' : 'Guardar categoría';
    }
}
