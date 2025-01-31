const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=["recep","receptaculo","receptivo"];
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
var inventario_base=[]
var usuarios=["Jose","Aron"]
var usuarios_base=[]



//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //separar json por celda
       var fila_a=`
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td> <input type="text" class="inputs_datos" placeholder="Ingrese la linea" id="" ></td>
             <td> <input type="text"  class="inputs_datos" placeholder="Ingrese el proyecto"></td>
             <td> <input type="text"  class="inputs_datos" placeholder="Ingrese el area"></td>
             <td class="Unidades" id="1">
                 <button class="button_menos">
                     <p>-</p>
                 </button>
                 <input type="number" value="1" min="1" class="numero_unidad">
                 <button class="button_mas">
                     <p>+</p>
                 </button>
             </td>
             <td class="eliminar_P"> 
                 <button class="button_eliminar">
                     <p>X</p>
                 </button>
             </td>
`
return fila_a;
}
function agregar_lista_usuarios(){
   //declarar la funcionalidad al cambiar texto
   input_busqueda_usuario.addEventListener("input",()=>{
      let busqueda= document.getElementById("user_input").value

      //elminar de la vista la lista cuando es vacio
      if (busqueda.trim()===""){
         document.getElementById("resultados_user").style.display="none";
         return;
      }else{
         document.getElementById("resultados_user").style.display="block";
      }
     
      let results=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < usuarios.length; index++) {
         if(usuarios[index].toLowerCase().includes(busqueda.toLowerCase())){
            results.push(usuarios[index])
            console.log(results)
            if(results.length==4){
               break;
            }
         }
      }
      //eliminar datos de la lista
      document.getElementById("resultados_user").innerHTML='';
   if(results.length>0){
      //ciclo para añadir a la lista el contenido
      for (let i = 0; i < 3; i++) {
         if(i>=results.length){
            break;
                     }
         let li=document.createElement("li");
         li.textContent=results[i];
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados_user").appendChild(li).addEventListener("click",()=>{
            document.getElementById("user_input").value=results[i];
            document.getElementById("resultados_user").style.display="none";

         })
         
      }
   }
   })
  
}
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
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase())){
            results.push(descripciones[index])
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
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
            document.getElementById("adir_input").value=results[i];
            document.getElementById("resultados").style.display="none";

         })
         
      }
   }
   })
      //fila pre diseñada
// var fila_a=`
// <th scope="row">None</th>
//              <td>None</td>
//              <td>None</td>
//              <td>None</td>
//              <td>None</td>
            //  <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese la linea"></td>
            //  <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el proyecto"></td>
            //  <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese el area"></td>
            //  <td class="Unidades" id="1">
            //      <button class="button_menos">
            //          <p>-</p>
            //      </button>
            //      <input type="number" value="1" min="1" class="numero_unidad">
            //      <button class="button_mas">
            //          <p>+</p>
            //      </button>
            //  </td>
            //  <td class="eliminar_P"> 
            //      <button class="button_eliminar">
            //          <p>X</p>
            //      </button>
            //  </td>`
 
    
  
}

