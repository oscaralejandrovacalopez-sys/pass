const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var N_piezas=0;

var descripciones=[];
var modelos=[];
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
//Declarar arrays con los datos
var modelo_valor;
var inventario_bases={};
var usuarios=[];
var usuarios_base=[];
var material_vacio=0;

function agregar_lista(){
   //declarar la funcionalidad al cambiar texto
   input_busqueda.addEventListener("input",()=>{
      let busqueda= document.getElementById("adir_input").value
      //elminar de la vista la lista cuando es vacio
      if (busqueda.trim()===""){
         document.getElementById("resultados").style.display="none";
         return;
      }else{
         document.getElementById("resultados").style.display="block";
      }
     
      let results=[]
      let modelos_t=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) || modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
            results.push(descripciones[index])
            modelos_t.push(modelos[index])
            if(results.length==4){
               break;
            }
         }
      }
      //eliminar datos de la lista
      document.getElementById("resultados").innerHTML='';
   if(results.length>0){
      //ciclo para añadir a la lista el contenido
      for (let i = 0; i < 3; i++) {
         if(i>=results.length){
            break;
                     }
         let li=document.createElement("li");
         li.textContent=results[i];
         modelo_valor=modelos_t[i];
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
            document.getElementById("adir_input").value=results[i];
            modelo_valor=modelos_t[i];
            document.getElementById("resultados").style.display="none";

         })
         
      }
   }
   })
}


// verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //Salir al inicio
       window.location.assign(data.url)
   }
   else
   {   
       return data.json()
   }
  

}).then(id=>{
   fetch("./php/obtener_tabla.php", {
      method: "POST",
      headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
          //mandar la query con la que queremos obtener los datos de la tabla
         },     
       body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,STOCK_ACTUAL,COSTO_UNITARIO,ID_UBICACION
FROM 
  tb_material WHERE MATERIAL_ACTIVO=1; `})
  }).then(data=>{
      //descerealizar la promesa
     return data.json()
   }).then(respose=>{
      //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
   // inventario_bases=respose

  for (let index = 0; index < respose.length; index++) {
     //meter todos los datos de los materiales dentro de un array
     inventario_bases[respose[index].ID_MATERIAL]=respose[index]
     descripciones.push(respose[index].DESCRIPCION_MATERIAL);
     modelos.push(respose[index].MODELO);
  }
}else{
  descripciones.push(respose.DESCRIPCION_MATERIAL);
  inventario_bases[respose.ID_MATERIAL]=respose
  modelos.push(respose.MODELO)
}
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
   })
})
// salir de la ventana
function salir_ventana(){
   fetch("./php/salir_sesion.php"
).then(data=>{
   window.location.assign("./index.html");
})}
// Evento que revela el menu desplegable de pestañas
// menu.addEventListener("click",()=>{
//    if (barra.style.display=="block")
//       barra.style.display="none"
//    else (barra.style.display="block")

// })
//Abrir el modal para aceptar el ajuste de los datos
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
    var boton_crear_reporte=document.querySelector(".btn_ajuste")

   boton_crear_reporte.addEventListener("click",()=>{
      // añadirDialog.showModal();
   })
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      // añadirDialog.close();
    });
   var reporteButton = document.getElementById("conf_Prod");

   let valor_box_drop=document.querySelector(".lista_puestos");
   valor_box_drop.addEventListener("click",(event)=>{
      
      let valor_puesto=event.target.textContent;
      document.querySelector(".button_puesto").textContent=valor_puesto
     })
   //Recargar la pagina cuando se realiza el ajuste
   reporteButton.addEventListener("click",()=>{
            try{
               //Verificar de nuevo la sesion
               fetch("./php/verificar_sesion.php").then(data=>{
                  if (data.redirected){
                     //salir
                      window.location.assign(data.url)
                  }
                  else
                  {   
                      return data.json()
                  }
                 
               
               })
               .then(async id=>{
                  //Declarar valores iniciales
                  let valor_unidades=form.querySelector(".numero_ajus").value;
                  valor_unidades=parseFloat(valor_unidades)
                  let movimiento=form.querySelector(".button_puesto").textContent;
                  let busqueda= document.getElementById("adir_input").value
                  if (busqueda.trim()===""){
                     alert("Agregue valores validos");
                     location.reload();
                     return;
                  }else{
                  
                  }

                  // Obtener el index del modelo elegido
                  let indice = descripciones.indexOf(busqueda);
                  // let indice_modelo=modelos.indexOf(modelo_valor);
                  if (indice <0){
                     alert("Inventario no encontrado")
                     return;
                  }
                  let modelo_f;
                  if(!modelo_valor){
                     modelo_f=modelos[indice]
                  }else{
                     modelo_f=modelo_valor
                  }
                  console.log(indice)
                  // if (indice != indice_modelo)     
                  // {
                     // Por cada inventario, se busca una coincidencia entre modelo y objeto
                     // console.log(inventario_bases[key].DESCRIPCION_MATERIAL,busqueda , inventario_bases[1000001].MODELO,modelo_valor)
                     for( let key in inventario_bases){
                        
                        if(inventario_bases[key].DESCRIPCION_MATERIAL==busqueda && inventario_bases[key].MODELO==modelo_f){
                           indice=key;
                           break;
                        }  
                     }
                     // for (let index = indice; index < Object.keys(inventario_bases).length; index++) {
                     //    if(inventario_bases[index].DESCRIPCION_MATERIAL==busqueda && inventario_bases[index].MODELO==modelo_valor){
                     //       indice=index;
                     //       break;
                     //    }  
                     // }
                  // }
                  console.log(indice)
                  //Si alguna unidad es NaN, arroja una alerta
                  if (valor_unidades.toString()=="NaN" || valor_unidades<0){
                     alert("Ingrese valor de piezas valido");
                     return;
                  }
                  let valor_guardado;
                  // SI exite inventario con stock actual
                  if (inventario_bases[indice].STOCK_ACTUAL){
                     console.log(inventario_bases[indice].STOCK_ACTUAL )
                     // Se guarda el valor de ese inventario
                     valor_guardado=parseFloat( inventario_bases[indice].STOCK_ACTUAL)
                  }else{
                     return;
                  }     
                  let valor_real;  
                   // Si movimiento es igual a aumentar, el valor de las unidades se suma al guardado       
                  if (movimiento=="aumentar"){
                     valor_real=valor_guardado+valor_unidades;
                     

                  }else{
                     //Si no se restan
                     valor_real=valor_guardado-valor_unidades;
                     //Si el valor real es menor que 0  manda una alerta
                     if (valor_real<0){
                        alert("No se puede disminuir " + valor_unidades +" a el stock restante "+ valor_guardado);
                        return;
                     }
                  }
                  // En la variable, guardamos el valor total 
                  let valor_cash =valor_unidades*parseFloat( inventario_bases[indice].COSTO_UNITARIO);
                  inventario_bases[indice].STOCK_ACTUAL=valor_real;
            //       console.log(`
            //             INSERT INTO tb_ajuste_inv(ID_ADMIN, ID_MATERIAL, ID_MES, CANTIDAD_AJUSTE, OBSERVACIONES_AJUSTE,
            //             MOVIMIENTO, VALOR_REAL, VALOR_GUARDADO,DESFACE_CASH) VALUES (${inventario_bases[indice].ID_MATERIAL},
            //              :a,${valor_unidades},'${form.querySelector(".observaciones").value}' ,'${movimiento}',${valor_real},${valor_guardado},${valor_cash})
            //   `,`UPDATE tb_material SET STOCK_ACTUAL=${valor_real} WHERE ID_MATERIAL=${inventario_bases[indice].ID_MATERIAL};
            //   `)
                  //Subir la salida de los datos y actualizar el producto
                  await fetch("./php/subir_datos.php", {
                      method: "POST",
                      headers: {
                          'Accept': 'application/json',
                          'Content-Type': 'application/json'
                         },     
                         // Se inserta el nuevo ajuste y se actualiza el stock actual del material
                       body: JSON.stringify({ ID_ADMIN:id,consulta:`
                        INSERT INTO tb_ajuste_inv(ID_ADMIN, ID_MATERIAL, ID_MES, CANTIDAD_AJUSTE, OBSERVACIONES_AJUSTE,
                        MOVIMIENTO, VALOR_REAL, VALOR_GUARDADO,DESFACE_CASH) VALUES (${id},${inventario_bases[indice].ID_MATERIAL},
                         :a,${valor_unidades},'${form.querySelector(".observaciones").value}','${movimiento}',${valor_real},${valor_guardado},${valor_cash});
              `,actualizar:`UPDATE tb_material SET STOCK_ACTUAL=${valor_real} WHERE ID_MATERIAL=${inventario_bases[indice].ID_MATERIAL};
              `})
         
                  })
                  //SE manda una alerta
                  window.alert("Ajuste realizado exitosamente");
                  document.getElementById("adir_input").value="";
                  document.querySelector(".observaciones").value="";

               })
             
              
            }catch(error){
               console.log(error)
               alert(error)
           }
      
   })


