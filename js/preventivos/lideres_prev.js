const form = document.querySelector("body");
var fecha_final=document.querySelector("#fecha_fin");
var fecha_inicio=document.querySelector("#fecha_in");
var tabla=form.querySelector(".tabla_cuerpo");
const input_busqueda=form.querySelector(".input_actualizar");
var tabla_inicial=document.createElement("tbody");
tabla_inicial.className="tabla_cuerpo";
 const valor_dropdown=document.querySelector(".button_drop_busq");
 const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
var dia=fecha.getDay();
var tb_diccionario_tablas={};
var diccionario_salidas={};
var ID_USUARIO=0;

mes++
let dates=new Date
// fecha_final.value=dates.toISOString().substring(0,10);
// fecha_inicio.value=new Date(año,mes-3,1).toISOString().substring(0,10);
// var fecha_fin_value=fecha_final.value.split("-");
// var fecha_inicio_value=fecha_inicio.value.split("-");
const dato_guardado_titulo=document.getElementsByClassName("titulo_salidas")[0]
// dato_guardado_titulo.textContent=`Salidas ${fecha_inicio.value} a ${fecha_final.value}`
var Btn_descargar=document.querySelector(".Btn_descargar button")

var lista_drop_busq=document.querySelector(".lista_drop_busq");
var lista_drop_Col1 =document.querySelector(".lista_drop_Col1");
// lista_drop_Col1.
var button_drop_selector =document.querySelector(".button_drop_selector");
var select_query="";
var group_query="";
var filtro_activo="MAQUINA";
function busqueda(props){
//    console.log(tb_diccionario_tablas)
let valor_check=props.checked;
tb_diccionario_tablas[props.id][0]=valor_check
if(valor_check){
    filtro_activo=props.id
    document.getElementById("adir_input").value="";
}else{
  document.getElementById(props.id).parentElement.children[1].textContent="";
  filtro_activo="";
  let diccionario_keys=Object.keys(tb_diccionario_tablas)
  // console.log(tb_diccionario_tablas)
  tb_diccionario_tablas[props.id][1]="";
  
  diccionario_keys.forEach(data=>{
     
    if(tb_diccionario_tablas[data][0]){
      // console.log(tb_diccionario_tablas[data],data)
      filtro_activo=data
    }
  })
}
}

let dia_hoy= new Date();
var ID_SEMANA_ACTUAL=0;
var año_actual=new Date().getFullYear()

        // var today_C=new Date(date.getFullYear() ,0 ,dias);
        var [dia_semana,id_mes_tabla]=getWeekNumber(dia_hoy);
        console.log(dia_semana)
        var dia_siguiente=dia_semana;
        var año_siguiente=año_actual;

        if(dia_semana==52){
                dia_siguiente=1;
                año_siguiente+=1;

        }else{
                dia_siguiente+=1;
        }

Btn_descargar.addEventListener("click",()=>{
    convertidor_excel(diccionario_mod,dato_guardado_titulo.textContent,Object.keys(tb_diccionario_tablas))
})
function privilegios_admin(privilegios){
if(privilegios>2){
salir_ventana()
         }
}


