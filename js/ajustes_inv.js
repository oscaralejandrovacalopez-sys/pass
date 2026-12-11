const form = document.querySelector("body");
const boton_iniciar_ajuste= document.querySelector("#INICIAR_AJUSTE");
const fecha_ajuste=document.querySelector("#fecha_fin");
fecha_ajuste.value=new Date().toISOString().substring(0,10);
const spinner = document.getElementById('spinner_d');
 const miModal = new bootstrap.Modal(document.getElementById('spinner'));
 var tabla=form.querySelector(".tabla_cuerpo");
 const material_actual=document.querySelector("#Actuales");
 const material_real=document.querySelector("#Real_stock");
 const material_modificado=document.querySelector("#Modificado_stock");
 const eliminar_ajuste=document.querySelector("#conf_ajuste");
 const guardar_ajuste=document.querySelector("#guardar_ajuste")
var inventario_bases=[]
 var input_posicion ="";
 var valor_temp_piezas="";
var stock=[];
var ALMACEN_VAR="";
var id="";
var data_found=false;
var valor_total=[0,0,0];
var piezas_totales=[0,0,0];
var materiales_totales=[0,0,0];
var descripciones=[];
var modelos=[];
var revision=[];
var ajustes_ids=[];
const input_busqueda=form.querySelector(".input_actualizar");

function agregar_lista(){
    //declarar la funcionalidad al cambiar texto
    input_busqueda.addEventListener("input",()=>{ 
      let results=[]
      if(!valor_indefinido(descripciones[0]))return
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()===""){
         console.log("d")
         // tabla.innerHTML=info_temp;
         
         // let color_fila=true;
         //    color_fila=true;
         //  return;
         let valor_vacio=2;
         if(valor_dropdown.textContent=="Revisados"){
            valor_vacio=1;
         }else if(valor_dropdown.textContent=="Sin revisar"){
            valor_vacio=0;
         }
       tabla.innerHTML="";
         for (let index = 0; index < inventario_bases.length; index++) {

            if(valor_vacio==1){
               if(revision[index]){
                  crear_Tabla(inventario_bases[index]);
               }
            }else if(valor_vacio==0){
               if(!revision[index]){
                  crear_Tabla(inventario_bases[index]);
               }
            }else{
                  crear_Tabla(inventario_bases[index]);

            }
            // results.push( inventario_bases[index]);
            
            
         }
         return;
       }
       
       contador_objetos_select=0;
      contador_piezas_select=0
      contador_valor_select=0
       let valor_true_false=false;
       //Ciclo para añadir los elementos que incluyan lo que se escriba
   
        //  console.log(lista_buscador)
       switch (valor_dropdown.textContent) {
         case "Todos los inventarios":
          for (let index = 0; index < descripciones.length; index++) {
            if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) ||  modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
                      results.push( inventario_bases[index])
               }
            }
          break;
        case "Revisados":
          for (let index = 0; index < descripciones.length; index++) {
            if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) ||  modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
                     if( revision[index]){
                      results.push( inventario_bases[index])
                     }
               }
            }
          break;
          case "Sin revisar":
            for (let index = 0; index < descripciones.length; index++) {
               if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) ||  modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
                if(!revision[index]){
                      results.push( inventario_bases[index])
                     }
                }
              }
            break;
         default:
          break;
       }
       //eliminar datos de la lista
       tabla.innerHTML="";
    if(results.length>0){
       for (let i = 0; i < results.length; i++) {
      //   contador_objetos_select++;
      //   contador_piezas_select=contador_piezas_select+parseInt(results[i].STOCK_ACTUAL);
      //   contador_valor_select=parseFloat(contador_valor_select)+parseFloat(calculo_total(results[i].COSTO_UNITARIO,results[i].STOCK_ACTUAL));
             //Inicializar la tabla
          crear_Tabla(results[i]);
      
       }
    }
//      document.querySelector(".Numero_cargados").textContent=contador_objetos_select
//   document.querySelector(".Numero_piezas_cargados").textContent=parseInt(contador_piezas_select);
//   document.querySelector(".Numero_valor_cargados").textContent="$ "+parseInt(contador_valor_select);
   })
    
 }
