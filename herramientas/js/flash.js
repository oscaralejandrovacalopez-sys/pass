/**
 * Modo flash: prestar y devolver herramientas con un solo asistente.
 *
 * Funciona con:
 *   - Camara del celular (requiere HTTPS o localhost).
 *   - Lector USB / Bluetooth de codigo de barras (se comporta como teclado).
 *   - Captura manual del codigo o de la nomina.
 *
 * Flujo: credencial -> herramientas -> confirmar (1 dia por defecto).
 */
const Flash = {
    usuario: null,
    modo: 'prestar',
    lista: [],
    paso: 1,
    camaraActiva: false,
    stream: null,
    video: null,
    lienzo: null,
    contexto: null,
    bucle: null,
    ultimoCodigo: '',
    ultimaLectura: 0,
    bufferTeclado: '',
    temporizadorTeclado: null,
};

const FLASH_SEGUNDOS_REPETIDO = 2.5;

document.addEventListener('DOMContentLoaded', iniciarFlash);

async function iniciarFlash() {
    try {
        await HerrUI.iniciarSesion();
    } catch {
        return;
    }

    Flash.video = document.getElementById('flash-video');
    Flash.lienzo = document.createElement('canvas');
    Flash.contexto = Flash.lienzo.getContext('2d', { willReadFrequently: true });

    document.querySelectorAll('[data-modo]').forEach((boton) => {
        boton.addEventListener('click', () => cambiarModo(boton.dataset.modo));
    });

    document.getElementById('btn-iniciar').addEventListener('click', () => abrirAsistente());
    document.getElementById('flash-cerrar').addEventListener('click', () => cerrarAsistente());
    document.getElementById('flash-otra').addEventListener('click', () => reiniciarAsistente());
    document.getElementById('flash-continuar').addEventListener('click', () => irAPaso(3));
    document.getElementById('flash-regresar').addEventListener('click', () => irAPaso(2));
    document.getElementById('flash-confirmar').addEventListener('click', confirmar);
    document.getElementById('btn-omitir-persona').addEventListener('click', () => irAPaso(2));
    document.getElementById('btn-identificar-persona').addEventListener('click', () => irAPaso(1));
    document.getElementById('btn-nomina-manual').addEventListener('click', pedirNomina);
    document.getElementById('btn-codigo-manual').addEventListener('click', pedirCodigo);

    document.getElementById('btn-diagnostico').addEventListener('click', mostrarDiagnostico);
    document.getElementById('btn-probar-token').addEventListener('click', probarToken);
    document.getElementById('flash-token').addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter') {
            evento.preventDefault();
            probarToken();
        }
    });

    document.getElementById('btn-buscar-nomina').addEventListener('click', () => {
        const nomina = document.getElementById('flash-nomina').value.trim();

        if (!nomina) {
            HerrUI.toast('Escribe la nómina del empleado.', 'aviso');
            return;
        }

        elegirPorNomina(nomina, document.getElementById('flash-nomina-resultados'));
    });

    document.getElementById('flash-nota').addEventListener('focus', (evento) => evento.target.select());
    document.getElementById('flash-nota').addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter') {
            evento.preventDefault();
            confirmar();
        }
    });

    document.addEventListener('keydown', capturarTeclado);
    revisarEscaneres();
}

/* ------------------------------------------------------------------ */
/* Modo y avisos                                                       */
/* ------------------------------------------------------------------ */

function cambiarModo(modo) {
    Flash.modo = modo === 'devolver' ? 'devolver' : 'prestar';

    document.querySelectorAll('[data-modo]').forEach((boton) => {
        const activo = boton.dataset.modo === Flash.modo;
        boton.classList.toggle('is-active', activo);
        boton.setAttribute('aria-pressed', String(activo));
    });

    const etiqueta = Flash.modo === 'devolver' ? 'Devolver' : 'Prestar';
    document.getElementById('btn-iniciar-texto').textContent = `Iniciar ${etiqueta.toLowerCase()} por escaneo`;
    document.getElementById('flash-panel-titulo').textContent = `Modo flash · ${etiqueta}`;
    document.getElementById('flash-confirmar-texto').textContent = Flash.modo === 'devolver'
        ? 'Registrar devolución'
        : 'Registrar préstamo';
    document.getElementById('flash-nota').value = Flash.modo === 'devolver'
        ? 'Devolucion por escaneo QR'
        : 'Prestamo por escaneo QR';
    document.getElementById('flash-campo-dias').hidden = Flash.modo === 'devolver';
    document.getElementById('btn-omitir-persona').hidden = Flash.modo !== 'devolver';

    if (Flash.paso === 4) {
        cerrarAsistente();
    }

    pintarLista();
}

