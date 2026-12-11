const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
var modelos=[];
var modelo_elegido;
var qr_elegido;
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
focus(form)
//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var qr=[];  
var usuarios_base=[];
const imagen_data=document.querySelector(".button_imagen");
const subir_archivos=document.querySelector(".Subir_archivos");
imagen_data.addEventListener("click",()=>{
   subir_archivos.removeAttribute('hidden');
})

//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //separar json por celda y agregar los elementos html que se necesitaran
       var fila_a=`
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob texto_con_espacios">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td class="texto_con_espacios">${tabla_in.MARCA}</td>
    <td class="texto_con_espacios">${tabla_in.MODELO}</td>
    <td class="texto_con_espacios">Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td><input type="text" class="inputs_datos" placeholder="Ingrese la linea" id="Linea_input" autocomplete="on" ></td>
             <td><div class="dropdown"><button class="btn btn-secondary dropdown-toggle button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false">Proyecto</button><ul class="dropdown-menu lista_puestos p-0">
                                        <li class="dropdown-item" >AUDI</li>
                                        <li class="dropdown-item" >THUNDER MX</li>
                                        <li class="dropdown-item">FORD</li>
                                        <li class="dropdown-item">VOLKSWAGEN</li>
                                        <li class="dropdown-item">DPT. DE INGENIERIA</li>
                                         <li class="dropdown-item">METROLOGIA</li>
                                         <li class="dropdown-item">GERENCIA</li>
                                         <li class="dropdown-item">EDIFICIOS</li>
                                         <li class="dropdown-item">OTRO</li>
                                      </ul></div></td>
             <td><input type="text"  class="inputs_datos" id="Area_input" placeholder="Ingrese el area" autocomplete="on"></td>
                <td><div class="dropdown"><button class="btn btn-secondary dropdown-toggle button_razon" type="button" data-bs-toggle="dropdown" aria-expanded="false">NUEVA</button><ul class="dropdown-menu lista_razon p-0">
                                    <li class="dropdown-item" >NUEVA</li><li class="dropdown-item" >CAMBIO</li><li class="dropdown-item">DESCUENTO</li></ul></div></td>
             <td class="Unidades" id="1">
                 <button class="button_menos btn btn-danger" ><p>-</p></button><input type="number" value="1" min="1" class="numero_unidad" id="${tabla_in.COSTO_UNITARIO}"><button class="button_mas btn btn-primary"><p>+</p></button>
             </td>
             <td class="eliminar_P"><button class="button_eliminar btn btn-outline-danger"><p>X</p></button></td>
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
      let results_qr=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      console.log(usuarios)
      for (let index = 0; index < usuarios.length; index++) {
         if(usuarios[index].toString().toLowerCase().includes(busqueda.toLowerCase()) || qr[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
            results.push(usuarios[index]);
            results_qr.push(qr[index])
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
            qr_elegido=results_qr[i];
         })
         
      }
   }
   })
  
}
//lista para los materiales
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
     
      let results=[];
      let modelos_t=[];
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) || modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
            results.push(descripciones[index])
            modelos_t.push(modelos[index]
            )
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
         li.id=i;
         // dic_lista_select[i]=[results[i],modelos_t[i]];

         document.getElementById("resultados").appendChild(li)
         li.onclick = function(i) {
                  // alert(`¡Click detectado! ${i.target.id}`);
                  document.getElementById("adir_input").value=results[i.target.id];
                  // console.log(results[i.target.id],modelos_t[i.target.id])
                  modelo_elegido=modelos_t[i.target.id];
                  document.getElementById("resultados").style.display="none";
               };
         // li.id=modelos_t[i];
         
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         // document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
         //    document.getElementById("adir_input").value=results[i];
         //    modelo_elegido=modelos_t[i];
         //    document.getElementById("resultados").style.display="none";
         // })

         
      }
   }
   })
}
function click_resultados(){

}

//verificar que hay sesion iniciada
verificar_sesion_activa().then(async ({ID,almacen})=>{
     let id=ID

    let separar_almacen=almacen.split(",");
let promesas= separar_almacen.map(async element => {

  let resul= await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,PUNTO_REORDEN,STOCK_OPTIMO,STOCK_MINIMO,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE,ID_ALMACEN
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION WHERE MATERIAL_ACTIVO=1 and ID_ALMACEN=${element} ORDER BY ID_MATERIAL; `})
   return resul;
  })
