<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
<form method="post" action="" name="signup-form">
    <div class="form-element">
        <label>Username</label>
        <input type="text" name="username" pattern="[a-zA-Z0-9]+" required />
    </div>
    <div class="form-element">
        <label>Nombre</label>
        <input type="text" name="nombre" required />
    </div>
    <div class="form-element">
        <label>Password</label>
        <input type="password" name="password" required />
    </div>
    <button type="submit" name="register" value="register">Register</button>
</form>
</body>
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