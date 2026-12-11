/**
 * Pantalla de estado: inventario, prestamos activos y acciones rapidas.
 */
const Estado = {
    sesion: null,
    herramientas: [],
    categorias: [],
    resumen: {
        total: 0,
        disponibles: 0,
        prestadas: 0,
        mantenimiento: 0,
        bajas: 0,
        vencidos: 0,
        prestamos: [],
    },
    filtros: { q: '', estado: '', categoria: '' },
    usuario: null,
    textoUsuario: '',
    usuarioMultiple: null,
    textoUsuarioMultiple: '',
    disponiblesMultiple: [],
    herramientaPrestamo: null,
    herramientaDevolver: null,
    herramientaRenovar: null,
    herramientaMantenimiento: null,
};

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
    try {
        Estado.sesion = await HerrUI.iniciarSesion();
    } catch {
        return;
    }

    const parametros = new URLSearchParams(location.search);
    const busquedaInicial = parametros.get('q') || '';

    if (busquedaInicial !== '') {
        Estado.filtros.q = busquedaInicial;
        document.getElementById('filtro-q').value = busquedaInicial;
    }

    conectarEventos();

    try {
        await Promise.all([cargarCategorias(), refrescarTodo()]);
    } catch (error) {
        HerrUI.toast(error.message, 'error');
        pintarErrorGrid(error.message);
    }

    if (parametros.get('ficha')) {
        abrirFicha(Number(parametros.get('ficha')));
    }

    setInterval(() => {
        if (document.visibilityState === 'visible' && !document.querySelector('.herr-modal.is-open')) {
            refrescarTodo(true).catch(() => {});
        }
    }, 60000);
}

function conectarEventos() {
    document.getElementById('btn-refrescar').addEventListener('click', async (evento) => {
        const boton = evento.currentTarget;
        boton.disabled = true;

        try {
            await refrescarTodo();
            HerrUI.toast('Información actualizada.');
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        } finally {
            boton.disabled = false;
        }
    });

    document.getElementById('btn-exportar').addEventListener('click', exportarInventario);
    document.getElementById('btn-nueva').addEventListener('click', () => {
        location.href = 'administracion.html?nueva=1';
    });
    document.getElementById('btn-prestamo').addEventListener('click', () => abrirPrestamo());
    document.getElementById('btn-prestamo-multiple').addEventListener('click', () => abrirPrestamoMultiple());

    const buscador = document.getElementById('filtro-q');
    buscador.addEventListener('input', HerrUI.debounce(() => {
        Estado.filtros.q = buscador.value.trim();
        cargarHerramientas().catch((error) => HerrUI.toast(error.message, 'error'));
    }, 300));

    document.getElementById('filtro-categoria').addEventListener('change', (evento) => {
        Estado.filtros.categoria = evento.target.value;
        cargarHerramientas().catch((error) => HerrUI.toast(error.message, 'error'));
    });

    document.getElementById('filtro-estado').addEventListener('change', (evento) => {
        Estado.filtros.estado = evento.target.value;
        marcarKpiActivo(Estado.filtros.estado);
        cargarHerramientas().catch((error) => HerrUI.toast(error.message, 'error'));
    });

    document.getElementById('btn-limpiar').addEventListener('click', () => {
        Estado.filtros = { q: '', estado: '', categoria: '' };
        document.getElementById('filtro-q').value = '';
        document.getElementById('filtro-categoria').value = '';
        document.getElementById('filtro-estado').value = '';
        marcarKpiActivo('');
        cargarHerramientas().catch((error) => HerrUI.toast(error.message, 'error'));
    });

    document.getElementById('grid-herramientas').addEventListener('click', manejarAccionTarjeta);
    document.getElementById('prestamos-lista').addEventListener('click', (evento) => {
        const elemento = evento.target.closest('[data-id]');

        if (elemento) {
            abrirFicha(Number(elemento.dataset.id));
        }
    });

    conectarPrestamo();
    conectarPrestamoMultiple();
    conectarDevolver();
    conectarRenovar();
    conectarMantenimiento();
    document.getElementById('ficha-acciones').addEventListener('click', manejarAccionFicha);
    document.getElementById('ficha-contenido').addEventListener('click', manejarAccionFicha);

    document.querySelectorAll('.herr-semaforo-select').forEach((selector) => {
        selector.addEventListener('change', () => aplicarSemaforo(selector, selector.value));
    });

    document.querySelectorAll('.herr-kpis [data-filtro]').forEach((boton) => {
        boton.addEventListener('click', () => {
            const valor = boton.dataset.filtro || '';
            const actual = Estado.filtros.estado || '';
            const nuevo = valor !== '' && actual === valor ? '' : valor;

            document.getElementById('filtro-estado').value = nuevo;
            Estado.filtros.estado = nuevo;
            marcarKpiActivo(nuevo);
            cargarHerramientas().catch((error) => HerrUI.toast(error.message, 'error'));
        });
    });

    marcarKpiActivo(Estado.filtros.estado);
}

function marcarKpiActivo(valor) {
    document.querySelectorAll('.herr-kpis [data-filtro]').forEach((boton) => {
        const activo = (boton.dataset.filtro || '') === valor;
        boton.classList.toggle('is-activo', activo);
        boton.setAttribute('aria-pressed', String(activo));
    });
}

const SEMAFOROS = {
    VERDE: { texto: 'Buen estado', clase: 'herr-semaforo--verde' },
    AMARILLO: { texto: 'Requiere atención', clase: 'herr-semaforo--amarillo' },
    ROJO: { texto: 'Requiere reparación', clase: 'herr-semaforo--rojo' },
};

function aplicarSemaforo(selector, valor) {
    const clave = SEMAFOROS[valor] ? valor : 'VERDE';

    if (selector) {
        selector.value = clave;
        selector.classList.remove('herr-semaforo-select--verde', 'herr-semaforo-select--amarillo', 'herr-semaforo-select--rojo');
        selector.classList.add(`herr-semaforo-select--${clave.toLowerCase()}`);
    }
}

function semaforoHtml(valor) {
    const info = SEMAFOROS[valor] || SEMAFOROS.VERDE;
    return `<span class="herr-semaforo ${info.clase}">${info.texto}</span>`;
}

async function cargarCategorias() {
    const categorias = await HerrApi.get('categorias', { solo_activas: 1 });
    Estado.categorias = categorias;

    const select = document.getElementById('filtro-categoria');
    const valorActual = select.value;

    select.innerHTML = '<option value="">Todas las categorías</option>' +
        categorias.map((categoria) => `<option value="${categoria.ID_CATEGORIA}">${HerrUI.escapar(categoria.NOMBRE)}</option>`).join('');

    select.value = valorActual;
}

async function refrescarTodo() {
    const [lista, resumen] = await Promise.all([
        HerrApi.get('herramientas', parametrosFiltro()),
        HerrApi.get('resumen'),
    ]);

    Estado.herramientas = lista.items;
    Estado.resumen = resumen;

    pintarKpis();
    pintarHerramientas(lista.total);
    pintarPrestamos();
}

function parametrosFiltro() {
    const { q, estado, categoria } = Estado.filtros;
    const parametros = { q, categoria };

    if (estado === 'VENCIDAS') {
        parametros.vencidos = 1;
    } else if (estado) {
        parametros.estado = estado;
    }

    return parametros;
}

