<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    
    <!-- <link rel="stylesheet" type="text/css" href="style.css"></link> -->
    <style>
       .formularioIn{
    display: flex;
   background-color: #004189;
   width: 40%;
    align-items: center;
    flex-direction: column;
    justify-content: space-around;
    height:auto;
    height: 550px;
    border-radius: 15px;
    text-align: center;
    color: #fff;
    border: 3px solid #00326a;
    box-shadow: 0px 0px 25px #222;
    
    backdrop-filter: blur(10px);

}
.inputs{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    cursor: auto;
    width: 70%;
    
    
}
.contenedor{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

}
.imagenPrincipal{
    height: 10rem;
 
}
body{
    background-color: white;
}
.inputs input{
    margin: 4px;
    margin-bottom: 4px;
   border: #fff;
    padding: 0 4px 0 4px;
    width: 350px;
    font-size: 20px;
    border-radius: 30px;
    margin-left: 3%;

}
.buttonInicio{
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 5px;
    cursor: auto;
    margin-bottom: 3rem;
    
}
.botonIniciarSesion{
    background-color: #f1f4ff;
   border-radius: 15px;
   height: 40px;
   width: 200px;
   padding: 1px;
   cursor: pointer;
}
.buttonInicio :hover{

background-color: rgb(231, 231, 231);
}
.botonIniciarSesion:active {
    background-color: #e4e3e3;
    box-shadow: 0 5px #002855;
   
  }
  .botonIniciarSesion :hover{
    background-color: #d2d9e1;
  }
  
body {
    background-image: url('https://pass.de/files/images/bilder-content/pass-gmbh-und-co-kg-werk-mexiko-2021.jpg');
    background-size: cover; /* La imagen cubre todo el fondo */
    background-position: center; /* Centra la imagen */
    background-repeat: no-repeat; /* No repite la imagen */
    position: relative;
    /* background: rgba(255, 255, 255, 0.5);  */
    backdrop-filter: blur(10px); /* Aplica el desenfoque */
    -webkit-backdrop-filter: blur(10px); /* Compatibilidad con navegadores WebKit */
    padding: 20px;
    border-radius: 10px;
}

.img_imagen{
    border-radius: 100%; 
    width: 150px;
    height: 150px;
}
.usuario_in input{
    width: 100%;
}
.usuario_in{
    background-color: white;
    -moz-border-radius: 30px;
    -webkit-border-radius: 30px;
    width: 90%;
    border-radius: 30px;
    border: 3px solid #00326a;
    box-shadow: 0px 0px 25px #222;
    display: flex;
    outline: none;
    height: 60px;
    margin-bottom: 30px;
}
.inputs input:focus{
    /* background-color: hsl(0, 0%, 90%); */
    border: 1px solid white;
      outline: none;
}
.imagen_input{
    height: 30px;
    margin-top: 4%;
    margin-left: 3%;
    
}
.usuario_in:hover{
    background-color: hsl(0, 0%, 90%);
}
.botonIniciarSesion p{
    font-size: 18px;
    background-color: #fff;
    color: #00326a;
    margin: 0px;
    padding: 5px 10px;
    border-radius: 15px;
}
.botonIniciarSesion p:hover{
    background-color: #d2d9e1;
}

    </style>
</head>
<body>
    <div class="contenedor">
        
        <div class="encabezado">
            <h1>
                <p>
                    Inicio
                </p>
            </h1>
        </div>
        
        <!-- <form class="formularioIn" method="post" action="./php/iniciar_sesion.php"> -->
        <form class="formularioIn" method="post" action="{{ route('logins')}}">
        @csrf
            <div class="imagenPrincipal"> 
                <img class="img_imagen"  src="https://th.bing.com/th/id/OIP.SyRdZ82M2EQtFYVOicEgZgAAAA?rs=1&pid=ImgDetMain" alt="user">
            </div>
            <div class="inputs">
                <div class="usuario_in">
                    <img src="https://www.pikpng.com/pngl/m/80-805523_default-avatar-svg-png-icon-free-download-264157.png" draggable="false" alt="user" class="imagen_input">
                    <input type="text" name="username" placeholder="Usuario" required >
                   
                </div>
                <div class="usuario_in">
                    <img src="https://static.vecteezy.com/system/resources/previews/000/568/375/original/vector-padlock-icon.jpg" draggable="false" alt="password" class="imagen_input"> 
                    <input type="password" name="password" placeholder="Contraseña" required >
                    
                </div>
                
            </div>
            <div class="buttonInicio">
                <button class="botonIniciarSesion" name="iniciar_sesion" value="iniciar_sesion"> 
                    <p>
                        Iniciar sesion
                    </p>
                </button>
            </div>
        </form>
    </div>
</body>
</html>
