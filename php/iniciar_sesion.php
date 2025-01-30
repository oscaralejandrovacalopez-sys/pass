<?php
include('conexion.php');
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
    $result = $query->fetch(PDO::FETCH_ASSOC);
    if (!$result) {
        echo "<script>
           alert('Usuario no registrado');
                    window.location='../index.html'
                  </script>";
                die();
        

    } else {
        // verificar contraseña y si no regresar al index
        if (password_verify($password, $result['CONTRASENA_ADMIN'])) {
            $_SESSION['user_id'] = $result['ID_ADMIN'];
            echo "<script>
            alert('Contraseña incorrecta');
                     window.location='../index.html'
                   </script>";
              
        } else {
            // pagina principal
            $_SESSION['user_id'] = $result['ID_ADMIN'];
            header('Location: ../info_materiales.html');
         
        }
    }
}
else{
}
?>