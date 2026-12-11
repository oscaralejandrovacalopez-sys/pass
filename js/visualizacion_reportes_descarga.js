const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
const button_proyecto=document.querySelector(".button_proyecto");
const button_proyecto2=document.querySelector(".button_proyecto2");
let button_config=document.querySelector(".button_config");
var fecha_final=document.querySelector("#fecha_fin");
var carousel_contenedor=form.querySelector(".carousel-inner");
const spinner = document.getElementById('spinner_d');
const minutos_semana= document.querySelector(".minutos_semana");
const minutos_mes=document.querySelector(".minutos_mes");
var formatos_base=[];
var nombres_formatos=[];
var diccionario_semanas_meses={}
const Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
// Mostrar el spinner
const fecha_mannto=document.querySelector("#fecha_mantto");
// disable_button("none")
// fecha_mannto.value=new Date().toISOString().substring(0,10);
// fecha_mannto.value="";
 const miModal = new bootstrap.Modal(document.getElementById('spinner'));
const seleccionar_semana=document.querySelector(".select_n_semana");
// const boton_añadir=form.querySelector(".añadirProduct");
// var descripciones=[];
// const input_busqueda=form.querySelector(".input_actualizar");
var numero_mantenimientos=0;
var bool_año=false
//verificar que hay sesion iniciada
var mantenimientos_base=[];
var reportes_mantenimiento={};
var tabla_mantenimientos=0;
var reportes_id_mod=[];
// var numero_mantenimientos
function getWeekNumber(date) {
    const startDate = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date - startDate) / (24 * 60 * 60 * 1000));
    //  console.log(days)
    return [Math.ceil((days + startDate.getDay() + 1) / 7),date.getMonth()];
}

// Declarar la estructura de la tabla
function crear_Tabla(tabla_in){
    var fila_a=`
 <td 
 style="
 left: 0px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
               background-color: #eaeded;
 "
 id="${tabla_in.ID_MAQUINA}" class="id_maquina_ob">${tabla_in.NOMBRE_EQUIPO}</td>
 <td
 style="
 left: 140px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
                  background-color: #eaeded;
 "
 >${tabla_in.CODIGO}</td>
<td style="
left: 240px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
                   background-color: #eaeded;
">${tabla_in.PERIODICIDAD_SEM} Semanas</td>

<td class="minutos" style="
left: 340px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                  position: sticky;
                   background-color: #eaeded;
">${tabla_in.MINUTOS_SOLUCION} Min</td>

 <td style="left: 410px;
 padding-left:5px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                   background-color: #eaeded;
                  position: sticky;" id="${tabla_in.ID_SEMANA}"><button class="button_editar btn btn-success" onclick="actualizar_reportes(this)" id="btn_actualizar_r" data-bs-toggle="modal" data-bs-target="#Actualizar_reporte" ><img class="figure-img img-fluid rounded" src="./images/Editar.png" alt="Editar"></button></td>
  <td id="01"></td>
  <td id="02"></td>
  <td id="03"></td>
  <td id="04"></td>
  <td id="05"></td>
  <td id="06"></td>
  <td id="07"></td>
  <td id="08"></td>
  <td id="09"></td>
  <td id="010"></td>
  <td id="011"></td>
  <td id="012"></td>
  <td id="013"></td>
  <td id="014"></td>
  <td id="015"></td>
  <td id="016"></td>
  <td id="017"></td>
  <td id="018"></td>
  <td id="019"></td>
  <td id="020"></td>
  <td id="021"></td>
  <td id="022"></td>
  <td id="023"></td>
  <td id="024"></td>
  <td id="025"></td>
  <td id="026"></td>
  <td id="027"></td>
  <td id="028"></td>
  <td id="029"></td>
  <td id="030"></td>
  <td id="031"></td>
  <td id="032"></td>
  <td id="033"></td>
  <td id="034"></td>
  <td id="035"></td>
  <td id="036"></td>
  <td id="037"></td>
   <td id="038"></td>
  <td id="039"></td>
  <td id="040"></td>
  <td id="041"></td>
  <td id="042"></td>
  <td id="043"></td>
  <td id="044"></td>
  <td id="045"></td>
     <td id="046"></td>
  <td id="047"></td>
  <td id="048"></td>
  <td id="049"></td>
  <td id="050"></td>
  <td id="051"></td>
  <td id="052"></td>
  <td id="053"></td>
  <td id="054"></td>
`
return fila_a;
}


// console.log(getWeekNumber(today));
var dias=1;

fecha_final.value=new Date().toISOString().substring(0,10);
var año_actual=new Date().getFullYear()
var date=new Date(año_actual,0,1);
const navbar_mantenimientos=document.querySelector("#pills-tab");
var id_reporte_m;
var id_posicion_inf;
var diccionario_formatos_nombre={};
verificar_sesion_activa().then(async ({ID,almacen})=>{
    let id=ID;
    let separar_almacen=almacen.split(",");
    Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
    select * from tb_posicion_info;
`}).then(respose=>
{
nombres_formatos=respose;
})
    Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
    select * from tb_nombres_formatos;
`}).then(respose=>
{
        var añadir;
        if(respose.length){
         
        for (let index = 0; index < respose.length; index++) {
            diccionario_formatos_nombre[respose[index].NOMBRE_FORMATO]=[respose[index].ID_NOMBRES_FORMATOS,respose[index].TRABAJADORES_FORMATOS]
            if (index==9){
                break;
            }
            
            if(index==0){
                id_reporte_m=respose[index].ID_NOMBRES_FORMATOS;
                let reporte_temp=respose[index].ID_NOMBRES_FORMATOS;
                añadir=document.createElement("li");
                // console.log(respose[index])
                // console.log(`<a class="nav-link active" id="pills-home-tab" data-toggle="pill"  role="tab" aria-controls="pills-home" aria-selected="true" onclick="fetch_inicializar_t(${reporte_temp},'${respose[index].TRABAJADORES_FORMATOS}')">${respose[index].NOMBRE_FORMATO}</a>`)
                añadir.innerHTML=`<a class="nav-link active" id="pills-home-tab" data-bs-toggle="pill"  role="tab" aria-controls="pills-home" aria-selected="true" onclick="fetch_inicializar_t(${reporte_temp},'${respose[index].TRABAJADORES_FORMATOS}')">${respose[index].NOMBRE_FORMATO}</a>`
                añadir.className="nav-item";
                navbar_mantenimientos.append(añadir);
            }else{
                let reporte_temp=respose[index].ID_NOMBRES_FORMATOS;
                añadir=document.createElement("li");
                añadir.innerHTML=`<a class="nav-link" id="pills-home-tab" data-bs-toggle="pill"  role="tab" aria-controls="pills-home" aria-selected="false" onclick="fetch_inicializar_t(${reporte_temp},'${respose[index].TRABAJADORES_FORMATOS}')">${respose[index].NOMBRE_FORMATO}</a>`
                añadir.className="nav-item";
                navbar_mantenimientos.append(añadir)
            }

        }
        // console.log(navbar_mantenimientos)
    }
     }
    )})
    let button_mezclar=document.querySelector(".btn_mezcla");
    let mezcla_total=document.querySelector(".mezcla_total");
    var eleccion_mantenimiento={};
