<?php
//Destruir la sesion activa
include "../query_general/privilegios_almacen.php";
$_SESSION = array();

// Si se usa una cookie de sesión, se elimina
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params["path"],
        $params["domain"],
        $params["secure"],
        $params["httponly"]
    );
}

// Finalmente, destruir la sesión
session_destroy();
if($result["ALMACEN"]=="MANTENIMIENTO"){
    header("Location: ../");
    exit;

}elseif($result["ALMACEN"]=="LOGISTICA"){
    header("Location: ../../SCAL.html");
    exit;
}else{
    header("Location: ../");
    exit;
}


?>