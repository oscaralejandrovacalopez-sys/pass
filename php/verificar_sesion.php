<?php
//si hay sesion regresa el id y si no, redirecciona al index
session_start();
// echo '<pre>'; print_r($_SESSION); echo '</pre>';
if (!isset($_SESSION['user_id'])) {
    header('location: ../');
    // echo './';
}else{
    echo json_encode($_SESSION['user_id']);
}


?>