async function  fetch_inicializar_t(mantenance,trabajadores,ID_PROYECTO_FILTRO="") {
    ID_PROYECTO_FILTRO=button_proyecto2.id
    // console.log(ID_PROYECTO_FILTRO)
    
     spinner.style.animation = 'spin 2s linear infinite';
    miModal.show();
    // console.log(trabajadores)
    carousel_contenedor.innerHTML="";
    // console.log(mantenance)
    id_reporte_m=mantenance
    tabla_mantenimientos=0;
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
//   console.log(almacen)
  let separar_almacen=almacen.split(",");
    await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
            select * from tb_mantenimiento where ID_NOMBRES_FORMATOS=${id_reporte_m};
    `}).then(async (respose)=>
    {
                if (respose.length){
                   
                    numero_mantenimientos=respose.length
                    mantenimientos_base=respose
                    // console.log(respose)
                 }else{
                    if(respose.length<1){
                document.querySelector(".responsable").textContent="NA"
                 document.querySelector(".tipo_mantenimiento").textContent="NA";
                 document.querySelector(".codigo_mantenimiento").textContent="NA";
                  document.querySelector(".revision_mantenimiento").textContent="NA";
                   document.querySelector(".codigo_mantenimiento_calen").textContent="NA";
                    document.querySelector(".revision_mantenimiento_calen").textContent="NA";
 
                        return;
                    }
                 }
                 console.log(respose.length,next_carrusel.style)
                 if (respose.length==1){
                   disable_button("none")
                 }else{
                    disable_button("")
                 }
                 document.querySelector(".responsable").textContent=respose[0].RESPONSABLE;
                 document.querySelector(".tipo_mantenimiento").textContent=respose[0].NOMBRE_TABLA;
                 document.querySelector(".codigo_mantenimiento").textContent=respose[0].CODIGO_TABLA;
                  document.querySelector(".revision_mantenimiento").textContent=respose[0].REVISION;
                  document.querySelector(".codigo_mantenimiento_calen").textContent=respose[0].CODIGO_CALENDARIO;
                  document.querySelector(".revision_mantenimiento_calen").textContent=respose[0].REVISION_CALENDARIO;
            
              
                //  console.log(numero_mantenimientos,carousel_contenedor)
                 id_posicion_inf=respose[0].ID_POSICION_INFO
                ids_mantenimientos={}
                 eleccion_mantenimiento={}
                 let dato_tabla_equpo="Equipo/Herramienta"
                 let nombre_codigo_equipo="Codigo de maquina"
                 console.log(respose[0].NOMBRE_TABLA.toString().split(" "))
                     if(respose[0].NOMBRE_TABLA.toString().split(" ")[0]=="MANDRILES"){
                        dato_tabla_equpo="Número de poliamida"
                        nombre_codigo_equipo="Número de parte"
                    }
                 for (let index = 0; index < numero_mantenimientos; index++) {

                
                    // console.log(numero_mantenimientos,carousel_contenedor)
                    let create_carousel=document.createElement("div");
                
                    create_carousel.innerHTML=`
                    <div class="tabla">
        <!-- SIAM SISTEMA INTEGRAL MANTENIENTO -->
                <table>
            
                    <thead>
                      <tr class="titulos_tabla" style="width: 200px">
                        <th scope="col" style="writing-mode:horizontal-tb; width: 140px;
                        left: 0;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        ">${dato_tabla_equpo}</th>
                       
                        <th scope="col" style="width:120px; 
                        writing-mode:horizontal-tb;
                          left: 140px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        ">${nombre_codigo_equipo}</th>
                        <th scope="col" style="width:100px; 
                          left: 240px;
                        z-index: 0;
                        
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        ">Periodicidad</th>

                        <th scope="col" style="width:70px; 
                          left: 340px;
                        z-index: 0;
                        
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        ">Minutos</th>

                        <th scope="col" style=" 
                        left: 410px;
                      z-index: 0;
                      flex-shrink: 0;
                      position: -webkit-sticky;
                      position: sticky;">Editar</th>
                        <th scope="col">Semana 1</th>
                        <th scope="col">Semana 2</th>
                        <th scope="col">Semana 3</th>
                        <th scope="col">Semana 4</th>
                        <th scope="col">Semana 5</th>
                        <th scope="col">Semana 6</th>
                        <th scope="col">Semana 7</th>
                        <th scope="col">Semana 8</th>
                        <th scope="col">Semana 9</th>
                        <th scope="col">Semana 10</th>
                        <th scope="col">Semana 11</th>
                        <th scope="col">Semana 12</th>
                        <th scope="col">Semana 13</th>
                        <th scope="col">Semana 14</th>
                        <th scope="col">Semana 15</th>
                        <th scope="col">Semana 16</th>
                        <th scope="col">Semana 17</th>
                        <th scope="col">Semana 18</th>
                        <th scope="col">Semana 19</th>
                        <th scope="col">Semana 20</th> 
                        <th scope="col">Semana 21</th>
                        <th scope="col">Semana 22</th>
                        <th scope="col">Semana 23</th>
                        <th scope="col">Semana 24</th>
                        <th scope="col">Semana 25</th>
                        <th scope="col">Semana 26</th>
                        <th scope="col">Semana 27</th>
                        <th scope="col">Semana 28</th>
                        <th scope="col">Semana 29</th>
                        <th scope="col">Semana 30</th> 
                        <th scope="col">Semana 31</th>
                        <th scope="col">Semana 32</th>
                        <th scope="col">Semana 33</th>
                        <th scope="col">Semana 34</th>
                        <th scope="col">Semana 35</th>
                        <th scope="col">Semana 36</th>
                        <th scope="col">Semana 37</th>
                        <th scope="col">Semana 38</th>
                        <th scope="col">Semana 39</th>
                        <th scope="col">Semana 40</th> 
                        <th scope="col">Semana 41</th>
                        <th scope="col">Semana 42</th>
                        <th scope="col">Semana 43</th>
                        <th scope="col">Semana 44</th>
                        <th scope="col">Semana 45</th>
                        <th scope="col">Semana 46</th>
                        <th scope="col">Semana 47</th>
                        <th scope="col">Semana 48</th>
                        <th scope="col">Semana 49</th>
                        <th scope="col">Semana 50</th> 
                        <th scope="col">Semana 51</th>
                        <th scope="col">Semana 52</th>
                        
                      </tr>
                    </thead>
                    <tbody class="tabla_cuerpo">
                      <tr class="Titulos_fechas">
                        <td scope="row" colspan="4" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky; ">
                             Meses
                        </td>
                        <td style="
                        background-color:#1F4675;
                        left: 340px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;">
                          
                        </td>
      
                      </tr>
                    </tbody>
                    <tfoot class="tabla_pie">
                      <tr class="Preventivos_realizar">
                        <th scope="row"  style="
                        
                        background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="5">N° de preventivos totales / Minutos totales</th>
                      </tr>
                       <tr class="Preventivos_realizados">
                        <th scope="row" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="5">N° de preventivos realizados / Minutos gastados</th>
                      </tr>
                       <tr class="Cumplimiento">
                        <th scope="row" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="5">PORCENTAJE DE CUMPLIMIENTO</th>
                      </tr>
                      <tr class="agregar_maquina">
                        <th scope="row"  style="
                        
                        background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="5">
                        <div class="nueva_fila">
                                    <label>Añadir nueva maquina</label>
                        <button class="btn nueva_maq" onclick="agregar_maquina('${trabajadores}')" >+</button>
                        </div>
                        </th>
                        <th scope="row"  style="
                       writing-mode:horizontal-tb;" colspan="6">
                       Fin de la tabla
                        </th>
                       
                      </tr>
                      

                      
                    </tfoot>
                  </table>
                  
            </div> 
                    
                    
                    ` 
                    create_carousel.className="carousel-item";
                    create_carousel.id=respose[index].ID_MANTENIMIENTO
                    eleccion_mantenimiento[index]=respose[index].ID_POSICION_INFO;
                    ids_mantenimientos[index]=respose[index].ID_MANTENIMIENTO;
                    carousel_contenedor.appendChild(create_carousel);
                    // console.log(create_carousel," l")
                    button_mezclar.id=trabajadores
                    // console.log(respose[index],trabajadores)
                    await crear_background(index,respose[index].ID_MANTENIMIENTO,trabajadores,ID_PROYECTO_FILTRO);
                    calcular_numeros_realizados(index);
                 }
                 
                //  console.log(create_carousel," l")
                //  console.log(carousel_contenedor)
            }).then(()=>{
                // console.log(document.getElementsByClassName("carousel-item active"))
                // console.log(reportes_mantenimiento[tabla_mantenimientos+1])
                if(!document.getElementsByClassName("carousel-item active").length){
                    alert("No hay mantenimientos para mostrar")
                     setTimeout(async () => {
                        spinner.style.animation = 'none';
                   miModal.hide()
                      }, 1000);
                   return;
                }
               
                // console.log(reportes_mantenimiento,eleccion_mantenimiento,id_posicion_inf,semana_actual)
                    calcular_funcion(reportes_mantenimiento[ids_mantenimientos[tabla_mantenimientos]],semana_actual)
                // calcular_funcion(reportes_mantenimiento[id_posicion_inf],semana_actual)
                llamar_proyecto(trabajadores)
                datos_posiciones()
                
                // console.log(id_posicion_inf)
                cambiar_seleccion()
                      setTimeout(async () => {
     spinner.style.animation = 'none';
                   miModal.hide()
    }, 1000);
                   
            })
    
    
    })
}
async function actualizar_minutos_semana_mes(){
    let query_cambio="";
     let id_proyecto_cambio=button_proyecto2.id
     console.log(id_proyecto_cambio)
    if(id_proyecto_cambio!= ""){
        query_cambio="AND ID_NOMBRE_PROYECTOS="+id_proyecto_cambio; 
        console.log(query_cambio)
    }
        //  if( id_proyecto_cambio != "" && respose[index].ID_NOMBRE_PROYECTOS !=id_proyecto_cambio){
        //                 continue
        //             }
     await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  let separar_almacen=almacen.split(",");
  console.log(semana_actual);
    await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
            select SUM(DURACION) AS DURACION FROM tb_reporte_mantenimiento ab INNER JOIN tb_semana_mantenimiento on 
ab.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA INNER JOIN tb_maquina on tb_maquina.ID_MAQUINA = ab.ID_MAQUINA INNER JOIN tb_proyectos on tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS WHERE SEMANA=${semana_actual} and PERIODO=${año_actual} ${query_cambio} ;`}).then(async (respose)=>
    {
                if (respose.length){  
                //   console.log(respose)
                    minutos_semana.textContent=`${respose[0].DURACION} minutos`;
                  
                 }else{
                    // actualizar_minutos_semana_mes()

                 }
    })
    let mes_actual=diccionario_semanas_meses[semana_actual];
    let año_select=año_actual
    if(mes_actual=="Enero"){
        año_select=año_actual-1
        mes_actual="Diciembre"
    }else{
        mes_actual=Meses_letras[Meses_letras.indexOf(mes_actual)-1]
    }

     await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
            select SUM(DURACION) AS DURACION FROM tb_reporte_mantenimiento ab INNER JOIN tb_semana_mantenimiento on 
ab.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA INNER JOIN tb_maquina on tb_maquina.ID_MAQUINA = ab.ID_MAQUINA INNER JOIN tb_proyectos on tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS WHERE SEMANA in (${diccionario_semanas_meses[mes_actual]}) and PERIODO=${año_actual} ${query_cambio} ;
    `}).then(async (respose)=>
    {
                if (respose.length){  
                //   console.log(respose)
                minutos_mes.textContent=`${respose[0].DURACION} minutos`;
                 }else{
                 }
    })
})
}

function cancelar_actu(mantenimiento)
{
    
    let selecctor_temp=carousel_contenedor.querySelector(".active").querySelector(`[id='${mantenimiento.parentElement.children[1].id}'].Datos_meses`).children[1];
     if(selecctor_temp.textContent=="0"){
                            selecctor_temp.textContent="1"
                            selecctor_temp.style.backgroundColor="#4EA72E";
                        }else{
                            selecctor_temp.textContent="0";
                            selecctor_temp.style.backgroundColor="#3B82D9";
                        }
}
var tabla;
const textarea_modal =document.querySelector(".textarea_comen")
const minutos_p =document.querySelector("#minutos_p")
minutos_p.addEventListener("change",()=>{
    let status_min=document.querySelector(".conf_Prod").disabled
    
    if(minutos_p.value>=0 && fecha_mannto.value!="" && modificacion_reporte){
         if(status_min==true){
        document.querySelector(".conf_Prod").disabled =false;
         if(fecha_mannto.value>fechaActual){
                alert("La fecha es mayor a la actual! Revise el dato")
            }
         }
    }else{
        if(status_min==false){
            document.querySelector(".conf_Prod").disabled=true;
        }
         
    }
})
// const fecha_d_hoy=new Date().toISOString().substring(0,10)
const fechaActual = new Date();
// fechaActual.setMonth(fechaActual.getMonth() - 3);

// const fechaFormateada = fechaActual.toISOString().substring(0, 10);

fecha_mannto.addEventListener("change",()=>{
      let status_min=document.querySelector(".conf_Prod").disabled
    //   console.log(fechaFormateada,fechaActual);
    console.log(fecha_mannto.value,minutos_p.value, modificacion_reporte,status_min)
    if(fecha_mannto.value!="" && parseInt(minutos_p.value)>=0 && modificacion_reporte){
         if(status_min==true){
             document.querySelector(".conf_Prod").disabled =false;
             console.log(fecha_mannto.value,)
            if(fecha_mannto.value>fechaActual){
                alert("La fecha es mayor a la actual! Revise el dato")
            }
         }
    }else{
        if(status_min==false){
            document.querySelector(".conf_Prod").disabled=true;
        }
         
    }

})
async function actualizar_mantenimiento(mantenimientos){
let selecctor_temp=carousel_contenedor.querySelector(".active").querySelector(`[id='${mantenimientos.id}'].Datos_meses`).children[1];
// console.log(mantenimientos.id)

    console.log(selecctor_temp)
    let id_actualizado=selecctor_temp.id
    let tabla_elegida=selecctor_temp.parentElement.parentElement.parentElement.parentElement.parentElement;
    let minu=parseInt(minutos_p.value)

    // let minu=parseInt(selecctor_temp.parentElement.parentElement.parentElement.querySelector(".minutos").textContent.toString().split(" ")[0])
    // let min_mantenimiento= 
    selecctor_temp.parentElement.querySelector(".min_mantenimiento").textContent=minu;

    // contenedor_count.querySelector(`.realizados_${Meses_letras[contador_12]}`).textContent=sumatoria_mes;
//    console.log(selecctor_temp)
        let numero_realizacion;
        let numero_minutos;
    let semana_mante=parseInt(selecctor_temp.parentElement.parentElement.id)
    // let numero_realizacion=(selecctor_temp.textContent=='0')? 0:1;
    if(selecctor_temp.textContent=='0'){
        numero_realizacion=0;
        numero_minutos=0;
    }else{
        numero_realizacion=1;
        numero_minutos=minu;
    }


    // let numero_minutos=(minu==)?:;
     console.log(numero_realizacion);
    let realizados_actualizar=tabla_elegida.querySelector(`.realizados_${id_actualizado}`).children[0].children[0]
    let minutos_actualizar=tabla_elegida.querySelector(`.realizados_${id_actualizado}`).children[0].children[1]
    let suma_actualizar=parseInt(realizados_actualizar.textContent)+((parseInt(numero_realizacion))?1:-1);
    let suma_min_actualizar=parseInt(minutos_actualizar.textContent)+((numero_minutos!=0)?numero_minutos:minu*(-1))
    // console.log(suma_actualizar);
    realizados_actualizar.textContent=suma_actualizar;
    minutos_actualizar.textContent=suma_min_actualizar + " min";
    let valor_resultados=tabla_elegida.querySelector(`.resultados_${id_actualizado}`).children[0].children[0].textContent;

    tabla_elegida.querySelector(`.porcentaje_${id_actualizado}`).textContent=`${parseInt(suma_actualizar*100/valor_resultados)}%`;

if(Verificar_porcentaje(suma_actualizar*100/valor_resultados)){
    tabla_elegida.querySelector(`.porcentaje_${id_actualizado}`).style.backgroundColor="#acf38b"
}

    let id_maquina=parseInt(selecctor_temp.parentElement.parentElement.parentElement.children[0].id)
    console.log(`UPDATE tb_reporte_mantenimiento p inner join tb_semana_mantenimiento on 
                tb_semana_mantenimiento.ID_SEMANA=p.ID_SEMANA SET REALIZADO=${numero_realizacion}, COMENTARIOS_REPORTE="${textarea_modal.value}", DURACION=${parseInt(minutos_p.value)},FECHA_REALIZACION="${fecha_mannto.value}" WHERE ID_MAQUINA=${id_maquina} and 
                tb_semana_mantenimiento.SEMANA=${semana_mante} and tb_semana_mantenimiento.PERIODO=${año_actual};`)
    // console.log(selecctor_temp.parentElement.parentElement.parentElement.parentElement.parentElement,semana_mante,id_maquina,mantenimientos.textContent)
   verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  let separar_almacen=almacen.split(",");
Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                UPDATE tb_reporte_mantenimiento p inner join tb_semana_mantenimiento on 
                tb_semana_mantenimiento.ID_SEMANA=p.ID_SEMANA SET REALIZADO=${numero_realizacion}, COMENTARIOS_REPORTE="${textarea_modal.value}", DURACION=${parseInt(minutos_p.value)},FECHA_REALIZACION="${fecha_mannto.value}"  WHERE ID_MAQUINA=${id_maquina} and 
                tb_semana_mantenimiento.SEMANA=${semana_mante} and tb_semana_mantenimiento.PERIODO=${año_actual};
    `}).then(Response=>
    {
                textarea_modal.value="";
            })


    })

}

