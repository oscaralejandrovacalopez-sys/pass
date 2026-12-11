<?php
include "../query_general/conexion_soc.php";
requireRole([1]);
//iniciar sesion activa
//verificar datos mandados por formulario
$ID_AD = json_decode(file_get_contents('php://input'),true);
if ($ID_AD["ID_ADMIN"]) {
    $nomina = $ID_AD['nomina'];
      $password = $ID_AD['contrasena'];
    //preparar la funcion para llamar la base de datos
  
    $query = $connection_soc->prepare("SELECT * FROM tb_area_siam WHERE N_NOMINA_R=:nomina");
    $query->bindParam("nomina", $nomina, PDO::PARAM_STR);
    $query->execute();
    //obtener el resultado y si no regresar al index
    $id_ad = $query->fetch(PDO::FETCH_ASSOC);
    if (!$id_ad) {
        echo json_encode("");
    } else {
        if($id_ad['INTENTOS']<4){
            $area= $id_ad['ID_AREA'];
            $intentos=$id_ad['INTENTOS']+1;
        // verificar contraseña y si no regresar al index
        if (password_verify($password, $id_ad['PASSWORD_FIRMA'])) {
              $query = $connection_soc->prepare($ID_AD["consulta"]);
                $query->bindParam("area", $area, PDO::PARAM_STR);
                $query->execute();
                $intentos=0;
                $query = $connection_soc->prepare("update tb_area_siam set INTENTOS=$intentos where N_NOMINA_R=:nomina");
                $query->bindParam("nomina", $nomina, PDO::PARAM_STR);
                $query->execute();
                 echo json_encode("Firma registrada");

        } else {
                $query = $connection_soc->prepare("update tb_area_siam set INTENTOS=$intentos where N_NOMINA_R=:nomina");
                $query->bindParam("nomina", $nomina, PDO::PARAM_STR);
                $query->execute();
                 echo json_encode("Contraseña incorrecta");
        }}else{
             echo json_encode("Usuario bloqueado");
        }
    }
}
else{
}
?>