/** Dice si el navegador puede usar la camara y por que no. */
function estadoCamara() {
    if (!window.isSecureContext) {
        return { disponible: false, motivo: 'inseguro' };
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return { disponible: false, motivo: 'sin-api' };
    }

    return { disponible: true, motivo: '' };
}

function revisarEscaneres() {
    const estado = estadoCamara();
    const pista = document.getElementById('flash-pista');
    const aviso = document.getElementById('flash-aviso');

    if (estado.disponible) {
        const lector = typeof BarcodeDetector === 'function' ? 'BarcodeDetector' : (window.jsQR ? 'jsQR' : '');
        pista.textContent = lector
            ? 'Cámara lista. También funciona con lector USB o Bluetooth.'
            : 'Lector USB o Bluetooth listo. La cámara no está disponible en este navegador.';
        aviso.hidden = true;
        return;
    }

    aviso.hidden = false;

    if (estado.motivo === 'inseguro') {
        aviso.innerHTML = 'La cámara del celular solo funciona con <strong>HTTPS</strong>. ' +
            'En esta dirección (http://) usa el <strong>lector USB/Bluetooth</strong> o captura el código a mano. ' +
            'Pide a IT que habilite HTTPS para escanear con la cámara.';
    } else {
        aviso.textContent = 'Este navegador no puede usar la cámara. Usa el lector USB/Bluetooth o captura el código a mano.';
    }
}

/* ------------------------------------------------------------------ */
/* Asistente                                                           */
/* ------------------------------------------------------------------ */

async function abrirAsistente() {
    Flash.lista = [];
    Flash.usuario = null;
    Flash.paso = 1;

    document.getElementById('flash-wizard').hidden = false;
    document.body.classList.add('modal-abierto');
    pintarPersonaVacia();
    pintarLista();

    // Al devolver no hace falta la persona: se arranca escaneando herramientas.
    irAPaso(Flash.modo === 'devolver' ? 2 : 1);

    const estado = estadoCamara();

    if (!estado.disponible) {
        return;
    }

    // Se muestra antes de pedir permiso: un video oculto no arranca en algunos navegadores.
    document.getElementById('flash-camara').hidden = false;

    const camara = await iniciarCamara();

    if (!camara.ok) {
        document.getElementById('flash-camara').hidden = true;
        document.getElementById('flash-aviso').hidden = false;
        document.getElementById('flash-aviso').textContent =
            camara.motivo === 'permiso'
                ? 'No se pudo abrir la cámara. Revisa el permiso del navegador o usa el lector USB/Bluetooth.'
                : 'La cámara no está disponible. Usa el lector USB/Bluetooth o captura el código.';
        return;
    }

    iniciarLectura();
}

function cerrarAsistente() {
    detenerCamara();
    document.getElementById('flash-wizard').hidden = true;
    document.body.classList.remove('modal-abierto');
}

function reiniciarAsistente() {
    cerrarAsistente();
    abrirAsistente();
}

function irAPaso(paso) {
    Flash.paso = paso;

    document.querySelectorAll('.herr-flash-pane').forEach((pane) => {
        pane.hidden = Number(pane.dataset.paso) !== paso;
    });

    document.querySelectorAll('[data-indicador]').forEach((indicador) => {
        const numero = Number(indicador.dataset.indicador);
        indicador.classList.toggle('is-activo', numero === paso);
        indicador.classList.toggle('is-hecho', numero < paso);
    });

    const esperaPersona = document.getElementById('flash-espera-persona');

    if (paso === 1) {
        esperaPersona.hidden = Boolean(Flash.usuario);
        esperaPersona.textContent = Flash.camaraActiva
            ? 'Esperando el QR de la credencial…'
            : 'Escanea con el lector o captura la nómina.';
    }

    if (paso === 2) {
        document.getElementById('flash-espera-herramienta').textContent = Flash.camaraActiva
            ? 'Esperando el QR de la herramienta…'
            : 'Escanea con el lector o captura el código.';

        const linea = document.getElementById('flash-persona-devolver');
        linea.hidden = Flash.modo !== 'devolver';
        document.getElementById('flash-persona-devolver-texto').textContent = Flash.usuario
            ? Flash.usuario.nombre
            : 'Sin persona asignada';
        document.getElementById('btn-identificar-persona').textContent = Flash.usuario
            ? 'Cambiar persona'
            : 'Identificar persona';
    }

    if (paso === 3) {
        detenerCamara();
        pintarResumen();
        setTimeout(() => document.getElementById('flash-nota').focus(), 250);
    }
}

