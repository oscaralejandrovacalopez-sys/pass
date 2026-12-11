<?php
include "../query_general/fecha.php";
//iniciar sesion activa
// session_start();
//verificar datos mandados por formulario
if (isset($_POST['iniciar_sesion'])) {
    $username = $_POST['username'];
    $password = $_POST['password'];
    //preparar la funcion para llamar la base de datos
    $query = $connection->prepare("SELECT * FROM tb_usuario WHERE PUESTO=:username AND ACTIVO=1");
    $query->bindParam("username", $username, PDO::PARAM_STR);
    $query->execute();
    //obtener el resultado y si no regresar al index
    $id_ad = $query->fetch(PDO::FETCH_ASSOC);
    if (isset($_SERVER['HTTP_REFERER'])) {
    $referer = $_SERVER['HTTP_REFERER'];
    } else {
        echo "<script>
           alert('Usuario no registrado');
            window.location='../../preventivos/index.html'
            </script>";
    }
    if (!$id_ad) {
        echo "<script>
           alert('Usuario no registrado');
            window.location='$referer'
            </script>";
            die();
    } else {
        // verificar contraseña y si no regresar al index
        // $dos=$id_ad['N_NOMINA'];
        if ($password = $id_ad['N_NOMINA']) {
            $_SESSION['fecha_id']=$result['ID_MES'];
            $_SESSION['id_nomina'] = $id_ad['ID_USUARIO'];
            // $_SESSION['almacen'] = $id_ad['ALMACENES_VISTA'];
            // $_SESSION['privilegios'] = $id_ad['NIVEL_PRIVILEGIO'];
            header('Location: ../../preventivos/preventivos_principal.html');
            // echo json_encode($_SESSION);
            // echo json_encode($_SESSION);
        } else {
            echo "<script>
            alert('Contraseña incorrecta');
                     window.location='$referer'
                   </script>";
        }
    }
}
else{
}
?>