//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //salir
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
          },     
        body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,STOCK_ACTUAL,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION; `})
   }).then(data=>{
       //descerealizar la promesa
      return data.json()
    }).then(respose=>{
       //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
   for (let index = 0; index < respose.length; index++) {
      
      //  crear_Tabla(respose[index]
      //  )
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
      
       inventario_base.push[respose[index]]
   }
}else{
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_base.push(respose)
   // crear_Tabla(respose)
}
agregar_lista()
     
    })
      fetch("./php/obtener_tabla.php", {
          method: "POST",
          headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
             },     
           body: JSON.stringify({ ID_ADMIN:id,consulta:`
   SELECT * FROM tb_usuario;`})
      }).then(data=>{
          //descerealizar la promesa
         return data.json()
       }).then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose);
   if (respose.length){
      for (let index = 0; index < respose.length; index++) {
         usuarios.push(respose[index].NOMBRE_USUARIO);
          usuarios_base.push[respose[index]]
      }
   }else{
      usuarios.push(respose.NOMBRE_USUARIO);
      usuarios_base.push(respose)
   }
   agregar_lista_usuarios()
       })
   
})


var N_piezas=0;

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
// ciclo para declarar los botones que disminuiran o aumentaran los productos
function sum_rest(index){
      
      const filas = tabla.children[index];
      //Definir el numero de el input
      input_unidad=filas.querySelector(".numero_unidad");
      var valor_input=parseInt(input_unidad.value)
      
      input_unidad.addEventListener("change",(events )=>{
         
         if (parseInt(filas.querySelector(".numero_unidad").value)>0){
            N_piezas=N_piezas-valor_input+parseInt(filas.querySelector(".numero_unidad").value);
            form.querySelector(".valorp").innerHTML=N_piezas;
            valor_input=parseInt(filas.querySelector(".numero_unidad").value);
         }
         else{
            filas.querySelector(".numero_unidad").value=valor_input;
         }
     
      })

      form.querySelector(".valorp").innerHTML=N_piezas;
      var btn_disminuir=filas.querySelector(".button_menos");
      var btn_añadir=filas.querySelector(".button_mas");
      var btn_eliminar=filas.querySelector(".button_eliminar");
      //eliminar producto
      btn_eliminar.addEventListener("click",()=>{
        
         let numero=filas.querySelector(".numero_unidad").value;
         N_piezas=N_piezas-numero;
         //colocar el valor final de las piezas
        
         form.querySelector(".valorp").innerHTML=N_piezas;
         filas.remove()
      })
      //añadir 1 pieza con el boton con el mas
      btn_añadir.addEventListener("click",()=>{
         filas.querySelector(".numero_unidad").value++;
         N_piezas++;
         valor_input++;
         //colocar el valor final de las piezas
         form.querySelector(".valorp").innerHTML=N_piezas;
       })
       //añadir 1 pieza con el boton con el menos
      btn_disminuir.addEventListener("click",()=>{
         if (filas.querySelector(".numero_unidad").value>1){
            filas.querySelector(".numero_unidad").value--;
            N_piezas--;
            valor_input--;
            //colocar el valor final de las piezas
            form.querySelector(".valorp").innerHTML=N_piezas;
         }

         else {} 
       })

      }
      
    
   
// ciclo para la funcionalidad de las filas pre cargadas
// for (let index = 0; index < tabla.children.length; index++) {
// sum_rest(index)
// }
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");

      
   //añadir fila al dar click en añadir
   añadirButton.addEventListener("click",()=>{
      let valor_elegido=document.getElementById("adir_input").value;

      document.getElementById("adir_input").value="";
     
      for (let i = 0; i < inventario_base.length; i++) {
         if(inventario_base[i].DESCRIPCION_MATERIAL==valor_elegido){
            try{
               
               var añadir=document.createElement("tr");
               añadir.innerHTML=crear_Tabla(inventario_base[i]);
               tabla.append(añadir);
               N_piezas++;
               //inicializar la funcionalidad de los botones
               sum_rest(tabla.children.length-1)
              

            }catch(error){
               console.log(error)
            }
           
            return;
         }
         
      }
      alert("Inventario no encontrado");
     
   })
   
   //mostrar el modal de el boton añadir
   boton_añadir.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //modal para ingresar usuario
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   var favDialog = document.getElementById("favDialog");

   // modal de los usuarios
   updateButton.addEventListener("click", function () {
     
      for (let i = 0; i < tabla.children.length; i++) {
         let texto=tabla.children[i].children;
         let valor_linea=texto[5].children[0].value;
         let valor_proyecto=texto[6].children[0].value
         let valor_area=texto[7].children[0].value
         let valor_unidades=texto[8].querySelector(".numero_unidad").value
       
          valor_unidades=parseFloat(valor_unidades);

         if (valor_unidades>inventario_base[i].STOCK_ACTUAL){
alert("Numero insuficiente de material");
return;
         }
      if (valor_linea==""){
         break ;
      }
      if (valor_proyecto==""){
         break ;
      } if (valor_area==""){
         break ;
      }
      console.log(tabla.children.length,i)
      if(i==tabla.children.length-1){
         favDialog.showModal();
         return;
      }
      }
      alert("Rellene todos los campos")
      

   
   });
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
   // Cerrar el modal
   cancelButton.addEventListener("click", function () {
     favDialog.close();
     añadirDialog.close();
   });
   //Recargar pantalla cuando se realice la salida
   var salidaButton = document.getElementById("conf_S");
   salidaButton.addEventListener("click",()=>{
      let nombre_eleccion=document.getElementById("user_input").value;
      document.getElementById("user_input").value="";

      for (let i = 0; i < usuarios_base.length; i++) {
         if(usuarios_base[i].NOMBRE_USUARIO==nombre_eleccion){
            try{
               
               for (let ind = 0; ind < tabla.children.length; ind++) {
                  let filas = tabla.children[ind];
                  id_fila=parseInt(filas.querySelector(".id_material_ob").id);

                  let texto=tabla.children[ind].children;
               let valor_unidades=texto[8].querySelector(".numero_unidad").value;
               valor_unidades=parseFloat(valor_unidades)*100
               inventario_base[id_fila-1].STOCK_ACTUAL=((inventario_base[id_fila-1].STOCK_ACTUAL)*100-valor_unidades)/100
               console.log(inventario_base)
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
               .then(id=>{
                  fetch("./php/subir_datos.php", {
                      method: "POST",
                      headers: {
                          'Accept': 'application/json',
                          'Content-Type': 'application/json'
                         },     
                       body: JSON.stringify({ ID_ADMIN:id,consulta:`
                        INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
                         AREA_SOLICITANTE, LINEA, PROYECTO) VALUES (${id},${usuarios_base[id_fila-1].ID_USUARIO},${inventario_base[id_fila].ID_MATERIAL},
                         '[value-5]','[value-6]','[value-7]','[value-8]','[value-9]','[value-10]')
              `})
                  }).then(data=>{
                      //descerealizar la promesa
                     return data.json()
                   }).then(respose=>{
                      //si es array se hace con ciclo y si no, solo se llama la primera
               console.log(respose)
               if (respose.length){
                  for (let index = 0; index < respose.length; index++) {
                     
                     //  crear_Tabla(respose[index]
                     //  )
                     descripciones.push(respose[index].DESCRIPCION_MATERIAL);
                     
                      inventario_base.push[respose[index]]
                  }
               }else{
                  descripciones.push(respose.DESCRIPCION_MATERIAL);
                  inventario_base.push(respose)
                  // crear_Tabla(respose)
               }
               agregar_lista()
                    
                   })})
         
         
         
         
         
         
               }
               window.alert("Salida registrada correctamente")
               location.reload()

            }catch(error){
               console.log(error)
           }
           
          return;
          }
         
        }
     alert("Inventario no encontrado")


     


    })
  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
  
   if (event.target == añadirDialog||event.target==favDialog) {
   añadirDialog.close();
   favDialog.close();
   }
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}