var modificacion_reporte=false
var semana_actual=0;
var semana_static=0;
var fecha_fin_ano=getFromWD(1,359,año_actual)
async function crear_background(tabla_id,Mantenimiento_column,trabajadores,ID_PROYECTO_FILTRO){
    dias=1;
    // const dateSemana=date.getDay();
    // const dateMes=date.getMonth()
    // var extra=0;
    // let data=date.getDay();
    diccionario_semanas_meses={};
    let colspan_v={0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0,10:0,11:0}
    let valor_fecha_fin=fecha_final.value.split("-");
    let b=new Date(fecha_final.value);
    valor_fecha_fin[2]=parseInt(valor_fecha_fin[2])-b.getDay()
    
    valor_fecha_fin=new Date(valor_fecha_fin[0],parseInt(valor_fecha_fin[1])-1,valor_fecha_fin[2])
    let semanabolean=true;
    let year_valor_fin=valor_fecha_fin.getFullYear()
    año_actual=year_valor_fin
    fecha_fin_ano=getFromWD(1,359,año_actual)
    
    console.log(fecha_fin_ano,valor_fecha_fin)
    if(fecha_fin_ano<valor_fecha_fin ){
            año_actual=year_valor_fin+1
            console.log(año_actual)
            date=new Date(año_actual,0,1);
            bool_año=true
    }
    else if(bool_año==false){
         bool_año=true
        // año_actual=valor_fecha_fin.getFullYear()
        date=new Date(año_actual,0,1);
        
    }
    for (let index = 0; index < 53; index++) {
         
        
        var today_C=new Date(date.getFullYear() ,0 ,dias);
        var [dia_semana,id_mes_tabla]=getWeekNumber(today_C);

        if (valor_fecha_fin<today_C && today_C.getDay()>=1&& semanabolean){
            // console.log("HOLA")
            semanabolean=false
            semana_actual=dia_semana;
            seleccionar_semana.value=semana_actual;
            if(semana_static==0){
                semana_static=semana_actual
            }
        }
       
        colspan_v[id_mes_tabla]= colspan_v[id_mes_tabla]+1;
        if(!diccionario_semanas_meses[Meses_letras[id_mes_tabla]]){
            diccionario_semanas_meses[Meses_letras[id_mes_tabla]]=[index+1];
        }else{
            if(index+1<53){
                diccionario_semanas_meses[Meses_letras[id_mes_tabla]].push(index+1);
            }
        }
        diccionario_semanas_meses[index]=Meses_letras[id_mes_tabla];

        dias+=7;
    }
    if (tabla_id==0){
        carousel_contenedor.children[tabla_id].className=carousel_contenedor.children[tabla_id].className + " active";
    }
    
    let tablas=carousel_contenedor.children[tabla_id].querySelector(".tabla_cuerpo");
    let fechas_fila=carousel_contenedor.children[tabla_id].querySelector(".Titulos_fechas");
    let Preventivos_realizar=carousel_contenedor.children[tabla_id].querySelector(".Preventivos_realizar");
    let Preventivos_realizados=carousel_contenedor.children[tabla_id].querySelector(".Preventivos_realizados");
    let Cumplimiento=carousel_contenedor.children[tabla_id].querySelector(".Cumplimiento");
    list_meses=[];
    Object.keys(colspan_v).forEach(value=>{
        var fila=document.createElement("td");
        list_meses.push(colspan_v[value]);
        fila.colSpan=colspan_v[value];
        fila.style="writing-mode:horizontal-tb; border: 1.5px solid rgb(8, 8, 8);"
        fila.innerHTML=`
                        ${Meses_letras[value]}
        `
        fechas_fila.append(fila);

        let fotter=document.createElement("th");
        let div_contenedor=document.createElement("div")
        div_contenedor.className="divisor_div";
        let div_prev=document.createElement("div");
        div_prev.className="prevent";
        let div_min=document.createElement("div");
        div_min.className="minut";
        div_contenedor.append(div_prev);
        div_contenedor.append(div_min);
        fotter.append(div_contenedor);
        fotter.colSpan=colspan_v[value];
        
        // fotter.colSpan=colspan_v[value];
        fotter.className=`resultados_${Meses_letras[value]}`;
        
        fotter.style="writing-mode:horizontal-tb; text-align:center; padding: 0px; font-size:18px;  background-color: #eaeded; color:#222222;";
        Preventivos_realizar.append(fotter);

        let fotter2=document.createElement("th");
        let div_contenedor2=document.createElement("div")
        div_contenedor2.className="divisor_div";
        let div_prev2=document.createElement("div");
        div_prev2.className="prevent";
        let div_min2=document.createElement("div");
        div_min2.className="minut";
        div_contenedor2.append(div_prev2);
        div_contenedor2.append(div_min2);
        fotter2.append(div_contenedor2);
        fotter2.colSpan=colspan_v[value];
        fotter2.className=`realizados_${Meses_letras[value]}`;
        // fotter2.innerHTML="sss";
        fotter2.style="writing-mode:horizontal-tb; text-align:center; font-size:18px; padding: 0px;  background-color: #eaeded; color:#222222;";
        Preventivos_realizados.append(fotter2);

        let fotter3=document.createElement("th");
        fotter3.colSpan=colspan_v[value];
        fotter3.className=`porcentaje_${Meses_letras[value]}`;
        // fotter3.innerHTML="sss";
        fotter3.style="writing-mode:horizontal-tb; text-align:center; font-size:18px; border: 1.5px solid rgb(8, 8, 8); background-color: #eaeded; color:#222222;";
        Cumplimiento.append(fotter3);
    })


await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
    await Query_obtener_t("./php/peticiones/visualizacion_mantenimiento.php",{ ID_ADMIN:id,fechaIn:`${año_actual}`,fechaFin:`'${fecha_final.value}'`,mantenimiento:Mantenimiento_column,trabajadores:trabajadores}).then(async respose=>
    {
        // console.log(reportes_mantenimiento[Mantenimiento_column],Mantenimiento_column)
        reportes_mantenimiento[Mantenimiento_column]=respose
        console.log(respose)
        if( respose.length){
            let id_maquinas=-1
            var añadir;
            // var añadir=document.createElement("tr");
            for (let index = 0; index < respose.length; index++) {
                if (respose[index].ID_MAQUINA!=id_maquinas){
                    if( ID_PROYECTO_FILTRO != "" && respose[index].ID_NOMBRE_PROYECTOS !=ID_PROYECTO_FILTRO){
                        continue
                    }
                    id_maquinas=respose[index].ID_MAQUINA
                    if(añadir){
                        // console.log("añadido")
                        tablas.append(añadir)
                    }
                    
                    añadir=document.createElement("tr");
                    añadir.className="border_celdas";
                    añadir.innerHTML=crear_Tabla(respose[index]);
                    // console.log(parseInt(respose[index].SEMANA),semana_actual)
                    // if (parseInt(respose[index].SEMANA)==semana_actual){
                    // console.log(semana_actual)
                        
                    añadir.querySelector(`[id='0${semana_actual}']`).style.backgroundColor="#afc7e5"
    
                    // }
                   
                }
                let valor_dato=añadir.querySelector(`[id='0${respose[index].SEMANA}']`);
               
                valor_dato.style.padding="0px"
                        let div_Datos=document.createElement("div");
                        div_Datos.className="Datos_meses";
                        div_Datos.id=`${respose[index].ID_REPORTE_MANTENIMIENTO}`;
                        let nombre_response=respose[index].N_NOMINA
                        // console.log(respose[index].MINUTOS_SOLUCION)
                        div_Datos.innerHTML=`
                        <label class="Persona_encargado" id='${respose[index].ID_USUARIO}'>${nombre_response}</label>
                        <button class="Estatus_reporte" data-bs-toggle="modal" data-bs-target="#añadirDialog">${respose[index].REALIZADO}</button>
                        <label class="min_mantenimiento" style="display:none">${respose[index].DURACION}</label>
                       
                        `;
                        if(respose[index].REALIZADO>0){
                            div_Datos.children[1].style.backgroundColor="#4EA72E";
                        }else{
                            div_Datos.children[1].style.backgroundColor="#3B82D9";
                        }
                        valor_dato.append(div_Datos)
                       let estatus = div_Datos.querySelector(".Estatus_reporte");

                       
                       estatus.addEventListener("click", async (event)=>{
                        // console.log(event);
    await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:0,consulta:`
                     SELECT COMENTARIOS_REPORTE,DURACION,FECHA_REALIZACION,SEMANA,PERIODO  FROM tb_reporte_mantenimiento inner join tb_semana_mantenimiento on tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA
                     WHERE ID_REPORTE_MANTENIMIENTO=${event.target.parentElement.id}

            `
            }).then(respose=>
    {
        // console.log(respose[0].FECHA_REALIZACION)
        if(respose[0].FECHA_REALIZACION=="2025-06-25"){
            fecha_mannto.value="";
        }
        else{
            // console.log("adios")
            fecha_mannto.value=respose[0].FECHA_REALIZACION;
        }
        if((respose[0].SEMANA>semana_static-12 && respose[0].PERIODO==fechaActual.getFullYear() )||(respose[0].PERIODO>fechaActual.getFullYear())){
            modificacion_reporte=true
        }else{
            modificacion_reporte=false
        }
        
        // console.log(fecha_mannto.value)
       
        textarea_modal.value=respose[0].COMENTARIOS_REPORTE
        minutos_p.value=respose[0].DURACION
        // console.log(minutos_p)
        // console.log(fecha_mannto.value)
        if(!modificacion_reporte){
            alert("No se puede modificar")
        }
        if(parseInt(minutos_p.value)<0 || fecha_mannto.value=="" || !modificacion_reporte){
             document.querySelector(".conf_Prod").disabled=true;
        }else{
            document.querySelector(".conf_Prod").disabled=false;
        }
     })
                        document.querySelector(".conf_Prod").id=event.target.parentElement.id;
                        if(event.target.textContent=="0"){
                            estatus.textContent="1"
                            estatus.style.backgroundColor="#4EA72E";
                        }else{
                            estatus.textContent="0";
                            estatus.style.backgroundColor="#3B82D9";
                        }
                       })
                
                // )
               
                // // console.log(añadir);
                
            }
            if(añadir){
                // console.log("añadido")
                tablas.append(añadir)
            }
            
        }else{
            // alert("No hay mantenimientos para mostrar")
        }
    
    })

})
}
// function colocar_id(m){
    
