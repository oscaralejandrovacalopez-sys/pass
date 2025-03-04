<?php
//Conexion a la base de datos
define('USER', 'root');
define('PASSWORD', '');
define('HOST', 'localhost:3307');
define('DATABASE', 'bd_refacciones');
try {
    $connection = new PDO("mysql:host=".HOST.";dbname=".DATABASE, USER, PASSWORD);
} catch (PDOException $e) {
    exit("Error: " . $e->getMessage());
}
?>