// var imagen_menu=document.querySelector(".imagenMenu");
// Cuando el usuario presione en cualquier lugar se cierra el modal
// window.onclick = function(event) {
//    if (event.target == añadirDialog || event.target==  ayudaDialog) {
//    añadirDialog.close();
//    ayudaDialog.close();
//    }

//  if (event.target!=imagen_menu){
//       barra.style.display="none";
//  }

// }
// Si se accede desde otra pestaña se regresa al index
window.addEventListener('pageshow', (event) => {
   if (event.persisted ) {
       window.location.href = 'index.html';
   }})


   codigo_barras='';
// Al teclear
   form.addEventListener('keydown', (event) => {
    console.log(event,codigo_barras)
      if (event.key === 'Enter' && codigo_barras!=='') {
            console.log(codigo_barras)
            //buscar el material escrito en el inventario
            if (codigo_barras.toString()=="NaN" ||codigo_barras<0 ||parseInt(codigo_barras).toString()=="NaN"){
               codigo_barras="";
               alert("Valor de escaner invalido");
               return
            }
        
            let division_codigo=parseInt(codigo_barras)
            console.log(division_codigo,"ss",codigo_barras)
            let valor_codigo=inventario_bases[division_codigo]
            
            if(valor_codigo){
               console.log(valor_codigo)
               try{
                  //Crear la fila donde se escribira el inventario que se eligio
                 form.querySelector(".input_actualizar").value=valor_codigo.DESCRIPCION_MATERIAL;


               }catch(error){
                  console.log(error)
               }
               codigo_barras="";
               return;
            }
            codigo_barras="";
         alert("Inventario no encontrado");
        
     }
     //Si el codigo, recive enter se reinicia el codigo de barras
     if(codigo_barras==="Enter"){
      codigo_barras=""
     }
     //Si el evento es shift, se suma la letra
     if(event.key!=="Shift"){
      // console.log(codigo_barras)
      codigo_barras+=event.key
     }
     
   })
   //Boton de ayuda y metodo para obtener el modal
   // var boton_ayuda=document.querySelector(".ayuda_button");
   //  var ayudaDialog = document.getElementById("ayuda_dialog");
   //  boton_ayuda.addEventListener("click",()=>{
   //    ayudaDialog.showModal();
   // })

