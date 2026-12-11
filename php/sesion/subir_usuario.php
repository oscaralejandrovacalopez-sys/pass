<?php
include ("../query_general/conexion.php");

$rolesPermitidos=[1];
  if(!in_array($_SESSION['privilegios'], $rolesPermitidos)) {

        header("Location: ../");
        exit();
    }
?> 
<!DOCTYPE html>

<html lang="es">
<head>
     <link rel="icon" href="../../images/icon.webp">
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SIAM</title>
    <script> 
fetch("verificar_sesion.php").then(data=>{
    if (data.redirected){
       //inicio
        window.location.assign(data.url)
    }
    else
    {   
        
    }
    })
    function Menu_principal(){
    window.location.assign("../../menu_principal.html");
 }
 function salir_ventana(){
location.assign("../../php/sesion/salir_sesion.php");
}
</script>
     <link rel="stylesheet" type="text/css" href="../../styles/style_principal.css"></link>
    <link rel="stylesheet" type="text/css" href="../../styles/style.css"></link>
   <link rel="stylesheet" href="../../styles/bootstrap_5_3_7/bootstrap.min.css">
</head>
<body style="margin:4vh 10vw; font-size: large;">
  <menu-personalizado></menu-personalizado>
    <div class="contenedor_titulo" style="margin-top: 50px;">
            <div class="form_titulo"><!-- sistema integral de actividades de mantenimiento -->
                <h5 class="display-5">Inicio de sesion de Administrador</h5>
                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-person-bounding-box tamaño_img_icon" viewBox="0 0 16 16">
                                            <path d="M1.5 1a.5.5 0 0 0-.5.5v3a.5.5 0 0 1-1 0v-3A1.5 1.5 0 0 1 1.5 0h3a.5.5 0 0 1 0 1zM11 .5a.5.5 0 0 1 .5-.5h3A1.5 1.5 0 0 1 16 1.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 1-.5-.5M.5 11a.5.5 0 0 1 .5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 1 0 1h-3A1.5 1.5 0 0 1 0 14.5v-3a.5.5 0 0 1 .5-.5m15 0a.5.5 0 0 1 .5.5v3a1.5 1.5 0 0 1-1.5 1.5h-3a.5.5 0 0 1 0-1h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 1 .5-.5"/>
                                            <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm8-9a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                                        </svg>
            </div>
            
        </div>
<form method="post" action="" class="form mb-50"  name="signup-form">
    <div class="form-element mb-3">
        <label class="form-label">Nombre de usuario</label>
        <input class="form-control" type="text" name="username" pattern="[a-zA-Z0-9]+" required />
    </div>
    <div class="form-element">
        <label class="form-label">Nombre y apellido</label>
        <input type="text" class="form-control" name="nombre" required />
    </div>
    <div class="form-element">
        <label class="form-label">Contraseña</label>
        <input type="password" class="form-control" name="password" required />
    </div>
    <button class="btn btn-default" id="actualizar_almacen" style="background-color: var(--second-color); margin-left: 22%;
    margin-top: 40px;
    height:50px;
    width: 50%; margin-bottom: 10px;" type="submit" name="register" value="register">Register</button>
</form>
</body>
<div class="container" style="margin-top: 20px;">
    <footer class="align-items-center py-3 my-4 border-top">
        <p class="text-center text-muted">
            Pass Automotive Mexico S.A de C.V @2025
        </p>
    </footer>
</div>
  
<script src="../../js/jquery.js"></script>
<script src="../../js/bootstrap_5_3_7_js/bootstrap.bundle.min.js"></script>
<script src="../../js/js_modulos.js"> </script>
<script >
     async function verificar_sesion_activa() {
    let valor_return;
   await fetch("./verificar_sesion.php").then(data=>{
    if (data.redirected){
       //inicio
        window.location.assign(data.url)
    }
    else
    {   
        // return data.json()
        // console.log(data.json())
        valor_return=data.json()
        
    }
    })
    return valor_return;
 }
  async function Query_obtener_t(Direccion,Query) {
    let result;
// console.log(Direccion,Query)
    await verificar_sesion_activa().then(async p=>{
    await fetch(Direccion, {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify(Query)
    }).then( data=>{
        if(data.redirected){
            // console.log(data.json())
            alert("Permiso denegado")
            location.assign(data.url)
        }
        //descerealizar la promesa
      result=data.json();
     })
    })
    
     return result;
 }
verificar_sesion_activa().then(async ({ID,almacen})=>{
   let id=ID
  await Query_obtener_t("../query_general/privilegios_almacen.php").then((dato)=>{
    console.log(dato)
    if(dato){
    let header_personalizado = document.querySelector("menu-personalizado");
      let propiedad=dato["ALMACEN"]
        // propiedad_global=propiedad
      // console.log(propiedad)
      
        if(propiedad=="MANTENIMIENTO"){
          header_personalizado.setAttribute("ruta","../../componentes/headers/header_mantenimiento.html")
        }else if(propiedad=="LOGISTICA"){
            header_personalizado.setAttribute("ruta","../../componentes/headers/header_logistica.html")
        }else{
           header_personalizado.setAttribute("ruta","../../componentes/headers/header_mantenimiento.html")
        }
        // console.log(header_personalizado)
        customElements.define("menu-personalizado", classMenuPersonalizado)
    }
  }
    
  )
}).then(()=>{
    // console.log(document.querySelector("menu-personalizado"))
    //    console.log(document.querySelector(".imagenPrincipal"))
        //.src="../../images/Logo pass.png";
})

</script>

</html>
<?php

// pagina experimental de subir usuarios

// echo json_encode($_SESSION);
$DATO_ALMACEN=$_SESSION["user_id"];
// echo $DATO_ALMACEN;
if (isset($_POST['register'])) {
    $query = $connection->prepare("SELECT ALMACEN,ALMACENES_VISTA FROM tb_admin WHERE ID_ADMIN=$DATO_ALMACEN");
    $query->execute();
    $ALMACEN = $query->fetch(PDO::FETCH_ASSOC);
    $ALMACENES_VISTA=$ALMACEN["ALMACENES_VISTA"];
    $ALMACEN_SELECT=$ALMACEN["ALMACEN"];
    $username = $_POST['username'];
    $nombre = $_POST['nombre'];
    $password = $_POST['password'];
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
        $query = $connection->prepare("INSERT INTO tb_admin(NOMBRE_ADMIN,CONTRASENA_ADMIN,USUARIO_ADMIN,ALMACENES_VISTA,ALMACEN) 
        VALUES (:nombre,:password_hash,:username,:ALMACENES_VISTA,:ALMACEN_SELECT)");
        $query->bindParam("username", $username, PDO::PARAM_STR);
        $query->bindParam("password_hash", $password_hash, PDO::PARAM_STR);
        $query->bindParam("nombre", $nombre, PDO::PARAM_STR);
         $query->bindParam("ALMACENES_VISTA", $ALMACENES_VISTA, PDO::PARAM_STR);
          $query->bindParam("ALMACEN_SELECT", $ALMACEN_SELECT, PDO::PARAM_STR);
        $result = $query->execute();
        if ($result) {
            echo '<script type="text/javascript">alert("Nuevo administrador añadido!")</script>';
        } else {
            echo '<script type="text/javascript">alert("Hubo un error inesperado")</script>';
        }
}

?>