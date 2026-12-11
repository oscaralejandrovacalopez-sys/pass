<?php
include "conexion.php";
requireRole(rolesPermitidos: [1]);
echo json_encode(true);
?>