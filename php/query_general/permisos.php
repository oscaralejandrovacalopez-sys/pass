<?php
/**
 * Capacidades puntuales del SIAM (quién puede qué), sin tabla nueva.
 *
 * El nivel de privilegio (NIVEL_PRIVILEGIO: 1 administrador, 2 encargado,
 * 3 operador) sigue sirviendo para el menú y las clases priv_*, pero hay
 * permisos que no son "de nivel" sino de personas concretas. Aquí se
 * declaran por lista de ID_ADMIN y se preguntan desde PHP.
 *
 * Regla de oro: el permiso se comprueba SIEMPRE en el servidor. Lo que se
 * oculte en el navegador es solo comodidad, nunca seguridad.
 *
 * Para dar acceso a alguien más, agrega su ID_ADMIN a la lista.
 */

function siam_ids_con_capacidad($capacidad)
{
    $listas = array(
        // Ver el buzón completo: leer todos los hilos, responder y cerrar.
        'buzon_admin' => array(31), // Oscar Vaca
    );

    return isset($listas[$capacidad]) ? $listas[$capacidad] : array();
}

function siam_puede($id_admin, $capacidad)
{
    $ids = array_map('intval', siam_ids_con_capacidad($capacidad));
    return in_array((int) $id_admin, $ids, true);
}