// }
    // salir de la ventana

// Evento que revela el menu desplegable de pestañas


// Cuando el usuario presione en cualquier lugar se cierra el modal

// Si se llega mediante otra pagina, desde adelante se reinicia
  // Boton para ayuda

//  window.onload(()=>{
//     crear_background();}
//  )
var ids_mantenimientos={};
seleccionar_semana.addEventListener("change",(async event=>{
   fecha_final.value=formatDateToInput(getDateOfISOWeek(seleccionar_semana.value,año_actual))
  
    generar_archivo.disabled=true;
    // tabla.innerHTML="";
    carousel_contenedor.innerHTML="";
//     let valor_titulos=`
//     console.log(fecha_final.value)
    // año_actual=fecha_final.value.split("-")[0];
    // console.log()
    let nav_activo=document.getElementsByClassName("nav-link active")[0].textContent;

    // date=new Date(año_actual,0,1)
    if(año_actual>2020){
        // console.log(tabla_mantenimientos);
      await  fetch_inicializar_t(diccionario_formatos_nombre[nav_activo][0],diccionario_formatos_nombre[nav_activo][1])
        // console.log(reportes_mantenimiento[tabla_mantenimientos+1])
        // calcular_funcion(reportes_mantenimiento[tabla_mantenimientos+1],semana_actual)
        // console.log("kkk")
            actualizar_minutos_semana_mes()

    }else{
        alert("Fecha no valida")
    }
// }catch (error){
// console.log(error)
// }

 }))
fecha_final.addEventListener("change",(async event=>{
    seleccionar_semana.value=semana_actual;
    generar_archivo.disabled=true;
    // tabla.innerHTML="";
    carousel_contenedor.innerHTML="";
//     let valor_titulos=`
//     console.log(fecha_final.value)
    año_actual=fecha_final.value.split("-")[0];
    // console.log()
    let nav_activo=document.getElementsByClassName("nav-link active")[0].textContent;
    
    // date=new Date(año_actual,0,1)
    if(año_actual>2020){
        bool_año=false
        // console.log(tabla_mantenimientos);
    await fetch_inicializar_t(diccionario_formatos_nombre[nav_activo][0],diccionario_formatos_nombre[nav_activo][1])
        // console.log(reportes_mantenimiento[tabla_mantenimientos+1])
        // calcular_funcion(reportes_mantenimiento[tabla_mantenimientos+1],semana_actual)
        // console.log("kkk")
       
    actualizar_minutos_semana_mes()

    }else{
        alert("Fecha no valida")
    }
// }catch (error){
// console.log(error)
// }

 }))

let next_carrusel=document.querySelector(".carousel-control-next")
next_carrusel.addEventListener("click",(evento)=>{
    disable_button("none")
    //   id_posicion_inf= parseInt(document.getElementsByClassName("carousel-item active")[0].id);
 
    
    generar_archivo.disabled=true;
    tabla_mantenimientos++;
    if(tabla_mantenimientos>numero_mantenimientos-1){
        tabla_mantenimientos=0;
            }
               id_posicion_inf= eleccion_mantenimiento[tabla_mantenimientos];
               cambiar_seleccion()
            //    console.log(eleccion_mantenimiento[tabla_mantenimientos])
actualizar_vista(tabla_mantenimientos)
// console.log(reportes_mantenimiento[parseInt(document.getElementsByClassName("carousel-item active")[0].id)])
    calcular_funcion(reportes_mantenimiento[ids_mantenimientos[tabla_mantenimientos]],semana_actual)

})
function disable_button(action){
    next_carrusel.style.display=action;
    before_carrusel.style.display=action;
    // next_carrusel.disabled=action;
}
let before_carrusel=document.querySelector(".carousel-control-prev")
before_carrusel.addEventListener("click",(evento)=>{
    disable_button("none")
    //   id_posicion_inf= parseInt(document.getElementsByClassName("carousel-item active")[0].id);
    //  console.log(document.getElementsByClassName("carousel-item active")[0])
    
    generar_archivo.disabled=true;
    tabla_mantenimientos--;
      
    // console.log(id_posicion_inf)
    if(tabla_mantenimientos<0){
tabla_mantenimientos=numero_mantenimientos-1;
    }
    id_posicion_inf= eleccion_mantenimiento[tabla_mantenimientos];
    cambiar_seleccion()
    //  console.log(eleccion_mantenimiento[tabla_mantenimientos])
    actualizar_vista(tabla_mantenimientos)
    // console.log(reportes_mantenimiento[parseInt(document.getElementsByClassName("carousel-item active")[0].id)])

    // console.log(id_posicion_inf)
     calcular_funcion(reportes_mantenimiento[ids_mantenimientos[tabla_mantenimientos]],semana_actual)
    // calcular_funcion(reportes_mantenimiento[eleccion_mantenimiento[id_posicion_inf].],semana_actual)
  
})
function actualizar_vista(tabla_mantenimientos){
                
            document.querySelector(".responsable").textContent=mantenimientos_base[tabla_mantenimientos].RESPONSABLE;
             document.querySelector(".tipo_mantenimiento").textContent=mantenimientos_base[tabla_mantenimientos].NOMBRE_TABLA;
             document.querySelector(".codigo_mantenimiento").textContent=mantenimientos_base[tabla_mantenimientos].CODIGO_TABLA;
             document.querySelector(".revision_mantenimiento").textContent=mantenimientos_base[tabla_mantenimientos].REVISION;
            //  let tabla_active=document.querySelector("")
}


button_mezclar.addEventListener("click",async ()=>{
     spinner.style.animation = 'spin 2s linear infinite';
     verificar_sesion_activa().then(async ({ID,almacen})=>{
        let id=ID
        // console.log(id,semana_actual,button_mezclar.id,carousel_contenedor.querySelector(".active").id)
        await Query_obtener_t("./php/peticiones/mezclar_users.php",{ ID_ADMIN:id,semana_s:semana_actual,trabajadores:button_mezclar.id,mantenimiento_id:carousel_contenedor.querySelector(".active").id,modo:"Solo"})
        .then(()=>
    {
        setTimeout(() => {
        // console.log("This message is delayed by 2 seconds");
        spinner.style.animation = 'none';
        $('#spinner').modal('hide');
       alert("Usuarios actualizados");
        location.reload();
    }, 1000);
        })
    })
})
mezcla_total.addEventListener("click",async ()=>{
     spinner.style.animation = 'spin 2s linear infinite';
     verificar_sesion_activa().then(async ({ID,almacen})=>{
        let id=ID
        // console.log(id,semana_actual,button_mezclar.id,carousel_contenedor.querySelector(".active").id)
          let mant_leng=mantenimientos_base.length
    for (let i = 0; i < mant_leng; i++)
    {
    
    let element=mantenimientos_base[i]["ID_MANTENIMIENTO"];
        console.log(element)
        await Query_obtener_t("./php/peticiones/mezclar_users.php",{ ID_ADMIN:id,semana_s:semana_actual,trabajadores:button_mezclar.id,mantenimiento_id:element, modo:"Todo"}).then(()=>{
       
        })
    }
    }).then(()=>{
        setTimeout(() => {
            spinner.style.animation = 'none';
             $('#spinner').modal('hide');
        // console.log("This message is delayed by 2 seconds");
         alert("Usuarios actualizados");
         location.reload()
    }, 4000);
       
 
    })
})
let generar_archivo=document.querySelector("#Entrada");
// const spinner = document.getElementById('spinner');
function generar_pdf(){
    var doc=new jsPDF();
    doc.text=(20,20,"texto de mantenimientos")
    doc.save("Mantenimientos.pdf")
}
generar_archivo.disabled=true;
generar_archivo.addEventListener("click",async ()=>{
    spinner.style.animation = 'spin 2s linear infinite';
let tabla_seleccionada= carousel_contenedor.querySelector(".active");
// console.log(tabla_seleccionada.querySelector(".tabla_cuerpo"))

// let titulo_base=document.querySelector(".tipo_mantenimiento").textContent
let maquinas_semana=tabla_seleccionada.querySelectorAll(`[id='0${semana_actual}']`)
// añadir.querySelector(`[id='0${semana_actual}']`).style.backgroundColor="#afc7e5"
// console.log(mantenimientos_base)
// console.log(ids_mantenimientos)
let conta_id=0;
let mant_leng=mantenimientos_base.length
for (let i = 0; i < mant_leng; i++)
{
    let element=mantenimientos_base[i];
console.log(element)
let calculo_data =await calcular_funcion2(reportes_mantenimiento[ids_mantenimientos[conta_id]],semana_actual)

conta_id+=1
if(calculo_data.length){
    // document.querySelector(".tipo_mantenimiento").textContent=element.NOMBRE_TABLA;
//    await fetchData()

    setTimeout(async () => {
        console.log(calculo_data,element,fecha_final.value,element.NOMBRE_TABLA)
        // await createAndDownloadExcel(reportes_id_mod,mantenimientos_base[tabla_mantenimientos],fecha_final.value)
        await createAndDownloadExcel(calculo_data,element,fecha_final.value,element.NOMBRE_TABLA,element)
        // console.log("This message is delayed by 2 seconds");
        spinner.style.animation = 'none';
        $('#spinner').modal('hide');
    }, 1000);
  
    
    // cerrar_modal();
}else{
    setTimeout(() => {
        // console.log("This message is delayed by 2 seconds");
        spinner.style.animation = 'none';
        $('#spinner').modal('hide');
        alert("No hay reportes en esta fecha de: "+ element.NOMBRE_TABLA)
    }, 1000);
}
}

// document.querySelector(".tipo_mantenimiento").textContent=titulo_base;
// let a=reportes_mantenimiento[tabla_mantenimientos+1];
})
async function calcular_funcion2(objeto,semana) {
    console.log(objeto,semana)
    reportes_id_mod=[];
    dato_maquina_completa=[];
    await objeto.forEach(element => {
        // console.log(element)
        if(!dato_maquina_completa.includes(element.ID_MAQUINA)){
            reportes_id_mod.push(element)
            dato_maquina_completa.push(element.ID_MAQUINA)
        }        
    });
    generar_archivo.disabled=false;
    return reportes_id_mod;
    // console.log(reportes_id_mod)
}
async function calcular_funcion(objeto,semana) {
    console.log(objeto,semana)
    reportes_id_mod=[];
    // dato_maquina_completa=[];
    await objeto.forEach(element => {
        // console.log(element)
        if(element.SEMANA==semana){
            reportes_id_mod.push(element)
            // dato_maquina_completa.push(element.ID_MAQUINA)
        }        
    });
    generar_archivo.disabled=false;
    return reportes_id_mod;
    // console.log(reportes_id_mod)
}
async function fetchData() {
    const spinner = document.getElementById('spinner_d');
    // const dataContainer = document.getElementById('data-container');

    // Mostrar el spinner
    spinner.style.display = 'block';
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        const data = await response.json();

        console.log("termine2")
         
      
    } catch (error) {
        console.error('Error fetching data:', error);

    }
}
 //Cerrar el cuadro de ayuda

//  window.addEventListener("load",()=>{
  
