<?php
//Conexion a la base de datos
define('USER', 'root');
define('PASSWORD', '');
define('HOST', 'localhost:3306');
define('DATABASE', 'sos');
try {
    $connection_sos = new PDO("mysql:host=".HOST.";dbname=".DATABASE, USER, PASSWORD);
} catch (PDOException $e) {
    exit("Error: " . $e->getMessage());
}
?>