async function inicio_muestra(Select,where) {
   tabla.innerHTML="";

diccionario_mod={}
    await verificar_sesion_activa().then(async ({ID,privilegios})=>{
         ID_USUARIO=ID;
         privilegios_admin(privilegios)

        //  let id=ID
        //  let separar_almacen=almacen.split(",");
        // separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
        // console.log(where
        // )
     await Query_obtener_t("../php/query_general/obtener_tabla.php",{ ID_ADMIN:ID,consulta:`
                ${Select} ${where}
                `}).then(respose=>{

        if(respose.length){
            if(respose.length>10000){
                alert("Maximo de datos mostrados alcanzados, cambie el rango de fechas")
            }
           let valor_llaves = Object.keys(respose[0]);
         var total_cantidad=0
        var total_faltantes=0
         diccionario_salidas={};
         if(respose.length!=1){
            total_cantidad=respose.length
         }else{
            if(respose[0].ESTACION=="TOTAL_MAQUINA"){
                total_cantidad=respose[0].MAQUINA;
                total_faltantes=respose[0].CODIGO;
            respose[0].MAQUINA="TOTAL_MAQUINA";
            respose[0].CODIGO="TOTAL_MAQUINA";
            }else{
            total_cantidad=respose.length
                total_faltantes=0
            }
         
         }
        //  var total_precio=0;
        for (let index = 0; index < respose.length; index++) {
            let texto_revision="Revisar preventivo";
            let color_revision="warning";
            let estado_boton=true;
          //  let dato_id=respose[index]["ID_REPORTE_MANTENIMIENTO"]
            let fila_a="";
            // total_cantidad=total_cantidad+parseFloat(respose[index]["CANTIDAD"])
            // total_precio=total_precio+parseFloat(respose[index]["PRECIO"])
            if(respose[index]["ESTATUS"]==1){
            total_faltantes=total_faltantes+1;
            }
            valor_llaves.forEach(element => {
            if(index==0){
                 diccionario_salidas[element]=[]
                diccionario_mod[element]=[]
            }
            // console.log(index,diccionario_salidas[element],diccionario_salidas,element)
            diccionario_salidas[element].push(respose[index][element]);
           diccionario_mod[element].push(respose[index][element]);
           console.log(diccionario_mod[element],diccionario_mod,element)
           if(element=="ESTATUS"){
            if(respose[index][element]==1){
              
              
                fila_a=fila_a+`<td >Completado</td>`;
            }else{
              if(respose[index]["REALIZADO_TECNICO"]==1){
                texto_revision="Revisar preventivo";
                color_revision="warning";
                estado_boton="";
              }else{
                texto_revision="No realizado por técnico";
                color_revision="danger";
                estado_boton="disabled";
              }
              
                fila_a=fila_a+`<td ><button class="btn btn-${color_revision}" ${estado_boton} onclick="revisar_preventivo(this)">${texto_revision}</button></td>`;
            }
           }else if(element=="ID_REPORTE_MANTENIMIENTO" || element=="ID_USUARIO" || element=="REALIZADO_TECNICO" ){

           }else if(element=="MAQUINA" ){
            fila_a=fila_a+`<td class="maquina_fila" ID="${respose[index]["ID_REPORTE_MANTENIMIENTO"]}">${respose[index][element]}</td>`;

           }else if(element=="ENCARGADO" ){
            fila_a=fila_a+`<td class="usuario_fila" ID="${respose[index]["ID_USUARIO"]}">${respose[index][element]}</td>`;

           }
           else{
            fila_a=fila_a+`<td >${respose[index][element]}</td>`;
           }
            
             
            });
            
             var añadir=document.createElement("tr");
            añadir.innerHTML=fila_a;
            tabla.append(añadir);
        } 
        if(where==""){
        //   total_precio=parseFloat(respose[0]["PRECIO"]);
        //   total_faltantes=parseFloat(respose[0]["FALTANTES"]);
        }
 tabla_inicial.innerHTML=tabla.innerHTML;
        // agregar_lista();
            
        }
cantidad_fotter.textContent=`${total_cantidad} registros`; 
precio_fotter.textContent=`${total_faltantes} registros`; 


     })
}
)

}

async function revisar_preventivo(props){
  // console.log(props)
   await verificar_sesion_activa().then(async ({ID,privilegios})=>{
         ID_USUARIO=ID;
         privilegios_admin(privilegios)
    await Query_obtener_t("../php/query_general/obtener_tabla.php",{consulta:`SELECT ID_TIEMPO_PREVENTIVO FROM tb_tiempo_preventivo WHERE ID_REPORTE_MANTENIMIENTO=${props.parentElement.parentElement.children[0].getAttribute("ID")} AND REALIZADO_TECNICO=1`})
    .then(async respose=>{
        if(respose.length){
      
    // Lógica para revisar el preventivo
    let id_actividad=props.parentElement.parentElement.children[0].getAttribute("ID");
    let id_usuario=props.parentElement.parentElement.children[4].getAttribute("ID");
    window.open(`firmar_actividad.php?id=${encodeURIComponent(id_actividad)}&data_pass=${encodeURIComponent(id_actividad*ID_USUARIO+76)}`); //Letra L ascii
  }
  else{
    alert("El preventivo no ha sido realizado por el técnico, no se puede revisar");
  }
})
})
}