//  })
const boton_ver_inspe= document.querySelector(".Ver_insp");
var id_modificacion_maquina;
async function actualizar_reportes(event){
    let valor_update=document.querySelector(".Maquina_formulario").children
    let valor_bton=event.parentElement.parentElement
    let semana_temp=semana_actual;
    let dato_semana_actu;
    while(semana_temp<53){
        dato_semana_actu= valor_bton.querySelector(`[id='0${semana_temp}']`).children
        if(dato_semana_actu.length){
            fecha_a=dato_semana_actu[0].id
            // console.log(dato_semana_actu);
            break;
        }
        semana_temp++;

    }
    let id_maquina_select=valor_bton.children[0].id;
    // boton_ver_inspe.id=id_maquina_select;
verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:0,consulta:`
    SELECT ID_MAQUINA,EQUIPO_SEGURIDAD,tb_proyectos.ID_NOMBRE_PROYECTOS,NOMBRE_PROYECTO, 
      tb_proyectos.ID_LINEA,NOMBRE_LINEA,tb_estacion.ID_ESTACION,NOMBRE_ESTACION,MINUTOS_SOLUCION
       FROM tb_maquina INNER JOIN tb_proyectos on tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS INNER JOIN tb_nombre_proyecto on tb_proyectos.ID_NOMBRE_PROYECTOS=tb_nombre_proyecto.ID_NOMBRE_PROYECTOS INNER JOIN 
      tb_linea on tb_linea.ID_LINEA=tb_proyectos.ID_LINEA INNER JOIN tb_estacion on 
       tb_estacion.ID_ESTACION=tb_proyectos.ID_ESTACION WHERE ID_MAQUINA=${id_maquina_select};
            `
            }).then(respose=>
    {
        if(respose.length){
            // valor_update[5].children[1]
            valor_update[5].children[1].value=respose[0].EQUIPO_SEGURIDAD;
            valor_update[6].children[1].children[0].textContent=respose[0].NOMBRE_PROYECTO;
            valor_update[6].children[1].children[0].id=respose[0].ID_NOMBRE_PROYECTOS;
            valor_update[7].children[1].children[0].textContent=respose[0].NOMBRE_LINEA;
            valor_update[7].children[1].children[0].id=respose[0].ID_LINEA;
            valor_update[8].children[1].children[0].textContent=respose[0].NOMBRE_ESTACION;
            valor_update[8].children[1].children[0].id=respose[0].ID_ESTACION;
            valor_update[9].children[1].value=respose[0].MINUTOS_SOLUCION;
            
            
            // valor_update[7].children[1]

        }

    id_modificacion_maquina=valor_bton.children[0].id;
    valor_update[9].children[0].id=id_modificacion_maquina;
    valor_update[0].children[1].value=valor_bton.children[0].textContent;
    valor_update[1].children[1].value=valor_bton.children[1].textContent;
    valor_update[2].children[1].value=parseInt(valor_bton.children[2].textContent);
    valor_update[3].children[1].children[0].textContent=(dato_semana_actu[0])?dato_semana_actu[0].children[0].textContent:"No hay mantenimientos";
    valor_update[3].children[1].children[0].id=(dato_semana_actu[0])?dato_semana_actu[0].children[0].id:"0";
    valor_update[4].children[1].value=semana_temp;
    // valor_update[4].children[1].value=semana_temp;
    // document.querySelector(".l"). 
    // let valor_bton=event.parentElement.parentElement
  
 
    if(semana_temp>=53){
        alert("No se puede reprogramar")
    }else{
        
    }
    // console.log(valor_bton.querySelector(`[id='0${semana_actual}']`).children,valor_update)
})


})
}

function datos_posiciones(){
    select_codigo.innerHTML="";
 select_encargado.innerHTML="";
 select_periodo.innerHTML="";
 select_seguridad.innerHTML="";
 select_semana.innerHTML="";
 select_fecha.innerHTML="";
 select_proyecto.innerHTML="";
 select_linea.innerHTML="";
 select_estacion.innerHTML="";
 select_titulo.innerHTML="";
 select_inspeccion.innerHTML="";
 select_informacion.innerHTML="";
 select_pasos.innerHTML="";
 select_imagen.innerHTML="";
verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
          SELECT 
tb_posicion_info.ID_POSICION_INFO AS FORMATO_ID,
CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_CODIGO,
CONCAT(PB.LETRA_POSICION,PB.NUMERO_POSICION) AS POSICION_REALIZADOR,
CONCAT(PC.LETRA_POSICION,PC.NUMERO_POSICION) AS POSICION_PERIODICIDAD,
CONCAT(PD.LETRA_POSICION,PD.NUMERO_POSICION) AS POSICION_EQUIPO_SEGURIDAD,
CONCAT(PE.LETRA_POSICION,PE.NUMERO_POSICION) AS POSICION_SEMANA,
CONCAT(PF.LETRA_POSICION,PF.NUMERO_POSICION) AS POSICION_FECHA,
CONCAT(PG.LETRA_POSICION,PG.NUMERO_POSICION) AS POSICION_PROYECTO,
CONCAT(PH.LETRA_POSICION,PH.NUMERO_POSICION) AS POSICION_LINEA,
CONCAT(PI.LETRA_POSICION,PI.NUMERO_POSICION) AS POSICION_ESTACION,
CONCAT(PJ.LETRA_POSICION,PJ.NUMERO_POSICION) AS POSICION_TITULO,
CONCAT(PK.LETRA_POSICION,PK.NUMERO_POSICION) AS POSICION_INSPECCION,
CONCAT(PL.LETRA_POSICION,PL.NUMERO_POSICION) AS POSICION_PASOS,
CONCAT(PM.LETRA_POSICION,PM.NUMERO_POSICION) AS POSICION_INFO_EXTRA,
CONCAT(PN.LETRA_POSICION,PN.NUMERO_POSICION) AS POSICION_IMAGEN

FROM tb_posicion_info
JOIN tb_posicion_excel AS PA ON tb_posicion_info.POSICION_CODIGO = PA.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PB ON tb_posicion_info.POSICION_REALIZADOR = PB.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PC ON tb_posicion_info.POSICION_PERIODICIDAD =PC.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PD ON tb_posicion_info.POSICION_EQUIPO_SEGURIDAD = PD.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PE ON tb_posicion_info.POSICION_SEMANA = PE.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PF ON tb_posicion_info.POSICION_FECHA = PF.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PG ON tb_posicion_info.POSICION_PROYECTO = PG.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PH ON tb_posicion_info.POSICION_LINEA = PH.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PI ON tb_posicion_info.POSICION_ESTACION = PI.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PJ ON tb_posicion_info.POSICION_TITULO = PJ.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PK ON tb_posicion_info.POSICION_INSPECCION = PK.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PL ON tb_posicion_info.POSICION_PASOS = PL.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PM ON tb_posicion_info.POSICION_INFO_EXTRA = PM.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PN ON tb_posicion_info.POSICION_IMAGEN = PN.ID_POSICION_EXCEL
                `
                }).then(respose=>
    {
            // console.log(respose)
            if(respose.length){
                
                formatos_base=respose;
                revisar_formato()
                insert_posiciones()
            }
        })
    })
}
let select_codigo=document.querySelector(".select_codigo");
let select_encargado=document.querySelector(".select_encargado");
let select_periodo=document.querySelector(".select_periodo");
let select_seguridad=document.querySelector(".select_seguridad");
let select_semana=document.querySelector(".select_semana");
let select_fecha=document.querySelector(".select_fecha");
let select_proyecto=document.querySelector(".select_proyecto");
let select_linea=document.querySelector(".select_linea");
let select_estacion=document.querySelector(".select_estacion");
let select_titulo=document.querySelector(".select_titulo");
let select_inspeccion=document.querySelector(".select_inspeccion");
let select_informacion=document.querySelector(".select_informacion");
let select_pasos=document.querySelector(".select_pasos");
let select_imagen=document.querySelector(".select_imagen");
function revisar_formato(){
    // console.log(element.FORMATO_ID,id_reporte_m)
    formatos_base.forEach(element=>{
        // console.log(element.FORMATO_ID,id_posicion_inf)
        if(element.FORMATO_ID==id_posicion_inf){
            // console.log(selects_posiciones.children[0].children[1])
            // console.log(nombres_formatos)
            nombres_formatos.forEach(nombre=>{
                //  console.log(nombre.ID_POSICION_INFO,id_posicion_inf)
                if(nombre.ID_POSICION_INFO==id_posicion_inf){
                    // console.log(nombre.ID_NOMBRES_FORMATOS,id_posicion_inf)
                    select_codigo.add(insertar_option(element.POSICION_CODIGO,nombre.POSICION_CODIGO));

                    select_encargado.add(insertar_option(element.POSICION_REALIZADOR,nombre.POSICION_REALIZADOR));
        
                    select_periodo.add(insertar_option(element.POSICION_PERIODICIDAD,nombre.POSICION_PERIODICIDAD));
        
                    select_seguridad.add(insertar_option(element.POSICION_EQUIPO_SEGURIDAD,nombre.POSICION_EQUIPO_SEGURIDAD));
        
                    select_semana.add(insertar_option(element.POSICION_SEMANA,nombre.POSICION_SEMANA));
        
                    select_fecha.add(insertar_option(element.POSICION_FECHA,nombre.POSICION_FECHA));
        
                    select_proyecto.add(insertar_option(element.POSICION_PROYECTO,nombre.POSICION_PROYECTO));
        
                    select_linea.add(insertar_option(element.POSICION_LINEA,nombre.POSICION_LINEA));
        
                    select_estacion.add(insertar_option(element.POSICION_ESTACION, nombre.POSICION_ESTACION));
                    
                    select_titulo.add(insertar_option(element.POSICION_TITULO, nombre.POSICION_TITULO));
        
                    select_inspeccion.add(insertar_option(element.POSICION_INSPECCION, nombre.POSICION_INSPECCION));
                    select_informacion.add(insertar_option(element.POSICION_INFO_EXTRA, nombre.POSICION_INFO_EXTRA));
                    select_pasos.add(insertar_option(element.POSICION_PASOS, nombre.POSICION_PASOS));
                    // console.log(element.POSICION_PASOS, nombre.POSICION_PASOS,element.POSICION_IMAGEN, nombre.POSICION_IMAGEN)
                    select_imagen.add(insertar_option(element.POSICION_IMAGEN, nombre.POSICION_IMAGEN));
                }

            })
           
        }
    })


}

function cambiar_seleccion(){
    // console.log(element.FORMATO_ID,id_reporte_m)
    formatos_base.forEach(element=>{
        // console.log(element.FORMATO_ID,id_posicion_inf)
        if(element.FORMATO_ID==id_posicion_inf){
            // console.log(selects_posiciones.children[0].children[1])
            // console.log(nombres_formatos)
            nombres_formatos.forEach(nombre=>{
                //  console.log(nombre.ID_POSICION_INFO,id_posicion_inf)
                if(nombre.ID_POSICION_INFO==id_posicion_inf){
                    // console.log(nombre.ID_NOMBRES_FORMATOS,id_posicion_inf)
                    select_codigo.value=element.POSICION_CODIGO;
                    select_codigo.id=nombre.POSICION_CODIGO;

                    select_encargado.value=element.POSICION_REALIZADOR
                    select_encargado.id=nombre.POSICION_REALIZADOR;
                    
                    select_periodo.value=element.POSICION_PERIODICIDAD;
                    select_periodo.id=nombre.POSICION_PERIODICIDAD
                
                    select_seguridad.value=element.POSICION_EQUIPO_SEGURIDAD
                    select_seguridad.id=nombre.POSICION_EQUIPO_SEGURIDAD

                    select_semana.value=element.POSICION_SEMANA;
                    select_semana.id=nombre.POSICION_SEMANA
                    
                    select_fecha.value=element.POSICION_FECHA
                    select_fecha.id=nombre.POSICION_FECHA

                    select_proyecto.value=element.POSICION_PROYECTO
                    select_proyecto.id=nombre.POSICION_PROYECTO
                    select_linea.value=element.POSICION_LINEA
                    select_linea.id=nombre.POSICION_LINEA
                    
                    select_estacion.value=element.POSICION_ESTACION;

                    select_estacion.id=nombre.POSICION_ESTACION
                    select_titulo.value=element.POSICION_TITULO

                    select_titulo.id=nombre.POSICION_TITULO
                    
                    select_inspeccion.value=element.POSICION_INSPECCION;

                    select_inspeccion.id= nombre.POSICION_INSPECCION
                    select_informacion.value=element.POSICION_INFO_EXTRA
                    select_informacion.id=nombre.POSICION_INFO_EXTRA;
                    select_pasos.value=element.POSICION_PASOS
                    select_pasos.id=nombre.POSICION_PASOS
                    select_imagen.value=element.POSICION_IMAGEN;
                    select_imagen.id=nombre.POSICION_IMAGEN;
                }

            })
           
        }
    })


}


function insertar_option(element,id){
    let añadir_ub=document.createElement("option");
    // Se añaden las ubicaciones a una lista
    añadir_ub.innerHTML=`${element}`;
    añadir_ub.id=id;
    return añadir_ub
}

function insert_posiciones(){
   verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
          SELECT ID_POSICION_EXCEL, CONCAT(LETRA_POSICION,NUMERO_POSICION) AS POSICION FROM tb_posicion_excel;
                `
                }).then(respose=>
    {
            if(respose.length){
             for (let index = 0; index < respose.length; index++) {
                select_codigo.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_encargado.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_periodo.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_seguridad.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_semana.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_fecha.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_proyecto.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_linea.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_estacion.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_titulo.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_inspeccion.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_informacion.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_pasos.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
                select_imagen.add(insertar_option(respose[index].POSICION,respose[index].ID_POSICION_EXCEL));
             }
            }
        })
    })
}



