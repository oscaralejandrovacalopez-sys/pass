<?php
include "../query_general/fecha.php";
//iniciar sesion activa
// session_start();
//verificar datos mandados por formulario
if (isset($_POST['iniciar_sesion'])) {
    $username = $_POST['username'];
    $password = $_POST['password'];
    //preparar la funcion para llamar la base de datos
    $query = $connection->prepare("SELECT * FROM tb_admin WHERE USUARIO_ADMIN=:username");
    $query->bindParam("username", $username, PDO::PARAM_STR);
    $query->execute();
    //obtener el resultado y si no regresar al index
    $id_ad = $query->fetch(PDO::FETCH_ASSOC);
    if (isset($_SERVER['HTTP_REFERER'])) {
    $referer = $_SERVER['HTTP_REFERER'];
    } else {
        echo "<script>
           alert('Usuario no registrado');
            window.location='../../index.html'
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
        if (password_verify($password, $id_ad['CONTRASENA_ADMIN'])) {
            $_SESSION['fecha_id']=$result['ID_MES'];
            $_SESSION['user_id'] = $id_ad['ID_ADMIN'];
            $_SESSION['almacen'] = $id_ad['ALMACENES_VISTA'];
            $_SESSION['privilegios'] = $id_ad['NIVEL_PRIVILEGIO'];
            header('Location: ../../menu_principal.html');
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