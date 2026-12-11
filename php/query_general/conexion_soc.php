<?php
//Conexion a la base de datos
define('USER', 'root');
define('PASSWORD', '');
define('HOST', 'localhost:3306');
define('DATABASE', 'soc');
try {
    $connection_soc = new PDO("mysql:host=".HOST.";dbname=".DATABASE, USER, PASSWORD);
} catch (PDOException $e) {
    exit("Error: " . $e->getMessage());
}

function requireRole($rolesPermitidos) {
  
    if(!in_array($_SESSION['privilegios'], $rolesPermitidos)) {
        header("Location: ../");
        exit();
    }
}
?>