async function cargarHerramientas() {
    pintarEsqueletos();

    const lista = await HerrApi.get('herramientas', parametrosFiltro());
    Estado.herramientas = lista.items;
    pintarHerramientas(lista.total);

    const resumen = await HerrApi.get('resumen');
    Estado.resumen = resumen;
    pintarKpis();
    pintarPrestamos();
}

function pintarKpis() {
    const resumen = Estado.resumen;
    HerrUI.animarNumero(document.getElementById('kpi-total'), resumen.total);
    HerrUI.animarNumero(document.getElementById('kpi-disponibles'), resumen.disponibles);
    HerrUI.animarNumero(document.getElementById('kpi-prestadas'), resumen.prestadas);
    HerrUI.animarNumero(document.getElementById('kpi-mantenimiento'), resumen.mantenimiento);
    HerrUI.animarNumero(document.getElementById('kpi-vencidos'), resumen.vencidos);
}

function pintarEsqueletos() {
    document.getElementById('vacio-herramientas').hidden = true;
    document.getElementById('grid-herramientas').innerHTML =
        Array.from({ length: 6 }, () => '<div class="herr-skeleton"></div>').join('');
}

function pintarErrorGrid(mensaje) {
    document.getElementById('grid-herramientas').innerHTML = '';
    const vacio = document.getElementById('vacio-herramientas');
    vacio.hidden = false;
    vacio.innerHTML = `
        <div class="herr-vacio">
            ${HerrUI.icono('alerta', 32)}
            <strong>No se pudo cargar el inventario</strong>
            <span>${HerrUI.escapar(mensaje)}</span>
        </div>`;
}

function pintarHerramientas(total) {
    const contenedor = document.getElementById('grid-herramientas');
    const vacio = document.getElementById('vacio-herramientas');
    const contador = document.getElementById('contador-resultados');

    contador.innerHTML = `<strong>${total}</strong> herramienta${total === 1 ? '' : 's'}`;

    if (!Estado.herramientas.length) {
        contenedor.innerHTML = '';
        vacio.hidden = false;
        vacio.innerHTML = `
            <div class="herr-vacio">
                ${HerrUI.icono('search', 34)}
                <strong>Sin resultados</strong>
                <span>No hay herramientas que coincidan con los filtros seleccionados.</span>
            </div>`;
        return;
    }

    vacio.hidden = true;
    contenedor.innerHTML = Estado.herramientas
        .map((herramienta, indice) => tarjetaHerramienta(herramienta, indice))
        .join('');
}

function tarjetaHerramienta(herramienta, indice = 0) {
    const vencido = Number(herramienta.VENCIDO) === 1;
    const info = HerrUI.estadoInfo(herramienta.ESTADO, vencido);
    const meta = [herramienta.CATEGORIA, herramienta.MARCA, herramienta.MODELO].filter(Boolean);

    const titular = herramienta.ESTADO === 'PRESTADA'
        ? `<div class="herr-holder">
                <span class="herr-avatar">${HerrUI.iniciales(herramienta.USUARIO)}</span>
                <span class="herr-holder-info">
                    <strong>${HerrUI.escapar(herramienta.USUARIO || 'Sin usuario asignado')}</strong>
                    <span>Nómina ${HerrUI.escapar(herramienta.NOMINA ?? '—')}${herramienta.DEPARTAMENTO ? ' · ' + HerrUI.escapar(herramienta.DEPARTAMENTO) : ''}</span>
                </span>
           </div>`
        : '';

    const fechas = herramienta.ESTADO === 'PRESTADA'
        ? `<div class="herr-dates">
                ${HerrUI.icono('clock', 14)}
                <span>Desde ${HerrUI.fechaCorta(herramienta.FECHA_PRESTAMO)}</span>
                <span class="${vencido ? 'herr-vencido' : ''}">
                    ${vencido ? 'Venció:' : 'Límite:'} ${HerrUI.fechaCorta(herramienta.FECHA_LIMITE)}
                </span>
                ${HerrUI.chipDias(herramienta.FECHA_LIMITE)}
           </div>`
        : '';

    const semaforo = semaforoHtml(herramienta.SEMAFORO);
    const periodicidad = Number(herramienta.PERIODICIDAD_SEMANAS) > 0
        ? `<span>Mantenimiento cada ${Number(herramienta.PERIODICIDAD_SEMANAS)} sem.</span>`
        : '';
    const ubicacion = (herramienta.UBICACION || herramienta.UBICACION_ESTANTE)
        ? `<div class="herr-dates herr-dates--ubicacion">
                ${HerrUI.icono('grid', 13)}
                ${herramienta.UBICACION ? `<span>${HerrUI.escapar(herramienta.UBICACION)}</span>` : ''}
                ${herramienta.UBICACION_ESTANTE ? `<span class="herr-mono">${HerrUI.escapar(herramienta.UBICACION_ESTANTE)}</span>` : ''}
           </div>`
        : '';

    return `
        <article class="herr-tool ${info.tarjeta}" style="animation-delay:${Math.min(indice * 35, 350)}ms">
            <div class="herr-tool-top">
                <span class="herr-code">${HerrUI.escapar(herramienta.CODIGO)}</span>
                <span class="herr-badge ${info.badge}">${HerrUI.escapar(info.texto)}</span>
            </div>
            <h3>${HerrUI.escapar(herramienta.NOMBRE)}</h3>
            <p class="herr-tool-sub">${meta.map((valor) => `<span>${HerrUI.escapar(valor)}</span>`).join('') || '<span>Sin categoría</span>'}</p>
            <div class="herr-dates">
                ${semaforo}
                ${periodicidad}
            </div>
            ${ubicacion}
            ${titular}
            ${fechas}
            <div class="herr-tool-actions">${accionesTarjeta(herramienta)}</div>
        </article>`;
}

function accionesTarjeta(herramienta) {
    const botones = [];
    const principal = (accion, texto, clase) => `
        <button type="button" class="herr-btn herr-btn--sm ${clase}" data-accion="${accion}" data-id="${herramienta.ID_HERRAMIENTA}">
            ${texto}
        </button>`;
    const iconoBoton = (accion, icono, titulo, clase = 'herr-btn--ghost') => `
        <button type="button" class="herr-btn herr-btn--sm ${clase} herr-btn--icono" data-accion="${accion}"
                data-id="${herramienta.ID_HERRAMIENTA}" title="${titulo}" aria-label="${titulo}">
            ${HerrUI.icono(icono, 15)}
        </button>`;

    if (herramienta.ESTADO === 'DISPONIBLE') {
        botones.push(principal('prestar', 'Prestar', 'herr-btn--primary'));
        botones.push(iconoBoton('mantenimiento', 'llave', 'Enviar a mantenimiento'));
    } else if (herramienta.ESTADO === 'PRESTADA') {
        botones.push(principal('devolver', 'Devolver', 'herr-btn--primary'));
        botones.push(iconoBoton('renovar', 'calendar', 'Renovar préstamo'));
    } else if (herramienta.ESTADO === 'MANTENIMIENTO') {
        botones.push(principal('reactivar-mantenimiento', 'Reactivar', 'herr-btn--verde'));
    } else if (herramienta.ESTADO === 'BAJA' && HerrUI.esAdmin()) {
        botones.push(principal('reactivar-baja', 'Reactivar', 'herr-btn--verde'));
    }

    if (HerrUI.esAdmin()) {
        botones.push(iconoBoton('editar', 'editar', 'Editar herramienta'));
    }

    botones.push(iconoBoton('ficha', 'ojo', 'Ver ficha'));

    return botones.join('');
}

