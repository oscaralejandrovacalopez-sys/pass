/**
 * Historial de movimientos: prestamos, devoluciones, mantenimientos y altas.
 */
const Historial = {
    pagina: 1,
    porPagina: 25,
    paginas: 1,
    total: 0,
};

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
    try {
        await HerrUI.iniciarSesion();
    } catch {
        return;
    }

    const parametros = new URLSearchParams(location.search);
    document.getElementById('hist-q').value = parametros.get('q') || '';
    document.getElementById('hist-desde').value = HerrUI.sumarDiasISO(-30);
    document.getElementById('hist-hasta').value = HerrUI.hoyISO();

    conectarEventos();
    cargar();
}

function conectarEventos() {
    const aplicar = () => {
        Historial.pagina = 1;
        cargar();
    };

    document.getElementById('hist-desde').addEventListener('change', aplicar);
    document.getElementById('hist-hasta').addEventListener('change', aplicar);
    document.getElementById('hist-tipo').addEventListener('change', aplicar);
    document.getElementById('hist-q').addEventListener('input', HerrUI.debounce(aplicar, 320));

    document.getElementById('hist-por-pagina').addEventListener('change', (evento) => {
        Historial.porPagina = Number(evento.target.value) || 25;
        Historial.pagina = 1;
        cargar();
    });

    document.getElementById('hist-anterior').addEventListener('click', () => {
        if (Historial.pagina > 1) {
            Historial.pagina--;
            cargar();
        }
    });

    document.getElementById('hist-siguiente').addEventListener('click', () => {
        if (Historial.pagina < Historial.paginas) {
            Historial.pagina++;
            cargar();
        }
    });

    document.getElementById('btn-limpiar-historial').addEventListener('click', () => {
        document.getElementById('hist-desde').value = HerrUI.sumarDiasISO(-30);
        document.getElementById('hist-hasta').value = HerrUI.hoyISO();
        document.getElementById('hist-tipo').value = '';
        document.getElementById('hist-q').value = '';
        Historial.pagina = 1;
        cargar();
    });

    document.getElementById('btn-exportar-historial').addEventListener('click', exportar);

    document.getElementById('hist-cuerpo').addEventListener('click', (evento) => {
        const fila = evento.target.closest('tr[data-id]');

        if (fila && Number(fila.dataset.id) > 0) {
            location.href = `index.html?ficha=${fila.dataset.id}`;
        }
    });
}

function leerFiltros() {
    return {
        desde: document.getElementById('hist-desde').value,
        hasta: document.getElementById('hist-hasta').value,
        tipo: document.getElementById('hist-tipo').value,
        q: document.getElementById('hist-q').value.trim(),
    };
}

async function cargar() {
    const filtros = leerFiltros();

    if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
        HerrUI.toast('La fecha inicial no puede ser mayor que la final.', 'error');
        return;
    }

    pintarEsqueletos();
    deshabilitarPaginacion(true);

    try {
        const datos = await HerrApi.get('historial', {
            ...filtros,
            pagina: Historial.pagina,
            por_pagina: Historial.porPagina,
        });

        Historial.paginas = datos.paginas;
        Historial.total = datos.total;

        pintarFilas(datos.items);
        pintarPaginacion();
        deshabilitarPaginacion(false);
    } catch (error) {
        document.getElementById('hist-cuerpo').innerHTML = '';
        pintarVacio(error.message, true);
        HerrUI.toast(error.message, 'error');
        deshabilitarPaginacion(false);
    }
}

function pintarEsqueletos() {
    document.getElementById('hist-vacio').hidden = true;
    document.getElementById('hist-cuerpo').innerHTML = Array.from({ length: 6 }, () => `
        <tr><td colspan="7"><div class="herr-skeleton" style="height:34px"></div></td></tr>`).join('');
}

