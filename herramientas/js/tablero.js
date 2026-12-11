/**
 * Tablero publico: herramientas ocupadas, quien las tiene y donde estan.
 * Solo lectura, sin sesion. Se refresca solo cada 30 segundos.
 */
const Tablero = {
    items: [],
    disponibles: [],
    mantenimiento: [],
    resumen: { ocupadas: 0, vencidas: 0, disponibles: 0, mantenimiento: 0 },
    q: '',
    vista: 'uso',
    temporizador: null,
};

document.addEventListener('DOMContentLoaded', iniciarTablero);

function iniciarTablero() {
    document.getElementById('tablero-buscar').addEventListener('input', (evento) => {
        Tablero.q = evento.target.value.trim().toLowerCase();
        pintarTablero();
    });

    document.getElementById('tablero-vencidas').addEventListener('click', () => {
        cambiarVista(Tablero.vista === 'vencidas' ? 'uso' : 'vencidas');
    });

    document.querySelectorAll('[data-vista]').forEach((boton) => {
        boton.addEventListener('click', () => {
            const valor = boton.dataset.vista || 'uso';
            cambiarVista(Tablero.vista === valor && valor !== 'uso' ? 'uso' : valor);
        });
    });

    document.getElementById('tablero-refrescar').addEventListener('click', () => cargarTablero(true));

    document.getElementById('tablero-pantalla').addEventListener('click', alternarPantallaCompleta);

    cambiarVista('uso');
    cargarTablero(false);
    setInterval(actualizarReloj, 1000);
    actualizarReloj();

    Tablero.temporizador = setInterval(() => {
        if (document.visibilityState === 'visible') {
            cargarTablero(false);
        }
    }, 30000);

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            cargarTablero(false);
        }
    });
}

function actualizarReloj() {
    const ahora = new Date();
    const hora = ahora.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const fecha = ahora.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
    document.getElementById('tablero-reloj').textContent = `${fecha} · ${hora}`;
}

async function cargarTablero(manual) {
    const boton = document.getElementById('tablero-refrescar');
    boton.disabled = true;

    try {
        const respuesta = await fetch(`php/tablero.php?t=${Date.now()}`, {
            headers: { Accept: 'application/json' },
            cache: 'no-store',
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || datos.ok === false) {
            throw new Error(datos.error || 'No se pudo cargar el tablero.');
        }

        Tablero.items = datos.items;
        Tablero.disponibles = datos.disponibles || [];
        Tablero.mantenimiento = datos.mantenimiento || [];
        Tablero.resumen = datos.resumen;

        document.getElementById('tablero-actualizado').textContent = `Actualizado ${datos.actualizado}`;
        document.getElementById('tablero-nota').hidden = true;

        pintarResumen();
        pintarTablero();

        if (manual) {
            document.getElementById('tablero-actualizado').classList.add('is-flash');
            setTimeout(() => document.getElementById('tablero-actualizado').classList.remove('is-flash'), 900);
        }
    } catch (error) {
        const nota = document.getElementById('tablero-nota');
        nota.hidden = false;
        nota.textContent = error.message;
        document.getElementById('tablero-actualizado').textContent = 'Sin conexión';
    } finally {
        boton.disabled = false;
    }
}

function pintarResumen() {
    animar('tablero-ocupadas', Tablero.resumen.ocupadas);
    animar('tablero-vencidas-total', Tablero.resumen.vencidas);
    animar('tablero-disponibles', Tablero.resumen.disponibles);
    animar('tablero-mantenimiento', Tablero.resumen.mantenimiento);
}

function animar(id, valor) {
    const elemento = document.getElementById(id);

    if (!elemento) {
        return;
    }

    const inicio = Number(elemento.dataset.valor || 0);
    elemento.dataset.valor = String(valor);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || inicio === valor) {
        elemento.textContent = valor;
        return;
    }

    const t0 = performance.now();
    const duracion = 420;

    function paso(t) {
        const avance = Math.min(1, (t - t0) / duracion);
        const suavizado = 1 - Math.pow(1 - avance, 3);
        elemento.textContent = Math.round(inicio + (valor - inicio) * suavizado);

        if (avance < 1) {
            requestAnimationFrame(paso);
        }
    }

    requestAnimationFrame(paso);
}

function cambiarVista(valor) {
    Tablero.vista = valor;

    document.querySelectorAll('[data-vista]').forEach((boton) => {
        const activo = (boton.dataset.vista || 'uso') === valor;
        boton.classList.toggle('is-activo', activo);
        boton.setAttribute('aria-pressed', String(activo));
    });
    const alterno = document.getElementById('tablero-vencidas');
    const enVencidas = valor === 'vencidas';
    alterno.classList.toggle('is-active', enVencidas);
    alterno.setAttribute('aria-pressed', String(enVencidas));

    pintarTablero();
}