let cantidad_fotter=document.querySelector(".total_cantidad");
let precio_fotter=document.querySelector(".total_precio")
verificar_sesion_activa().then(async ({ID,privilegios})=>{
         ID_USUARIO=ID;
         privilegios_admin(privilegios)
    let id=ID
     await Query_obtener_t("../php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
                SELECT * FROM tb_diccionario_tablas where NOMBRE_TABLA="PREVENTIVOS_LIDERES";
                `}).then(respose=>
    {   
        //si es array se hace con ciclo y si no, solo se llama la primera
        if(respose[0])
        {
            
            respose[0].TABLAS_QUERY.split(",");
            let respuesta_dic=respose[0].TABLAS_QUERY.split(",");
            
            for (let index = 0; index < respuesta_dic.length; index++) {
                tb_diccionario_tablas[respuesta_dic[index]]=[false,""];
            }  tb_diccionario_tablas["MAQUINA"]=[true,""];

        }
     })

})
// const handler = (props) => {
//   Actualizar_tabla(props);
// };

const titulos_tabla=document.querySelector(".titulos_tabla");
const fotter_tabla=document.querySelector("tfoot tr");

 async function llamar_datos(nombre){
    tabla.innerHTML="";
    let titulo_tb=document.createElement("th");
    
    titulo_tb.innerHTML=
    `<div class="Titulo_mover">
        <label>${nombre}</label>
        <button class="triangulo-abajo"></button>
    </div>`
    titulo_tb.addEventListener("click",handler)
    titulos_tabla.append(titulo_tb);
    let fotter_tb=document.createElement("th");
    fotter_tb.innerHTML=
    `<div class="nueva_fila"></div>`
    
    fotter_tabla.append(fotter_tb)
 }

async function buscar_coincidencia(){
 await verificar_sesion_activa().then(async ({ID,privilegios})=>{
         ID_USUARIO=ID;
         privilegios_admin(privilegios)
        //  let separar_almacen=almacen.split(",");
        // separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
       let valores_dic=Object.keys(tb_diccionario_tablas)
       let having="HAVING "
       valores_dic.forEach(element=>{
        // console.log(tb_diccionario_tablas[element][0])
          if (tb_diccionario_tablas[element][0]){
       
                having=having+ `${element} LIKE '%${tb_diccionario_tablas[element][1]}%' AND `
            
              
          }
       })
       having=having.slice(0,-4)
       inicio_muestra(`
     SELECT tb_reporte_mantenimiento.ID_REPORTE_MANTENIMIENTO,tb_maquina.NOMBRE_EQUIPO AS MAQUINA,CODIGO,NOMBRE_LINEA AS LINEA, NOMBRE_ESTACION AS ESTACION, NOMBRE_USUARIO AS ENCARGADO, tb_reporte_mantenimiento.ID_USUARIO AS ID_USUARIO,REALIZADO AS ESTATUS,IF(REALIZADO_TECNICO=1,1,0) AS REALIZADO_TECNICO
     FROM tb_reporte_mantenimiento INNER JOIN tb_maquina ON tb_reporte_mantenimiento.ID_MAQUINA=tb_maquina.ID_MAQUINA INNER JOIN tb_proyectos ON tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS INNER JOIN tb_linea ON tb_linea.ID_LINEA=tb_proyectos.ID_LINEA INNER JOIN tb_estacion ON tb_estacion.ID_ESTACION=tb_proyectos.ID_ESTACION INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_reporte_mantenimiento.ID_USUARIO INNER JOIN tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA
     LEFT JOIN tb_tiempo_preventivo ON tb_tiempo_preventivo.ID_REPORTE_MANTENIMIENTO=tb_reporte_mantenimiento.ID_REPORTE_MANTENIMIENTO
     WHERE PERIODO=${año_actual} AND MAQUINA_ACTIVA=1 AND SEMANA=${dia_semana} AND REPROGRAMADO=0 
        `,`${(having=="HAV")? "":having }ORDER BY tb_reporte_mantenimiento.ID_REPORTE_MANTENIMIENTO DESC LIMIT 20000;`);
    })
}
 document.querySelector(".Btn_Buscar").addEventListener("click", async()=>{
        buscar_coincidencia()
 })

  async function reiniciar_tabla(){

// NOMBRE_USUARIO,DESCRIPCION_MATERIAL,MODELO,AREA_SOLICITANTE,PROYECTO,LINEA, STR_TO_DATE(CONCAT(tb_mes.YEAR,"-",tb_mes.MES,"-",tb_mes.DIA),'%Y-%m-%d'),NOMBRE_ADMIN
// console.log()
// fecha_fin_value=fecha_final.value.split("-");
// fecha_inicio_value=fecha_inicio.value.split("-");
dato_guardado_titulo.textContent=`Preventivos de la semana ${dia_semana} del ${año_actual}`
 await verificar_sesion_activa().then(async ({ID,privilegios})=>{
         ID_USUARIO=ID;
         privilegios_admin(privilegios)


       
    // inicio_muestra(`
    //     `,"");

    // inicio_muestra(`
    //     SELECT COUNT(tb_reporte_mantenimiento.ID_REPORTE_MANTENIMIENTO) AS MAQUINA,SUM(REALIZADO) AS CODIGO,"TOTAL_MAQUINA" AS LINEA,"TOTAL_MAQUINA" AS ESTACION, "TOTAL_MAQUINA" AS ENCARGADO, "TOTAL_MAQUINA" AS ESTATUS
    //  FROM tb_reporte_mantenimiento INNER JOIN tb_maquina ON tb_reporte_mantenimiento.ID_MAQUINA=tb_maquina.ID_MAQUINA INNER JOIN tb_proyectos ON tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS INNER JOIN tb_linea ON tb_linea.ID_LINEA=tb_proyectos.ID_LINEA INNER JOIN tb_estacion ON tb_estacion.ID_ESTACION=tb_proyectos.ID_ESTACION INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_reporte_mantenimiento.ID_USUARIO INNER JOIN tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA
    //  WHERE PERIODO=${año_actual} AND MAQUINA_ACTIVA=1 AND SEMANA=${dia_semana} AND REPROGRAMADO=0 
    //     ORDER BY tb_reporte_mantenimiento.ID_REPORTE_MANTENIMIENTO DESC;
    //     `,"");
    buscar_coincidencia()
        })
 }
