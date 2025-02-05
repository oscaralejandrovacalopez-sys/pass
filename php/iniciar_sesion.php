<?php
include "fecha.php";
//iniciar sesion activa
session_start();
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
    if (!$id_ad) {
        echo "<script>
           alert('Usuario no registrado');
                    window.location='../index.html'
                  </script>";
                die();
        

    } else {
        // verificar contraseña y si no regresar al index
        if (password_verify($password, $id_ad['CONTRASENA_ADMIN'])) {
            $_SESSION['fecha_id']=$result['ID_MES'];
            $_SESSION['user_id'] = $id_ad['ID_ADMIN'];
            echo $password, $id_ad['CONTRASENA_ADMIN'];
            header('Location: ../info_materiales.html');
           
              
        } else {
            // pagina principal
            // $_SESSION['user_id'] = $id_ad['ID_ADMIN'];
            echo "<script>
            alert('Contraseña incorrecta');
                     window.location='../index.html'
                   </script>";
           
         
        }
    }
}
else{
}
?>