"use strict";
/**
 * Reportes de uso: por usuario, por departamento y por herramienta.
 * Solo lectura; se apoya en la accion `reportes` de la API.
 *
 * Fuente en TypeScript: se compila a herramientas/js/reportes.js con
 * `npm run build:ts`. Edita aqui, no el .js generado.
 */
const Reportes = {
    dias: 90,
    tab: 'usuarios',
    q: '',
    datos: null,
};
const PRIMERA_COLUMNA = {
    usuarios: 'Usuario',
    departamentos: 'Departamento',
    herramientas: 'Herramienta',
};
document.addEventListener('DOMContentLoaded', () => {
    void iniciarReportes();
});
async function iniciarReportes() {
    const selectorDias = document.getElementById('rep-dias');
    selectorDias.addEventListener('change', () => {
        Reportes.dias = Number(selectorDias.value) || 90;
        void cargarReportes();
    });
    const buscador = document.getElementById('rep-q');
    const alBuscar = HerrUI.debounce((valor) => {
        Reportes.q = valor.trim().toLowerCase();
        pintarTabla();
    }, 200);
    buscador.addEventListener('input', () => alBuscar(buscador.value));
    document.getElementById('btn-limpiar-reporte')?.addEventListener('click', () => {
        Reportes.q = '';
        buscador.value = '';
        Reportes.dias = 90;
        selectorDias.value = '90';
        void cargarReportes();
    });
    document.querySelectorAll('[data-tab]').forEach((boton) => {
        boton.addEventListener('click', () => {
            Reportes.tab = (boton.dataset.tab || 'usuarios');
            document.querySelectorAll('[data-tab]').forEach((otro) => {
                const activo = otro === boton;
                otro.classList.toggle('is-active', activo);
                otro.setAttribute('aria-selected', String(activo));
            });
            pintarTabla();
        });
    });
    document.getElementById('btn-exportar-reporte')?.addEventListener('click', exportar);
    try {
        await HerrUI.iniciarSesion();
    }
    catch {
        return;
    }
    void cargarReportes();
}
async function cargarReportes() {
    const error = document.getElementById('rep-error');
    error.hidden = true;
    try {
        const datos = await HerrApi.get('reportes', { dias: Reportes.dias });
        Reportes.datos = datos;
        document.getElementById('rep-rango').textContent = `Desde ${datos.desde}`;
        HerrUI.animarNumero(document.getElementById('rep-prestamos'), datos.resumen.prestamos);
        HerrUI.animarNumero(document.getElementById('rep-activos'), datos.resumen.activos);
        HerrUI.animarNumero(document.getElementById('rep-retrasos'), datos.resumen.retrasos);
        document.getElementById('rep-dias-promedio').textContent = String(datos.resumen.dias_promedio);
        document.getElementById('rep-resumen').textContent =
            `${datos.resumen.cumplimiento}% de los préstamos se devolvieron a tiempo`;
        pintarTabla();
    }
    catch (fallo) {
        error.hidden = false;
        error.textContent = fallo.message;
    }
}
function filasFiltradas() {
    if (!Reportes.datos) {
        return [];
    }
    const lista = Reportes.datos[Reportes.tab] || [];
    if (!Reportes.q) {
        return lista;
    }
    return lista.filter((fila) => [fila.NOMBRE, fila.EXTRA, fila.DEPARTAMENTO]
        .some((valor) => String(valor ?? '').toLowerCase().includes(Reportes.q)));
}
function pintarTabla() {
    const encabezado = document.getElementById('rep-encabezado');
    const cuerpo = document.getElementById('rep-cuerpo');
    const filas = filasFiltradas();
    encabezado.innerHTML = `<tr>
        <th>${PRIMERA_COLUMNA[Reportes.tab]}</th>
        <th>Préstamos</th>
        <th>Activos</th>
        <th>Devueltos</th>
        <th>Retrasos</th>
        <th>Días promedio</th>
    </tr>`;
    if (!filas.length) {
        cuerpo.innerHTML = '<tr><td colspan="6" class="herr-tabla-vacia">Sin datos en este periodo.</td></tr>';
        return;
    }
    cuerpo.innerHTML = filas.map((fila) => {
        const extra = fila.DEPARTAMENTO && Reportes.tab === 'usuarios' ? fila.DEPARTAMENTO : fila.EXTRA;
        return `<tr>
            <td>
                <strong>${HerrUI.escapar(fila.NOMBRE)}</strong>
                ${extra ? `<span class="herr-muted"> · ${HerrUI.escapar(extra)}</span>` : ''}
            </td>
            <td>${fila.PRESTAMOS}</td>
            <td>${fila.ACTIVOS}</td>
            <td>${fila.DEVUELTOS}</td>
            <td>${fila.RETRASOS > 0 ? `<span class="herr-dias herr-dias--bad">${fila.RETRASOS}</span>` : '0'}</td>
            <td>${fila.DIAS_PROMEDIO}</td>
        </tr>`;
    }).join('');
}
function exportar() {
    const filas = filasFiltradas();
    if (!filas.length) {
        HerrUI.toast('No hay datos que exportar.', 'aviso');
        return;
    }
    HerrUI.descargarCsv(`reporte_${Reportes.tab}_${HerrUI.fechaArchivo()}.csv`, [
        [PRIMERA_COLUMNA[Reportes.tab], 'Detalle', 'Prestamos', 'Activos', 'Devueltos', 'Retrasos', 'Dias promedio'],
        ...filas.map((fila) => [
            fila.NOMBRE,
            Reportes.tab === 'usuarios' ? (fila.DEPARTAMENTO || '') : fila.EXTRA,
            fila.PRESTAMOS,
            fila.ACTIVOS,
            fila.DEVUELTOS,
            fila.RETRASOS,
            fila.DIAS_PROMEDIO,
        ]),
    ]);
    HerrUI.toast('Reporte exportado.');
}