//  const handler_lista_input = () => {
  input_busqueda.addEventListener("keyup",(e)=>(e.key==="Enter")?buscar_coincidencia():null)
    input_busqueda.addEventListener("input",(event)=>{

      if(filtro_activo==""){
        alert("Active un filtro para buscar");
        return;
      }
       let texto_filtro=document.getElementById(filtro_activo).parentElement.children[1];
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()==="" && texto_filtro.textContent==""){
          return;
       }else{
       }
      //  tb_diccionario_tablas[filtro_activo]
       tb_diccionario_tablas[filtro_activo][1]=busqueda
       texto_filtro.textContent=busqueda;
 
}
)

 var diccionario_mod={};
 function crear_Tabla(valor_indice,llaves){
     let fila_a="";
            llaves.forEach(element => {
            diccionario_mod[element].push(diccionario_salidas[element][valor_indice]);
               if(element=="PRECIO")
                {
                     fila_a=fila_a+`<td >$${diccionario_salidas[element][valor_indice]}</td>`;
                }else{
                      fila_a=fila_a+`<td >${diccionario_salidas[element][valor_indice]}</td>`;
                }
            
            });
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
  
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
 }
function esNumero(texto) {
  return /^[+-]?\d+(\.\d+)?$/.test(texto);
}
  function Actualizar_tabla(props){
    // console.log(props)
    // if(props.tagName=="BUTTON"){
    //   console.log(props.parentElement)
    // }
    if (props.currentTarget){
        // console.log("hola")
        props=props.currentTarget
    }
console.log(props)
      let clase_titulo=props.children[0].children[1].className;
if(clase_titulo=="triangulo-abajo"){
  let select_triangulos=document.querySelectorAll(".triangulo_arriba")
  select_triangulos.forEach((element)=>{
    element.className="triangulo-abajo";
  })
 props.children[0].children[1].className="triangulo_arriba"
}
// console.log(props.textContent.trim())
// console.log(diccionario_mod)
let palabra_filtro=props.textContent.trim()
console.log(diccionario_mod)
if(diccionario_mod[palabra_filtro]){

// Paso 1: Obtener los índices originales
let nombres_diccionario = diccionario_mod[palabra_filtro].map((_, i) => i);

// Paso 2: Ordenar los índices por la lista 'nombres'
nombres_diccionario.sort((a, b) => 
    {
  const valA = diccionario_mod[palabra_filtro][a];
  const valB = diccionario_mod[palabra_filtro][b];
  // Si ambos son números, usar resta directa
  if (esNumero(valA) && esNumero(valB)) {
    return parseFloat(valA) - parseFloat(valB);
  }

  // Comparar como texto por defecto (localeCompare es seguro para strings)
  return String(valA).localeCompare(String(valB));
}

);
// console.log(nombres_diccionario)
// Paso 3: Reordenar todas las listas según los índices ordenados
let datosOrdenados = {};
for (let key in diccionario_mod) {
  datosOrdenados[key] = nombres_diccionario.map(i => diccionario_mod[key][i]);
}
diccionario_mod=datosOrdenados
// console.log(datosOrdenados);


tabla.innerHTML="";
// inventario_bases.sort((a, b) => a.age - b.age);
let indices = Object.values(diccionario_mod)

 if(indices.length>0){
    indices_leng=indices[0].length
    //    ciclo para añadir a la lista el contenido
    let valor_llaves = Object.keys(diccionario_mod);
    for (let index = 0; index < indices_leng; index++) {
        let fila_a="";
            valor_llaves.forEach(element => {
                if(element=="PRECIO")
                {
                    fila_a=fila_a+`<td >$${diccionario_mod[element][index]}</td>`;
                }else{
                     fila_a=fila_a+`<td >${diccionario_mod[element][index]}</td>`;
                }
            
            });
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
  
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
        
    }
}

// }
 }
}
//    fecha_final.addEventListener("change",(event=>{
   