function manejarAccionTarjeta(evento) {
    const boton = evento.target.closest('[data-accion]');

    if (!boton) {
        return;
    }

    const id = Number(boton.dataset.id);
    const herramienta = Estado.herramientas.find((item) => item.ID_HERRAMIENTA === id);

    if (!herramienta) {
        return;
    }

    switch (boton.dataset.accion) {
        case 'prestar':
            abrirPrestamo(id);
            break;
        case 'devolver':
            abrirDevolver(id);
            break;
        case 'renovar':
            abrirRenovar(id);
            break;
        case 'mantenimiento':
            abrirMantenimiento(id);
            break;
        case 'reactivar-mantenimiento':
            reactivarMantenimiento(herramienta);
            break;
        case 'reactivar-baja':
            reactivarBaja(herramienta);
            break;
        case 'editar':
            location.href = `administracion.html?editar=${id}`;
            break;
        case 'ficha':
            abrirFicha(id);
            break;
    }
}

function pintarPrestamos() {
    const lista = Estado.resumen.prestamos || [];
    const contenedor = document.getElementById('prestamos-lista');
    document.getElementById('prestamos-contador').textContent = lista.length;

    if (!lista.length) {
        contenedor.innerHTML = `
            <div class="herr-panel-empty">
                ${HerrUI.icono('check', 26)}
                <div class="mt-2">No hay préstamos activos.</div>
            </div>`;
        return;
    }

    contenedor.innerHTML = lista.map((prestamo) => {
        const vencido = Number(prestamo.VENCIDO) === 1;
        return `
            <button type="button" class="herr-loan ${vencido ? 'herr-loan--vencido' : ''}" data-id="${prestamo.ID_HERRAMIENTA}">
                <span class="herr-avatar herr-avatar--sm">${HerrUI.iniciales(prestamo.USUARIO)}</span>
                <span class="herr-loan-info">
                    <strong>${HerrUI.escapar(prestamo.USUARIO || 'Sin asignar')}</strong>
                    <span>${HerrUI.escapar(prestamo.CODIGO)} · ${HerrUI.escapar(prestamo.NOMBRE)}</span>
                    <span>${vencido ? 'Venció' : 'Límite'} ${HerrUI.fechaCorta(prestamo.FECHA_LIMITE)}</span>
                </span>
                ${vencido
                    ? '<span class="herr-badge herr-badge--vencida">Vencido</span>'
                    : HerrUI.chipDias(prestamo.FECHA_LIMITE)}
            </button>`;
    }).join('');
}

/* ------------------------------------------------------------------ */
/* Prestamo                                                            */
/* ------------------------------------------------------------------ */

function conectarPrestamo() {
    const formulario = document.getElementById('form-prestamo');
    const buscador = document.getElementById('prestamo-empleado');
    const resultados = document.getElementById('prestamo-resultados');
    const fecha = document.getElementById('prestamo-fecha');
    const dias = document.getElementById('prestamo-dias');

    const buscar = HerrUI.debounce(async (texto) => {
        if (texto.trim().length < 2) {
            resultados.hidden = true;
            resultados.innerHTML = '';
            return;
        }

        try {
            const usuarios = await HerrApi.get('usuarios', { q: texto.trim() });
            pintarResultadosUsuarios(usuarios);
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        }
    }, 250);

    buscador.addEventListener('input', () => {
        resultados.setAttribute('aria-expanded', 'true');

        if (Estado.usuario && buscador.value.trim() !== Estado.textoUsuario) {
            limpiarUsuarioElegido(false);
        }

        buscar(buscador.value);
    });

    buscador.addEventListener('focus', () => {
        if (resultados.innerHTML) {
            resultados.hidden = false;
        }
    });

    resultados.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-usuario-id]');

        if (!boton) {
            return;
        }

        seleccionarUsuario({
            id: Number(boton.dataset.usuarioId),
            nombre: boton.dataset.nombre,
            nomina: boton.dataset.nomina,
            puesto: boton.dataset.puesto || '',
            departamento: boton.dataset.departamento || '',
        });
    });

    document.addEventListener('click', (evento) => {
        if (!evento.target.closest('.herr-buscador')) {
            resultados.hidden = true;
        }
    });

    fecha.addEventListener('change', () => {
        dias.disabled = fecha.value !== '';

        if (fecha.value) {
            dias.value = '';
        } else {
            dias.value = Estado.sesion.config.dias_por_defecto;
        }
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const boton = document.getElementById('prestamo-guardar');
        const idHerramienta = Estado.herramientaPrestamo
            ? Estado.herramientaPrestamo.ID_HERRAMIENTA
            : Number(document.getElementById('prestamo-herramienta').value);

        if (!idHerramienta) {
            HerrUI.toast('Selecciona la herramienta que se va a prestar.', 'error');
            return;
        }

        if (!Estado.usuario) {
            HerrUI.toast('Selecciona al usuario que recibe la herramienta.', 'error');
            return;
        }

        const cuerpo = {
            id_herramienta: idHerramienta,
            id_usuario: Estado.usuario.id,
            observaciones: document.getElementById('prestamo-obs').value.trim(),
            semaforo: document.getElementById('prestamo-semaforo').value,
        };

        if (!cuerpo.observaciones || cuerpo.observaciones.length < 5) {
            HerrUI.toast('Escribe una nota de al menos 5 caracteres para el préstamo.', 'aviso');
            document.getElementById('prestamo-obs').focus();
            return;
        }

        if (document.getElementById('prestamo-fecha').value) {
            cuerpo.fecha_limite = document.getElementById('prestamo-fecha').value;
        } else {
            cuerpo.dias = Number(document.getElementById('prestamo-dias').value) || 1;
        }

        boton.disabled = true;
        boton.textContent = 'Registrando…';

        try {
            const herramienta = await HerrApi.post('prestar', cuerpo);
            HerrUI.cerrarModal('modal-prestamo');
            HerrUI.toast(`Préstamo registrado: ${herramienta.CODIGO} · ${herramienta.NOMBRE} → ${Estado.usuario.nombre}`);
            await refrescarTodo(true);
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        } finally {
            boton.disabled = false;
            boton.textContent = 'Registrar préstamo';
        }
    });
}

