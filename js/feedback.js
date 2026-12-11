/**
 * Buzón de feedback del SIAM — componente autónomo
 * ------------------------------------------------------------------
 * Se cae a sí mismo en cualquier página: crea el botón flotante (abajo a
 * la derecha) y el panel tipo chat. No depende de jQuery ni de Bootstrap.
 * Habla con php/feedback/api.php y usa el diseño de SIAM Herramientas
 * (navy #1f4675, esquinas rectas, Eurostar, micro-labels).
 *
 * Instalación:  <script src="./js/feedback.js"></script>
 */
(function () {
    'use strict';

    if (window.__SFB_CARGADO__) { return; }
    window.__SFB_CARGADO__ = true;

    var API = new URL('../php/feedback/api.php', document.currentScript ? document.currentScript.src : location.href).href;

    var estado = {
        abierto: false,
        cargando: false,
        esAdmin: false,
        alcance: 'mios',
        alcanceIniciado: false,
        mensajes: [],
        totales: { nuevo: 0, leido: 0, respondido: 0, cerrado: 0 },
        yo: null,
        desdeVisto: localStorage.getItem('sfb_desde') || ''
    };

    var TIPOS = {
        comentario: 'Comentario',
        mejora: 'Mejora',
        error: 'Error',
        idea: 'Idea'
    };

    /* ============================================================ estilos */
    function inyectarEstilos() {
        if (document.getElementById('sfb-estilos')) { return; }
        var fuente = '';
        try {
            fuente = '@font-face{font-family:"Eurostar";src:url("' +
                new URL('herramientas/fonts/Eurostar-Regular.ttf', location.href).href +
                '") format("truetype");font-display:swap}';
        } catch (error) { fuente = ''; }
        var css = [
            '#sfb-raiz{--sfb-navy:#1f4675;--sfb-navy-dark:#17395f;--sfb-ink:#1c2430;--sfb-soft:#5f6b7a;--sfb-line:#dce3eb;--sfb-pale:#eaf1fa;--sfb-pale2:#eef3f9;--sfb-blue:#3b82d9;--sfb-green:#1e7d45;--sfb-green-pale:#eaf6ef;--sfb-amber:#a85b00;--sfb-amber-pale:#fff3e0;--sfb-red:#c62828;--sfb-red-pale:#fcecec;font-family:Eurostar,"Segoe UI",system-ui,sans-serif}',
            '#sfb-raiz *{box-sizing:border-box}',

            /* botón flotante */
            '.sfb-fab{position:fixed;right:26px;bottom:26px;z-index:8900;width:58px;height:58px;border:0;border-radius:0;background:var(--sfb-navy);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(23,57,95,.35);transition:background .18s ease,transform .18s ease}',
            '.sfb-fab:hover{background:var(--sfb-navy-dark);transform:translateY(-2px)}',
            '.sfb-fab:focus-visible{outline:3px solid var(--sfb-blue);outline-offset:3px}',
            '.sfb-fab svg{width:26px;height:26px;display:block}',
            '.sfb-fab-badge{position:absolute;top:-7px;right:-7px;min-width:22px;height:22px;padding:0 6px;display:none;align-items:center;justify-content:center;background:var(--sfb-red);color:#fff;font-size:11px;font-weight:700;letter-spacing:.02em;border:2px solid #fff}',
            '.sfb-fab-badge.visible{display:flex;animation:sfbPop .25s ease both}',
            '@keyframes sfbPop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}',

            /* panel */
            '.sfb-panel{position:fixed;right:26px;bottom:96px;z-index:8901;width:390px;max-width:calc(100vw - 32px);max-height:min(640px,calc(100vh - 130px));display:flex;flex-direction:column;background:#fff;border:1px solid var(--sfb-line);box-shadow:0 24px 60px rgba(23,57,95,.28);opacity:0;transform:translateY(14px) scale(.985);pointer-events:none;transition:opacity .18s ease,transform .18s ease}',
            '.sfb-panel.abierto{opacity:1;transform:none;pointer-events:auto}',

            /* cabecera */
            '.sfb-cab{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;background:var(--sfb-navy);color:#fff}',
            '.sfb-cab-izq{display:flex;align-items:center;gap:10px;min-width:0}',
            '.sfb-punto{width:8px;height:8px;flex:0 0 8px;background:#57d68b;animation:sfbPulse 2.2s ease-in-out infinite}',
            '@keyframes sfbPulse{0%,100%{opacity:1}50%{opacity:.35}}',
            '.sfb-cab strong{display:block;font-size:14px;font-weight:700;letter-spacing:.02em;line-height:1.2}',
            '.sfb-cab small{display:block;font-size:10.5px;letter-spacing:.11em;text-transform:uppercase;color:#b9cde6;margin-top:2px}',
            '.sfb-cerrar{width:30px;height:30px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:19px;line-height:1;cursor:pointer;transition:background .15s ease}',
            '.sfb-cerrar:hover{background:rgba(255,255,255,.24)}',

            /* filtros */
            '.sfb-filtros{display:none;gap:1px;background:var(--sfb-line);padding:0;border-bottom:1px solid var(--sfb-line)}',
            '.sfb-filtros.visible{display:flex}',
            '.sfb-filtros button{flex:1;border:0;background:#fff;color:var(--sfb-soft);padding:9px 8px;font:inherit;font-size:11px;letter-spacing:.09em;text-transform:uppercase;cursor:pointer;transition:background .15s ease,color .15s ease}',
            '.sfb-filtros button:hover{background:var(--sfb-pale2)}',
            '.sfb-filtros button.activo{background:var(--sfb-pale);color:var(--sfb-navy);font-weight:700;box-shadow:inset 0 -2px 0 var(--sfb-navy)}',

            /* lista */
            '.sfb-lista{flex:1;overflow-y:auto;padding:14px 14px 6px;background:#f7f9fc;scrollbar-width:thin;min-height:120px}',
            '.sfb-vacio{padding:34px 18px;text-align:center;color:var(--sfb-soft);font-size:12.5px;line-height:1.55}',
            '.sfb-vacio strong{display:block;color:var(--sfb-navy);font-size:13px;letter-spacing:.04em;margin-bottom:6px}',
            '.sfb-hilo{background:#fff;border:1px solid var(--sfb-line);margin-bottom:12px;animation:sfbSube .22s ease both}',
            '@keyframes sfbSube{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
            '.sfb-msg{display:flex;gap:9px;padding:11px 12px 9px}',
            '.sfb-msg + .sfb-msg{border-top:1px dashed var(--sfb-line);background:var(--sfb-pale2)}',
            '.sfb-avatar{flex:0 0 28px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:var(--sfb-navy);color:#fff;font-size:10.5px;font-weight:700;letter-spacing:.03em}',
            '.sfb-msg.sfb-respuesta .sfb-avatar{background:var(--sfb-blue)}',
            '.sfb-cuerpo{min-width:0;flex:1}',
            '.sfb-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--sfb-soft);margin-bottom:3px}',
            '.sfb-meta strong{color:var(--sfb-ink);font-size:11.5px}',
            '.sfb-rol{font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:1px 5px;background:var(--sfb-pale);color:var(--sfb-navy)}',
            '.sfb-tipo{font-size:9px;letter-spacing:.09em;text-transform:uppercase;padding:1px 5px;border:1px solid var(--sfb-line);color:var(--sfb-soft)}',
            '.sfb-tipo.t-mejora{border-color:#bcd6f0;color:#1565c0;background:#f0f6fd}',
            '.sfb-tipo.t-error{border-color:#f3c2c2;color:var(--sfb-red);background:var(--sfb-red-pale)}',
            '.sfb-tipo.t-idea{border-color:#f2dcb8;color:var(--sfb-amber);background:var(--sfb-amber-pale)}',
            '.sfb-fecha{margin-left:auto;font-size:10px;color:#8a97a6;white-space:nowrap}',
            '.sfb-texto{margin:0;font-size:12.5px;line-height:1.55;color:var(--sfb-ink);white-space:pre-wrap;word-break:break-word}',
            '.sfb-pagina{margin-top:5px;font-size:9.5px;letter-spacing:.05em;color:#8a97a6}',
            '.sfb-pagina::before{content:"\\25B8  ";color:var(--sfb-blue)}',

            /* pie del hilo */
            '.sfb-hilo-pie{display:flex;align-items:center;gap:6px;padding:6px 10px;border-top:1px solid var(--sfb-line);background:#fbfcfe}',
            '.sfb-chip-estado{font-size:8.5px;letter-spacing:.1em;text-transform:uppercase;padding:2px 6px;background:var(--sfb-pale2);color:var(--sfb-soft)}',
            '.sfb-chip-estado.e-nuevo{background:#e6f0fd;color:#1565c0}',
            '.sfb-chip-estado.e-respondido{background:var(--sfb-green-pale);color:var(--sfb-green)}',
            '.sfb-chip-estado.e-cerrado{background:#e9edf2;color:#5f6b7a;text-decoration:line-through}',
            '.sfb-hilo-pie button{margin-left:auto;border:0;background:none;font:inherit;font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:var(--sfb-navy);cursor:pointer;padding:5px 6px}',
            '.sfb-hilo-pie button:hover{background:var(--sfb-pale)}',
            '.sfb-hilo-pie button.sfb-cerrar-hilo{color:var(--sfb-soft)}',
            '.sfb-hilo-pie button:disabled{opacity:.45;cursor:default}',
            '.sfb-reply{display:none;padding:8px 10px;border-top:1px solid var(--sfb-line);background:var(--sfb-pale2)}',
            '.sfb-reply.abierto{display:flex;gap:6px}',
            '.sfb-reply input{flex:1;min-width:0;border:1px solid var(--sfb-line);padding:7px 9px;font:inherit;font-size:12px;background:#fff}',
            '.sfb-reply input:focus{outline:none;border-color:var(--sfb-blue)}',
            '.sfb-reply button{border:0;background:var(--sfb-navy);color:#fff;font:inherit;font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding:0 12px;cursor:pointer}',
            '.sfb-reply button:hover{background:var(--sfb-navy-dark)}',

            /* compositor */
            '.sfb-form{border-top:1px solid var(--sfb-line);padding:10px 12px 12px;background:#fff}',
            '.sfb-tipos{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px}',
            '.sfb-tipos button{border:1px solid var(--sfb-line);background:#fff;color:var(--sfb-soft);font:inherit;font-size:10px;letter-spacing:.07em;text-transform:uppercase;padding:4px 9px;cursor:pointer;transition:all .14s ease}',
            '.sfb-tipos button:hover{border-color:var(--sfb-blue);color:var(--sfb-blue)}',
            '.sfb-tipos button.activo{background:var(--sfb-navy);border-color:var(--sfb-navy);color:#fff}',
            '.sfb-form textarea{width:100%;min-height:62px;max-height:150px;resize:vertical;border:1px solid var(--sfb-line);padding:9px 10px;font:inherit;font-size:12.5px;line-height:1.5;color:var(--sfb-ink);background:#fff}',
            '.sfb-form textarea:focus{outline:none;border-color:var(--sfb-blue);box-shadow:0 0 0 3px rgba(59,130,217,.12)}',
            '.sfb-pie{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:7px}',
            '.sfb-contador{font-size:10px;color:#8a97a6;letter-spacing:.05em}',
            '.sfb-contador.peligro{color:var(--sfb-red)}',
            '.sfb-enviar{border:0;background:var(--sfb-navy);color:#fff;font:inherit;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:9px 18px;cursor:pointer;transition:background .15s ease}',
            '.sfb-enviar:hover{background:var(--sfb-navy-dark)}',
            '.sfb-enviar:disabled{opacity:.5;cursor:default}',
            '.sfb-aviso{margin:0 0 7px;font-size:11px;line-height:1.4;color:var(--sfb-red);background:var(--sfb-red-pale);padding:5px 8px;display:none}',
            '.sfb-aviso.visible{display:block}',

            /* móvil */
            '@media (max-width:640px){',
            '.sfb-fab{right:16px;bottom:16px;width:52px;height:52px}',
            '.sfb-panel{right:8px;left:8px;bottom:78px;width:auto;max-height:calc(100vh - 100px)}',
            '}',
            '@media (prefers-reduced-motion:reduce){',
            '.sfb-fab,.sfb-panel,.sfb-hilo,.sfb-fab-badge{transition:none;animation:none}',
            '}'
        ].join('\n');
        var estilo = document.createElement('style');
        estilo.id = 'sfb-estilos';
        estilo.textContent = fuente + css;
        document.head.appendChild(estilo);
    }

    /* ============================================================= helpers */
    function esc(texto) {
        return String(texto == null ? '' : texto)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function iniciales(nombre) {
        var partes = String(nombre || '?').trim().split(/\s+/);
        if (partes.length === 1) { return partes[0].slice(0, 2).toUpperCase(); }
        return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }

    function fechaCorta(valor) {
        if (!valor) { return ''; }
        var texto = valor.replace(' ', 'T');
        var fecha = new Date(texto);
        if (isNaN(fecha.getTime())) { return valor.slice(0, 16); }
        var ahora = new Date();
        var mismosDias = fecha.toDateString() === ahora.toDateString();
        var ayer = new Date(ahora.getTime() - 86400000).toDateString() === fecha.toDateString();
        function hhmm(f) {
            return String(f.getHours()).padStart(2, '0') + ':' + String(f.getMinutes()).padStart(2, '0');
        }
        if (mismosDias) { return 'hoy ' + hhmm(fecha); }
        if (ayer) { return 'ayer ' + hhmm(fecha); }
        var meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
        return fecha.getDate() + ' ' + meses[fecha.getMonth()] + ' ' + hhmm(fecha);
    }

    /* ================================================================= DOM */
    inyectarEstilos();

    var raiz = document.createElement('div');
    raiz.id = 'sfb-raiz';
    raiz.innerHTML = [
        '<button class="sfb-fab" type="button" aria-label="Abrir buzón de mejoras" aria-expanded="false" title="Buzón de mejoras">',
        '  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
        '    <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 9 9 0 0 1-3.2-.6L4 21l1.7-5.1a8.4 8.4 0 0 1-1.2-4.4A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z"/>',
        '    <circle cx="8.6" cy="11.5" r=".9" fill="currentColor" stroke="none"/>',
        '    <circle cx="12.5" cy="11.5" r=".9" fill="currentColor" stroke="none"/>',
        '    <circle cx="16.4" cy="11.5" r=".9" fill="currentColor" stroke="none"/>',
        '  </svg>',
        '  <span class="sfb-fab-badge" aria-hidden="true">0</span>',
        '</button>',
        '<section class="sfb-panel" role="dialog" aria-label="Buzón de mejoras del SIAM" aria-hidden="true">',
        '  <header class="sfb-cab">',
        '    <div class="sfb-cab-izq">',
        '      <span class="sfb-punto" aria-hidden="true"></span>',
        '      <div><strong>Buzón de mejoras</strong><small>SIAM &middot; comentarios y mejoras</small></div>',
        '    </div>',
        '    <button class="sfb-cerrar" type="button" aria-label="Cerrar buzón">&times;</button>',
        '  </header>',
        '  <div class="sfb-filtros" role="tablist">',
        '    <button type="button" data-alcance="mios" class="activo" role="tab">Mis comentarios</button>',
        '    <button type="button" data-alcance="todos" role="tab">Todos</button>',
        '  </div>',
        '  <div class="sfb-lista" aria-live="polite"></div>',
        '  <form class="sfb-form" novalidate>',
        '    <div class="sfb-aviso" role="alert"></div>',
        '    <div class="sfb-tipos" role="group" aria-label="Tipo de comentario">',
        '      <button type="button" data-tipo="comentario" class="activo">Comentario</button>',
        '      <button type="button" data-tipo="mejora">Mejora</button>',
        '      <button type="button" data-tipo="error">Error</button>',
        '      <button type="button" data-tipo="idea">Idea</button>',
        '    </div>',
        '    <textarea maxlength="1200" placeholder="¿Qué mejorarías del SIAM? Cuéntanos qué pasó y en qué pantalla…" aria-label="Nuevo comentario"></textarea>',
        '    <div class="sfb-pie">',
        '      <span class="sfb-contador">0/1200</span>',
        '      <button type="submit" class="sfb-enviar">Enviar</button>',
        '    </div>',
        '  </form>',
        '</section>'
    ].join('\n');
    document.body.appendChild(raiz);

    var fab = raiz.querySelector('.sfb-fab');
    var badge = raiz.querySelector('.sfb-fab-badge');
    var panel = raiz.querySelector('.sfb-panel');
    var lista = raiz.querySelector('.sfb-lista');
    var filtros = raiz.querySelector('.sfb-filtros');
    var form = raiz.querySelector('.sfb-form');
    var textarea = form.querySelector('textarea');
    var contador = form.querySelector('.sfb-contador');
    var aviso = form.querySelector('.sfb-aviso');
    var enviarBtn = form.querySelector('.sfb-enviar');
    var tipoActivo = 'comentario';

    /* ============================================================== estado */
    function pintarBadge(numero) {
        var n = Number(numero) || 0;
        if (n > 0) {
            badge.textContent = n > 99 ? '99+' : String(n);
            badge.classList.add('visible');
        } else {
            badge.classList.remove('visible');
        }
    }

    function mostrarAviso(texto) {
        aviso.textContent = texto || '';
        aviso.classList.toggle('visible', !!texto);
    }

    function marcarTab() {
        Array.prototype.forEach.call(filtros.querySelectorAll('button[data-alcance]'), function (boton) {
            boton.classList.toggle('activo', boton.getAttribute('data-alcance') === estado.alcance);
        });
    }

    function abrir() {
        estado.abierto = true;
        panel.classList.add('abierto');
        panel.setAttribute('aria-hidden', 'false');
        fab.setAttribute('aria-expanded', 'true');
        pintarBadge(0);
        estado.desdeVisto = new Date().toISOString().slice(0, 19).replace('T', ' ');
        localStorage.setItem('sfb_desde', estado.desdeVisto);
        cargar();
        setTimeout(function () { textarea.focus(); }, 180);
    }

    function cerrar() {
        estado.abierto = false;
        panel.classList.remove('abierto');
        panel.setAttribute('aria-hidden', 'true');
        fab.setAttribute('aria-expanded', 'false');
    }

    /* ============================================================== render */
    function render() {
        var mensajes = estado.mensajes || [];
        if (!mensajes.length) {
            lista.innerHTML = '<div class="sfb-vacio"><strong>El buzón está vacío</strong>' +
                'Escribe la primera mejora, error o idea. Lo que pongas aquí lo revisamos para mejorar el SIAM.</div>';
            return;
        }

        var raices = mensajes.filter(function (m) { return m.ID_PADRE === null; });
        var respuestas = {};
        mensajes.forEach(function (m) {
            if (m.ID_PADRE !== null) {
                (respuestas[m.ID_PADRE] = respuestas[m.ID_PADRE] || []).push(m);
            }
        });

        var html = '';
        raices.forEach(function (m) {
            var estadoClase = 'e-' + esc(m.ESTADO || 'nuevo');
            html += '<article class="sfb-hilo" data-id="' + m.ID_FEEDBACK + '">';
            html += bloqueMensaje(m, false, estado.esAdmin);
            (respuestas[m.ID_FEEDBACK] || []).forEach(function (r) {
                html += bloqueMensaje(r, true, estado.esAdmin);
            });
            html += '<div class="sfb-hilo-pie">';
            html += '<span class="sfb-chip-estado ' + estadoClase + '">' + esc(m.ESTADO) + '</span>' +
                '<span class="sfb-chip-estado">' + ((respuestas[m.ID_FEEDBACK] || []).length) + ' resp.</span>';
            html += '<button type="button" class="sfb-abrir-reply">Responder</button>';
            if (estado.esAdmin && m.ESTADO !== 'cerrado') {
                html += '<button type="button" class="sfb-cerrar-hilo">Cerrar</button>';
            }
            html += '</div>';
            html += '<div class="sfb-reply"><input type="text" maxlength="1200" placeholder="Escribe una respuesta…" aria-label="Respuesta"><button type="button">Enviar</button></div>';
            html += '</article>';
        });
        lista.innerHTML = html;
    }

    function bloqueMensaje(m, esRespuesta, esAdmin) {
        var claseRol = m.ROL_AUTOR === 'ADMINISTRADOR' ? 'ADMIN' : (m.ROL_AUTOR === 'ENCARGADO' ? 'ENCARGADO' : 'OPERADOR');
        var html = '<div class="sfb-msg' + (esRespuesta ? ' sfb-respuesta' : '') + '">';
        html += '<span class="sfb-avatar" aria-hidden="true">' + esc(iniciales(m.AUTOR)) + '</span>';
        html += '<div class="sfb-cuerpo">';
        html += '<div class="sfb-meta"><strong>' + esc(m.AUTOR) + '</strong>';
        if (esAdmin) { html += '<span class="sfb-rol">' + esc(claseRol) + '</span>'; }
        html += '<span class="sfb-tipo t-' + esc(m.TIPO) + '">' + esc(TIPOS[m.TIPO] || m.TIPO) + '</span>';
        html += '<time class="sfb-fecha">' + esc(fechaCorta(m.FECHA)) + '</time></div>';
        html += '<p class="sfb-texto">' + esc(m.MENSAJE) + '</p>';
        if (m.PAGINA) { html += '<div class="sfb-pagina">' + esc(m.PAGINA) + '</div>'; }
        html += '</div></div>';
        return html;
    }

    /* ============================================================== cargar */
    function cargar(silencioso) {
        if (estado.cargando) { return; }
        estado.cargando = true;
        if (!silencioso && estado.abierto) {
            lista.innerHTML = '<div class="sfb-vacio">Cargando…</div>';
        }
        var parametros = new URLSearchParams({ accion: 'listar', alcance: estado.alcance });
        if (estado.desdeVisto) { parametros.set('desde', estado.desdeVisto); }

        fetch(API + '?' + parametros.toString(), { credentials: 'same-origin' })
            .then(function (respuesta) {
                return respuesta.json().catch(function () { return {}; }).then(function (datos) {
                    if (!respuesta.ok) { throw new Error(datos.error || ('HTTP ' + respuesta.status)); }
                    return datos;
                });
            })
            .then(function (datos) {
                estado.cargando = false;
                if (!datos.ok) { throw new Error(datos.error || 'respuesta_invalida'); }
                estado.esAdmin = !!datos.es_admin;
                estado.yo = datos.yo;
                estado.mensajes = datos.mensajes || [];
                estado.totales = datos.totales || estado.totales;
                estado.desdeVisto = datos.servertime || estado.desdeVisto;
                localStorage.setItem('sfb_desde', estado.desdeVisto);
                pintarBadge(estado.abierto ? 0 : datos.nuevos);
                filtros.classList.toggle('visible', estado.esAdmin);
                if (estado.esAdmin && !estado.alcanceIniciado) {
                    // Un administrador entra directo a «Todos»: es su bandeja.
                    estado.alcanceIniciado = true;
                    if (estado.alcance !== 'todos') {
                        estado.alcance = 'todos';
                        marcarTab();
                        cargar(true);
                        return;
                    }
                }
                if (estado.abierto) { render(); }
            })
            .catch(function (error) {
                estado.cargando = false;
                if (estado.abierto) {
                    lista.innerHTML = '<div class="sfb-vacio"><strong>No se pudo cargar</strong>' +
                        esc(error.message || 'Error de conexión') + '<br>Sesión: ' +
                        (error.message === 'sin_sesion' ? 'inicia sesión de nuevo' : 'revisa la conexión') + '.</div>';
                }
            });
    }

    /* ============================================================== enviar */
    function enviar(datos, alTerminar) {
        fetch(API, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        })
            .then(function (respuesta) {
                return respuesta.json().catch(function () { return {}; }).then(function (cuerpo) {
                    if (!respuesta.ok || !cuerpo.ok) {
                        var error = cuerpo.error || ('HTTP ' + respuesta.status);
                        throw new Error(error);
                    }
                    return cuerpo;
                });
            })
            .then(function (cuerpo) {
                if (alTerminar) { alTerminar(cuerpo); }
            })
            .catch(function (error) {
                var conocido = MENSAJES_ERROR[error.message];
                mostrarAviso(conocido || ('No se pudo enviar: ' + (error.message || 'error desconocido')));
            });
    }

    var MENSAJES_ERROR = {
        mensaje_corto: 'Escribe al menos unas palabras.',
        sin_sesion: 'Tu sesión expiró: vuelve a iniciar sesión.',
        sin_permiso: 'No tienes permiso para esa acción.',
        hilo_no_existe: 'Ese comentario ya no existe.',
        error_bd: 'Error al guardar en la base de datos.'
    };

    /* ============================================================= eventos */
    fab.addEventListener('click', function () {
        if (estado.abierto) { cerrar(); } else { abrir(); }
    });

    raiz.querySelector('.sfb-cerrar').addEventListener('click', cerrar);

    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape' && estado.abierto) { cerrar(); }
    });

    document.addEventListener('mousedown', function (evento) {
        if (!estado.abierto) { return; }
        if (raiz.contains(evento.target)) { return; }
        cerrar();
    });

    filtros.addEventListener('click', function (evento) {
        var boton = evento.target.closest('button[data-alcance]');
        if (!boton) { return; }
        estado.alcance = boton.getAttribute('data-alcance');
        Array.prototype.forEach.call(filtros.querySelectorAll('button'), function (b) {
            b.classList.toggle('activo', b === boton);
        });
        cargar();
    });

    form.addEventListener('click', function (evento) {
        var boton = evento.target.closest('button[data-tipo]');
        if (!boton) { return; }
        tipoActivo = boton.getAttribute('data-tipo');
        Array.prototype.forEach.call(form.querySelectorAll('button[data-tipo]'), function (b) {
            b.classList.toggle('activo', b === boton);
        });
    });

    textarea.addEventListener('input', function () {
        var largo = textarea.value.length;
        contador.textContent = largo + '/1200';
        contador.classList.toggle('peligro', largo > 1100);
        if (largo) { mostrarAviso(''); }
    });

    textarea.addEventListener('keydown', function (evento) {
        if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) {
            evento.preventDefault();
            form.dispatchEvent(new Event('submit', { cancelable: true }));
        }
    });

    form.addEventListener('submit', function (evento) {
        evento.preventDefault();
        var texto = textarea.value.trim();
        if (texto.length < 3) { mostrarAviso(MENSAJES_ERROR.mensaje_corto); textarea.focus(); return; }

        enviarBtn.disabled = true;
        mostrarAviso('');
        enviar({
            accion: 'crear',
            mensaje: texto,
            tipo: tipoActivo,
            pagina: (location.pathname.split('/').pop() || 'menu_principal').replace(/\.(html?|php)$/i, '')
        }, function () {
            enviarBtn.disabled = false;
            textarea.value = '';
            contador.textContent = '0/1200';
            cargar(false);
        });
        setTimeout(function () { enviarBtn.disabled = false; }, 4000);
    });

    lista.addEventListener('click', function (evento) {
        var hilo = evento.target.closest('.sfb-hilo');
        if (!hilo) { return; }
        var id = Number(hilo.getAttribute('data-id'));

        if (evento.target.classList.contains('sfb-abrir-reply')) {
            var caja = hilo.querySelector('.sfb-reply');
            var estaAbierta = caja.classList.toggle('abierto');
            if (estaAbierta) { caja.querySelector('input').focus(); }
            return;
        }
        if (evento.target.classList.contains('sfb-cerrar-hilo')) {
            if (!window.confirm('¿Cerrar este comentario? Se marcará como resuelto.')) { return; }
            enviar({ accion: 'estado', id: id, estado: 'cerrado' }, function () { cargar(false); });
            return;
        }
        if (evento.target.closest('.sfb-reply')) {
            var boton = evento.target.closest('.sfb-reply button');
            if (!boton) { return; }
            var entrada = hilo.querySelector('.sfb-reply input');
            var texto = entrada.value.trim();
            if (texto.length < 2) { entrada.focus(); return; }
            boton.disabled = true;
            enviar({ accion: 'responder', id_padre: id, mensaje: texto }, function () {
                boton.disabled = false;
                entrada.value = '';
                cargar(false);
            });
            setTimeout(function () { boton.disabled = false; }, 4000);
        }
    });

    /* ============================================================ arranque */
    var arranque = function () {
        cargar(true);
        setInterval(function () {
            if (estado.abierto) {
                cargar(true);
            } else if (!document.hidden) {
                cargar(true);
            }
        }, 30000);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', arranque);
    } else {
        arranque();
    }
})();
