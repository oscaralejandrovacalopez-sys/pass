<!DOCTYPE html>

<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    <link rel="stylesheet" type="text/css" href="../styles/style.css"></link>
    <link rel="stylesheet" href="../styles/bootstrap.min.css">
</head>
<body>
<div class="encabezado">
            <h1 class="card-title">
                <p>
                    <!-- sistema integral de actividades de mantenimiento -->
                    Inicio de sesion de Administrador
                </p>
            </h1>
        </div>
<form method="post" action="" class="form mb-3"  name="signup-form">
    <div class="form-element mb-3">
        <label class="form-label">Username</label>
        <input class="form-control" type="text" name="username" pattern="[a-zA-Z0-9]+" required />
    </div>
    <div class="form-element">
        <label class="form-label">Nombre</label>
        <input type="text" class="form-control" name="nombre" required />
    </div>
    <div class="form-element">
        <label class="form-label">Password</label>
        <input type="password" class="form-control" name="password" required />
    </div>
    <button class="btn" type="submit" name="register" value="register">Register</button>
</form>
</body>
<script src="./js/jquery.js"></script>
<script src="./js/bootstrap.bundle.min.js"></script>
</html>
<?php

// pagina experimental de subir usuarios
include ("conexion.php");

// session_start();
include ("verificar_sesion.php");
if (isset($_POST['register'])) {
    $username = $_POST['username'];
    $nombre = $_POST['nombre'];
    $password = $_POST['password'];
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
        $query = $connection->prepare("INSERT INTO tb_admin(NOMBRE_ADMIN,CONTRASENA_ADMIN,USUARIO_ADMIN) VALUES (:nombre,:password_hash,:username)");
        $query->bindParam("username", $username, PDO::PARAM_STR);
        $query->bindParam("password_hash", $password_hash, PDO::PARAM_STR);
        $query->bindParam("nombre", $nombre, PDO::PARAM_STR);
        $result = $query->execute();
        if ($result) {
            echo '<p class="success">Your registration was successful!</p>';
        } else {
            echo '<p class="error">Something went wrong!</p>';
        }
}

?>