async function abrirPrestamo(id = null) {
    Estado.herramientaPrestamo = null;
    Estado.usuario = null;
    Estado.textoUsuario = '';

    const formulario = document.getElementById('form-prestamo');
    formulario.reset();
    document.getElementById('prestamo-resultados').hidden = true;
    document.getElementById('prestamo-resultados').innerHTML = '';
    document.getElementById('prestamo-empleado-elegido').hidden = true;
    document.getElementById('prestamo-empleado-elegido').innerHTML = '';
    document.getElementById('prestamo-obs').value = '';
    aplicarSemaforo(document.getElementById('prestamo-semaforo'), 'VERDE');

    const config = Estado.sesion.config;
    const dias = document.getElementById('prestamo-dias');
    const fecha = document.getElementById('prestamo-fecha');

    dias.disabled = false;
    dias.min = 1;
    dias.max = config.max_dias;
    dias.value = config.dias_por_defecto;
    fecha.value = '';
    fecha.min = HerrUI.hoyISO();
    fecha.max = HerrUI.sumarDiasISO(config.max_dias);
    document.getElementById('prestamo-ayuda-fecha').textContent =
        `Si dejas la fecha vacía se usan los días indicados (máximo ${config.max_dias} días).`;

    const chip = document.getElementById('prestamo-tool-chip');
    const campoChip = document.getElementById('campo-tool-chip');
    const campoSelect = document.getElementById('campo-tool-select');
    const select = document.getElementById('prestamo-herramienta');

    if (id) {
        const herramienta = Estado.herramientas.find((item) => item.ID_HERRAMIENTA === id);

        if (!herramienta) {
            HerrUI.toast('No se encontró la herramienta.', 'error');
            return;
        }

        if (herramienta.ESTADO !== 'DISPONIBLE') {
            HerrUI.toast('Esa herramienta ya no está disponible. Actualiza la pantalla.', 'aviso');
            await refrescarTodo(true);
            return;
        }

        Estado.herramientaPrestamo = herramienta;
        chip.textContent = `${herramienta.CODIGO} · ${herramienta.NOMBRE}`;
        campoChip.hidden = false;
        campoSelect.hidden = true;
        aplicarSemaforo(document.getElementById('prestamo-semaforo'), herramienta.SEMAFORO);
    } else {
        campoChip.hidden = true;
        campoSelect.hidden = false;

        try {
            const lista = await HerrApi.get('herramientas', { estado: 'DISPONIBLE' });
            select.innerHTML = '<option value="">Selecciona una herramienta disponible</option>' +
                lista.items.map((item) => `<option value="${item.ID_HERRAMIENTA}">${HerrUI.escapar(item.CODIGO)} · ${HerrUI.escapar(item.NOMBRE)}</option>`).join('');
        } catch (error) {
            HerrUI.toast(error.message, 'error');
            return;
        }
    }

    document.getElementById('prestamo-empleado').value = '';
    HerrUI.abrirModal('modal-prestamo');
}

function pintarResultadosUsuarios(usuarios) {
    const contenedor = document.getElementById('prestamo-resultados');

    if (!usuarios.length) {
        contenedor.innerHTML = '<div class="herr-resultado" style="cursor:default">Sin coincidencias. Agrega al usuario en el gestor de SIAM.</div>';
        contenedor.hidden = false;
        return;
    }

    contenedor.innerHTML = usuarios.slice(0, 8).map((usuario) => `
        <button type="button" class="herr-resultado"
                data-usuario-id="${usuario.ID_USUARIO}"
                data-nombre="${HerrUI.escapar(usuario.NOMBRE)}"
                data-nomina="${HerrUI.escapar(usuario.NOMINA)}"
                data-puesto="${HerrUI.escapar(usuario.PUESTO || '')}"
                data-departamento="${HerrUI.escapar(usuario.DEPARTAMENTO || '')}">
            <span class="herr-avatar herr-avatar--sm">${HerrUI.iniciales(usuario.NOMBRE)}</span>
            <span class="herr-resultado-info">
                <strong>${HerrUI.escapar(usuario.NOMBRE)}</strong>
                <span>Nómina ${HerrUI.escapar(usuario.NOMINA)}${usuario.PUESTO ? ' · ' + HerrUI.escapar(usuario.PUESTO) : ''}</span>
            </span>
        </button>`).join('');

    contenedor.hidden = false;
}

function seleccionarUsuario(usuario) {
    Estado.usuario = usuario;
    Estado.textoUsuario = `${usuario.nombre} (${usuario.nomina})`;

    const buscador = document.getElementById('prestamo-empleado');
    buscador.value = Estado.textoUsuario;
    document.getElementById('prestamo-resultados').hidden = true;

    const elegido = document.getElementById('prestamo-empleado-elegido');
    elegido.hidden = false;
    elegido.innerHTML = `
        <span class="herr-chip">
            ${HerrUI.escapar(usuario.nombre)} · ${HerrUI.escapar(usuario.nomina)}${usuario.puesto ? ' · ' + HerrUI.escapar(usuario.puesto) : ''}
            <button type="button" aria-label="Quitar usuario" data-quitar-usuario>×</button>
        </span>`;

    elegido.querySelector('[data-quitar-usuario]').addEventListener('click', () => limpiarUsuarioElegido());
}

function limpiarUsuarioElegido(limpiarTexto = true) {
    Estado.usuario = null;
    Estado.textoUsuario = '';

    if (limpiarTexto) {
        document.getElementById('prestamo-empleado').value = '';
    }

    document.getElementById('prestamo-empleado-elegido').hidden = true;
    document.getElementById('prestamo-empleado-elegido').innerHTML = '';
}

/* ------------------------------------------------------------------ */
/* Prestamo multiple                                                   */
/* ------------------------------------------------------------------ */

function conectarPrestamoMultiple() {
    const formulario = document.getElementById('form-multiple');
    const buscador = document.getElementById('multiple-empleado');
    const resultados = document.getElementById('multiple-resultados');
    const fecha = document.getElementById('multiple-fecha');
    const dias = document.getElementById('multiple-dias');
    const lista = document.getElementById('multiple-lista');

    const buscar = HerrUI.debounce(async (texto) => {
        if (texto.trim().length < 2) {
            resultados.hidden = true;
            resultados.innerHTML = '';
            return;
        }

        try {
            pintarResultadosMultiple(await HerrApi.get('usuarios', { q: texto.trim() }));
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        }
    }, 250);

    buscador.addEventListener('input', () => {
        resultados.setAttribute('aria-expanded', 'true');

        if (Estado.usuarioMultiple && buscador.value.trim() !== Estado.textoUsuarioMultiple) {
            limpiarUsuarioMultiple(false);
        }

        buscar(buscador.value);
    });

    resultados.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-usuario-id]');

        if (!boton) {
            return;
        }

        seleccionarUsuarioMultiple({
            id: Number(boton.dataset.usuarioId),
            nombre: boton.dataset.nombre,
            nomina: boton.dataset.nomina,
            puesto: boton.dataset.puesto || '',
            departamento: boton.dataset.departamento || '',
        });
    });

    document.addEventListener('click', (evento) => {
        if (!evento.target.closest('#modal-prestamo-multiple .herr-buscador')) {
            resultados.hidden = true;
        }
    });

    document.getElementById('multiple-buscar').addEventListener('input', pintarListaMultiple);
    lista.addEventListener('change', actualizarContadorMultiple);

    fecha.addEventListener('change', () => {
        dias.disabled = fecha.value !== '';
        dias.value = fecha.value ? '' : Estado.sesion.config.dias_por_defecto;
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const seleccionadas = Array.from(lista.querySelectorAll('input[type="checkbox"]:checked'))
            .map((casilla) => Number(casilla.value));

        if (!Estado.usuarioMultiple) {
            HerrUI.toast('Selecciona al usuario que recibe las herramientas.', 'error');
            return;
        }

        if (!seleccionadas.length) {
            HerrUI.toast('Marca al menos una herramienta.', 'error');
            return;
        }

        const nota = document.getElementById('multiple-obs').value.trim();

        if (nota.length < 5) {
            HerrUI.toast('Escribe una nota de al menos 5 caracteres para el préstamo.', 'aviso');
            document.getElementById('multiple-obs').focus();
            return;
        }

        const cuerpo = {
            id_usuario: Estado.usuarioMultiple.id,
            ids: seleccionadas,
            observaciones: nota,
            semaforo: document.getElementById('multiple-semaforo').value,
        };

        if (fecha.value) {
            cuerpo.fecha_limite = fecha.value;
        } else {
            cuerpo.dias = Number(dias.value) || 1;
        }

        const boton = document.getElementById('multiple-guardar');
        boton.disabled = true;
        boton.textContent = 'Registrando…';

        try {
            const resultado = await HerrApi.post('prestar_multiple', cuerpo);
            HerrUI.cerrarModal('modal-prestamo-multiple');
            HerrUI.toast(`${resultado.cantidad} herramienta(s) prestadas a ${Estado.usuarioMultiple.nombre}`);
            await refrescarTodo(true);
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        } finally {
            boton.disabled = false;
            boton.textContent = 'Prestar seleccionadas';
        }
    });
}

