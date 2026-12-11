/* ============================================================================
   SIAM · Buzón de mejoras (vista de administración)
   ----------------------------------------------------------------------------
   Página: feedback_admin.html
   API   : ../php/feedback/api.php  (mismo endpoint que el chat flotante)

   • Solo las personas con la capacidad buzon_admin (lista en
     php/query_general/permisos.php) pueden entrar; cualquier otra regresa al
     menú principal.
   • La capacidad se comprueba contra el servidor, nunca con un dato del cliente.
   ============================================================================ */
(function () {
    "use strict";

    var API = new URL("../php/feedback/api.php", document.currentScript ? document.currentScript.src : location.href).href;
    var RESUMEN = new URL("../query_general/sesion_resumen.php", API).href;

    var MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    var TIPOS = { comentario: "Comentario", mejora: "Mejora", error: "Error", idea: "Idea" };
    var ESTADOS = { nuevo: "Nuevo", leido: "Leído", respondido: "Respondido", cerrado: "Cerrado" };

    var raiz = document.getElementById("fa_raiz");
    var lista = document.getElementById("fa_lista");
    var cajaError = document.getElementById("fa_error");
    var pestanas = document.getElementById("fa_pestanas");
    var selectorTipo = document.getElementById("fa_tipo");
    var botonRecargar = document.getElementById("fa_recargar");

    var datos = null;          // última respuesta del API
    var estadoFiltro = "todos"; // pestaña activa
    var tipoFiltro = "";        // filtro por tipo
    var cargando = false;

    /* ---------------------------------------------------------------- utilidades */
    function solicitar(url, opciones) {
        return fetch(url, Object.assign({ credentials: "same-origin" }, opciones || {}))
            .then(function (respuesta) {
                return respuesta.json().catch(function () { return {}; }).then(function (cuerpo) {
                    cuerpo._estado_http = respuesta.status;
                    return cuerpo;
                });
            });
    }

    function el(etiqueta, clase, texto) {
        var nodo = document.createElement(etiqueta);
        if (clase) nodo.className = clase;
        if (texto !== undefined && texto !== null) nodo.textContent = String(texto);
        return nodo;
    }

    function inicial(nombre) {
        var limpio = String(nombre || "?").replace(/[^\p{L}\p{N} ]/gu, " ").trim();
        var parte = limpio.split(/\s+/);
        var letra = (parte[0] || "?")[0] || "?";
        if (parte.length > 1 && parte[1]) letra += parte[1][0];
        return letra.toUpperCase();
    }

    function fechaCorta(iso) {
        var fecha = new Date(String(iso || "").replace(" ", "T"));
        if (isNaN(fecha.getTime())) return String(iso || "");
        var hoy = new Date();
        var hora = ("0" + fecha.getHours()).slice(-2) + ":" + ("0" + fecha.getMinutes()).slice(-2);
        if (fecha.toDateString() === hoy.toDateString()) return "hoy " + hora;
        return fecha.getDate() + " " + MESES[fecha.getMonth()] + " · " + hora;
    }

    function mostrarError(texto) {
        if (!texto) { cajaError.style.display = "none"; return; }
        cajaError.textContent = texto;
        cajaError.style.display = "block";
    }

    /* -------------------------------------------------------------------- carga */
    function cargar(compacto) {
        if (cargando) return;
        cargando = true;
        botonRecargar.disabled = true;
        if (!compacto) {
            lista.innerHTML = "";
            lista.appendChild(el("div", "fa-vacio", "Cargando…"));
        }

        solicitar(API + "?accion=listar&alcance=todos&desde=1970-01-01%2000:00:00")
            .then(function (respuesta) {
                if (respuesta._estado_http === 401) {
                    mostrarError("Tu sesión expiró. Vuelve a iniciar sesión en SIAM.");
                    lista.innerHTML = "";
                    return;
                }
                if (respuesta._estado_http === 403 || respuesta.buzon_admin !== true) {
                    location.replace("menu_principal.html");
                    return;
                }
                if (!respuesta.ok) {
                    mostrarError(respuesta.error || "No se pudo cargar el buzón.");
                    lista.innerHTML = "";
                    return;
                }
                datos = respuesta;
                // Ya los vio: apaga el aviso rojo del chat flotante.
                try {
                    if (respuesta.servertime) localStorage.setItem("sfb_desde", respuesta.servertime);
                } catch (error) { /* sin localStorage la página funciona igual */ }

                mostrarError("");
                raiz.hidden = false;
                pintar();
            })
            .catch(function () {
                mostrarError("No hay conexión con el servidor. Revisa la red e inténtalo de nuevo.");
                lista.innerHTML = "";
            })
            .then(function () {
                cargando = false;
                botonRecargar.disabled = false;
            });
    }

    /* ------------------------------------------------------------------ pintado */
    function mensajesDelPanel() {
        var todos = (datos && datos.mensajes) || [];
        return todos.filter(function (mensaje) {
            if (estadoFiltro !== "todos" && mensaje.ESTADO !== estadoFiltro) return false;
            if (tipoFiltro && mensaje.TIPO !== tipoFiltro) return false;
            return true;
        });
    }

    function pintar() {
        var todos = (datos && datos.mensajes) || [];
        var raices = todos.filter(function (m) { return !m.ID_PADRE; });
        var hijos = todos.filter(function (m) { return !!m.ID_PADRE; });

        // Contadores
        var totales = { total: raices.length, nuevo: 0, respondido: 0, cerrado: 0 };
        raices.forEach(function (m) {
            if (m.ESTADO === "nuevo" || m.ESTADO === "leido") totales.nuevo++;
            else if (m.ESTADO === "respondido") totales.respondido++;
            else if (m.ESTADO === "cerrado") totales.cerrado++;
        });
        Object.keys(totales).forEach(function (clave) {
            var nodo = document.querySelector('[data-stat="' + clave + '"]');
            if (nodo) nodo.textContent = totales[clave];
        });
        Array.prototype.forEach.call(document.querySelectorAll("[data-ct]"), function (nodo) {
            var clave = nodo.getAttribute("data-ct");
            nodo.textContent = clave === "todos" ? totales.total : (totales[clave] || 0);
        });

        // Filtro
        var visibles = mensajesDelPanel().filter(function (m) { return !m.ID_PADRE; });
        lista.innerHTML = "";

        if (!visibles.length) {
            var vacio = el("div", "fa-vacio");
            vacio.appendChild(el("strong", null, estadoFiltro === "todos" && !tipoFiltro ? "Todavía no hay mensajes" : "Sin resultados con este filtro"));
            vacio.appendChild(el("span", null, estadoFiltro === "todos" && !tipoFiltro
                ? "Cuando alguien use el buzón del sistema, sus mensajes aparecerán aquí."
                : "Prueba con otra pestaña o cambia el tipo de mensaje."));
            lista.appendChild(vacio);
            return;
        }

        visibles.forEach(function (mensaje) {
            lista.appendChild(tarjeta(mensaje, hijos.filter(function (hijo) { return hijo.ID_PADRE === mensaje.ID_FEEDBACK; })));
        });
    }

    function tarjeta(mensaje, respuestas) {
        var tarjeta = el("article", "fa-tarjeta");

        /* --- cabecera --- */
        var cabecera = el("div", "fa-tarjeta-cabecera");
        cabecera.appendChild(el("div", "fa-avatar", inicial(mensaje.AUTOR)));
        cabecera.appendChild(el("span", "fa-autor", mensaje.AUTOR || "—"));

        var chipRol = el("span", "fa-chip rol", mensaje.ROL_AUTOR || "usuario");
        chipRol.setAttribute("data-nivel", mensaje.NIVEL_AUTOR);
        cabecera.appendChild(chipRol);
        cabecera.appendChild(el("span", "fa-chip tipo-" + (mensaje.TIPO || "comentario"), TIPOS[mensaje.TIPO] || "Comentario"));
        cabecera.appendChild(el("span", "fa-sep"));
        cabecera.appendChild(el("span", "fa-chip estado-" + (mensaje.ESTADO || "nuevo"), ESTADOS[mensaje.ESTADO] || "Nuevo"));
        cabecera.appendChild(el("span", "fa-fecha", fechaCorta(mensaje.FECHA)));
        tarjeta.appendChild(cabecera);

        /* --- cuerpo --- */
        var cuerpo = el("div", "fa-tarjeta-cuerpo");
        cuerpo.appendChild(el("div", "fa-mensaje", mensaje.MENSAJE));
        if (mensaje.PAGINA) {
            var origen = el("div", "fa-origen", "Desde ");
            origen.appendChild(el("code", null, mensaje.PAGINA));
            if (mensaje.ORIGEN) origen.appendChild(document.createTextNode(" · " + mensaje.ORIGEN));
            cuerpo.appendChild(origen);
        }

        /* --- respuestas --- */
        if (respuestas.length) {
            var hilo = el("div", "fa-respuestas");
            respuestas.forEach(function (respuesta) {
                var fila = el("div", "fa-respuesta");
                var cab = el("div", "fa-r-cab");
                cab.appendChild(el("span", "fa-r-autor", (respuesta.AUTOR || "—") + (respuesta.NIVEL_AUTOR <= 2 ? " (admin)" : "")));
                cab.appendChild(el("span", "fa-fecha", fechaCorta(respuesta.FECHA)));
                fila.appendChild(cab);
                fila.appendChild(el("div", "fa-r-txt", respuesta.MENSAJE));
                hilo.appendChild(fila);
            });
            cuerpo.appendChild(hilo);
        }

        /* --- acciones --- */
        var acciones = el("div", "fa-acciones");
        var caja = document.createElement("textarea");
        caja.className = "fa-respuesta-caja";
        caja.maxLength = 1200;
        caja.placeholder = "Responder a " + (mensaje.AUTOR || "este usuario") + "…";
        caja.setAttribute("data-caja", mensaje.ID_FEEDBACK);

        var enviar = el("button", "fa-boton", "Responder");
        enviar.type = "button";
        enviar.setAttribute("data-responder", mensaje.ID_FEEDBACK);

        var cerrar = el("button", "fa-boton secundario", mensaje.ESTADO === "cerrado" ? "Reabrir" : "Cerrar");
        cerrar.type = "button";
        cerrar.setAttribute("data-estado", mensaje.ID_FEEDBACK);
        cerrar.setAttribute("data-nuevo-estado", mensaje.ESTADO === "cerrado" ? "nuevo" : "cerrado");

        acciones.appendChild(caja);
        acciones.appendChild(enviar);
        acciones.appendChild(cerrar);
        cuerpo.appendChild(acciones);

        tarjeta.appendChild(cuerpo);
        return tarjeta;
    }

    /* ----------------------------------------------------------------- acciones */
    function responder(id, boton) {
        var caja = document.querySelector('[data-caja="' + id + '"]');
        var texto = caja ? caja.value.trim() : "";
        if (!texto) {
            if (caja) caja.focus();
            return;
        }
        boton.disabled = true;
        boton.textContent = "Enviando…";

        solicitar(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accion: "responder", id_padre: Number(id), mensaje: texto })
        }).then(function (respuesta) {
            if (respuesta.ok) {
                cargar(true);
            } else {
                mostrarError(respuesta.error || "No se pudo enviar la respuesta.");
                boton.disabled = false;
                boton.textContent = "Responder";
            }
        }).catch(function () {
            mostrarError("No hay conexión con el servidor.");
            boton.disabled = false;
            boton.textContent = "Responder";
        });
    }

    function cambiarEstado(id, nuevoEstado, boton) {
        boton.disabled = true;
        solicitar(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accion: "estado", id: Number(id), estado: nuevoEstado })
        }).then(function (respuesta) {
            if (respuesta.ok) {
                cargar(true);
            } else {
                mostrarError(respuesta.error || "No se pudo cambiar el estado.");
                boton.disabled = false;
            }
        }).catch(function () {
            mostrarError("No hay conexión con el servidor.");
            boton.disabled = false;
        });
    }

    /* ------------------------------------------------------------------ eventos */
    pestanas.addEventListener("click", function (evento) {
        var boton = evento.target.closest("[data-estado]");
        if (!boton) return;
        estadoFiltro = boton.getAttribute("data-estado");
        Array.prototype.forEach.call(pestanas.querySelectorAll(".fa-pestana"), function (nodo) {
            nodo.classList.toggle("activa", nodo === boton);
        });
        pintar();
    });

    selectorTipo.addEventListener("change", function () {
        tipoFiltro = selectorTipo.value;
        pintar();
    });

    botonRecargar.addEventListener("click", function () { cargar(false); });

    lista.addEventListener("click", function (evento) {
        var responderBoton = evento.target.closest("[data-responder]");
        if (responderBoton) { responder(responderBoton.getAttribute("data-responder"), responderBoton); return; }

        var estadoBoton = evento.target.closest("[data-nuevo-estado]");
        if (estadoBoton) { cambiarEstado(estadoBoton.getAttribute("data-estado"), estadoBoton.getAttribute("data-nuevo-estado"), estadoBoton); }
    });

    /* -------------------------------------------------------------------- inicio */
    solicitar(RESUMEN)
        .then(function (respuesta) {
            if (respuesta._estado_http === 401 || !respuesta.nivel) {
                mostrarError("Tu sesión expiró. Vuelve a iniciar sesión en SIAM.");
                return;
            }
            if (respuesta.buzon_admin !== true) {
                location.replace("menu_principal.html");
                return;
            }
            raiz.hidden = false;
            cargar(false);
        })
        .catch(function () {
            // Si el resumen falla, el propio API del buzón vuelve a comprobar la sesión.
            raiz.hidden = false;
            cargar(false);
        });
})();