function listaBase() {
    if (Tablero.vista === 'vencidas') {
        return Tablero.items.filter((item) => item.VENCIDO === 1);
    }

    if (Tablero.vista === 'disponibles') {
        return Tablero.disponibles;
    }

    if (Tablero.vista === 'mantenimiento') {
        return Tablero.mantenimiento;
    }

    return Tablero.items;
}

function pintarTablero() {
    const contenedor = document.getElementById('tablero-lista');
    const vacio = document.getElementById('tablero-vacio');
    const contador = document.getElementById('tablero-contador');

    const base = listaBase();
    let lista = base;

    if (Tablero.q) {
        lista = lista.filter((item) => [
            item.CODIGO, item.NOMBRE, item.USUARIO, item.NOMINA, item.DEPARTAMENTO,
            item.UBICACION, item.CATEGORIA, item.REFERENCIA, item.PUESTO,
        ].some((valor) => String(valor ?? '').toLowerCase().includes(Tablero.q)));
    }

    const etiquetas = {
        uso: ['en uso', 'en uso'],
        vencidas: ['vencida', 'vencidas'],
        disponibles: ['disponible', 'disponibles'],
        mantenimiento: ['en mantenimiento', 'en mantenimiento'],
    };

    const [singular, plural] = etiquetas[Tablero.vista] || etiquetas.uso;
    contador.innerHTML = `<strong>${lista.length}</strong> herramienta${lista.length === 1 ? ` ${singular}` : `s ${plural}`}`;

    if (!lista.length) {
        contenedor.innerHTML = '';
        vacio.hidden = false;
        vacio.innerHTML = base.length
            ? icono('search') + '<strong>Sin coincidencias</strong><span>Prueba con otro código, nombre o área.</span>'
            : icono('check') + mensajeVacio(Tablero.vista);
        return;
    }

    vacio.hidden = true;
    contenedor.innerHTML = lista
        .map((item, indice) => (Tablero.vista === 'disponibles' || Tablero.vista === 'mantenimiento')
            ? tarjetaSimple(item, indice)
            : tarjeta(item, indice))
        .join('');
}

function mensajeVacio(vista) {
    if (vista === 'disponibles') {
        return '<strong>Sin herramientas libres</strong><span>Todas las herramientas del pañol están ocupadas o en mantenimiento.</span>';
    }

    if (vista === 'mantenimiento') {
        return '<strong>Nada en mantenimiento</strong><span>No hay herramientas detenidas por mantenimiento.</span>';
    }

    if (vista === 'vencidas') {
        return '<strong>Sin retrasos</strong><span>Todas las devoluciones están dentro del plazo.</span>';
    }

    return '<strong>Todo disponible</strong><span>No hay herramientas prestadas en este momento.</span>';
}

function tarjetaSimple(item, indice) {
    const enMantenimiento = Tablero.vista === 'mantenimiento';

    return `
        <article class="herr-tool ${enMantenimiento ? 'herr-tool--mantenimiento' : 'herr-tool--disponible'}" style="animation-delay:${Math.min(indice * 40, 400)}ms">
            <div class="herr-tool-top">
                <span class="herr-code">${escapar(item.CODIGO)}</span>
                <span class="herr-badge ${enMantenimiento ? 'herr-badge--mantenimiento' : 'herr-badge--disponible'}">${enMantenimiento ? 'Mantenimiento' : 'Disponible'}</span>
            </div>
            <h3>${escapar(item.NOMBRE)}</h3>
            <div class="herr-dates">
                ${semaforo(item.SEMAFORO)}
                ${item.CATEGORIA ? `<span>${escapar(item.CATEGORIA)}</span>` : ''}
                ${Number(item.PERIODICIDAD_SEMANAS) > 0 ? `<span>Mantto. cada ${Number(item.PERIODICIDAD_SEMANAS)} sem.</span>` : ''}
            </div>
            <dl class="herr-tablero-datos">
                <div><dt>Ubicación</dt><dd>${escapar(ubicacionTexto(item))}</dd></div>
                <div><dt>Estado</dt><dd>${enMantenimiento ? 'En taller' : 'Libre para préstamo'}</dd></div>
            </dl>
        </article>`;
}