async function abrirPrestamoMultiple() {
    Estado.usuarioMultiple = null;
    Estado.textoUsuarioMultiple = '';

    const formulario = document.getElementById('form-multiple');
    formulario.reset();
    document.getElementById('multiple-resultados').hidden = true;
    document.getElementById('multiple-resultados').innerHTML = '';
    document.getElementById('multiple-empleado-elegido').hidden = true;
    document.getElementById('multiple-empleado-elegido').innerHTML = '';
    document.getElementById('multiple-obs').value = '';
    document.getElementById('multiple-buscar').value = '';
    aplicarSemaforo(document.getElementById('multiple-semaforo'), 'VERDE');

    const config = Estado.sesion.config;
    const dias = document.getElementById('multiple-dias');
    const fecha = document.getElementById('multiple-fecha');

    dias.disabled = false;
    dias.max = config.max_dias;
    dias.value = config.dias_por_defecto;
    fecha.value = '';
    fecha.min = HerrUI.hoyISO();
    fecha.max = HerrUI.sumarDiasISO(config.max_dias);

    try {
        const respuesta = await HerrApi.get('herramientas', { estado: 'DISPONIBLE' });
        Estado.disponiblesMultiple = respuesta.items;
    } catch (error) {
        HerrUI.toast(error.message, 'error');
        return;
    }

    if (!Estado.disponiblesMultiple.length) {
        HerrUI.toast('No hay herramientas disponibles para prestar. Libera o devuelve alguna primero.', 'aviso');
    }

    pintarListaMultiple();
    HerrUI.abrirModal('modal-prestamo-multiple');
}

function pintarListaMultiple() {
    const contenedor = document.getElementById('multiple-lista');
    const filtro = document.getElementById('multiple-buscar').value.trim().toLowerCase();

    const lista = Estado.disponiblesMultiple.filter((item) => !filtro
        || [item.CODIGO, item.NOMBRE, item.CATEGORIA, item.UBICACION, item.UBICACION_ESTANTE]
            .some((valor) => String(valor ?? '').toLowerCase().includes(filtro)));

    if (!lista.length) {
        contenedor.innerHTML = Estado.disponiblesMultiple.length
            ? '<p class="herr-help" style="padding:12px">Ninguna herramienta disponible coincide con el filtro.</p>'
            : '<p class="herr-help" style="padding:12px">No hay herramientas disponibles en este momento. Devuelve alguna o registra una nueva para poder prestarla.</p>';
        actualizarContadorMultiple();
        return;
    }

    contenedor.innerHTML = lista.map((item) => `
        <label class="herr-multiple-item">
            <input type="checkbox" value="${item.ID_HERRAMIENTA}">
            <span>
                <strong>${HerrUI.escapar(item.CODIGO)} · ${HerrUI.escapar(item.NOMBRE)}</strong>
                <small>${HerrUI.escapar(item.CATEGORIA || 'Sin categoría')}${item.UBICACION ? ' · ' + HerrUI.escapar(item.UBICACION) : ''}${item.UBICACION_ESTANTE ? ' · ' + HerrUI.escapar(item.UBICACION_ESTANTE) : ''}</small>
            </span>
        </label>`).join('');

    actualizarContadorMultiple();
}

function actualizarContadorMultiple() {
    const total = document.querySelectorAll('#multiple-lista input[type="checkbox"]:checked').length;
    document.getElementById('multiple-contador').textContent = total;
}

function pintarResultadosMultiple(usuarios) {
    const contenedor = document.getElementById('multiple-resultados');

    if (!usuarios.length) {
        contenedor.innerHTML = '<div class="herr-resultado" style="cursor:default">Sin coincidencias. Agrega al usuario en el gestor de SIAM.</div>';
        contenedor.hidden = false;
        return;
    }

    contenedor.innerHTML = usuarios.slice(0, 8).map((usuario) => `
        <button type="button" class="herr-resultado"
                data-usuario-id="${usuario.ID_USUARIO}"
                data-nombre="${HerrUI.escapar(usuario.NOMBRE)}"
                data-nomina="${HerrUI.escapar(usuario.NOMINA)}"
                data-puesto="${HerrUI.escapar(usuario.PUESTO || '')}"
                data-departamento="${HerrUI.escapar(usuario.DEPARTAMENTO || '')}">
            <span class="herr-avatar herr-avatar--sm">${HerrUI.iniciales(usuario.NOMBRE)}</span>
            <span class="herr-resultado-info">
                <strong>${HerrUI.escapar(usuario.NOMBRE)}</strong>
                <span>Nómina ${HerrUI.escapar(usuario.NOMINA)}${usuario.PUESTO ? ' · ' + HerrUI.escapar(usuario.PUESTO) : ''}</span>
            </span>
        </button>`).join('');

    contenedor.hidden = false;
}

function seleccionarUsuarioMultiple(usuario) {
    Estado.usuarioMultiple = usuario;
    Estado.textoUsuarioMultiple = `${usuario.nombre} (${usuario.nomina})`;

    const buscador = document.getElementById('multiple-empleado');
    buscador.value = Estado.textoUsuarioMultiple;
    document.getElementById('multiple-resultados').hidden = true;

    const elegido = document.getElementById('multiple-empleado-elegido');
    elegido.hidden = false;
    elegido.innerHTML = `
        <span class="herr-chip">
            ${HerrUI.escapar(usuario.nombre)} · ${HerrUI.escapar(usuario.nomina)}${usuario.puesto ? ' · ' + HerrUI.escapar(usuario.puesto) : ''}
            <button type="button" aria-label="Quitar usuario" data-quitar-usuario>×</button>
        </span>`;

    elegido.querySelector('[data-quitar-usuario]').addEventListener('click', () => limpiarUsuarioMultiple());
}

function limpiarUsuarioMultiple(limpiarTexto = true) {
    Estado.usuarioMultiple = null;
    Estado.textoUsuarioMultiple = '';

    if (limpiarTexto) {
        document.getElementById('multiple-empleado').value = '';
    }

    document.getElementById('multiple-empleado-elegido').hidden = true;
    document.getElementById('multiple-empleado-elegido').innerHTML = '';
}