function pintarFilas(items) {
    const cuerpo = document.getElementById('hist-cuerpo');

    if (!items.length) {
        cuerpo.innerHTML = '';
        pintarVacio('No hay movimientos que coincidan con los filtros seleccionados.', false);
        return;
    }

    document.getElementById('hist-vacio').hidden = true;
    cuerpo.innerHTML = items.map((item) => {
        const tipo = HerrUI.tipoMovimiento(item.TIPO);
        const herramienta = item.CODIGO
            ? `<span class="herr-code">${HerrUI.escapar(item.CODIGO)}</span><div class="herr-nombre">${HerrUI.escapar(item.HERRAMIENTA)}</div>`
            : '<span class="herr-muted">Herramienta eliminada</span>';

        const dias = item.DURACION_MANTENIMIENTO_DIAS;
        const duracion = (item.TIPO === 'MANTENIMIENTO' && dias !== null && dias !== undefined)
            ? `<div class="herr-muted mt-1">${dias === 0 ? 'Mismo día' : `${dias} día${dias === 1 ? '' : 's'} en mantenimiento`}</div>`
            : '';
        const semaforo = item.SEMAFORO
            ? `<div class="mt-1.5"><span class="herr-semaforo herr-semaforo--${String(item.SEMAFORO).toLowerCase()}">${
                item.SEMAFORO === 'VERDE' ? 'Buen estado' : item.SEMAFORO === 'AMARILLO' ? 'Requiere atención' : 'Requiere reparación'
            }</span></div>`
            : '';

        return `
            <tr data-id="${item.ID_HERRAMIENTA}" class="is-clickable" title="Ver la ficha de la herramienta">
                <td class="herr-nowrap">${HerrUI.fecha(item.FECHA)}</td>
                <td>${herramienta}</td>
                <td>
                    <span class="herr-badge ${tipo.badge}">${HerrUI.escapar(tipo.texto)}</span>
                    ${duracion}
                    ${semaforo}
                </td>
                <td>
                    ${item.USUARIO ? HerrUI.escapar(item.USUARIO) : '<span class="herr-muted">—</span>'}
                    ${item.NOMINA !== null && item.NOMINA !== undefined ? `<div class="herr-muted">Nómina ${HerrUI.escapar(item.NOMINA)}</div>` : ''}
                </td>
                <td class="herr-nowrap">${item.FECHA_LIMITE ? HerrUI.fecha(item.FECHA_LIMITE) : '—'}</td>
                <td class="max-w-[280px]">${HerrUI.escapar(item.OBSERVACIONES || '—')}</td>
                <td class="herr-muted">${HerrUI.escapar(item.USUARIO_ADMIN || '—')}</td>
            </tr>`;
    }).join('');
}

function pintarVacio(mensaje, esError) {
    const vacio = document.getElementById('hist-vacio');
    vacio.hidden = false;
    vacio.innerHTML = `
        ${HerrUI.icono(esError ? 'alerta' : 'historial', 32)}
        <div class="mt-2 font-bold text-ink">${esError ? 'No se pudo cargar el historial' : 'Sin movimientos'}</div>
        <div class="mt-1">${HerrUI.escapar(mensaje)}</div>`;
}

function pintarPaginacion() {
    document.getElementById('hist-pagina').textContent = `Página ${Historial.pagina} de ${Historial.paginas}`;
    document.getElementById('hist-resumen').textContent =
        `${Historial.total} movimiento${Historial.total === 1 ? '' : 's'} en total`;

    document.getElementById('hist-anterior').disabled = Historial.pagina <= 1;
    document.getElementById('hist-siguiente').disabled = Historial.pagina >= Historial.paginas;
}

function deshabilitarPaginacion(deshabilitada) {
    document.getElementById('hist-anterior').disabled = deshabilitada || Historial.pagina <= 1;
    document.getElementById('hist-siguiente').disabled = deshabilitada || Historial.pagina >= Historial.paginas;
}

async function exportar() {
    const boton = document.getElementById('btn-exportar-historial');
    boton.disabled = true;

    try {
        const datos = await HerrApi.get('historial', {
            ...leerFiltros(),
            pagina: 1,
            por_pagina: 5000,
        });

        if (!datos.items.length) {
            HerrUI.toast('No hay movimientos para exportar.', 'aviso');
            return;
        }

        const filas = [[
            'Fecha', 'Código', 'Herramienta', 'Movimiento', 'Usuario', 'Nómina',
            'Fecha límite', 'Observaciones', 'Registrado por',
        ]];

        datos.items.forEach((item) => {
            filas.push([
                HerrUI.fecha(item.FECHA),
                item.CODIGO || '',
                item.HERRAMIENTA || '',
                HerrUI.tipoMovimiento(item.TIPO).texto,
                item.USUARIO || '',
                item.NOMINA ?? '',
                item.FECHA_LIMITE ? HerrUI.fecha(item.FECHA_LIMITE) : '',
                item.OBSERVACIONES || '',
                item.USUARIO_ADMIN || '',
            ]);
        });

        HerrUI.descargarCsv(`historial_herramientas_${HerrUI.fechaArchivo()}.csv`, filas);
        HerrUI.toast('Historial exportado.');
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    } finally {
        boton.disabled = false;
    }
}
