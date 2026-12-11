/**
 * Etiquetas con codigo QR para las herramientas.
 * Usa qrious.js que ya viene con SIAM (../js/qrious.js); sin internet.
 */
const Etiquetas = {
    herramientas: [],
    q: '',
    almacen: '',
    conQr: true,
};

document.addEventListener('DOMContentLoaded', iniciarEtiquetas);

async function iniciarEtiquetas() {
    try {
        await HerrUI.iniciarSesion();
    } catch {
        return;
    }

    document.getElementById('btn-imprimir').addEventListener('click', () => window.print());

    document.getElementById('etiquetas-q').addEventListener('input', HerrUI.debounce((evento) => {
        Etiquetas.q = evento.target.value.trim().toLowerCase();
        pintarEtiquetas();
    }, 250));

    document.getElementById('etiquetas-almacen').addEventListener('change', (evento) => {
        Etiquetas.almacen = evento.target.value;
        pintarEtiquetas();
    });

    document.getElementById('btn-qr').addEventListener('click', (evento) => {
        Etiquetas.conQr = !Etiquetas.conQr;
        evento.currentTarget.classList.toggle('is-active', Etiquetas.conQr);
        evento.currentTarget.setAttribute('aria-pressed', String(Etiquetas.conQr));
        evento.currentTarget.textContent = Etiquetas.conQr ? 'Mostrar QR' : 'Ocultar QR';
        pintarEtiquetas();
    });

    if (typeof QRious === 'undefined') {
        const aviso = document.getElementById('etiquetas-aviso');
        aviso.hidden = false;
        aviso.textContent = 'No se encontró ../js/qrious.js en SIAM. Las etiquetas se muestran solo con el código de texto.';
        Etiquetas.conQr = false;
    }

    try {
        const lista = await HerrApi.get('herramientas', { q: '' });
        Etiquetas.herramientas = lista.items;
        pintarOpcionesAlmacen();
        pintarEtiquetas();
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

function pintarOpcionesAlmacen() {
    const selector = document.getElementById('etiquetas-almacen');
    const almacenes = [...new Set(Etiquetas.herramientas.map((item) => item.UBICACION).filter(Boolean))].sort();

    selector.innerHTML = '<option value="">Todos los almacenes</option>' +
        almacenes.map((nombre) => `<option value="${HerrUI.escapar(nombre)}">${HerrUI.escapar(nombre)}</option>`).join('');
}

function pintarEtiquetas() {
    const contenedor = document.getElementById('etiquetas-lista');
    const vacio = document.getElementById('etiquetas-vacio');
    const contador = document.getElementById('etiquetas-contador');

    const lista = Etiquetas.herramientas
        .filter((item) => !Etiquetas.almacen || item.UBICACION === Etiquetas.almacen)
        .filter((item) => !Etiquetas.q || [
            item.CODIGO, item.NOMBRE, item.UBICACION, item.UBICACION_ESTANTE, item.CODIGO_QR, item.CATEGORIA,
        ].some((valor) => String(valor ?? '').toLowerCase().includes(Etiquetas.q)));

    contador.innerHTML = `<strong>${lista.length}</strong> etiqueta${lista.length === 1 ? '' : 's'}`;

    if (!lista.length) {
        contenedor.innerHTML = '';
        vacio.hidden = false;
        vacio.innerHTML = `${HerrUI.icono('box', 32)}<strong>Sin herramientas</strong><span>No hay herramientas que coincidan con la búsqueda.</span>`;
        return;
    }

    vacio.hidden = true;
    contenedor.innerHTML = lista.map((item, indice) => `
        <article class="herr-etiqueta">
            ${Etiquetas.conQr ? `<canvas id="qr-${indice}" width="220" height="220" aria-label="Código QR de ${HerrUI.escapar(item.CODIGO)}"></canvas>` : ''}
            <strong>${HerrUI.escapar(item.NOMBRE)}</strong>
            <span>${HerrUI.escapar(item.CODIGO_QR || item.CODIGO)}</span>
            ${item.UBICACION ? `<span class="herr-etiqueta-almacen">${HerrUI.escapar(item.UBICACION)}</span>` : ''}
            ${item.UBICACION_ESTANTE ? `<span class="herr-etiqueta-estante herr-mono">${HerrUI.escapar(item.UBICACION_ESTANTE)}</span>` : ''}
        </article>`).join('');

    if (!Etiquetas.conQr || typeof QRious === 'undefined') {
        return;
    }

    lista.forEach((item, indice) => {
        const lienzo = document.getElementById(`qr-${indice}`);

        if (!lienzo) {
            return;
        }

        new QRious({
            element: lienzo,
            value: item.CODIGO_QR || item.CODIGO,
            size: 220,
            level: 'M',
            background: '#ffffff',
            foreground: '#12233A',
        });
    });
}