/* ------------------------------------------------------------------ */
/* Camara                                                              */
/* ------------------------------------------------------------------ */

async function iniciarCamara() {
    try {
        Flash.stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
        });

        Flash.video.srcObject = Flash.stream;

        // No se espera a play(): en algunos navegadores la promesa queda pendiente.
        Flash.video.play().catch(() => {});

        // Espera el primer cuadro (con tope) para poder leer codigos.
        await new Promise((resolver) => {
            if (Flash.video.readyState >= 2) {
                resolver();
                return;
            }

            const terminar = () => {
                Flash.video.removeEventListener('loadeddata', terminar);
                resolver();
            };

            Flash.video.addEventListener('loadeddata', terminar);
            setTimeout(terminar, 2500);
        });

        Flash.camaraActiva = true;

        return { ok: true };
    } catch (error) {
        Flash.camaraActiva = false;
        return { ok: false, motivo: error && error.name === 'NotAllowedError' ? 'permiso' : 'tecnico' };
    }
}

function detenerCamara() {
    clearTimeout(Flash.bucle);
    Flash.bucle = null;
    Flash.camaraActiva = false;

    if (Flash.stream) {
        Flash.stream.getTracks().forEach((pista) => pista.stop());
        Flash.stream = null;
    }

    if (Flash.video) {
        Flash.video.srcObject = null;
    }

    document.getElementById('flash-camara').hidden = true;
}

/** Bucle de lectura: BarcodeDetector si existe, si no jsQR. */
function iniciarLectura() {
    const detector = typeof BarcodeDetector === 'function'
        ? new BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39', 'ean_13'] })
        : null;

    const ciclo = async () => {
        if (!Flash.camaraActiva) {
            return;
        }

        let leido = '';

        try {
            if (Flash.video.readyState >= 2) {
                if (detector) {
                    const codigos = await detector.detect(Flash.video);
                    leido = codigos.length ? (codigos[0].rawValue || '') : '';
                } else if (window.jsQR) {
                    const ancho = Flash.video.videoWidth;
                    const alto = Flash.video.videoHeight;

                    if (ancho && alto) {
                        Flash.lienzo.width = ancho;
                        Flash.lienzo.height = alto;
                        Flash.contexto.drawImage(Flash.video, 0, 0, ancho, alto);
                        const imagen = Flash.contexto.getImageData(0, 0, ancho, alto);
                        const resultado = window.jsQR(imagen.data, ancho, alto, { inversionAttempts: 'dontInvert' });
                        leido = resultado && resultado.data ? resultado.data : '';
                    }
                }
            }
        } catch {
            leido = '';
        }

        if (leido) {
            await procesarLectura(leido);
        }

        Flash.bucle = setTimeout(ciclo, 220);
    };

    ciclo();
}

/* ------------------------------------------------------------------ */
/* Lector USB / Bluetooth (teclado)                                    */
/* ------------------------------------------------------------------ */

function capturarTeclado(evento) {
    const wizard = document.getElementById('flash-wizard');

    if (!wizard || wizard.hidden) {
        return;
    }

    const destino = evento.target;
    const escribiendo = destino && destino.closest && destino.closest('input, textarea, select');

    if (escribiendo) {
        return;
    }

    if (evento.key === 'Enter') {
        const buffer = Flash.bufferTeclado.trim();
        Flash.bufferTeclado = '';

        if (buffer.length >= 4) {
            evento.preventDefault();
            void procesarLectura(buffer);
        }

        return;
    }

    if (evento.key === 'Escape') {
        cerrarAsistente();
        return;
    }

    if (evento.key.length === 1) {
        Flash.bufferTeclado += evento.key;
        clearTimeout(Flash.temporizadorTeclado);
        Flash.temporizadorTeclado = setTimeout(() => {
            Flash.bufferTeclado = '';
        }, 700);
    }
}

