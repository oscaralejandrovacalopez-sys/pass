<?php
include('conexion.php');
session_start();
if (isset($_POST['iniciar_sesion'])) {
    $username = $_POST['username'];
    $password = $_POST['password'];
    $query = $connection->prepare("SELECT * FROM tb_admin WHERE USUARIO_ADMIN=:username");
    $query->bindParam("username", $username, PDO::PARAM_STR);
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
    if (!$result) {
        echo "<script>
           alert('Usuario no registrado');
                    window.location='../index.html'
                  </script>";
                die();
        

    } else {
        if (password_verify($password, $result['CONTRASENA_ADMIN'])) {
            $_SESSION['user_id'] = $result['ID_ADMIN'];
            echo "<script>
            alert('Contraseña incorrecta');
                     window.location='../index.html'
                   </script>";
              
        } else {
            $_SESSION['user_id'] = $result['ID_ADMIN'];
            header('Location: ../info_materiales.html');
         
        }
    }
}
else{
}
?>