/* ------------------------------------------------------------------ */
/* Devolucion                                                          */
/* ------------------------------------------------------------------ */

function conectarDevolver() {
    document.getElementById('form-devolver').addEventListener('submit', async (evento) => {
        evento.preventDefault();

        if (!Estado.herramientaDevolver) {
            return;
        }

        const boton = document.getElementById('devolver-guardar');
        boton.disabled = true;
        boton.textContent = 'Registrando…';

        const nota = document.getElementById('devolver-obs').value.trim();

        if (nota.length < 5) {
            HerrUI.toast('Escribe una nota de al menos 5 caracteres para la devolución.', 'aviso');
            document.getElementById('devolver-obs').focus();
            boton.disabled = false;
            boton.textContent = 'Registrar devolución';
            return;
        }

        try {
            const herramienta = await HerrApi.post('devolver', {
                id_herramienta: Estado.herramientaDevolver.ID_HERRAMIENTA,
                requiere_mantenimiento: document.getElementById('devolver-estado').value === 'MANTENIMIENTO',
                observaciones: nota,
                semaforo: document.getElementById('devolver-semaforo').value,
            });

            HerrUI.cerrarModal('modal-devolver');
            HerrUI.toast(`Devolución registrada: ${herramienta.CODIGO} · ${herramienta.NOMBRE}`);
            await refrescarTodo(true);
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        } finally {
            boton.disabled = false;
            boton.textContent = 'Registrar devolución';
        }
    });
}

function abrirDevolver(id) {
    const herramienta = Estado.herramientas.find((item) => item.ID_HERRAMIENTA === id);

    if (!herramienta) {
        HerrUI.toast('No se encontró la herramienta.', 'error');
        return;
    }

    if (herramienta.ESTADO !== 'PRESTADA') {
        HerrUI.toast('La herramienta no está prestada.', 'aviso');
        return;
    }

    Estado.herramientaDevolver = herramienta;
    document.getElementById('devolver-tool-chip').textContent = `${herramienta.CODIGO} · ${herramienta.NOMBRE}`;
    document.getElementById('devolver-estado').value = 'DISPONIBLE';
    document.getElementById('devolver-obs').value = '';
    aplicarSemaforo(document.getElementById('devolver-semaforo'), herramienta.SEMAFORO);

    const vencido = Number(herramienta.VENCIDO) === 1;
    document.getElementById('devolver-quien').innerHTML = `
        <div class="herr-holder" style="margin-bottom:14px">
            <span class="herr-avatar">${HerrUI.iniciales(herramienta.USUARIO)}</span>
            <span class="herr-holder-info">
                <strong>${HerrUI.escapar(herramienta.USUARIO || 'Sin asignar')}</strong>
                <span>Nómina ${HerrUI.escapar(herramienta.NOMINA ?? '—')}${herramienta.DEPARTAMENTO ? ' · ' + HerrUI.escapar(herramienta.DEPARTAMENTO) : ''}</span>
            </span>
        </div>
        <div class="herr-alerta ${vencido ? 'herr-alerta--error' : 'herr-alerta--info'}" style="margin-bottom:14px">
            <div>
                Prestada desde <strong>${HerrUI.fecha(herramienta.FECHA_PRESTAMO)}</strong><br>
                ${vencido ? 'Venció el' : 'Fecha límite'} <strong>${HerrUI.fecha(herramienta.FECHA_LIMITE)}</strong>
            </div>
        </div>`;

    HerrUI.abrirModal('modal-devolver');
}

/* ------------------------------------------------------------------ */
/* Renovacion de prestamo                                              */
/* ------------------------------------------------------------------ */

function conectarRenovar() {
    const formulario = document.getElementById('form-renovar');
    const dias = document.getElementById('renovar-dias');
    const fecha = document.getElementById('renovar-fecha');

    dias.addEventListener('input', () => {
        if (dias.value) {
            fecha.value = '';
        }
    });

    fecha.addEventListener('change', () => {
        if (fecha.value) {
            dias.value = '';
        }
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        if (!Estado.herramientaRenovar) {
            return;
        }

        const cuerpo = {
            id_herramienta: Estado.herramientaRenovar.ID_HERRAMIENTA,
            observaciones: document.getElementById('renovar-obs').value.trim(),
            semaforo: document.getElementById('renovar-semaforo').value,
        };

        if (cuerpo.observaciones.length < 5) {
            HerrUI.toast('Escribe el motivo de la prórroga (mínimo 5 caracteres).', 'aviso');
            document.getElementById('renovar-obs').focus();
            return;
        }

        if (fecha.value) {
            cuerpo.fecha_limite = fecha.value;
        } else {
            cuerpo.dias = Number(dias.value) || 1;
        }

        const boton = document.getElementById('renovar-guardar');
        boton.disabled = true;
        boton.textContent = 'Renovando…';

        try {
            const herramienta = await HerrApi.post('renovar', cuerpo);
            HerrUI.cerrarModal('modal-renovar');
            HerrUI.toast(`Préstamo renovado: ${herramienta.CODIGO} · ${herramienta.NOMBRE} hasta ${HerrUI.fecha(herramienta.FECHA_LIMITE)}`);
            await refrescarTodo(true);
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        } finally {
            boton.disabled = false;
            boton.textContent = 'Renovar préstamo';
        }
    });
}

function abrirRenovar(id) {
    const herramienta = Estado.herramientas.find((item) => item.ID_HERRAMIENTA === id);

    if (!herramienta) {
        HerrUI.toast('No se encontró la herramienta.', 'error');
        return;
    }

    if (herramienta.ESTADO !== 'PRESTADA') {
        HerrUI.toast('Solo se pueden renovar herramientas prestadas.', 'aviso');
        return;
    }

    Estado.herramientaRenovar = herramienta;

    const config = Estado.sesion.config;
    const dias = document.getElementById('renovar-dias');
    const fecha = document.getElementById('renovar-fecha');

    document.getElementById('renovar-tool-chip').textContent = `${herramienta.CODIGO} · ${herramienta.NOMBRE}`;
    document.getElementById('renovar-obs').value = '';
    aplicarSemaforo(document.getElementById('renovar-semaforo'), herramienta.SEMAFORO);

    dias.min = 1;
    dias.max = config.max_dias;
    dias.value = Math.min(3, config.max_dias);
    dias.disabled = false;
    fecha.value = '';
    fecha.min = HerrUI.hoyISO();
    fecha.max = HerrUI.sumarDiasISO(config.max_dias);

    const vencido = Number(herramienta.VENCIDO) === 1;

    document.getElementById('renovar-quien').innerHTML = `
        <div class="herr-holder">
            <span class="herr-avatar">${HerrUI.iniciales(herramienta.USUARIO)}</span>
            <span class="herr-holder-info">
                <strong>${HerrUI.escapar(herramienta.USUARIO || 'Sin asignar')}</strong>
                <span>Nómina ${HerrUI.escapar(herramienta.NOMINA ?? '—')}</span>
            </span>
        </div>
        <div class="herr-alerta ${vencido ? 'herr-alerta--error' : 'herr-alerta--info'}" style="margin-top:14px">
            <div>
                Límite actual: <strong>${HerrUI.fecha(herramienta.FECHA_LIMITE)}</strong>
                ${vencido ? '· ya vencido' : ''}
            </div>
        </div>`;

    HerrUI.abrirModal('modal-renovar');
}