/* ------------------------------------------------------------------ */
/* Procesar una lectura                                                */
/* ------------------------------------------------------------------ */

async function procesarLectura(texto) {
    const limpio = String(texto || '').trim();

    if (!limpio) {
        return;
    }

    const ahora = Date.now();

    if (limpio === Flash.ultimoCodigo && ahora - Flash.ultimaLectura < FLASH_SEGUNDOS_REPETIDO * 1000) {
        return;
    }

    Flash.ultimoCodigo = limpio;
    Flash.ultimaLectura = ahora;
    señalar();

    if (Flash.paso === 1) {
        await resolverCredencial(limpio);
        return;
    }

    if (Flash.paso === 2) {
        await agregarPorCodigo(limpio);
    }
}

/* ------------------------------------------------------------------ */
/* Persona                                                             */
/* ------------------------------------------------------------------ */

/** Del QR de la credencial saca el token. */
function extraerToken(texto) {
    const crudo = String(texto || '').trim();

    if (!/^https?:\/\//i.test(crudo)) {
        return crudo;
    }

    try {
        const url = new URL(crudo);

        for (const clave of ['token', 't', 'tk', 'id', 'code', 'codigo', 'q', 'd']) {
            const valor = url.searchParams.get(clave);

            if (valor) {
                return valor;
            }
        }

        const partes = url.pathname.split('/').filter(Boolean);
        return partes.length ? partes[partes.length - 1] : crudo;
    } catch {
        return crudo;
    }
}

async function resolverCredencial(texto) {
    const token = extraerToken(texto);
    const espera = document.getElementById('flash-espera-persona');
    espera.textContent = 'Leyendo credencial…';

    try {
        const respuesta = await HerrApi.get('empleado_token', { token });

        if (respuesta.configurado === false && /^\d{3,10}$/.test(token)) {
            await elegirPorNomina(token, null, true);
            return;
        }

        if (respuesta.configurado === false) {
            espera.textContent = 'Credencial leída.';
            HerrUI.toast(respuesta.mensaje || 'La tabla de credenciales no está disponible.', 'aviso');
            document.getElementById('flash-aviso').hidden = false;
            document.getElementById('flash-aviso').textContent =
                (respuesta.mensaje || 'La tabla de credenciales no está disponible.') + ' Captura la nómina a mano.';
            return;
        }

        if (respuesta.encontrado === false) {
            espera.textContent = 'Esperando el QR de la credencial…';
            HerrUI.toast('Esa credencial no está registrada en el sistema de RH.', 'error');
            return;
        }

        if (respuesta.vigente === false) {
            espera.textContent = 'Esperando el QR de la credencial…';
            HerrUI.toast(respuesta.mensaje || 'La credencial no está vigente.', 'error');
            return;
        }

        if (!respuesta.empleado) {
            espera.textContent = 'Credencial leída.';
            ofrecerAlta(respuesta, token);
            return;
        }

        elegirPersona({
            id: respuesta.empleado.id_usuario,
            nombre: respuesta.empleado.nombre,
            nomina: respuesta.empleado.nomina,
            departamento: respuesta.empleado.departamento,
            puesto: respuesta.empleado.puesto,
        });
    } catch (error) {
        espera.textContent = 'Esperando el QR de la credencial…';
        HerrUI.toast(error.message, 'error');
    }
}