let respose=[];

Promise.all(promesas).then((resultado)=>{
   for (let index = 0; index < separar_almacen.length; index++) {
  respose=respose.concat(resultado[index])
}
 

      //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
   // inventario_bases=respose
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
      inventario_bases[respose[index].ID_MATERIAL]=respose[index]
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
      modelos.push(respose[index].MODELO)
   }
}else{
   modelos.push(respose.MODELO);
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_bases[respose.ID_MATERIAL]=respose
}
})
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
     
  
    //Se obtiene tambien los usuarios
     Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
   SELECT * FROM tb_usuario where ACTIVO =1;`})
.then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose);
   if (respose.length){
      usuarios_base=respose
      for (let index = 0; index < respose.length; index++) {
         //Se guardan todos los usuarios en un array
         usuarios.push(parseInt(respose[index].N_NOMINA));
         qr.push(respose[index].LINK_INFO)
      }
   }else{
      usuarios.push(parseInt(respose.N_NOMINA));
      qr.push(respose.LINK_INFO)
   }
   //funcionalidad para elegir usuario
   agregar_lista_usuarios()
       })
   
})


var N_piezas=0;

// Evento que revela el menu desplegable de pestañas

// ciclo para declarar los botones que disminuiran o aumentaran los productos
function value_change(text,value){
   for (let index = 0; index < tabla.children.length; index++) {
      var filas = tabla.children[index];
      let input=filas.querySelector(`[id='${value}']`);
         input.value=text
   }

}
function sum_rest(index){
      
      
      const filas = tabla.children[index];
      let Linea_input=filas.querySelector("#Linea_input");
      let Area_input=filas.querySelector("#Area_input");
      let valor_box_drop=filas.querySelector(".lista_puestos");
      let valor_lista_razon=filas.querySelector(".lista_razon");
      if (index==0){
       
         
         Linea_input.addEventListener("change",()=>{
            console.log(Linea_input)
            value_change(Linea_input.value,"Linea_input")
         })
         Area_input.addEventListener("change",()=>{
            console.log(Linea_input)
            value_change(Area_input.value,"Area_input")
         })
      }else{
         Linea_input.value=tabla.children[0].querySelector("#Linea_input").value
         Area_input.value=tabla.children[0].querySelector("#Area_input").value
         filas.querySelector(".button_puesto").textContent=tabla.children[0].querySelector(".button_puesto").textContent

      }
      //Definir el numero de el input
      input_unidad=filas.querySelector(".numero_unidad");
      var valor_input=parseInt(input_unidad.value)
     valor_lista_razon.addEventListener("click",(event)=>{
         let valor_puesto=event.target.textContent;
         filas.querySelector(".button_razon").textContent=valor_puesto
         if (index==0){
            for (let index = 0; index < tabla.children.length; index++) {
               let filas = tabla.children[index];
             filas.querySelector(".button_razon").textContent=valor_puesto
            }
         }
        })
      valor_box_drop.addEventListener("click",(event)=>{
         console.log(event)
         let valor_puesto=event.target.textContent;
         console.log(filas)
         filas.querySelector(".button_puesto").textContent=valor_puesto
         if (index==0){
            for (let index = 0; index < tabla.children.length; index++) {
               let filas = tabla.children[index];
             filas.querySelector(".button_puesto").textContent=valor_puesto
            }
         }
        })
      input_unidad.addEventListener("change",(events )=>{
         // evento para determinar si es valido el numero de unidades y sumarlas al resultado final
         if (parseFloat(filas.querySelector(".numero_unidad").value)>0){
            N_piezas=N_piezas-valor_input+parseFloat(filas.querySelector(".numero_unidad").value);
            form.querySelector(".valorp").innerHTML=N_piezas;
            valor_input=parseFloat(filas.querySelector(".numero_unidad").value);
         }
         else{
            //regresa al mismo valor si no es diferente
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

var cancelButton_añadir = document.getElementById("cancel_añadir");
   // var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");

   //añadir fila al dar click en añadir
   añadirButton.addEventListener("click",(event)=>{
     
      let valor_elegido=document.getElementById("adir_input").value;
      
      console.log(event);
      //limpiar el valor de eleccion de material cuando se confirma
      document.getElementById("resultados").style.display="none";
      document.getElementById("adir_input").value="";
     console.log( inventario_bases)
   //   let indice = descripciones.indexOf(valor_elegido);
   //   let modelo_f;
   //    if(!modelo_elegido){
   //       modelo_f=modelos[indice]
   //    }else{
   //       modelo_f=modelo_elegido;
   //    }
      // for (let i = 0; i < inventario_bases.length; i++) {
         for( let i in inventario_bases){
         //buscar el material escrito en el inventario
         if(inventario_bases[i].DESCRIPCION_MATERIAL==valor_elegido && inventario_bases[i].MODELO==modelo_elegido ){
            console.log("gola")
            try{
               //Crear la fila donde se escribira el inventario que se eligio
               var añadir=document.createElement("tr");
               añadir.innerHTML=crear_Tabla(inventario_bases[i]);
               tabla.append(añadir);
               N_piezas++;
               //inicializar la funcionalidad de los botones
               sum_rest(tabla.children.length-1)
               console.log(document.body.scrollHeight)
               //Segun las filas que se vayan agregando se coloca la vista al final
               window.scrollTo(0, document.body.scrollHeight);
              
                  if(valor_height_tabla<70){
                        valor_height_tabla+=10
                        data_tabla[0].style.height= valor_height_tabla+"vh";
                  }
            }catch(error){
               console.log(error)
            }
            //Quitar el focus del boton
            añadirButton.blur();
            return;
         }
         console.log(valor_elegido,inventario_bases[i].DESCRIPCION_MATERIAL )
      }
      alert("Inventario no encontrado");
      añadirButton.blur();
   })
 
   //mostrar el modal de el boton añadir
   boton_añadir.addEventListener("click",()=>{
      // $('#adir_input').focus();
      // console.log(document.querySelector("#adir_input"))
    boton_añadir.blur();
    
      // añadirDialog.showModal();
   })
   var salidaButton = document.getElementById("conf_S");
   //modal para ingresar usuario
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   // var favDialog = document.getElementById("favDialog");

   // modal de los usuarios
   updateButton.addEventListener("click", function (event) {
      updateButton.blur();
      for (let i = 0; i < tabla.children.length; i++) {
         //verificar si los inputs estan vacios
         let filas = tabla.children[i];
         let texto=tabla.children[i].children;
         let valor_linea=texto[5].children[0].value;
         let valor_proyecto=texto[6].children[0].querySelector(".button_puesto").textContent
         // let button_razon=texto[8].children[0].querySelector(".button_razon").textContent
         let valor_area=texto[7].children[0].value
         let valor_unidades=texto[9].querySelector(".numero_unidad").value
         let id_fila=parseInt(filas.querySelector(".id_material_ob").id);
       
          valor_unidades=parseFloat(valor_unidades);
//verificar si el valor actual es mayor que el requerido
       if (valor_unidades>inventario_bases[id_fila].STOCK_ACTUAL){
         alert("Numero insuficiente de material");
         document.querySelector("#conf_S").disabled=true
         return;
         }
         //Si cualquier valor es vacio se envia una alerta
      if (valor_linea==""){
         break ;
      }
      console.log(valor_proyecto)
      if (valor_proyecto=="Proyecto"){
         break ;
      } if (valor_area==""){
         break ;
      }
      // button_razon
      if(i==tabla.children.length-1){
         // favDialog.showModal();
         document.querySelector("#conf_S").disabled=false
         return;
      }
      }
     document.querySelector("#conf_S").disabled=true
      alert("Rellene todos los campos")
      
   });
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      form.blur();
      // añadirDialog.close();
    });
   // Cerrar el modal
   cancelButton.addEventListener("click", function () {
      form.blur();
   //   favDialog.close();
   //   añadirDialog.close();
   });
   function intercambiarMayusculasMinusculas(texto) {
      let resultado = '';
      for (let i = 0; i < texto.length; i++) {
        let caracter = texto[i];
        if (caracter === caracter.toUpperCase()) {
          resultado += caracter.toLowerCase();
        } else {
          resultado += caracter.toUpperCase();
        }
      }
      return resultado;
    }
//     function uploadFile() {
//   const input = document.getElementById('fileInput');
//   const file = input.files[0];

//   if (file) {
//     const formData = new FormData();
//     formData.append('archivo', file);

//     fetch('/subir-archivo', {
//       method: 'POST',
//       body: formData
//     })
//     .then(res => res.json())
//     .then(data => {
//       console.log('Archivo subido:', data);
//     })
//     .catch(err => {
//       console.error('Error al subir:', err);
//     });
//   } else {
//     alert("Selecciona un archivo primero.");
//   }
// }
// document.getElementById('imageInput').addEventListener('change', 

async function convertir_blob(event) {
  const file = event;

  if (!file || !file.type.startsWith('image/')) return null;

  const img = new Image();
  const reader = new FileReader();

  // Retornamos una Promise que se resolverá con el blob
  return new Promise((resolve, reject) => {
    reader.onload = function (e) {
      img.onload = function () {
        const customWidth = 600;
        const customHeight = 800;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = customWidth;
        canvas.height = customHeight;

        ctx.drawImage(img, 0, 0, customWidth, customHeight);

        canvas.toBlob(function (blob) {
          if (blob) {

            console.log('Imagen convertida a nuevo Blob:', blob);

        
//             const imgUrl = URL.createObjectURL(blob);
//             const imgElement = document.createElement('img');
// imgElement.src = imgUrl;

// // Agrega la imagen a un contenedor en tu página (por ejemplo, al body)
// document.body.appendChild(imgElement);
// console.log(imgUrl)
// URL.revokeObjectURL(imgUrl);
            resolve(blob); //  devolvemos el blob
          } else {
            reject(new Error('No se pudo convertir a Blob'));
          }
        }, 'image/jpeg', 0.9);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// );
const MAXIMO_TAMANIO_BYTES = 2000000;
var blob_convert="";
   async function Salidas_subir(ind,i) {
        subir_archivos.setAttribute('hidden','');
       const fileInput = document.getElementById('customFileLang');   
      if(blob_convert==""){
         
         const file = fileInput.files[0];
        console.log(typeof file)
        fileInput.value=""
        if (typeof file!= "undefined")
        {
        
            if (!(file.length <= 0)){

               console.log("hola")
               if (file.size > MAXIMO_TAMANIO_BYTES) {
                  const tamanioEnMb = MAXIMO_TAMANIO_BYTES / 1000000;
                  alert(`El tamaño máximo es ${tamanioEnMb} MB imagen no subida`);
                 
                  // Limpiar
                  $miInput.value = "";
                   return;
               }else{
                  console.log(file);
                  
                  
                  blob_convert= await convertir_blob(file)
               }
            }

        }
      }
      
         //Verificar de nuevo la sesion
      // convertir_blob(file).then(()=>{
         // console.log(blob_convert)
         let valor_dato_blob= blob_convert;
        verificar_sesion_activa().then(async ({ID,almacen})=>{
         // let separar_almacen=almacen.split(",");
	// Validamos el primer archivo únicamente
         let id=ID
             //por cada material se seleccionan sus datos
         let filas = tabla.children[ind];
         let id_fila=parseInt(filas.querySelector(".id_material_ob").id);
            //  id_fila=id_fila % 1000000;
         let texto=tabla.children[ind].children;
         let valor_unidades=texto[9].querySelector(".numero_unidad").value;
         valor_unidades=parseFloat(valor_unidades)
          //Se guarda el nuevo valor de los materiales
 
          console.log("Este es mi id ",id_fila,"inventario :",inventario_bases[id_fila].STOCK_ACTUAL )
          inventario_bases[id_fila].STOCK_ACTUAL=((inventario_bases[id_fila].STOCK_ACTUAL)-valor_unidades)
          inventario_bases[id_fila].STOCK_ACTUAL.toFixed(2);
          console.log(texto)
            //Subir la salida de los datos y actualizar el producto
            let mayuscula=texto[5].children[0].value;
            let mayuscula2=texto[6].children[0].querySelector(".button_puesto").textContent;
             let mayuscula4=texto[8].children[0].querySelector(".button_razon").textContent;
            let mayuscula3=texto[7].children[0].value;
                 let formData = new FormData();
               //   console.log(blob_convert)
               // console.log(typeof valor_dato_blob )
               console.log(valor_dato_blob)
      if(valor_dato_blob.size){
             formData.append('imagen', valor_dato_blob, 'imagen.jpg'); 
            //  blob_convert="";
             formData.append('consulta',`
                  INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
                   AREA_SOLICITANTE, LINEA, PROYECTO,IMAGEN_SALIDA,RAZON_SALIDA) VALUES (${id},${usuarios_base[i].ID_USUARIO},${inventario_bases[id_fila].ID_MATERIAL},
                   :a,${valor_unidades}, ${inventario_bases[id_fila].COSTO_UNITARIO*valor_unidades},'${mayuscula3.toUpperCase()}','${mayuscula.toUpperCase()}','${mayuscula2.toUpperCase()}',:b,'${mayuscula4.toUpperCase()}')
        `)
        formData.append('actualizar',`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
        `)
                 

            await fetch('./php/query_general/subir_imagen_query.php', {
               method: 'POST',
               body:  formData
            }).then((data)=>{
            return data
            }).then((respose)=>{
               return respose;
                  // console.log(respose)
            }).then((algo)=>{
               console.log(algo)
               // alert("Se actualizo el material favor de revisar los datos");
            }).catch(()=>{alert("Error al subir la salida de los datos")});
        }else{
         if(usuarios_base[i].N_NOMINA!=2){
         await  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:`
                  INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
                   AREA_SOLICITANTE, LINEA, PROYECTO,IMAGEN_SALIDA,RAZON_SALIDA) VALUES (${id},${usuarios_base[i].ID_USUARIO},${inventario_bases[id_fila].ID_MATERIAL},
                   :a,${valor_unidades}, ${inventario_bases[id_fila].COSTO_UNITARIO*valor_unidades},'${mayuscula3.toUpperCase()}','${mayuscula.toUpperCase()}','${mayuscula2.toUpperCase()}',
                   '1','${mayuscula4.toUpperCase()}')
        `,actualizar:`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
        `}).then(()=>{
                  // alert("Se actualizo el material favor de revisar los datos");
            })
         .catch(()=>{alert("Error al subir la salida de los datos")});
            
         }else{
            alert("El usuario 2 requiere evidencia de salida")
            return
         }
      }
            // Se espera la insersion de los datos
            // console.log(` INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
            //        AREA_SOLICITANTE, LINEA, PROYECTO,IMAGEN_SALIDA) VALUES (${id},${usuarios_base[i].ID_USUARIO},${inventario_bases[id_fila].ID_MATERIAL},
            //        :a,${valor_unidades}, ${inventario_bases[id_fila].COSTO_UNITARIO*valor_unidades},'${mayuscula3.toUpperCase()}','${mayuscula.toUpperCase()}','${mayuscula2.toUpperCase()}',
            //        ${(blob_convert)? blob_convert:'1'})`)
      //       
            //Se actualiza el valor de las piezas de salida
   let numero=filas.querySelector(".numero_unidad").value;
   N_piezas=N_piezas-numero;
   //colocar el valor final de las piezas
   //Si el punto de reorden supera el stock se inserta un reporte
   if(inventario_bases[id_fila].PUNTO_REORDEN >= inventario_bases[id_fila].STOCK_ACTUAL){
   var b= await fetch("./php/query_general/subir_datos.php", {
         method: "POST",
         headers: {
             'Accept': 'application/json',
             'Content-Type': 'application/json'
            },     
          body: JSON.stringify({ ID_ADMIN:id,actualizar:false,
            consulta:`INSERT INTO tb_reporte_maximos_min( ID_ADMIN, ID_MES, ID_MATERIAL, RAZON) VALUES (${id},:a,${inventario_bases[id_fila].ID_MATERIAL}, 'Minimo');
 `})
     }).then(async p=>{
      console.log(inventario_bases[id_fila].ID_MATERIAL)
      await Query_obtener_t("./php/query_general/enviar_correo.php", {
         ID_ADMIN:id,ID_MATERIAL: inventario_bases[id_fila].ID_MATERIAL,DESCRIPCION_MATERIAL: `${inventario_bases[id_fila].DESCRIPCION_MATERIAL}`,MODELO:`${inventario_bases[id_fila].MODELO}`,MARCA:`${inventario_bases[id_fila].MARCA}`,OPTIMO: inventario_bases[id_fila].STOCK_OPTIMO,
         STOCK:inventario_bases[id_fila].STOCK_ACTUAL,ALMACEN:inventario_bases[id_fila].ID_ALMACEN,STOCK_MINIMO:inventario_bases[id_fila].STOCK_MINIMO,
     }).then((response)=>{
console.log(response)
//  window.alert("Minimo alcanzado de "+ inventario_bases[id_fila].DESCRIPCION_MATERIAL)
     })
     
     })
   }
   form.querySelector(".valorp").innerHTML=N_piezas;
   // Se van eliminando las filas que se completaron
   filas.remove();
   // window.alert("Salida registrada correctamente ID " + id_fila);
            })
      // })
   }

   document.querySelector("#user_input").addEventListener("keydown", async (event)=>{
      let nombre_eleccion=document.getElementById("user_input").value;

      // console.log(nombre_eleccion.toUpperCase())
       if (event.key === 'Enter' &&  salidaButton.disabled==false){
         let nombre_eleccion=document.getElementById("user_input").value;
         document.getElementById("user_input").value="";
         
         for (let i = 0; i < usuarios_base.length; i++) {
            //Verificar que el usuario elegido exista
            if(usuarios_base[i].N_NOMINA==nombre_eleccion || usuarios_base[i].LINK_INFO==nombre_eleccion || usuarios_base[i].LINK_INFO ==intercambiarMayusculasMinusculas(nombre_eleccion)){
               try{
                  for (let ind = tabla.children.length-1; ind >=0 ; ind--) {
                     // Se llama a la funcion que sube cada valor de fila
                     await Salidas_subir(ind,i);
                      }    
                      valor_height_tabla=30
                     data_tabla[0].style.height= valor_height_tabla+"vh";
            
            }catch(error){
            console.log(error)
            alert(error)
         }
         let dialogo_usuario=document.querySelector("#favDialog").classList.remove('show');
         document.body.classList.remove('modal-open');
         document.querySelector('.modal-backdrop').remove();
        
         return;
         }
       
      }
        alert("Usuario no registrado");
        let dialogo_usuario=document.querySelector("#favDialog").classList.remove('show');
        document.body.classList.remove('modal-open');
        document.querySelector('.modal-backdrop').remove();
      
       }
   })

   //Al clickear el boton de salida
   salidaButton.addEventListener("click", async ()=>{


      let nombre_eleccion=document.getElementById("user_input").value;
      document.getElementById("user_input").value="";

      for (let i = 0; i < usuarios_base.length; i++) {
         //Verificar que el usuario elegido exista
         // console.log(usuarios_base[i].N_NOMINA==nombre_eleccion , usuarios_base[i].LINK_INFO,nombre_eleccion , usuarios_base[i].LINK_INFO ,intercambiarMayusculasMinusculas(nombre_eleccion))
         if((usuarios_base[i].N_NOMINA==nombre_eleccion || usuarios_base[i].LINK_INFO==nombre_eleccion || usuarios_base[i].LINK_INFO ==intercambiarMayusculasMinusculas(nombre_eleccion)) && nombre_eleccion!=""){
            
            try{
               for (let ind = tabla.children.length-1; ind >=0 ; ind--) {
                  // Se llama a la funcion que sube cada valor de fila
                   await Salidas_subir(ind,i);
                   }    
                   valor_height_tabla=30
                     data_tabla[0].style.height= valor_height_tabla+"vh";
                     blob_convert="";
         
         }catch(error){
         console.log(error)
         alert(error)
      }
      return;
      }
   }
     alert("Usuario no registrado");
    })