/* ------------------------------------------------------------------ */
/* Mantenimiento                                                       */
/* ------------------------------------------------------------------ */

function conectarMantenimiento() {
    document.getElementById('form-mantenimiento').addEventListener('submit', async (evento) => {
        evento.preventDefault();

        if (!Estado.herramientaMantenimiento) {
            return;
        }

        const boton = document.getElementById('mantenimiento-guardar');
        boton.disabled = true;
        boton.textContent = 'Enviando…';

        const nota = document.getElementById('mantenimiento-obs').value.trim();

        if (nota.length < 5) {
            HerrUI.toast('Explica qué mantenimiento necesita (mínimo 5 caracteres).', 'aviso');
            document.getElementById('mantenimiento-obs').focus();
            boton.disabled = false;
            boton.textContent = 'Enviar a mantenimiento';
            return;
        }

        try {
            const herramienta = await HerrApi.post('mantenimiento', {
                id_herramienta: Estado.herramientaMantenimiento.ID_HERRAMIENTA,
                observaciones: nota,
                semaforo: document.getElementById('mantenimiento-semaforo').value,
            });

            HerrUI.cerrarModal('modal-mantenimiento');
            HerrUI.toast(`${herramienta.CODIGO} enviada a mantenimiento.`, 'aviso');
            await refrescarTodo(true);
        } catch (error) {
            HerrUI.toast(error.message, 'error');
        } finally {
            boton.disabled = false;
            boton.textContent = 'Enviar a mantenimiento';
        }
    });
}

function abrirMantenimiento(id) {
    const herramienta = Estado.herramientas.find((item) => item.ID_HERRAMIENTA === id);

    if (!herramienta) {
        return;
    }

    if (herramienta.ESTADO !== 'DISPONIBLE') {
        HerrUI.toast('Solo las herramientas disponibles pueden enviarse a mantenimiento.', 'aviso');
        return;
    }

    Estado.herramientaMantenimiento = herramienta;
    document.getElementById('mantenimiento-tool-chip').textContent = `${herramienta.CODIGO} · ${herramienta.NOMBRE}`;
    document.getElementById('mantenimiento-obs').value = '';
    aplicarSemaforo(document.getElementById('mantenimiento-semaforo'), herramienta.SEMAFORO);
    HerrUI.abrirModal('modal-mantenimiento');
}