function tarjeta(item, indice) {
    const vencido = item.VENCIDO === 1;
    const dias = chipDias(item.FECHA_LIMITE);
    const referencia = item.REFERENCIA ? `<p class="herr-tool-sub"><span class="herr-mono">${escapar(item.REFERENCIA)}</span></p>` : '';

    return `
        <article class="herr-tool ${vencido ? 'herr-tool--vencida' : 'herr-tool--prestada'}" style="animation-delay:${Math.min(indice * 40, 400)}ms">
            <div class="herr-tool-top">
                <span class="herr-code">${escapar(item.CODIGO)}</span>
                <span class="herr-badge ${vencido ? 'herr-badge--vencida' : 'herr-badge--prestada'}">${vencido ? 'Vencida' : 'En uso'}</span>
            </div>
            <h3>${escapar(item.NOMBRE)}</h3>
            <div class="herr-dates">
                ${semaforo(item.SEMAFORO)}
                ${item.CATEGORIA ? `<span>${escapar(item.CATEGORIA)}</span>` : ''}
                ${Number(item.PERIODICIDAD_SEMANAS) > 0 ? `<span>Mantto. cada ${Number(item.PERIODICIDAD_SEMANAS)} sem.</span>` : ''}
            </div>
            <div class="herr-holder">
                <span class="herr-avatar">${iniciales(item.USUARIO)}</span>
                <span class="herr-holder-info">
                    <strong>${escapar(item.USUARIO || 'Sin asignar')}</strong>
                    <span>Nómina ${escapar(item.NOMINA ?? '—')}${item.PUESTO ? ' · ' + escapar(item.PUESTO) : ''}</span>
                </span>
            </div>
            <dl class="herr-tablero-datos">
                <div><dt>Área</dt><dd>${escapar(item.DEPARTAMENTO || 'Sin área')}</dd></div>
                <div><dt>Ubicación</dt><dd>${escapar(ubicacionTexto(item))}</dd></div>
                <div><dt>Prestada</dt><dd>${fechaCorta(item.FECHA_PRESTAMO)}</dd></div>
                <div><dt>Límite</dt><dd class="${vencido ? 'text-bad' : ''}">${fechaCorta(item.FECHA_LIMITE)}</dd></div>
            </dl>
            ${referencia}
            <div class="herr-dates">
                ${vencido ? '<span class="herr-vencido">Devolución pendiente</span>' : ''}
                ${dias}
                ${item.CATEGORIA ? `<span>${escapar(item.CATEGORIA)}</span>` : ''}
            </div>
        </article>`;
}

function semaforo(valor) {
    const mapa = {
        VERDE: ['herr-semaforo--verde', 'Buen estado'],
        AMARILLO: ['herr-semaforo--amarillo', 'Requiere atención'],
        ROJO: ['herr-semaforo--rojo', 'Requiere reparación'],
    };

    const [clase, texto] = mapa[valor] || mapa.VERDE;
    return `<span class="herr-semaforo ${clase}">${texto}</span>`;
}

function chipDias(fechaLimite) {    if (!fechaLimite) {
        return '';
    }

    const limite = new Date(String(fechaLimite).replace(' ', 'T'));
    const dias = Math.ceil((limite.getTime() - Date.now()) / 86400000);

    if (Number.isNaN(dias)) {
        return '';
    }

    if (dias < 0) {
        return `<span class="herr-dias herr-dias--bad">Vencida hace ${Math.abs(dias)} día${Math.abs(dias) === 1 ? '' : 's'}</span>`;
    }

    if (dias === 0) {
        return '<span class="herr-dias herr-dias--bad">Vence hoy</span>';
    }

    return `<span class="herr-dias ${dias <= 2 ? 'herr-dias--warn' : 'herr-dias--ok'}">Vence en ${dias} día${dias === 1 ? '' : 's'}</span>`;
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

function iniciales(nombre) {
    const partes = String(nombre || '').trim().split(/\s+/).filter(Boolean);

    if (!partes.length) {
        return '?';
    }

    return (partes[0].charAt(0) + (partes.length > 1 ? partes[partes.length - 1].charAt(0) : '')).toUpperCase();
}

function ubicacionTexto(item) {
    const partes = [item.UBICACION, item.UBICACION_ESTANTE].filter(Boolean);
    return partes.length ? partes.join(' · ') : '—';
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

function icono(nombre) {
    const trazos = {
        check: '<path d="m4 12.5 5 5L20 6.5"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    };

    return `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazos[nombre] || ''}</svg>`;
}

function alternarPantallaCompleta() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
        document.exitFullscreen?.().catch(() => {});
    }
}