//     if (fecha_final.value<fecha_inicio.value){
       
//         fecha_final.value=dates.toISOString().substring(0,10);
//         alert("La fecha debe ser mayor a la inicial")
  
//     }else
//     {
      
//     }
//     reiniciar_tabla()
//  }))


//   fecha_inicio.addEventListener("change",(event=>{
   
//     if (fecha_final.value<fecha_inicio.value){
       
//         fecha_inicio.value=dates.toISOString().substring(0,10);
//         alert("La fecha principal no debe ser mayor a la final")
      
//     }else
//     {
        
//     }
//     reiniciar_tabla()
//  }))

var scrollBartabla =document.querySelector(".tabla");
   document.addEventListener('keydown', function(event) {

      switch(event.key) {
          case 'ArrowUp':
            scrollBartabla.scrollBy(0, -50); // Mueve el scroll hacia arriba
              break;
          case 'ArrowDown':
            scrollBartabla.scrollBy(0, 50); // Mueve el scroll hacia abajo
              break;
          case 'ArrowLeft':
            scrollBartabla.scrollBy(-50, 0); // Mueve el scroll hacia la izquierda
              break;
          case 'ArrowRight':
            scrollBartabla.scrollBy(50, 0); // Mueve el scroll hacia la derecha
              break;
      }
  });