//   var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
//   window.onclick = function(event) {
  
//    if (event.target == añadirDialog||event.target==favDialog || event.target==  ayudaDialog) {
//    añadirDialog.close();
//    favDialog.close();
//    ayudaDialog.close();
//    }
//    if (event.target!=imagen_menu){
//         barra.style.display="none"
//    }

// }
// Verifica si se regreso a la pagina en lugar de ingresar
   const data_tabla= document.getElementsByClassName("tabla");
   var valor_height_tabla=30;
codigo_barras='';
window.addEventListener('pageshow', (event) => {
   if (event.persisted) {
       window.location.href = 'index.html';
   }})
   // Guarda cuando se presiona cualquier tecla
   form.addEventListener('keydown', (event) => {
      // console.log(document.activeElement,document.querySelector("#user_input"))
    // Si enter
      if (event.key === 'Enter' && codigo_barras!=='' && document.activeElement!= document.querySelector("#user_input")) {
            console.log(codigo_barras)
            //Si es un valor null retorna valor de escaner invalido
            if (codigo_barras.toString()=="NaN" ||codigo_barras<0 ||parseInt(codigo_barras).toString()=="NaN"){
               codigo_barras="";
               alert("Valor de escaner invalido");
               return
            }
            let division_codigo=parseInt(codigo_barras)
            let valor_codigo=inventario_bases[division_codigo]
            // Si es un valor numerico
            if(valor_codigo){
               console.log(valor_codigo)
               try{
                  //Crear la fila donde se escribira el inventario que se eligio
                  var añadir=document.createElement("tr");
              
                  añadir.innerHTML=crear_Tabla(valor_codigo);
                  tabla.append(añadir);
                  N_piezas++;
                  //inicializar la funcionalidad de los botones
                  sum_rest(tabla.children.length-1)
               window.scrollTo(0, document.body.scrollHeight);
                  if(valor_height_tabla<70){
             valor_height_tabla+=10
             data_tabla[0].style.height= valor_height_tabla+"vh";
        }
               }catch(error){
                  console.log(error)
               }
               codigo_barras="";
               return;
            }
         alert("Inventario no encontrado");
        codigo_barras="";
     }
     // Si es Enter el valor guardando se reinicia
     if(codigo_barras==="Enter"){
      codigo_barras=""
     }
     //Si es shift no guarda nada
     if(event.key!=="Shift"){
      codigo_barras+=event.key
     }
     
   })
   //Abrir el cuadro de ayuda
   var boton_ayuda=document.querySelector(".ayuda_button");

   var ayudaDialog = document.getElementById("ayuda_dialog");
    ayudaDialog.addEventListener("hidden.bs.modal",()=>{
      console.log("s")
      boton_ayuda.blur();
      // ayudaDialog.showModal();
   })