async function elegirPorNomina(nomina, contenedorResultados, automatico = false) {
    try {
        const usuarios = await HerrApi.get('usuarios', { q: nomina });
        const exacto = usuarios.find((usuario) => String(usuario.NOMINA) === String(nomina));

        if (automatico && exacto) {
            elegirPersona({
                id: exacto.ID_USUARIO,
                nombre: exacto.NOMBRE,
                nomina: exacto.NOMINA,
                departamento: exacto.DEPARTAMENTO || '',
                puesto: exacto.PUESTO || '',
            });
            return;
        }

        if (!contenedorResultados) {
            HerrUI.toast('No se encontró esa nómina en SIAM.', 'error');
            return;
        }

        contenedorResultados.hidden = false;

        if (!usuarios.length) {
            contenedorResultados.innerHTML = '<div class="herr-resultado" style="cursor:default">Sin coincidencias. Revisa la nómina o agrega al usuario en SIAM.</div>';
            return;
        }

        contenedorResultados.innerHTML = usuarios.slice(0, 6).map((usuario) => `
            <button type="button" class="herr-resultado"
                    data-usuario-id="${usuario.ID_USUARIO}"
                    data-nombre="${HerrUI.escapar(usuario.NOMBRE)}"
                    data-nomina="${HerrUI.escapar(usuario.NOMINA)}"
                    data-departamento="${HerrUI.escapar(usuario.DEPARTAMENTO || '')}"
                    data-puesto="${HerrUI.escapar(usuario.PUESTO || '')}">
                <span class="herr-avatar herr-avatar--sm">${HerrUI.iniciales(usuario.NOMBRE)}</span>
                <span class="herr-resultado-info">
                    <strong>${HerrUI.escapar(usuario.NOMBRE)}</strong>
                    <span>Nómina ${HerrUI.escapar(usuario.NOMINA)}${usuario.PUESTO ? ' · ' + HerrUI.escapar(usuario.PUESTO) : ''}</span>
                </span>
            </button>`).join('');

        contenedorResultados.querySelectorAll('[data-usuario-id]').forEach((boton) => {
            boton.addEventListener('click', () => {
                elegirPersona({
                    id: Number(boton.dataset.usuarioId),
                    nombre: boton.dataset.nombre,
                    nomina: boton.dataset.nomina,
                    departamento: boton.dataset.departamento,
                    puesto: boton.dataset.puesto,
                });

                contenedorResultados.hidden = true;
            });
        });
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

function pedirNomina() {
    const nomina = (window.prompt('Nómina del empleado:') || '').trim();

    if (!nomina) {
        return;
    }

    elegirPorNomina(nomina, null, true);
}

function elegirPersona(persona) {
    Flash.usuario = persona;

    const contenedor = document.getElementById('flash-persona');
    contenedor.hidden = false;
    contenedor.className = 'herr-flash-persona';
    contenedor.innerHTML = `
        <span class="herr-avatar">${HerrUI.iniciales(persona.nombre)}</span>
        <span class="herr-flash-persona-info">
            <strong>${HerrUI.escapar(persona.nombre)}</strong>
            <span>Nómina ${HerrUI.escapar(persona.nomina)}${persona.departamento ? ' · ' + HerrUI.escapar(persona.departamento) : ''}</span>
        </span>
        <button type="button" class="herr-icon-btn" id="flash-quitar-persona" aria-label="Cambiar de persona">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>`;

    document.getElementById('flash-quitar-persona').addEventListener('click', () => {
        Flash.usuario = null;
        contenedor.hidden = true;
        contenedor.innerHTML = '';
        irAPaso(1);
    });

    document.getElementById('flash-persona-vacia').hidden = true;
    document.getElementById('flash-espera-persona').hidden = true;

    HerrUI.toast(`Persona: ${persona.nombre}`);
    irAPaso(2);
}

function pintarPersonaVacia() {
    document.getElementById('flash-persona').hidden = true;
    document.getElementById('flash-persona').innerHTML = '';
    document.getElementById('flash-persona-vacia').hidden = false;
    document.getElementById('flash-espera-persona').hidden = false;
}

function ofrecerAlta(respuesta, token) {
    const contenedor = document.getElementById('flash-persona');
    const credencial = respuesta.credencial || {};

    document.getElementById('flash-persona-vacia').hidden = true;
    contenedor.hidden = false;
    contenedor.className = 'herr-flash-persona herr-flash-persona--pendiente';
    contenedor.innerHTML = `
        <span class="herr-avatar">${HerrUI.iniciales(String(credencial._NOMBRE || ''))}</span>
        <span class="herr-flash-persona-info">
            <strong>${HerrUI.escapar(credencial._NOMBRE || 'Credencial válida')}</strong>
            <span>Nómina ${HerrUI.escapar(credencial._NOMINA ?? '—')} · ${HerrUI.escapar(respuesta.mensaje || 'No existe en SIAM')}</span>
        </span>
        <button type="button" class="herr-btn herr-btn--soft herr-btn--sm" id="flash-importar">Agregar a SIAM</button>`;

    document.getElementById('flash-importar').addEventListener('click', () => importarEmpleado(token));
}

async function importarEmpleado(token) {
    try {
        const resultado = await HerrApi.post('importar_empleado', { token });

        elegirPersona({
            id: resultado.empleado.id_usuario,
            nombre: resultado.empleado.nombre,
            nomina: resultado.empleado.nomina,
            departamento: resultado.empleado.departamento,
            puesto: resultado.empleado.puesto,
        });

        HerrUI.toast(resultado.creado
            ? `${resultado.empleado.nombre} se dio de alta en SIAM.`
            : 'Esa persona ya estaba dada de alta en SIAM.');
    } catch (error) {
        HerrUI.toast(error.message, 'error');
    }
}

/* ------------------------------------------------------------------ */
/* Herramientas                                                        */
/* ------------------------------------------------------------------ */

function pedirCodigo() {
    const codigo = (window.prompt('Código o CODIGO-QR de la herramienta:') || '').trim();

    if (codigo) {
        void agregarPorCodigo(codigo);
    }
}

async function agregarPorCodigo(codigo) {
    try {
        const herramienta = await HerrApi.get('herramienta_qr', { codigo: String(codigo).trim() });

        if (Flash.lista.some((item) => item.ID_HERRAMIENTA === herramienta.ID_HERRAMIENTA)) {
            señalar('aviso');
            HerrUI.toast(`${herramienta.CODIGO} ya está en la lista.`, 'aviso');
            return;
        }

        if (Flash.modo === 'prestar') {
            if (herramienta.ESTADO !== 'DISPONIBLE') {
                señalar('error');
                HerrUI.toast(`${herramienta.CODIGO} no está disponible (${herramienta.ESTADO}).`, 'error');
                return;
            }
        } else if (herramienta.ESTADO !== 'PRESTADA') {
            señalar('error');
            HerrUI.toast(`${herramienta.CODIGO} no está prestada, no se puede devolver.`, 'error');
            return;
        } else if (Flash.usuario && herramienta.NOMINA_USUARIO && Number(herramienta.NOMINA_USUARIO) !== Number(Flash.usuario.nomina)) {
            señalar('error');
            HerrUI.toast(`${herramienta.CODIGO} la tiene ${herramienta.USUARIO}, no ${Flash.usuario.nombre}.`, 'error');
            return;
        }

        Flash.lista.push(herramienta);
        señalar();
        pintarLista();
    } catch (error) {
        señalar('error');
        HerrUI.toast(error.message, 'error');
    }
}

function pintarLista() {
    const lista = document.getElementById('flash-lista');
    const continuar = document.getElementById('flash-continuar');
    const titulo = document.getElementById('flash-titulo-herramientas');

    titulo.textContent = Flash.modo === 'devolver' ? 'Escanea las herramientas a devolver' : 'Escanea las herramientas';

    if (!Flash.lista.length) {
        lista.innerHTML = '<li class="herr-flash-vacia">Todavía no has escaneado herramientas.</li>';
        continuar.disabled = true;
        return;
    }

    lista.innerHTML = Flash.lista.map((item) => `
        <li class="herr-flash-item">
            <span class="herr-code">${HerrUI.escapar(item.CODIGO)}</span>
            <span class="herr-flash-item-info">
                <strong>${HerrUI.escapar(item.NOMBRE)}</strong>
                <span>${HerrUI.escapar(HerrUI.ubicacionTexto(item))}${item.USUARIO ? ' · ' + HerrUI.escapar(item.USUARIO) : ''}</span>
            </span>
            <button type="button" class="herr-icon-btn" data-quitar="${item.ID_HERRAMIENTA}" aria-label="Quitar ${HerrUI.escapar(item.CODIGO)}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
        </li>`).join('');

    lista.querySelectorAll('[data-quitar]').forEach((boton) => {
        boton.addEventListener('click', () => {
            const id = Number(boton.dataset.quitar);
            Flash.lista = Flash.lista.filter((item) => item.ID_HERRAMIENTA !== id);
            pintarLista();
        });
    });

    continuar.disabled = false;
}

/* ------------------------------------------------------------------ */
/* Confirmar                                                           */
/* ------------------------------------------------------------------ */

function pintarResumen() {
    const resumen = document.getElementById('flash-resumen');
    const persona = Flash.usuario;

    const encabezado = persona
        ? `<div class="herr-flash-resumen-persona">
                <span class="herr-avatar">${HerrUI.iniciales(persona.nombre)}</span>
                <span>
                    <strong>${HerrUI.escapar(persona.nombre)}</strong>
                    <span>Nómina ${HerrUI.escapar(persona.nomina)}</span>
                </span>
           </div>`
        : '<p class="herr-help">Sin persona asignada.</p>';

    const herramientas = Flash.lista.map((item) => `
        <li>
            <span class="herr-code">${HerrUI.escapar(item.CODIGO)}</span>
            <span>${HerrUI.escapar(item.NOMBRE)}</span>
        </li>`).join('');

    resumen.innerHTML = `${encabezado}
        <p class="herr-flash-resumen-titulo">${Flash.lista.length} herramienta${Flash.lista.length === 1 ? '' : 's'} a ${Flash.modo === 'devolver' ? 'devolver' : 'prestar'}:</p>
        <ul class="herr-flash-resumen-lista">${herramientas}</ul>`;
}

async function confirmar() {
    const nota = document.getElementById('flash-nota').value.trim();
    const dias = Number(document.getElementById('flash-dias').value) || 1;
    const boton = document.getElementById('flash-confirmar');

    if (!Flash.lista.length) {
        HerrUI.toast('No hay herramientas escaneadas.', 'aviso');
        return;
    }

    if (Flash.modo === 'prestar' && !Flash.usuario) {
        HerrUI.toast('Escanea primero la credencial de la persona.', 'aviso');
        irAPaso(1);
        return;
    }

    if (nota.length < 5) {
        HerrUI.toast('Escribe una nota de al menos 5 caracteres.', 'aviso');
        document.getElementById('flash-nota').focus();
        return;
    }

    boton.disabled = true;
    let mensaje = '';

    try {
        if (Flash.modo === 'prestar') {
            const resultado = await HerrApi.post('prestar_multiple', {
                id_usuario: Flash.usuario.id,
                ids: Flash.lista.map((item) => item.ID_HERRAMIENTA),
                dias,
                observaciones: nota,
            });

            mensaje = `${resultado.cantidad} herramienta(s) prestadas a ${Flash.usuario.nombre}.`;
        } else {
            let devueltas = 0;

            for (const item of Flash.lista) {
                await HerrApi.post('devolver', {
                    id_herramienta: item.ID_HERRAMIENTA,
                    requiere_mantenimiento: false,
                    observaciones: nota,
                });
                devueltas++;
            }

            mensaje = `${devueltas} herramienta(s) devueltas.`;
        }

        document.getElementById('flash-exito-titulo').textContent =
            Flash.modo === 'devolver' ? 'Devolución registrada' : 'Préstamo registrado';
        document.getElementById('flash-exito-texto').textContent = mensaje;
        irAPaso(4);
        señalar();
    } catch (error) {
        HerrUI.toast(error.message, 'error');
        señalar('error');
    } finally {
        boton.disabled = false;
    }
}

/* ------------------------------------------------------------------ */
/* Aviso sonoro / vibracion                                            */
/* ------------------------------------------------------------------ */

function señalar(tipo = 'ok') {
    if (navigator.vibrate) {
        navigator.vibrate(tipo === 'ok' ? 60 : [40, 60, 40]);
    }

    try {
        const Contexto = window.AudioContext || window.webkitAudioContext;

        if (!Contexto) {
            return;
        }

        Flash.audio = Flash.audio || new Contexto();
        const oscilador = Flash.audio.createOscillator();
        const volumen = Flash.audio.createGain();
        oscilador.type = 'sine';
        oscilador.frequency.value = tipo === 'ok' ? 1180 : 320;
        volumen.gain.value = 0.05;
        oscilador.connect(volumen);
        volumen.connect(Flash.audio.destination);
        oscilador.start();
        oscilador.stop(Flash.audio.currentTime + 0.08);
    } catch {
        /* sin audio: no pasa nada */
    }
}

/* ------------------------------------------------------------------ */
/* Diagnostico                                                         */
/* ------------------------------------------------------------------ */

async function mostrarDiagnostico() {
    const contenedor = document.getElementById('flash-diag');
    contenedor.hidden = false;
    contenedor.innerHTML = '<p>Cargando…</p>';

    try {
        const datos = await HerrApi.get('credencial_estado');

        const estado = datos.disponible
            ? `<p><span class="ok">Conectada</span> · ${datos.total} token(s) registrados</p>`
            : `<p><span class="mal">No disponible</span> · ${HerrUI.escapar(datos.mensaje || '')}</p>`;

        const columnas = (datos.columnas || []).length
            ? `<table><thead><tr><th>Columna</th><th>Tipo</th><th>Detectada como</th></tr></thead><tbody>
                ${datos.columnas.map((columna) => {
                    const mapa = datos.mapa || {};
                    const papel = Object.entries(mapa)
                        .filter(([, valor]) => valor === columna.NOMBRE)
                        .map(([clave]) => clave)
                        .join(', ');

                    return `<tr><td><code>${HerrUI.escapar(columna.NOMBRE)}</code></td>
                        <td>${HerrUI.escapar(columna.TIPO)}</td>
                        <td>${papel ? `<strong>${HerrUI.escapar(papel)}</strong>` : '—'}</td></tr>`;
                }).join('')}
            </tbody></table>`
            : '<p>No se pudieron leer las columnas.</p>';

        const muestra = (datos.muestra || []).length
            ? `<p><strong>Primeros registros (token oculto):</strong></p>
               <table><thead><tr><th>Nómina</th><th>Nombre</th></tr></thead><tbody>
               ${datos.muestra.map((fila) => `<tr>
                    <td>${HerrUI.escapar(fila._NOMINA ?? '—')}</td>
                    <td>${HerrUI.escapar(fila._NOMBRE || '—')}</td>
               </tr>`).join('')}
               </tbody></table>`
            : '';

        contenedor.innerHTML = `
            <h3>Tabla de credenciales</h3>
            <p><code>${HerrUI.escapar(datos.base)}.${HerrUI.escapar(datos.tabla)}</code>
               · conexión: ${HerrUI.escapar(datos.conexion)}
               · usuario: ${HerrUI.escapar(datos.usuario_mysql || '—')}</p>
            ${estado}
            ${columnas}
            ${muestra}`;
    } catch (error) {
        contenedor.innerHTML = `<p class="mal">${HerrUI.escapar(error.message)}</p>`;
    }
}

async function probarToken() {
    const campo = document.getElementById('flash-token');
    const salida = document.getElementById('flash-token-resultado');
    const texto = campo.value.trim();

    salida.hidden = false;

    if (!texto) {
        salida.innerHTML = '<p class="mal">Pega el token o la URL completa del QR.</p>';
        return;
    }

    salida.innerHTML = '<p>Consultando…</p>';

    try {
        const datos = await HerrApi.get('empleado_token', { token: texto });

        if (datos.configurado === false) {
            salida.innerHTML = `<p class="mal">${HerrUI.escapar(datos.mensaje || 'Tabla de credenciales no disponible.')}</p>`;
            return;
        }

        if (datos.encontrado === false) {
            salida.innerHTML = '<p class="mal">El token no existe en la tabla de RH.</p>';
            return;
        }

        if (datos.vigente === false) {
            salida.innerHTML = `<p class="mal">${HerrUI.escapar(datos.mensaje || 'La credencial no es válida.')}</p>`;
            return;
        }

        if (!datos.empleado) {
            salida.innerHTML = `
                <p class="mal">${HerrUI.escapar(datos.mensaje || 'La persona no existe en SIAM.')}</p>
                <button type="button" class="herr-btn herr-btn--soft herr-btn--sm" id="flash-importar-token">Agregar a SIAM</button>`;

            document.getElementById('flash-importar-token').addEventListener('click', () => importarEmpleado(texto));
            return;
        }

        const empleado = datos.empleado;

        salida.innerHTML = `
            <h3>Credencial válida</h3>
            <table><tbody>
                <tr><th>Nombre</th><td>${HerrUI.escapar(empleado.nombre)}</td></tr>
                <tr><th>Nómina</th><td>${HerrUI.escapar(empleado.nomina)}</td></tr>
                <tr><th>Departamento</th><td>${HerrUI.escapar(empleado.departamento || '—')}</td></tr>
                <tr><th>Puesto</th><td>${HerrUI.escapar(empleado.puesto || '—')}</td></tr>
                <tr><th>Usuario en SIAM</th><td>${empleado.id_usuario ? 'ID ' + empleado.id_usuario : 'no existe'}</td></tr>
            </tbody></table>`;
    } catch (error) {
        salida.innerHTML = `<p class="mal">${HerrUI.escapar(error.message)}</p>`;
    }
}