// document.querySelector("#Aceptar_actu").addEventListener("click",()=>{
   
// })
// SELECT 
// tb_nombres_formatos.ID_NOMBRES_FORMATOS AS formato_id,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_CODIGO,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_REALIZADOR,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_PERIODICIDAD,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_EQUIPO_SEGURIDAD,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_SEMANA,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_FECHA,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_PROYECTO,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_LINEA,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_ESTACION,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_TITULO,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_INSPECCION,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_PASOS,
// CONCAT(PA.LETRA_POSICION,PA.NUMERO_POSICION) AS POSICION_INFO_EXTRA

// FROM tb_nombres_formatos
// JOIN tb_posicion_excel AS PA ON tb_nombres_formatos.POSICION_CODIGO = PA.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PB ON tb_nombres_formatos.POSICION_REALIZADOR = PB.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PC ON tb_nombres_formatos.POSICION_PERIODICIDAD =PC.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PD ON tb_nombres_formatos.POSICION_EQUIPO_SEGURIDAD = PD.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PE ON tb_nombres_formatos.POSICION_SEMANA = PE.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PF ON tb_nombres_formatos.POSICION_FECHA = PF.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PG ON tb_nombres_formatos.POSICION_PROYECTO = PG.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PH ON tb_nombres_formatos.POSICION_LINEA = PH.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PI ON tb_nombres_formatos.POSICION_ESTACION = PI.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PJ ON tb_nombres_formatos.POSICION_TITULO = PJ.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PK ON tb_nombres_formatos.POSICION_INSPECCION = PK.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PL ON tb_nombres_formatos.POSICION_PASOS = PL.ID_POSICION_EXCEL
// JOIN tb_posicion_excel AS PM ON tb_nombres_formatos.POSICION_INFO_EXTRA = PM.ID_POSICION_EXCEL
const lista_proyectos=document.querySelector(".lista_proyectos");
const lista_proyectos2=document.querySelector(".lista_proyectos2");
const lista_config= document.querySelector(".lista_config");

const select_estacion_change=document.querySelector(".select_estacion_change");

const select_linea_change=document.querySelector(".select_linea_change");

const lista_encargado=document.querySelector(".lista_encargado");

// const select_inspeccion_change=document.querySelector(".select_inspeccion_change");

// const select_pasos_change=document.querySelector(".select_pasos_change");
async function llamar_proyecto(trabajadores){
    // console.log(trabajadores)
    await Query_obtener_t("./php/peticiones/proyectos.php",{ trabajadores:trabajadores}).then(respose=>
    {
        // console.log(respose);
        if(respose){
            lista_proyectos2.innerHTML=""
            lista_proyectos.innerHTML="";
            select_linea_change.innerHTML="";
            select_estacion_change.innerHTML="";
            lista_encargado.innerHTML="";
          
         for (let index = 0; index < respose["PROYECTO"].length; index++) {
            let lista_element=document.createElement("li");
            lista_element.className="dropdown-item";
            lista_element.id=respose["PROYECTO"][index]["ID_NOMBRE_PROYECTOS"];
            lista_element.innerHTML=respose["PROYECTO"][index]["NOMBRE_PROYECTO"];
            lista_proyectos.append(lista_element);
            let lista_element2=document.createElement("li");
            lista_element2.className="dropdown-item";
            lista_element2.id=respose["PROYECTO"][index]["ID_NOMBRE_PROYECTOS"];
            lista_element2.innerHTML=respose["PROYECTO"][index]["NOMBRE_PROYECTO"];
            lista_proyectos2.append(lista_element2)
            
         } 
         for (let index = 0; index < respose["LINEA"].length; index++) {
            let lista_element=document.createElement("option");
            lista_element.className="dropdown-item";
            lista_element.id=respose["LINEA"][index]["ID_LINEA"];
            lista_element.innerHTML=respose["LINEA"][index]["NOMBRE_LINEA"];
            select_linea_change.append(lista_element);
            
         } 
         for (let index = 0; index < respose["ESTACION"].length; index++) {
            let lista_element=document.createElement("option");
            lista_element.className="dropdown-item";
            lista_element.id=respose["ESTACION"][index]["ID_ESTACION"];
            lista_element.innerHTML=respose["ESTACION"][index]["NOMBRE_ESTACION"];
           
            select_estacion_change.append(lista_element);
            
         } 
         for (let index = 0; index < respose["USUARIOS"].length; index++) {
            let lista_element=document.createElement("option");
            lista_element.className="dropdown-item";
            lista_element.id=respose["USUARIOS"][index]["ID_USUARIO"];
            lista_element.innerHTML=respose["USUARIOS"][index]["NOMBRE_USUARIO"];
            lista_encargado.append(lista_element); 
         } 
           let lista_element=document.createElement("li");
            lista_element.className="dropdown-item";
            lista_element.id=""
            lista_element.innerHTML="T. PROYECTOS"
            lista_proyectos2.append(lista_element)
        }
     })
    }
     const INSPECCION_HTML=document.querySelector(".Inspeccion");
const button_encargado=document.querySelector(".button_encargado");
     lista_proyectos.addEventListener("click",(event)=>{
        let valor_puesto=event.target.textContent;
        button_proyecto.id=event.target.id
        button_proyecto.textContent=valor_puesto;
        Modificar_valor(2);
       })
    //    lista_config.addEventListener("click",(event)=>{
    //     let valor_puesto=event.target.textContent;
    //     button_config.id=event.target.id
    //     button_config.textContent=valor_puesto;
    //    })
       


       lista_proyectos2.addEventListener("click",(event)=>{
        let valor_puesto=event.target.textContent;
        button_proyecto2.id=event.target.id
        button_proyecto2.textContent=valor_puesto;
        let nav_activo=document.getElementsByClassName("nav-link active")[0].textContent;
        fetch_inicializar_t(diccionario_formatos_nombre[nav_activo][0],diccionario_formatos_nombre[nav_activo][1],event.target.id)
        actualizar_minutos_semana_mes()
       })
       lista_encargado.addEventListener("click",(event)=>{
        let valor_puesto=event.target.textContent;
        button_encargado.id=event.target.id
        button_encargado.textContent=valor_puesto;
        Modificar_valor(0);
       })
       const Actualizar_rep=document.querySelector("#Actualizar_rep");
       Actualizar_rep.addEventListener("click",async ()=>{
      let  valor_update=document.querySelector(".Maquina_formulario").children
    //     console.log(event);
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
            // console.log(dic_modificar)
                // `      SELECT ID_PROYECTOS from tb_proyectos where ID_LINEA=${parseInt(valor_update[7].children[1].children[0].id)} and 
                //   ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                //   ID_ESTACION=${parseInt(valor_update[8].children[1].children[0].id)};
                // `);
                if (dic_modificar[1]==true){
                    console.log(parseInt(valor_update[4].children[1].value),parseInt(semana_static))
                    if(parseInt(valor_update[4].children[1].value)>=parseInt(semana_static)){

                    
                    // console.log(id_modificacion_maquina,valor_update[4].children[1].value,valor_update[2].children[1].value,semana_static)
                    await Query_obtener_t("./php/peticiones/Reprogramar_reportes.php",{ ID_ADMIN:id,ID_MAQUINA:id_modificacion_maquina,SEMANA:valor_update[4].children[1].value,PERIODICIDAD:valor_update[2].children[1].value,semana_s:semana_static,trabajadores:button_mezclar.id}).then(Response=>
    {
                console.log(Response)
                        })
        
                }
            }
            if (dic_modificar[2]==true){
                // console.log(valor_update[8].children[1].selectedOptions[0])
               await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
                  SELECT ID_PROYECTOS from tb_proyectos where ID_LINEA=${parseInt(valor_update[7].children[1].selectedOptions[0].id)} and
                  ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                  ID_ESTACION=${parseInt(valor_update[8].children[1].selectedOptions[0].id)} 
                        `
                        }).then( async (respose)=>
    {
                //     console.log(`SELECT ID_PROYECTOS from tb_proyectos where ID_LINEA=${parseInt(valor_update[7].children[1].children[0].id)} and
                //   ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                //   ID_ESTACION=${parseInt(valor_update[8].children[1].children[0].id)}`,"slsllslslsls",
                // `UPDATE tb_maquina SET ID_PROYECTOS=${parseInt(respose[0].ID_PROYECTOS)} WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                // `
                // )
                    if(respose.length){
                        await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                                          UPDATE tb_maquina SET ID_PROYECTOS=${parseInt(respose[0].ID_PROYECTOS)} WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)}
                                          ;
                                `}).then(Response=>
                            {
                             
                                        })
                    }else{
                        await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                            INSERT INTO tb_proyectos(ID_LINEA, ID_NOMBRE_PROYECTOS, ID_ESTACION) VALUES(
                            ${parseInt(valor_update[7].children[1].selectedOptions[0].id)},
                            ${parseInt(valor_update[6].children[1].children[0].id)},
                            ${parseInt(valor_update[8].children[1].selectedOptions[0].id)});
                            
                            UPDATE tb_maquina SET ID_PROYECTOS=(select ID_PROYECTOS from tb_proyectos where 
                            ID_LINEA=${parseInt(valor_update[7].children[1].selectedOptions[0].id)} and
                  ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                  ID_ESTACION=${parseInt(valor_update[8].children[1].selectedOptions[0].id)} ) WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                    `}).then(Response=>
                    {
                            })
                    }
                  
                 });
            }
            if (dic_modificar[0]==true){
                // console.log(`
                //               UPDATE tb_maquina SET NOMBRE_EQUIPO='${valor_update[0].children[1].value}', CODIGO='${valor_update[1].children[1].value}',EQUIPO_SEGURIDAD='${valor_update[5].children[1].value}' WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                //               UPDATE tb_reporte_mantenimiento SET ID_USUARIO=${parseInt(valor_update[3].children[1].children[0].id)} where ID_REPORTE_MANTENIMIENTO=${parseInt(fecha_a)}
                //     `)
                await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                              UPDATE tb_maquina SET NOMBRE_EQUIPO='${valor_update[0].children[1].value}', CODIGO='${valor_update[1].children[1].value}',EQUIPO_SEGURIDAD='${valor_update[5].children[1].value}', 
                              MINUTOS_SOLUCION=${parseInt(valor_update[9].children[1].value)}
                              WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                              UPDATE tb_reporte_mantenimiento SET ID_USUARIO=${parseInt(valor_update[3].children[1].children[0].id)} where ID_REPORTE_MANTENIMIENTO=${parseInt(fecha_a)}
                    `}).then(Response=>
                            {
                 
                            })
            }
            if (dic_modificar[3]==true){

                // console.log(valor_update[10].children.length);
                for (let index = 1; index < valor_update[10].children.length-1; index++) {
                    await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                 UPDATE tb_actividades INNER JOIN tb_pasos_actividades on tb_pasos_actividades.ID_PASOS_ACTIVIDADES=tb_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion on tb_inspeccion.ID_INSPECCION=tb_pasos_actividades.ID_INSPECCION
                SET tb_pasos_actividades.PASOS="${valor_update[10].children[index].children[1].children[1].value}",
                 tb_pasos_actividades.N_PASO=${valor_update[10].children[index].children[2].children[1].value},
                 tb_inspeccion.NOMBRE_INSPECCION="${valor_update[10].children[index].children[0].children[1].value}" WHERE tb_actividades.ID_ACTIVIDAD=${valor_update[10].children[index].id};
                 `}).then(Response=>
                {
                 }).catch((error)=>{
                    console.log(error)
                 })

                }
                // INSPECCION_HTML
                // valor_update[9].length
               
            }
            
            }).then(()=>{
                alert("Maquina actualizada correctamente")
                // location.reload();
            }
        )
       });
       var fecha_a=0;