async function cambio_check(evento,modifi_piezas=false){
   console.log("Cambio");
   let id_mod_ajuste=evento.parentElement.id
   let id_material=evento.id
   let revisado=!evento.checked
   let valor_p_pieza = evento.parentElement.parentElement.parentElement.children[5].id;
   let pieza_real = evento.parentElement.parentElement.parentElement.children[6].textContent;
   let calculo_valor_real = ( parseFloat(valor_p_pieza)*parseFloat(pieza_real)).toFixed(3)
   // console.log(calculo_valor_real,valor_p_pieza,pieza_real)
   evento.parentElement.parentElement.parentElement.children[7].textContent=calculo_valor_real
// console.log(pieza_real,valor_actual,revisado,id_mod_ajuste,id_material)
// console.log()
await verificar_sesion_activa().then(async ({ID,almacen,privilegios})=>{
   if(privilegios==2 || privilegios==3){
         location.href="./menu_principal.html"
   }
  id=ID
  let separar_almacen=almacen.split(",");
  ALMACEN_VAR=separar_almacen[0];
  if(separar_almacen.length > 1){
      alert("Seleccione solo un almacen");
      Menu_principal()
  }else{
   await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
      UPDATE tb_ajuste_mod SET REVISADO=${revisado} ,MATERIAL_NUEVO = ${parseFloat(pieza_real)},VALOR_ACTUAL=${parseFloat(calculo_valor_real)} WHERE ID_AJUSTE_MOD=${id_mod_ajuste} 
   `}).then((response)=>{
      // console.log(id_mod_ajuste,ajustes_ids)
      let ajuste_index_mod = ajustes_ids.indexOf(parseInt(id_mod_ajuste))
      // console.log(ajuste_index_mod)
      let contar=0;
      if(revisado){
         contar=1;
      }else{
         pieza_real=-1*parseFloat(pieza_real)
         calculo_valor_real=-1*parseFloat(calculo_valor_real)
         contar=-1
      }
      
      valor_total[1]=parseFloat(valor_total[1])+parseFloat(calculo_valor_real)
      valor_total[2]=parseFloat((valor_total[1]-valor_total[0]).toFixed(2))
      piezas_totales[1]=(parseFloat(piezas_totales[1])+parseFloat(pieza_real)).toFixed(2)
      piezas_totales[2]=(parseFloat(piezas_totales[1])-parseFloat(piezas_totales[0])).toFixed(2)
      materiales_totales[2]=materiales_totales[2]+contar

      inventario_bases[ajuste_index_mod].MATERIAL_NUEVO = pieza_real
      inventario_bases[ajuste_index_mod].VALOR_ACTUAL = calculo_valor_real
      inventario_bases[ajuste_index_mod].REVISADO = revisado

      revision[ajuste_index_mod] = revisado
      // inventario_bases[ajuste_index_mod].MATERIAL_NUEVO =
       material_real.children[2].children[1].children[0].textContent=piezas_totales[1];
         material_real.children[3].children[1].children[1].textContent=separar_info( parseInt(valor_total[1]).toString());

         material_modificado.children[1].children[1].children[0].textContent=materiales_totales[2];
         material_modificado.children[2].children[1].children[0].textContent=piezas_totales[2];
         material_modificado.children[3].children[1].children[1].textContent= separar_info( parseInt(valor_total[2]).toString());

 })
  }

})
// .catch(()=>{alert("Hubo un error al actualizar") 
// location.reload();})
}
var evento_anterior="";
 const valor_dropdown=document.querySelector(".button_drop_busq");
var lista_drop_busq=document.querySelector(".lista_drop_busq");
   lista_drop_busq.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    if(evento_anterior!= valor_puesto){
    document.getElementById("adir_input").placeholder=`Busqueda por: ${event.target.textContent}`;
    document.querySelector(".button_drop_busq").textContent=valor_puesto;
      let valor_vacio=2;
         if(valor_dropdown.textContent=="Revisados"){
            valor_vacio=1;
         }else if(valor_dropdown.textContent=="Sin revisar"){
            valor_vacio=0;
         }
       tabla.innerHTML="";
         for (let index = 0; index < inventario_bases.length; index++) {

            if(valor_vacio==1){
               if(revision[index]){
                  crear_Tabla(inventario_bases[index]);
               }
            }else if(valor_vacio==0){
               if(!revision[index]){
                  crear_Tabla(inventario_bases[index]);
               }
            }else{
                  crear_Tabla(inventario_bases[index]);

            }
            // results.push( inventario_bases[index]);
            
            
         }
         evento_anterior=valor_puesto;
      }
   })

function crear_modificador(evento,enter_true=false){
   if(evento.id!="Modifi_01"){
   if(input_posicion!=""){
      
      let realizar_modificacion=true;
      let valor_posicion=input_posicion.children[0].value
      // console.log(valor_posicion)
      if(valor_posicion==="" && !esNumero(valor_posicion)){
         alert("Favor de escribir un valor valido");
         input_posicion.children[0].focus()
         return;
      }
      input_posicion.id=""

      let resultado_checked=input_posicion.parentElement.children[8].children[0].children[0].checked
      input_posicion.innerHTML=""
      input_posicion.textContent=valor_posicion;
      if(valor_temp_piezas==valor_posicion.toString() && valor_temp_piezas !== ""){
         realizar_modificacion=false;
      }  
      if(resultado_checked==false && valor_posicion.toString()!= "0.00" && valor_temp_piezas!=valor_posicion.toString()){
         let resultado_confirm=confirm("¿Esta seguro de modificar de nuevo este material?");
         // console.log(a);
         if(!resultado_confirm){
            input_posicion.textContent=valor_temp_piezas;
            realizar_modificacion=false;

         }
      }
      if(realizar_modificacion){
         input_posicion.parentElement.children[8].children[0].children[0].checked=false
         cambio_check(input_posicion.parentElement.children[8].children[0].children[0],true)
      }
      input_posicion.parentElement.children[8].children[0].children[0].disabled=false
      if(!enter_true){
      input_posicion=evento
      let valor_posicion2= evento.textContent;
      if(valor_posicion2=="0.00"){
         valor_temp_piezas="";
      }else{
          valor_temp_piezas=valor_posicion2;
      }
      

      input_posicion.innerHTML="";
      
       let input_temp = document.createElement("input");
            input_temp.className="form-check-input Input_fomulario"
            input_temp.value=valor_temp_piezas;
            input_temp.min="0";
            input_temp.type="number";
            input_temp.onkeydown=(key)=>{
               if(key.key==="Enter"){
                  key.target.parentElement.id=""
                  crear_modificador(key.target,true)
               }
            }
            input_posicion.append(input_temp);
            input_temp.focus();
         }else{
            input_posicion="";
         }
      // input_posicion=0
   }else{
      let valor_posicion= evento.textContent;
      if(valor_posicion=="0.00"){
         valor_temp_piezas="";
      }else{
          valor_temp_piezas=valor_posicion;
      }
     
      input_posicion=evento
      
      input_posicion.innerHTML="";
       let input_temp = document.createElement("input");
            input_temp.className="form-check-input Input_fomulario"
            input_temp.value=valor_temp_piezas;
            input_temp.min="0";
            input_temp.type="number";
            input_temp.onkeydown=(key)=>{
               if(key.key==="Enter"){
                  key.target.parentElement.id=""
                  crear_modificador(key.target,true)
               }
            }
            input_posicion.append(input_temp);
            input_temp.focus();

      }
      // let input_temp="<input type=number ></input>"
      if(!enter_true){
      evento.id="Modifi_01"
      input_posicion.parentElement.children[8].children[0].children[0].disabled=true
      }
   }
   
}
// verificar que hay sesion iniciada
function crear_Tabla(tabla_in){
 
   //Declarar la variable con los valores de la fila
       var fila_a=`
    
    <td scope="row">Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td style="background-color: #eee;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;" class="almacen_id texto_con_espacios" id="${tabla_in.ID_ALMACEN}">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td class="texto_con_espacios">${tabla_in.MARCA}</td>
    <td class="texto_con_espacios">${tabla_in.MODELO}</td>
    <td>${tabla_in.MATERIAL_ANTERIOR}</td>
    <td id="${tabla_in.COSTO_UNITARIO}" >${tabla_in.VALOR_ANTERIOR}</td>
    <td onclick="crear_modificador(this)" >${tabla_in.MATERIAL_NUEVO}</td>
    <td>${tabla_in.VALOR_ACTUAL}</td>
    
    <td style="padding-right: 4.1%;
    padding-left: 4.1%;">
    <label class="container_check" id=${tabla_in.ID_AJUSTE_MOD}>
  <input type="checkbox" id="${tabla_in.ID_MATERIAL}" ${(tabla_in.REVISADO)?(""):('checked="checked"')} onchange="cambio_check(this)" >
  <div class="checkmark"></div>
</label>
</td>
     `
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            // if (parseInt(tabla_in.STOCK_ACTUAL)<parseInt(tabla_in.PUNTO_REORDEN)){
            //     tabla.prepend(añadir);
            //     return;
            //         }
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
}
function calculo_total(costo,piezas){
    resultado=parseFloat(piezas)*parseFloat(costo);
return resultado.toFixed(2);
}
verificar_sesion_activa().then(async ({ID,almacen})=>{
   id=ID
  let separar_almacen=almacen.split(",");
  ALMACEN_VAR=separar_almacen[0];
  if(separar_almacen.length > 1){
      alert("Seleccione solo un almacen");
      Menu_principal()
  }
  else{
       await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
 SELECT tb_ajuste_mod.*,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,NUMERO_ESTANTE,LETRA_ESTANTE,NIVEL_ESTANTE,YEAR,MES,DIA
 FROM tb_ajuste_mod
 INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_ajuste_mod.ID_MATERIAL INNER JOIN tb_ubicacion on tb_ubicacion.ID_UBICACION=tb_material.ID_UBICACION 
 INNER JOIN tb_mes ON tb_mes.ID_MES=tb_ajuste_mod.ID_MES
 WHERE MATERIAL_ACTIVO=1 and tb_material.ID_ALMACEN=${separar_almacen[0]} AND GUARDADO=0`}).then((response)=>{
      console.log(response);
      let material_suma=0;
      let valor_suma=0;
      let pieza_suma=0;
         let valor_suma2=0;
      let pieza_suma2=0;
      if(response.length){
         inventario_bases=response
         fecha_ajuste.value=formatDateToInput(new Date(response[0].YEAR,parseInt(response[0].MES) -1,response[0].DIA))
         data_found=true
         for (let index = 0; index < response.length; index++) {
            let data=response[index]
            descripciones.push(response[index].DESCRIPCION_MATERIAL);
            modelos.push(response[index].MODELO);
            revision.push(response[index].REVISADO)
            ajustes_ids.push(response[index].ID_AJUSTE_MOD)
            crear_Tabla(data)
            // stock.push(response[index].);
            valor_suma=parseFloat(data.VALOR_ANTERIOR)+valor_suma
            pieza_suma=parseFloat(data.MATERIAL_ANTERIOR)+pieza_suma
            // console.log(valor_total[0])
            // console.log(parseFloat(data.VALOR_ANTERIOR),valor_total[0])
            if(data.REVISADO==1){
               valor_suma2=parseFloat(data.VALOR_ACTUAL)+valor_suma2;
               pieza_suma2=parseFloat(data.MATERIAL_NUEVO)+pieza_suma2;
               material_suma++
            }
            // console.log("si")
         }
         agregar_lista()
         valor_total[0]=valor_suma.toFixed(2)
         valor_total[1]=valor_suma2.toFixed(2)
         piezas_totales[0]=pieza_suma.toFixed(2)
         piezas_totales[1]=pieza_suma2.toFixed(2)
         // console.log(valor_suma,valor_suma2,pieza_suma,pieza_suma2)
         materiales_totales[1]=response.length
         materiales_totales[0]=response.length
         materiales_totales[2]=material_suma;
         valor_total[2]=parseFloat(( valor_total[1]-valor_total[0]).toFixed(2))
         piezas_totales[2]=parseFloat((piezas_totales[1]-piezas_totales[0]).toFixed(2))
         
         material_actual.children[1].children[1].children[0].textContent=materiales_totales[0];
         material_actual.children[2].children[1].children[0].textContent=piezas_totales[0];
         material_actual.children[3].children[1].children[1].textContent=separar_info( parseInt(valor_suma).toString());

         material_real.children[1].children[1].children[0].textContent=materiales_totales[1];
         material_real.children[2].children[1].children[0].textContent=piezas_totales[1];
         material_real.children[3].children[1].children[1].textContent=separar_info( parseInt(valor_suma2).toString());

         material_modificado.children[1].children[1].children[0].textContent=materiales_totales[2];
         material_modificado.children[2].children[1].children[0].textContent=piezas_totales[2];
         material_modificado.children[3].children[1].children[1].textContent= separar_info( parseInt(valor_total[2]).toString());


      }else{
         console.log("hola")
      }
 })
}
})
async function actualizar_salidas_ajuste(material){
   
   let ajuste_id_material=material[0]["ID_MATERIAL"]
  if(parseInt(valor_total[2])>=0){
   //      let result_resta=valor_siguiente-valor_inv_anterior
      await Query_obtener_t("./php/query_general/subir_datos.php",{ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ, CONCEPTO) 
                     VALUES (${id},${ajuste_id_material},:a,0.00,${valor_total[2]} ,'N/A','N/A', 'Ajuste Material');
                     `}).then(data=>{
                console.log(data)
            })
         }        
            else{
            await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_salida(ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA) 
                     VALUES (${id},(SELECT ID_USUARIO FROM tb_usuario where N_NOMINA=1),${ajuste_id_material},:a,0.00,${(parseFloat(valor_total[2])*-1).toFixed(3)},'AJUSTE','OTRO','AJUSTE','Ajuste Salida')
                     `}).then(data=>{
                     })
                  }
       if(parseInt(piezas_totales[2])>=0){
       await Query_obtener_t("./php/query_general/subir_datos.php",{ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ, CONCEPTO) 
                     VALUES (${id},${ajuste_id_material},:a,${piezas_totales[2]},0.00 ,'N/A','N/A', 'Ajuste Material');
                     `}).then(data=>{
                console.log(data)
            })}        
            else{
            await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_salida(ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA) 
                     VALUES (${id},(SELECT ID_USUARIO FROM tb_usuario where N_NOMINA=1),${ajuste_id_material},:a,${(parseFloat(piezas_totales[2])*-1).toFixed(3)},0.00,'AJUSTE','OTRO','AJUSTE','Ajuste Salida')
                     `}).then(data=>{
                     })
                  }
   await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
