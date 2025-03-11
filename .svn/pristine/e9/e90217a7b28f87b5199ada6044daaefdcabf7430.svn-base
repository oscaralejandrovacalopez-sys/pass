const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");

//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];
var total_piezas=0;
var total_valor=0;
var total_material=0;

// Funcion para obtener los numeros separados por comas
function separar_info(numero){
   
    let multiplo=0;
    let nueva_cadena="";
    contador=1
    //Por cada 3 digitos en la cadena se coloca una coma 
    for (let index = numero.length; index > 0; index--) {
    
       if (multiplo==contador*3){
          contador++;
          nueva_cadena=","+nueva_cadena;
       }
       nueva_cadena=numero[index-1]+nueva_cadena;
       multiplo++;
       }
       return nueva_cadena;
 }
//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=piezas*costo;
return resultado.toFixed(2);
}
//Funcion agregar color a la tabla


//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //Declarar la variable con los valores de la fila
       var fila_a=`
        <td>${tabla_in.NOMBRE_ADMIN}</td> 
         <td>${tabla_in.Fecha}</td>
    <td>${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>${tabla_in.OBSERVACIONES_AJUSTE}</td>
    
    <td>${tabla_in.VALOR_REAL}</td>
    <td>${tabla_in.VALOR_GUARDADO}</td>
    <td>$ ${tabla_in.DESFACE_CASH}</td>

`
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            if (parseInt(tabla_in.STOCK_ACTUAL)<=parseInt(tabla_in.PUNTO_REORDEN)){
                tabla.prepend(añadir);
                return;
                    }
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
}
//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
     body: JSON.stringify({ url:'info_materiales' })// }).then(response=>{
// console.log(response)
// }).catch(error=>console.log(error))
}).then(data=>{
    if (data.redirected){
        //salir
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }
   
// si hay sesion, obtener los datos para llenar la tabla de materiales
 }).then(id=>{
    fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT tb_material.DESCRIPCION_MATERIAL,tb_material.MARCA,tb_material.MODELO,tb_admin.NOMBRE_ADMIN,concat(tb_mes.YEAR,"-",tb_mes.MES,"-",tb_mes.DIA)as "Fecha", CANTIDAD_AJUSTE,OBSERVACIONES_AJUSTE,VALOR_REAL,VALOR_GUARDADO,DESFACE_CASH 
FROM 
    tb_ajuste_inv
INNER JOIN 
    tb_admin ON tb_admin.ID_ADMIN = tb_ajuste_inv.ID_ADMIN 
    INNER JOIN 
    tb_mes ON tb_mes.ID_MES = tb_ajuste_inv.ID_MES 
    INNER JOIN 
    tb_material ON tb_material.ID_MATERIAL = tb_ajuste_inv.ID_MATERIAL ORDER BY tb_mes.ID_MES DESC LIMIT 100; `})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
    inventario_bases=respose
    for (let index = 0; index < respose.length; index++) {
       crear_Tabla(respose[index])
    }
 }else{
    crear_Tabla(respose)
 }
 
     })
 })

// salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}

// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})      


  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
    if (event.target==  ayudaDialog){
        ayudaDialog.close();
    }
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}
// Si se llega desde otra pestaña se regresa a el index
window.addEventListener('pageshow', (event) => {
    // || localStorage.length === 0
    if (event.persisted) {
        window.location.href = 'index.html';
    }})
// Boton de ayuda para mostrar el modal
    var boton_ayuda=document.querySelector(".ayuda_button");
    var ayudaDialog = document.getElementById("ayuda_dialog");
    boton_ayuda.addEventListener("click",()=>{
      ayudaDialog.showModal();
   })
    // UPDATE tb_material SET STOCK_MINIMO=ROUND(((TIEMPO_ENTREGA/TIEMPO_CONSUMO)*CONSUMO_MES) ,0) ;

    // UPDATE tb_material SET PUNTO_REORDEN=ROUND((CONSUMO_MES/2)+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_OPTIMO=ROUND(CONSUMO_MES+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_MAXIMO=ROUND(STOCK_OPTIMO*1.2 ,0) ;