const dic_modificar={0:false,1:false,2:false,3:false}
function Modificar_valor(id){
    dic_modificar[id]=true;
    // console.log("Este es mi id: ",id)

}
var list_meses=[];
function calcular_numeros_realizados(tabla_id){
    // console.log(list_meses)
let contador_meses=1;
let contenedor_count=carousel_contenedor.children[tabla_id];
let contador_12=0;
    list_meses.forEach(valor=>{
        let contador_realizar=0;
        // console.log(valor);
        let tope=valor+contador_meses;
        let sumatoria_mes=0;
        let sumatoria_minutos=0;
        let contador_min_totales=0;
        for (let i=contador_meses; i<tope;i++){
            // console.log(i,"Mes",Meses_letras[contador_12])
            // let valorSssss="el valor de i es: "+i+ "El valor de lista es: "+ valor;
            let valor_contenedor_v=contenedor_count.querySelectorAll(`[id='0${i}']  .Estatus_reporte`);
            // console.log(valor_contenedor_v);
        if(valor_contenedor_v){
        //    console.log("sol")
           valor_contenedor_v.forEach(element => {
            let minu=parseInt(element.parentElement.querySelector(".min_mantenimiento").textContent)
            let minu2=parseInt(element.parentElement.parentElement.parentElement.querySelector(".minutos").textContent.toString().split(" ")[0])
            // console.log(element.textContent)
            element.id=Meses_letras[contador_12];
            if(parseInt(element.textContent)==1){
                sumatoria_minutos=sumatoria_minutos+minu;
            }
            contador_min_totales=contador_min_totales+minu2;
            sumatoria_mes=sumatoria_mes+parseInt(element.textContent);
            contador_realizar++;
            
           });
        }
           
             contador_meses++;
            //  valor_contenedor_v;
        }
        contenedor_count.querySelector(`.resultados_${Meses_letras[contador_12]}`).children[0].children[0].textContent=contador_realizar;
         contenedor_count.querySelector(`.resultados_${Meses_letras[contador_12]}`).children[0].children[1].textContent=contador_min_totales + " min";
        contenedor_count.querySelector(`.realizados_${Meses_letras[contador_12]}`).children[0].children[0].textContent=sumatoria_mes;
        contenedor_count.querySelector(`.realizados_${Meses_letras[contador_12]}`).children[0].children[1].textContent=sumatoria_minutos + " min";
        if(contador_realizar==0){
            contenedor_count.querySelector(`.porcentaje_${Meses_letras[contador_12]}`).textContent="100%";
            contenedor_count.querySelector(`.porcentaje_${Meses_letras[contador_12]}`).style.backgroundColor="#acf38b"

        }else{
            contenedor_count.querySelector(`.porcentaje_${Meses_letras[contador_12]}`).textContent=`${parseInt(sumatoria_mes*100/contador_realizar)}%`;

        }
        if(Verificar_porcentaje(sumatoria_mes*100/contador_realizar)){
            contenedor_count.querySelector(`.porcentaje_${Meses_letras[contador_12]}`).style.backgroundColor="#acf38b"
        }
        contador_12++;

    })
}
function Verificar_porcentaje(porcentaje) {
    if(porcentaje==100){
        return true;
    }else{
        return false;
    }
}

async function agregar_maquina(trabajadores){
    // console.log( );
    let periodo_actual=new Date().getFullYear();
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID

await  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
            INSERT INTO tb_maquina( ID_MANTENIMIENTO ,ACTIVIDAD, NOMBRE_EQUIPO, CODIGO, PERIODICIDAD_SEM)
             VALUES (${parseInt(carousel_contenedor.querySelector(".active").id)},"NA","NUEVO","NUEVO",52);
             INSERT INTO tb_reporte_mantenimiento (ID_USUARIO,ID_SEMANA,ID_MAQUINA,REALIZADO) VALUES
            ((SELECT ID_USUARIO FROM tb_usuario WHERE tb_usuario.ACTIVO=1 AND tb_usuario.PUESTO="${trabajadores}" 
             LIMIT 1),
            ( SELECT ID_SEMANA FROM tb_semana_mantenimiento WHERE tb_semana_mantenimiento.SEMANA=52 
            AND tb_semana_mantenimiento.PERIODO=${periodo_actual} LIMIT 1),
            (SELECT ID_MAQUINA from tb_maquina ORDER BY ID_MAQUINA DESC LIMIT 1),0);
    `}).then(Response=>
    {
                    alert("Maquina agregada correctamente");
                    // location.reload();
            })

    })
// console.log(maquina.id);
}

// SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on tb_reporte_mantenimiento.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA INNER JOIN tb_maquina on tb_maquina.ID_MAQUINA=tb_reporte_mantenimiento.ID_MAQUINA WHERE REPROGRAMADO=0 and SEMANA>=18 and PERIODO=2025 and tb_reporte_mantenimiento.ID_MAQUINA=1 ORDER by tb_semana_mantenimiento.SEMANA,tb_reporte_mantenimiento.ID_MAQUINA;

// DELETE FROM tb_semana_mantenimiento WHERE ID_SEMANA>104;
// ALTER TABLE tb_semana_mantenimiento AUTO_INCREMENT=105;
// DELETE FROM tb_reporte_mantenimiento WHERE ID_REPORTE_MANTENIMIENTO>3800;
// alter table tb_reporte_mantenimiento AUTO_INCREMENT=3801;

// boton_ver_inspe.addEventListener("click",async ()=>{
    
    
// })
// insert into tb_insp_p (tb_insp_p.NOMBRE_INSPECCION) 
// SELECT tb_inspeccion.NOMBRE_INSPECCION FROM tb_inspeccion INNER JOIN tb_pasos_actividadesp ON tb_pasos_actividadesp.ID_INSPECCION=tb_inspeccion.ID_INSPECCION; 
var buton_editar_headers=document.querySelector(".editar_headers")
const headers_modificacion= document.querySelector(".headers_modificacion")
// var diccionario_headers={responsable:"",codigo_doc:"",rev_doc:"",codigo_cal:"", }
buton_editar_headers.addEventListener("click",()=>{
     
     headers_modificacion.children[0].children[1].value=document.querySelector(".responsable").textContent
     headers_modificacion.children[1].children[1].value=document.querySelector(".codigo_mantenimiento").textContent
     headers_modificacion.children[2].children[1].value=document.querySelector(".revision_mantenimiento").textContent
     headers_modificacion.children[3].children[1].value=document.querySelector(".codigo_mantenimiento_calen").textContent
     headers_modificacion.children[4].children[1].value=document.querySelector(".revision_mantenimiento_calen").textContent

})
let currentY = 10;
document.querySelector("#Actualizar_headers").addEventListener("click", async ()=>{
    // console.log(carousel_contenedor.querySelector(".active"))
if(carousel_contenedor.querySelector(".active")){
 await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  console.log(parseInt(carousel_contenedor.querySelector(".active").id))
await  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
            UPDATE tb_mantenimiento SET RESPONSABLE='${headers_modificacion.children[0].children[1].value}',
            CODIGO_TABLA='${headers_modificacion.children[1].children[1].value}',
            REVISION='${headers_modificacion.children[2].children[1].value}',
            CODIGO_CALENDARIO='${headers_modificacion.children[3].children[1].value}',
            REVISION_CALENDARIO='${headers_modificacion.children[4].children[1].value}'
            WHERE ID_MANTENIMIENTO=${parseInt(carousel_contenedor.querySelector(".active").id)}
    `}).then(()=>{
        alert("Datos actualizados");
        location.reload()
    })
})
}

})



var elements = [];
const margin = 10;
const { jsPDF } = window.jspdf;
 var pdf = new jsPDF({
    orientation: "l",
    unit: "pt",
    format: "letter"
});
var buton_descargar_planeacion=document.querySelector(".descargar_tabla");
buton_descargar_planeacion.addEventListener("click",()=>{
     $('#spinner').modal('show');
      spinner.style.animation = 'spin 2s linear infinite';
    let tabla= carousel_contenedor.querySelector(".active").children[0].children[0];
    let encabezados_m=document.querySelector(".navbar_n");
    let titulo_m=document.querySelector(".titulo_mantenimiento");

  pdf = new jsPDF({
    orientation: "l",
    unit: "pt",
    format: "letter"
});
   


elements = [
    encabezados_m,
    titulo_m,
    tabla
];

setTimeout(() => addNext(0), 500);
})

function addNext(index) {
    console.log(index);

    if (index >= elements.length) {
        pdf.save(elements[1].children[1].textContent + ".pdf");
        setTimeout(() => {
            spinner.style.animation = 'none';
            $('#spinner').modal('hide');
        }, 1000);
        return;
    }

    const el = elements[index];
    const scale = (pdf.internal.pageSize.width - margin * 2) / el.scrollWidth;

    pdf.html(el, {
        x: margin,
        y: currentY,
        html2canvas: { scale: scale },
        callback: function () {

            const renderedHeight = el.scrollHeight * scale;

            
            if (currentY + renderedHeight > pdf.internal.pageSize.height) {
                pdf.addPage();
                currentY = margin;
            }

            currentY += renderedHeight;

            addNext(index + 1);
        }
    });
}


