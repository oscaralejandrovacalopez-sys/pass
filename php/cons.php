<?php
// //Conexion a la base de datos
// define('USER', 'root');
// define('PASSWORD', '');
// define('HOST', 'localhost');
define('DATABASES', 'bd_prueba');
try {
    $conns = new PDO("mysql:host=".HOST.";dbname=".DATABASES, USER, PASSWORD);
} catch (PDOException $e) {
    exit("Error: " . $e->getMessage());
}
?>