UPDATE tb_ajuste_mod T1
 INNER JOIN tb_material T2 ON T2.ID_MATERIAL=T1.ID_MATERIAL 
 SET T1.GUARDADO=1, T2.STOCK_ACTUAL=T1.MATERIAL_NUEVO
 WHERE T2.MATERIAL_ACTIVO=1 and T2.ID_ALMACEN=${ALMACEN_VAR} AND T1.GUARDADO=0`}).then((response)=>{
   alert("Inventario actualizado!!");
   console.log(response)
   location.reload()
   }).catch(()=>{

      alert("Ocurrio un error al actualizar");
      location.reload()
   })
}

eliminar_ajuste.addEventListener("click",()=>{
// inventario_bases[index]
// tb_material.ID_ALMACEN=${separar_almacen[0]} AND GUARDADO=0
verificar_sesion_activa().then(async ({ID,almacen})=>{
   id=ID
  let separar_almacen=almacen.split(",");
  ALMACEN_VAR=separar_almacen[0];
  if(separar_almacen.length > 1){
      alert("Seleccione solo un almacen");
      Menu_principal()
  }
  else{
       await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
DELETE T1 
 FROM tb_ajuste_mod T1
 INNER JOIN tb_material T2 ON T2.ID_MATERIAL=T1.ID_MATERIAL 
 WHERE MATERIAL_ACTIVO=1 and T2.ID_ALMACEN=${separar_almacen[0]} AND GUARDADO=0`}).then((response)=>{
   console.log(response)
   location.reload()
   })}
   }).catch(()=>{
      alert("Ocurrio un error al actualizar");
      location.reload()
   })
})
guardar_ajuste.addEventListener("click",()=>{
   if(materiales_totales[2]<materiales_totales[0]){
      alert("Revise todos los materiales antes de continuar");
      return;
   }
// inventario_bases[index]
// tb_material.ID_ALMACEN=${separar_almacen[0]} AND GUARDADO=0
verificar_sesion_activa().then(async ({ID,almacen})=>{
   id=ID
  let separar_almacen=almacen.split(",");
  ALMACEN_VAR=separar_almacen[0];
  if(separar_almacen.length > 1){
      alert("Seleccione solo un almacen");
      Menu_principal()
  }
  else{
   var data_material=0;
      await Query_obtener_t("./php/query_general/obtener_tabla.php",{ID_ADMIN:id,consulta:`
                     SELECT * FROM tb_material WHERE ID_ALMACEN=${ALMACEN_VAR} AND MATERIAL_ACTIVO=0 AND SOBRENOMBRE="M@tEri@l @JVst3__ADMIN";
                     `}).then(async data=>{
                        if(data.length){
                           data_material=data
                           actualizar_salidas_ajuste(data_material)
                        }else{
                           
                                 await Query_obtener_t("./php/query_general/subir_datos.php",{ID_ADMIN:id,consulta:false,actualizar:`
                                    INSERT INTO tb_material(ID_UBICACION, DESCRIPCION_MATERIAL, MARCA,MODELO, TIPO_REFACCION, CLIENTE, TIEMPO_ENTREGA, CRICTICIDAD, STOCK_ACTUAL, STOCK_MINIMO, PUNTO_REORDEN, STOCK_OPTIMO, STOCK_MAXIMO, UNIDAD_MATERIAL, COSTO_UNITARIO, CONSUMO_MES, TIEMPO_CONSUMO,ID_ALMACEN,MATERIAL_ACTIVO,SOBRENOMBRE)
                        VALUES (1,'AJUSTE INVENTARIO','','','','',0,'',0,0,0,0,0,'',0,0,0,${ALMACEN_VAR},0,"M@tEri@l @JVst3__ADMIN");
                              `}).then(async data=>{
                                    await Query_obtener_t("./php/query_general/obtener_tabla.php",{ID_ADMIN:id,consulta:`
                                 SELECT * FROM tb_material WHERE ID_ALMACEN=${ALMACEN_VAR} AND MATERIAL_ACTIVO=0 AND SOBRENOMBRE="M@tEri@l @JVst3__ADMIN";
                              `}).then(data=>{
                                    data_material=data
                                    actualizar_salidas_ajuste(data_material)
                                 
                              })
                              })
                  
                        }
            })
         
         }
   

           })
         })

boton_iniciar_ajuste.addEventListener("click",async ()=>{
   if(data_found){
      alert("Termine el inventario anterior antes de continuar");
      setTimeout(async () => {
     spinner.style.animation = 'none';
      miModal.hide();
    }, 1000);
   }
      else{
     spinner.style.animation = 'spin 2s linear infinite';
    miModal.show();
    await Query_obtener_t("./php/peticiones/iniciar_inventario.php",{ ID_ADMIN:id,ALMACEN_DATO:ALMACEN_VAR}).then((response)=>{
      console.log(response);
      if(response){
         console.log("si")
      }else{
         console.log("hola")
      }
      setTimeout(async () => {
     spinner.style.animation = 'none';
                   miModal.hide()
         location.reload();
    }, 1000);
   })
}
})