async function pausa_maquina(){
     
await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
    UPDATE tb_maquina set MAQUINA_ACTIVA=0 WHERE ID_MAQUINA=${id_modificacion_maquina};
    UPDATE tb_reporte_mantenimiento as ab INNER JOIN tb_semana_mantenimiento on 
ab.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA set REPROGRAMADO=1 WHERE ID_MAQUINA=${id_modificacion_maquina} AND SEMANA>${semana_static} and PERIODO=${año_actual};
            `
            }).then(respose=>
    {      
        alert("Maquina eliminada")
        location.reload()
    })
}
)

}

// INSTANCIA GLOBAL DEL MODAL
let modalExcel;


// INICIALIZAR MODAL
function inicializarModalExcel() {

    const elementoModal = document.getElementById('modalExcel');

    modalExcel = new bootstrap.Modal(elementoModal);

    agregarEventosInputExcel();
}


// ABRIR MODAL
function abrirModalExcel() {

    limpiarModalExcel();

    modalExcel.show();
}


// CERRAR MODAL
function cerrarModalExcel() {

    modalExcel.hide();
}


// LIMPIAR MODAL
function limpiarModalExcel() {

    document.getElementById('inputExcel').value = '';

    document.getElementById('listaArchivos').innerHTML = '';
}


// EVENTOS DEL INPUT
function agregarEventosInputExcel() {

    const input = document.getElementById('inputExcel');

    input.addEventListener('change', mostrarArchivosSeleccionados);
}


// MOSTRAR ARCHIVOS
function mostrarArchivosSeleccionados() {

    const input = document.getElementById('inputExcel');

    const contenedor = document.getElementById('listaArchivos');

    contenedor.innerHTML = '';

    if (input.files.length === 0) {

        contenedor.innerHTML = `
            <div class="text-muted">
                No hay archivos seleccionados
            </div>
        `;

        return;
    }

    let html = '';

    for (let i = 0; i < input.files.length; i++) {

        const archivo = input.files[i];

        html += `
            <div class="border rounded p-2 mb-2">
                <strong>${archivo.name}</strong><br>
                Tamaño: ${(archivo.size / 1024).toFixed(2)} KB
            </div>
        `;
    }

    contenedor.innerHTML = html;
}


// PROCESAR EXCEL
function procesarExcel() {

    const input = document.getElementById('inputExcel');

    if (input.files.length === 0) {

        alert('Selecciona al menos un archivo Excel');

        return;
    }

    for (let i = 0; i < input.files.length; i++) {

        const archivo = input.files[i];

        leerArchivoExcel(archivo);
    }
    limpiarModalExcel()
    alert("Archivos actualizados correctamente")
}


// LEER ARCHIVO EXCEL
async function leerArchivoExcel(archivo,inicio_inspeccion="A10",pasos="B10") {
    let separar_celda_insp=separarCelda(inicio_inspeccion)
    inicio_inspeccion=separar_celda_insp["letra"]+(parseInt(separar_celda_insp["numero"])+1);
    let separar_celda_pasos=separarCelda(pasos)
    pasos=separar_celda_pasos["letra"]+(parseInt(separar_celda_pasos["numero"])+1);
    const reader = new FileReader();

    reader.onload = async function(e) {

        const datos = e.target.result;

        console.log('Archivo leído:', archivo);

        //  const fileInput = document.getElementById('customFileLang');
        // console.log(fileInput.files[0])
        // const file = modalExcelq.files[0];
        // if (!file)location.reload();
        // if (file.length <= 0) location.reload();
       
     
        let celda_insp=false;
        let lista_diccionario=[]
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(datos);
        let contador_pasos=0;
	// Validamos el primer archivo únicamente
         workbook.eachSheet((worksheet, sheetId) => {
            
                const sheetData = [];
                let inspeccion_temp="";
                worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
                    let diccionario_mod_insp={inspeccion:"",paso:0,actividad:"",nombre_archivo:archivo.name.split(".")[0]};
                    
                    const rowData = [];
                    for (let colNumber = 1; colNumber <= worksheet.columnCount; colNumber++) {
                        const cell = row.getCell(colNumber);
                        let address_cell = cell.address; 
                        // console.log(cell)
                        let cell_text = (cell.value? cell.value: "").toString().trim();
                        let texto_fin="Hora de inicio";
                        texto_fin=texto_fin.trim()
                        // if(cell_text)
                        if(address_cell == pasos  && cell_text !=texto_fin && celda_insp==false ){
                            let separar_celda_pasos=separarCelda(pasos)
                            pasos=separar_celda_pasos["letra"]+(parseInt(separar_celda_pasos["numero"])+1);
                            diccionario_mod_insp.actividad = cell_text
                            contador_pasos++
                            diccionario_mod_insp.paso = contador_pasos
                            // console.log(pasos);
                        // console.log(cell);
                            lista_diccionario.push( diccionario_mod_insp)
                        }
                        // if(address_cell == inicio_inspeccion && cell_text !=texto_fin && celda_insp==false ){
                        //     let separar_celda_insp=separarCelda(inicio_inspeccion)
                            
                        //     inicio_inspeccion=separar_celda_insp["letra"]+(parseInt(separar_celda_insp["numero"])+1);
                        //     // lista_insp.push(cell_text);
                        //     diccionario_mod_insp.inspeccion = cell_text
                        //     if(inspeccion_temp!=cell_text){
                        //         contador_pasos=0
                        //         inspeccion_temp=cell_text;
                        //         // console.log(cell_text)
                        //     }
                            
                        //     console.log(inicio_inspeccion);
                        // console.log(cell);
                        // }
                        // if(texto_fin == cell_text){
                        //     celda_insp=true
                        // }

                        // if(cell.address=="A11"){
                        // console.log(cell)
                            
                        // }
                        
                        // const cellData = {
                        //     border:cell.border,
                        //     value: cell.value,
                        //     width: worksheet.getColumn(colNumber).width,
                        //     height: row.height,
                        //     font: cell.font,
                        //     fill: cell.fill,
                        //     alignment: cell.alignment,
                        //     isMerged: cell.isMerged,
                        //     mergeRange: cell.isMerged ? cell.master.address: null,
                        //     address:cell.address
                        // };
                        // rowData.push(cellData);
                    }
                    // sheetData.push(rowData);
                });
                // jsonData[`Sheet${sheetId}`] = sheetData;
            });   
            if(lista_diccionario.length){
            subir_excel(lista_diccionario)

            }else{
                alert("El archivo debe tener minimo una inspeccion")
            }
        //     console.log(lista_diccionario);
        // console.log(workbook)
        // AQUÍ PUEDES USAR XLSX.JS
        // EJEMPLO:
        //
        // const workbook = XLSX.read(datos, { type: 'array' });
        // const hoja = workbook.Sheets[workbook.SheetNames[0]];
        // const json = XLSX.utils.sheet_to_json(hoja);
        //
        // console.log(json);
    };

    reader.readAsArrayBuffer(archivo);
}


// INICIAR TODO
document.addEventListener('DOMContentLoaded', function() {

    inicializarModalExcel();
});
async function subir_excel(lista_diccionario)
{
    let codig_maquina=lista_diccionario[0]["nombre_archivo"]
    console.log(lista_diccionario[0])
await verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  let lista_subir=[];

  Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
            SELECT tb_actividades.ID_ACTIVIDAD, tb_actividades.ID_MAQUINA,tb_pasos_actividades.ID_PASOS_ACTIVIDADES, 
            tb_pasos_actividades.PASOS,N_PASO,tb_inspeccion.ID_INSPECCION,tb_inspeccion.NOMBRE_INSPECCION from 
            tb_actividades INNER JOIN tb_pasos_actividades on tb_pasos_actividades.ID_PASOS_ACTIVIDADES=tb_actividades.ID_PASOS_ACTIVIDADES 
            INNER JOIN tb_inspeccion on tb_inspeccion.ID_INSPECCION=tb_pasos_actividades.ID_INSPECCION 
            INNER JOIN tb_maquina on tb_maquina.ID_MAQUINA=tb_actividades.ID_MAQUINA 
            where CODIGO='${codig_maquina}' order by tb_actividades.ID_ACTIVIDAD;
            `
            }).then(async respose=>
    {
        console.log(respose)
        if(respose.length ){
            let response_cantidad=respose.length
            let lista_lenght=lista_diccionario.length
            let contador_comparacion=0;
                for (let index = 0; index < lista_lenght; index++) {
                    let respuesta_shift = respose.shift()
                    if(respuesta_shift){
                        console.log(respuesta_shift)
                        // console.log(lista_diccionario[index])
                await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                UPDATE tb_actividades INNER JOIN tb_pasos_actividades on tb_pasos_actividades.ID_PASOS_ACTIVIDADES=tb_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion on tb_inspeccion.ID_INSPECCION=tb_pasos_actividades.ID_INSPECCION
                SET tb_pasos_actividades.PASOS="${lista_diccionario[index]["actividad"]}",
                 tb_pasos_actividades.N_PASO=${lista_diccionario[index]["paso"]},
                 tb_inspeccion.NOMBRE_INSPECCION="${lista_diccionario[index]["inspeccion"]}" WHERE tb_actividades.ID_ACTIVIDAD=${respuesta_shift["ID_ACTIVIDAD"]};
                `}).then(Response=>
                {
                  
                        })
                    }else{
                        console.log(`INSERT INTO tb_inspeccion (NOMBRE_INSPECCION) VALUES("${lista_diccionario[index]["inspeccion"]}");
                            INSERT INTO tb_pasos_actividades (ID_INSPECCION,PASOS,N_PASO) VALUES(
                            (SELECT ID_INSPECCION from tb_inspeccion ORDER BY ID_INSPECCION DESC LIMIT 1),"${lista_diccionario[index]["actividad"]}",${lista_diccionario[index]["paso"]});
                            INSERT INTO tb_actividades (ID_MAQUINA,ID_PASOS_ACTIVIDADES) 
                            VALUES( SELECT ID_MAQUINA FROM tb_maquina WHERE CODIGO="${lista_diccionario[index]["nombre_archivo"]}",(SELECT ID_PASOS_ACTIVIDADES from tb_pasos_actividades ORDER BY ID_PASOS_ACTIVIDADES DESC LIMIT 1));`)
                     await  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                            INSERT INTO tb_inspeccion (NOMBRE_INSPECCION) VALUES("${lista_diccionario[index]["inspeccion"]}");
                            INSERT INTO tb_pasos_actividades (ID_INSPECCION,PASOS,N_PASO) VALUES(
                            (SELECT ID_INSPECCION from tb_inspeccion ORDER BY ID_INSPECCION DESC LIMIT 1),"${lista_diccionario[index]["actividad"]}",${lista_diccionario[index]["paso"]});
                            INSERT INTO tb_actividades (ID_MAQUINA,ID_PASOS_ACTIVIDADES) 
                            VALUES( (SELECT ID_MAQUINA FROM tb_maquina WHERE CODIGO="${lista_diccionario[index]["nombre_archivo"]}"),(SELECT ID_PASOS_ACTIVIDADES from tb_pasos_actividades ORDER BY ID_PASOS_ACTIVIDADES DESC LIMIT 1));
                            `}).then(Response=>
                {
                  
                        })
                    }
                    contador_comparacion++
            }
            let resta_contadores = response_cantidad-contador_comparacion;
            for (let index = 0; index < resta_contadores; index++) {
                  await  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                    DELETE FROM tb_actividades WHERE ID_ACTIVIDAD=${respose[index]["ID_ACTIVIDAD"]};        
                    `}).then(Response=>
                {
                  
                        })
            }
            
        }else{
            let lista_lenght=lista_diccionario.length
            for (let index = 0; index < lista_lenght; index++) {
                 await  Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
                            INSERT INTO tb_inspeccion (NOMBRE_INSPECCION) VALUES("${lista_diccionario[index]["inspeccion"]}");
                            INSERT INTO tb_pasos_actividades (ID_INSPECCION,PASOS,N_PASO) VALUES(
                            (SELECT ID_INSPECCION from tb_inspeccion ORDER BY ID_INSPECCION DESC LIMIT 1),"${lista_diccionario[index]["actividad"]}",${lista_diccionario[index]["paso"]});
                            INSERT INTO tb_actividades (ID_MAQUINA,ID_PASOS_ACTIVIDADES) 
                            VALUES(( SELECT ID_MAQUINA FROM tb_maquina WHERE CODIGO="${lista_diccionario[index]["nombre_archivo"]}"),(SELECT ID_PASOS_ACTIVIDADES from tb_pasos_actividades ORDER BY ID_PASOS_ACTIVIDADES DESC LIMIT 1));
                            `}).then(Response=>
                {
                  
                        })
            }
        }
       
  })
})
}