async function reactivarMantenimiento(herramienta) {
    const datos = await HerrUI.pedirNota({
        titulo: 'Reactivar herramienta',
        mensaje: `¿Confirmas que "${herramienta.NOMBRE}" ya está lista para volver a prestarse?`,
        aceptar: 'Reactivar',
        semaforo: herramienta.SEMAFORO,
    });

    if (!datos) {
        return;
    }

    try {
        await HerrApi.post('reactivar_mantenimiento', {
            id_herramienta: herramienta.ID_HERRAMIENTA,
            observaciones: datos.nota,
            semaforo: datos.semaforo,
        });
        HerrUI.toast('La herramienta vuelve a estar disponible.');
        await refrescarTodo(true);
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

async function reactivarBaja(herramienta) {
    const datos = await HerrUI.pedirNota({
        titulo: 'Reactivar herramienta',
        mensaje: `"${herramienta.NOMBRE}" estaba dada de baja. ¿Deseas volver a incluirla en el inventario?`,
        aceptar: 'Reactivar',
        semaforo: herramienta.SEMAFORO,
    });

    if (!datos) {
        return;
    }

    try {
        await HerrApi.post('reactivar_baja', {
            id: herramienta.ID_HERRAMIENTA,
            observaciones: datos.nota,
            semaforo: datos.semaforo,
        });
        HerrUI.toast('Herramienta reactivada.');
        await refrescarTodo(true);
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

/* ------------------------------------------------------------------ */
/* Ficha                                                               */
/* ------------------------------------------------------------------ */

async function abrirFicha(id) {
    try {
        const detalle = await HerrApi.get('herramienta', { id });
        pintarFicha(detalle.herramienta, detalle.movimientos);
        HerrUI.abrirModal('modal-ficha');
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

function pintarFicha(herramienta, movimientos) {
    const vencido = Number(herramienta.VENCIDO) === 1;
    const calibracion = herramienta.CALIBRACION;
    const calibracionVencida = calibracion && calibracion < HerrUI.hoyISO();

    document.getElementById('ficha-titulo').textContent = herramienta.NOMBRE;
    document.getElementById('ficha-subtitulo').textContent =
        `${herramienta.CODIGO}${herramienta.CATEGORIA ? ' · ' + herramienta.CATEGORIA : ''}`;

    const campo = (etiqueta, valor) => `
        <div>
            <span>${HerrUI.escapar(etiqueta)}</span>
            <strong>${valor || '—'}</strong>
        </div>`;

    const titular = herramienta.ESTADO === 'PRESTADA'
        ? `<div class="herr-ficha-seccion">
                <h3>Quién la está ocupando</h3>
                <div class="herr-holder">
                    <span class="herr-avatar">${HerrUI.iniciales(herramienta.USUARIO)}</span>
                    <span class="herr-holder-info">
                        <strong>${HerrUI.escapar(herramienta.USUARIO || 'Sin asignar')}</strong>
                        <span>Nómina ${HerrUI.escapar(herramienta.NOMINA ?? '—')}${herramienta.PUESTO ? ' · ' + HerrUI.escapar(herramienta.PUESTO) : ''}${herramienta.DEPARTAMENTO ? ' · ' + HerrUI.escapar(herramienta.DEPARTAMENTO) : ''}</span>
                    </span>
                </div>
                <div class="herr-alerta ${vencido ? 'herr-alerta--error' : 'herr-alerta--info'}" style="margin:12px 0 0">
                    <div>
                        Prestada desde <strong>${HerrUI.fecha(herramienta.FECHA_PRESTAMO)}</strong> ·
                        ${vencido ? 'venció el' : 'debe regresarse antes del'}
                        <strong>${HerrUI.fecha(herramienta.FECHA_LIMITE)}</strong>
                    </div>
                </div>
           </div>`
        : '';

    const descripcion = herramienta.DESCRIPCION || herramienta.NOTAS
        ? `<div class="herr-ficha-seccion">
                <h3>Detalles</h3>
                ${herramienta.DESCRIPCION ? `<p class="mb-1.5 text-[12px]">${HerrUI.escapar(herramienta.DESCRIPCION)}</p>` : ''}
                ${herramienta.NOTAS ? `<p class="whitespace-pre-line text-[11.5px] text-soft">${HerrUI.escapar(herramienta.NOTAS)}</p>` : ''}
           </div>`
        : '';

    const historial = movimientos.length
        ? `<ul class="herr-mini-historial">
            ${movimientos.map((movimiento) => {
                const tipo = HerrUI.tipoMovimiento(movimiento.TIPO);
                return `<li>
                    <span class="herr-badge ${tipo.badge} herr-badge--sin-punto">${HerrUI.escapar(tipo.texto)}</span>
                    <span class="flex-1">
                        ${movimiento.USUARIO ? HerrUI.escapar(movimiento.USUARIO) + ' · ' : ''}
                        ${HerrUI.escapar(movimiento.OBSERVACIONES || 'Sin observaciones')}
                    </span>
                    <span class="herr-mini-fecha">${HerrUI.fecha(movimiento.FECHA)}</span>
                </li>`;
            }).join('')}
           </ul>`
        : `<p class="m-0 text-[11.5px] text-soft">Aún no hay movimientos registrados.</p>`;

    document.getElementById('ficha-contenido').innerHTML = `
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            ${HerrUI.badgeEstado(herramienta.ESTADO, vencido)}
            <div class="flex flex-wrap items-center gap-3">
                ${semaforoHtml(herramienta.SEMAFORO)}
                <span class="text-[12px] text-soft">${HerrUI.escapar([herramienta.UBICACION, herramienta.UBICACION_ESTANTE].filter(Boolean).join(' · ') || 'Sin ubicación')}</span>
            </div>
        </div>
        ${titular}
        <div class="herr-ficha-seccion">
            <h3>Datos generales</h3>
            <div class="herr-ficha-grid">
                ${campo('Categoría', HerrUI.escapar(herramienta.CATEGORIA || ''))}
                ${campo('Marca', HerrUI.escapar(herramienta.MARCA || ''))}
                ${campo('Modelo', HerrUI.escapar(herramienta.MODELO || ''))}
                ${campo('Número de serie', `<span class="herr-mono">${HerrUI.escapar(herramienta.NUM_SERIE || '')}</span>`)}
                ${campo('Ubicación de almacén', HerrUI.escapar(herramienta.UBICACION || ''))}
                ${campo('Ubicación de estante', `<span class="herr-mono">${HerrUI.escapar(herramienta.UBICACION_ESTANTE || '')}</span>`)}
                ${campo('Periodicidad de mantenimiento', Number(herramienta.PERIODICIDAD_SEMANAS) > 0
                    ? `Cada ${Number(herramienta.PERIODICIDAD_SEMANAS)} semanas`
                    : '')}
                ${campo('Próximo mantenimiento', calibracion
                    ? `<span class="${calibracionVencida ? 'text-bad' : ''}">${HerrUI.fecha(calibracion, true)}${calibracionVencida ? ' (vencido)' : ''}</span>`
                    : '')}
                ${campo('Código QR', `<span class="herr-mono">${HerrUI.escapar(herramienta.CODIGO_QR || '—')}</span>`)}
                ${campo('Registrada', HerrUI.fecha(herramienta.CREADO_EN))}
                ${campo('Última actualización', HerrUI.fecha(herramienta.ACTUALIZADO_EN))}
            </div>
        </div>
        ${descripcion}
        <div class="herr-ficha-seccion">
            <h3>Últimos movimientos</h3>
            ${historial}
        </div>`;

    const acciones = [];
    const accion = (nombre, texto, clase) =>
        `<button type="button" class="herr-btn ${clase}" data-ficha-accion="${nombre}" data-id="${herramienta.ID_HERRAMIENTA}">${texto}</button>`;

    if (herramienta.ESTADO === 'DISPONIBLE') {
        acciones.push(accion('prestar', 'Prestar', 'herr-btn--primary'));
        acciones.push(accion('mantenimiento', 'Mantenimiento', 'herr-btn--ambar'));
    } else if (herramienta.ESTADO === 'PRESTADA') {
        acciones.push(accion('devolver', 'Devolver', 'herr-btn--primary'));
        acciones.push(accion('renovar', 'Renovar', 'herr-btn--ghost'));
    } else if (herramienta.ESTADO === 'MANTENIMIENTO') {
        acciones.push(accion('reactivar-mantenimiento', 'Reactivar', 'herr-btn--verde'));
    } else if (herramienta.ESTADO === 'BAJA' && HerrUI.esAdmin()) {
        acciones.push(accion('reactivar-baja', 'Reactivar', 'herr-btn--verde'));
    }

    if (HerrUI.esAdmin()) {
        acciones.push(`<a class="herr-btn herr-btn--ghost" href="administracion.html?editar=${herramienta.ID_HERRAMIENTA}">Editar</a>`);
    }

    acciones.push(`<a class="herr-btn herr-btn--ghost" href="historial.html?q=${encodeURIComponent(herramienta.CODIGO)}">Ver historial completo</a>`);

    document.getElementById('ficha-acciones').innerHTML = acciones.join('');
}

function manejarAccionFicha(evento) {
    const boton = evento.target.closest('[data-ficha-accion]');

    if (!boton) {
        return;
    }

    const accion = boton.dataset.fichaAccion;
    const id = Number(boton.dataset.id);

    HerrUI.cerrarModal('modal-ficha');

    setTimeout(() => {
        if (accion === 'prestar') {
            abrirPrestamo(id);
        } else if (accion === 'devolver') {
            abrirDevolver(id);
        } else if (accion === 'renovar') {
            abrirRenovar(id);
        } else if (accion === 'mantenimiento') {
            abrirMantenimiento(id);
        } else if (accion === 'reactivar-mantenimiento' || accion === 'reactivar-baja') {
            const herramienta = Estado.herramientas.find((item) => item.ID_HERRAMIENTA === id);

            if (herramienta) {
                accion === 'reactivar-mantenimiento' ? reactivarMantenimiento(herramienta) : reactivarBaja(herramienta);
            }
        }
    }, 320);
}

/* ------------------------------------------------------------------ */
/* Exportacion                                                         */
/* ------------------------------------------------------------------ */

function exportarInventario() {
    if (!Estado.herramientas.length) {
        HerrUI.toast('No hay herramientas para exportar.', 'aviso');
        return;
    }

    const encabezado = [
        'Código', 'Nombre', 'Categoría', 'Marca', 'Modelo', 'Serie', 'Almacén', 'Estante',
        'Estado', 'Usuario actual', 'Nómina', 'Puesto', 'Departamento', 'Prestada desde',
        'Fecha límite', 'Calibración', 'Descripción', 'Notas',
    ];

    const filas = [encabezado].concat(Estado.herramientas.map((herramienta) => {
        const estado = HerrUI.estadoInfo(herramienta.ESTADO, herramienta.VENCIDO).texto;
        return [
            herramienta.CODIGO,
            herramienta.NOMBRE,
            herramienta.CATEGORIA || '',
            herramienta.MARCA || '',
            herramienta.MODELO || '',
            herramienta.NUM_SERIE || '',
            herramienta.UBICACION || '',
            herramienta.UBICACION_ESTANTE || '',
            estado,
            herramienta.USUARIO || '',
            herramienta.NOMINA ?? '',
            herramienta.PUESTO || '',
            herramienta.DEPARTAMENTO || '',
            herramienta.FECHA_PRESTAMO ? HerrUI.fecha(herramienta.FECHA_PRESTAMO) : '',
            herramienta.FECHA_LIMITE ? HerrUI.fecha(herramienta.FECHA_LIMITE) : '',
            herramienta.CALIBRACION ? HerrUI.fecha(herramienta.CALIBRACION, true) : '',
            herramienta.DESCRIPCION || '',
            herramienta.NOTAS || '',
        ];
    }));

    HerrUI.descargarCsv(`herramientas_${HerrUI.fechaArchivo()}.csv`, filas);
    HerrUI.toast('Inventario exportado.');
}
