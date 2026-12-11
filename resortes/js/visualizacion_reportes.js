const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
const button_proyecto=document.querySelector(".button_proyecto");
var fecha_final=document.querySelector("#fecha_fin");
var carousel_contenedor=form.querySelector(".carousel-inner");
const spinner = document.getElementById('spinner_d');
var formatos_base=[];
var nombres_formatos=[];
const Meses_letras=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]
// Mostrar el spinner
spinner.style.animation = 'none';
// const boton_añadir=form.querySelector(".añadirProduct");
// var descripciones=[];
// const input_busqueda=form.querySelector(".input_actualizar");
var numero_mantenimientos=0;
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
 <td style="left: 340px;
 padding-left:5px;
                  z-index: 0;
                  flex-shrink: 0;
                  position: -webkit-sticky;
                   background-color: #eaeded;
                  position: sticky;" id="${tabla_in.ID_SEMANA}"><button class="button_editar btn btn-success" onclick="actualizar_reportes(this)" id="btn_actualizar_r" data-toggle="modal" data-target="#Actualizar_reporte" ><img class="figure-img img-fluid rounded" src="./images/Editar.png" alt="Editar"></button></td>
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
fetch("./php/verificar_sesion.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
     body: JSON.stringify({ url:'info_materiales' })// }).then(response=>{
// console.log(response)
// }).catch(error=>console.log(error))
}).then(async data=>{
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
        //mandar la query con la que queremos obtener los datos de la tabla
       },     
     body: JSON.stringify({ ID_ADMIN:id,consulta:`
    select * from tb_nombres_formatos;
`})
    
    }).then(async data=>{
        //descerealizar la promesa
       return data.json()
     }).then( respose=>{

        var añadir;
        if(respose.length){
         nombres_formatos=respose
        for (let index = 0; index < respose.length; index++) {
            if (index==9){
                break;
            }
            if(index==0){
                id_reporte_m=respose[index].ID_NOMBRES_FORMATOS;
                let reporte_temp=respose[index].ID_NOMBRES_FORMATOS;
                añadir=document.createElement("li");
                añadir.innerHTML=`<a class="nav-link active" id="pills-home-tab" data-toggle="pill"  role="tab" aria-controls="pills-home" aria-selected="true" onclick="fetch_inicializar_t(${reporte_temp},'${respose[index].TRABAJADORES_FORMATOS}')">${respose[index].NOMBRE_FORMATO}</a>`
                añadir.className="nav-item";
                navbar_mantenimientos.append(añadir)
            }else{
                let reporte_temp=respose[index].ID_NOMBRES_FORMATOS;
                añadir=document.createElement("li");
                añadir.innerHTML=`<a class="nav-link" id="pills-home-tab" data-toggle="pill"  role="tab" aria-controls="pills-home" aria-selected="false" onclick="fetch_inicializar_t(${reporte_temp},'${respose[index].TRABAJADORES_FORMATOS}')">${respose[index].NOMBRE_FORMATO}</a>`
                añadir.className="nav-item";
                navbar_mantenimientos.append(añadir)
            }

        }
    }
     }
    )})
    let button_mezclar=document.querySelector(".btn_mezcla");
async function  fetch_inicializar_t(mantenance,trabajadores) {
    console.log(trabajadores)
    carousel_contenedor.innerHTML="";
    console.log(mantenance)
    id_reporte_m=mantenance
    tabla_mantenimientos=0;
    await fetch("./php/verificar_sesion.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
         body: JSON.stringify({ url:'info_materiales' })// }).then(response=>{
    // console.log(response)
    // }).catch(error=>console.log(error))
    }).then(async data=>{
        if (data.redirected){
            //salir
            window.location.assign(data.url)
        }
        else
        {   
            return data.json()
        }
    
    }).then( async id=>{
        
        await fetch("./php/obtener_tabla.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
               },     
             body: JSON.stringify({ ID_ADMIN:id,consulta:`
            select * from tb_mantenimiento where ID_NOMBRES_FORMATOS=${id_reporte_m};
    `})
            
            }).then(async data=>{
                //descerealizar la promesa
               return data.json()
             }).then(async respose=>{
                if (respose.length){
                   
                    numero_mantenimientos=respose.length
                    mantenimientos_base=respose
                    console.log(respose)
                 }else{
                    if(respose.length<1){
                document.querySelector(".responsable").textContent="NA"
                 document.querySelector(".tipo_mantenimiento").textContent="NA";
                 document.querySelector(".codigo_mantenimiento").textContent="NA";
                        return;
                    }
                 }
             
                 document.querySelector(".responsable").textContent=respose[0].RESPONSABLE;
                 document.querySelector(".tipo_mantenimiento").textContent=respose[0].NOMBRE_TABLA;
                 document.querySelector(".codigo_mantenimiento").textContent=respose[0].CODIGO_TABLA;
              
                 console.log(numero_mantenimientos,carousel_contenedor)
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
                        ">Equipo/Herramienta</th>
                       
                        <th scope="col" style="width:100px; 
                        writing-mode:horizontal-tb;
                          left: 140px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        ">Codigo de maquina</th>
                        <th scope="col" style="width:100px; 
                          left: 240px;
                        z-index: 0;
                        
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        ">Periodicidad</th>
                        
                        <th scope="col" style=" 
                        left: 340px;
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
                        <td scope="row" colspan="3" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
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
                        border: 1.5px solid rgb(8, 8, 8);" colspan="4">N° de preventivos a realizar</th>
                      </tr>
                       <tr class="Preventivos_realizados">
                        <th scope="row" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="4">N° de preventivos realizados</th>
                      </tr>
                       <tr class="Cumplimiento">
                        <th scope="row" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="4">PORCENTAJE DE CUMPLIMIENTO</th>
                      </tr>
                      <tr class="agregar_maquina">
                        <th scope="row"  style="
                        
                        background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
                        z-index: 0;
                        flex-shrink: 0;
                        position: -webkit-sticky;
                        position: sticky;
                        border: 1.5px solid rgb(8, 8, 8);" colspan="4">
                        <div class="nueva_fila">
                                    <label>Añadir nueva maquina</label>
                        <button class="btn nueva_maq" onclick="agregar_maquina('${trabajadores}')" >+</button>
                        </div>
                        </th>
                        <th scope="row"  style="
                       writing-mode:horizontal-tb;" colspan="5">
                       Fin de la tabla
                        </th>
                       
                      </tr>
                      

                      
                    </tfoot>
                  </table>
                  
            </div> 
                    
                    
                    ` 
                    create_carousel.className="carousel-item";
                    create_carousel.id=respose[index].ID_MANTENIMIENTO
                  
                    carousel_contenedor.appendChild(create_carousel);
                    // console.log(create_carousel," l")
                    button_mezclar.id=trabajadores
                    await crear_background(index,respose[index].ID_MANTENIMIENTO,trabajadores);
                    calcular_numeros_realizados(index);

             
                 }
                 
             
                //  console.log(create_carousel," l")
                //  console.log(carousel_contenedor)
            }).then(()=>{
                // console.log(reportes_mantenimiento[tabla_mantenimientos+1])
                calcular_funcion(reportes_mantenimiento[tabla_mantenimientos+1],semana_actual)
                llamar_proyecto(trabajadores)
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
async function actualizar_mantenimiento(mantenimientos){
let selecctor_temp=carousel_contenedor.querySelector(".active").querySelector(`[id='${mantenimientos.id}'].Datos_meses`).children[1];

     

// console.log(mantenimientos.id)

    console.log(selecctor_temp)
    let id_actualizado=selecctor_temp.id
    let tabla_elegida=selecctor_temp.parentElement.parentElement.parentElement.parentElement.parentElement;

    // contenedor_count.querySelector(`.realizados_${Meses_letras[contador_12]}`).textContent=sumatoria_mes;
//    console.log(selecctor_temp)
    let semana_mante=parseInt(selecctor_temp.parentElement.parentElement.id)
    let numero_realizacion=(selecctor_temp.textContent=='0')? 0:1;
    //  console.log(numero_realizacion);
    let realizados_actualizar=tabla_elegida.querySelector(`.realizados_${id_actualizado}`)
    let suma_actualizar=parseInt(realizados_actualizar.textContent)+((parseInt(numero_realizacion))?1:-1);
    // console.log(suma_actualizar);
    realizados_actualizar.textContent=suma_actualizar;
    let valor_resultados=tabla_elegida.querySelector(`.resultados_${id_actualizado}`).textContent;

    tabla_elegida.querySelector(`.porcentaje_${id_actualizado}`).textContent=`${parseInt(suma_actualizar*100/valor_resultados)}%`;

if(Verificar_porcentaje(suma_actualizar*100/valor_resultados)){
    tabla_elegida.querySelector(`.porcentaje_${id_actualizado}`).style.backgroundColor="#acf38b"
}

    let id_maquina=parseInt(selecctor_temp.parentElement.parentElement.parentElement.children[0].id)
    // console.log(`UPDATE tb_reporte_mantenimiento p inner join tb_semana_mantenimiento on 
    //             tb_semana_mantenimiento.ID_SEMANA=p.ID_SEMANA SET REALIZADO=${numero_realizacion}, COMENTARIOS_REPORTE="${textarea_modal.value}" WHERE ID_MAQUINA=${id_maquina} and 
    //             tb_semana_mantenimiento.SEMANA =${semana_mante} and tb_semana_mantenimiento.PERIODO=${año_actual};`)
    // console.log(selecctor_temp.parentElement.parentElement.parentElement.parentElement.parentElement,semana_mante,id_maquina,mantenimientos.textContent)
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
    
    }).then(id=>{
        fetch("./php/subir_datos.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
                // Lubricación  de las lineas de carrera  del pedestal .
               },     
             body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                UPDATE tb_reporte_mantenimiento p inner join tb_semana_mantenimiento on 
                tb_semana_mantenimiento.ID_SEMANA=p.ID_SEMANA SET REALIZADO=${numero_realizacion}, COMENTARIOS_REPORTE="${textarea_modal.value}" WHERE ID_MAQUINA=${id_maquina} and 
                tb_semana_mantenimiento.SEMANA=${semana_mante} and tb_semana_mantenimiento.PERIODO=${año_actual};
    `})
            }).then(respuesta=>{
                textarea_modal.value="";
            })


    })

}
var semana_actual=0;
var semana_static=0;
async function crear_background(tabla_id,Mantenimiento_column,trabajadores){
    dias=1;
    // const dateSemana=date.getDay();
    // const dateMes=date.getMonth()
    // var extra=0;
    // let data=date.getDay();
    let colspan_v={0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0,10:0,11:0}
    let valor_fecha_fin=fecha_final.value.split("-");
    let b=new Date(fecha_final.value);
    valor_fecha_fin[2]=parseInt(valor_fecha_fin[2])-b.getDay()
    console.log(valor_fecha_fin)
    valor_fecha_fin=new Date(valor_fecha_fin[0],parseInt(valor_fecha_fin[1])-1,valor_fecha_fin[2])
    console.log(valor_fecha_fin)
    let semanabolean=true;
    for (let index = 0; index < 52; index++) {
    
        var today_C=new Date(date.getFullYear() ,0 ,dias);
        // console.log(today_C);
        var [dia_semana,id_mes_tabla]=getWeekNumber(today_C);
       
        if (valor_fecha_fin<today_C && today_C.getDay()>=1&& semanabolean){
            semanabolean=false
            semana_actual=dia_semana;
            if(semana_static==0){
                semana_static=semana_actual
            }
            
        }
       
        colspan_v[id_mes_tabla]= colspan_v[id_mes_tabla]+1;
    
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
        fotter.colSpan=colspan_v[value];
        fotter.className=`resultados_${Meses_letras[value]}`;
        
        fotter.style="writing-mode:horizontal-tb; text-align:center; font-size:18px; border: 1.5px solid rgb(8, 8, 8); background-color: #eaeded; color:#222222;";
        Preventivos_realizar.append(fotter);

        let fotter2=document.createElement("th");
        fotter2.colSpan=colspan_v[value];
        fotter2.className=`realizados_${Meses_letras[value]}`;
        // fotter2.innerHTML="sss";
        fotter2.style="writing-mode:horizontal-tb; text-align:center; font-size:18px; border: 1.5px solid rgb(8, 8, 8); background-color: #eaeded; color:#222222;";
        Preventivos_realizados.append(fotter2);

        let fotter3=document.createElement("th");
        fotter3.colSpan=colspan_v[value];
        fotter3.className=`porcentaje_${Meses_letras[value]}`;
        // fotter3.innerHTML="sss";
        fotter3.style="writing-mode:horizontal-tb; text-align:center; font-size:18px; border: 1.5px solid rgb(8, 8, 8); background-color: #eaeded; color:#222222;";
        Cumplimiento.append(fotter3);
    })

await fetch("./php/verificar_sesion.php", {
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

}).then(async id=>{
    console.log(trabajadores)
    await fetch("./php/visualizacion_mantenimiento.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ ID_ADMIN:id,fechaIn:`${año_actual}`,fechaFin:`'${fecha_final.value}'`,mantenimiento:Mantenimiento_column,trabajadores:trabajadores
            // `
//            SELECT tb_semana_mantenimiento.ID_SEMANA, REALIZADO,tb_usuario.NOMBRE_USUARIO,tb_usuario.ID_USUARIO,tb_maquina.ID_MAQUINA,tb_maquina.ID_MANTENIMIENTO,tb_maquina.ACTIVIDAD,tb_maquina.NOMBRE_EQUIPO,tb_maquina.CODIGO,tb_maquina.PERIODICIDAD_SEM,tb_semana_mantenimiento.SEMANA FROM tb_reporte_mantenimiento INNER JOIN 
// tb_usuario ON tb_usuario.ID_USUARIO = tb_reporte_mantenimiento.ID_USUARIO INNER JOIN 
// tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA = tb_reporte_mantenimiento.ID_SEMANA INNER JOIN 
// tb_maquina ON tb_maquina.ID_MAQUINA = tb_reporte_mantenimiento.ID_MAQUINA WHERE tb_semana_mantenimiento.PERIODO= ${año_actual} ORDER BY tb_maquina.ID_MAQUINA ; 
            // `
            })
    }).then(async data=>{
        //descerealizar la promesa
        console.log(data)
       return data.json()
     }).then(async respose=>{
        console.log(respose,tabla_id+1)
        reportes_mantenimiento[Mantenimiento_column]=respose
        if( respose.length){
            let id_maquinas=-1
            var añadir;
            // var añadir=document.createElement("tr");
            for (let index = 0; index < respose.length; index++) {
                if (respose[index].ID_MAQUINA!=id_maquinas){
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
                    //     console.log("hola")
                        
                    añadir.querySelector(`[id='0${semana_actual}']`).style.backgroundColor="#afc7e5"
    
                    // }
                   
                }
                let valor_dato=añadir.querySelector(`[id='0${respose[index].SEMANA}']`);
               
                valor_dato.style.padding="0px"
                        let div_Datos=document.createElement("div");
                        div_Datos.className="Datos_meses";
                        div_Datos.id=`${respose[index].ID_REPORTE_MANTENIMIENTO}`;
                        let nombre_response=respose[index].NOMBRE_USUARIO
                        div_Datos.innerHTML=`
                        <label class="Persona_encargado" id='${respose[index].ID_USUARIO}'>${nombre_response.substring(0,10)}</label>
                         <button class="Estatus_reporte" data-toggle="modal" data-target="#añadirDialog">${respose[index].REALIZADO}</button>
                        `;
                        if(respose[index].REALIZADO>0){
                            div_Datos.children[1].style.backgroundColor="#4EA72E";
                        }else{
                            div_Datos.children[1].style.backgroundColor="#3B82D9";
                        }
                        valor_dato.append(div_Datos)
                       let estatus = div_Datos.querySelector(".Estatus_reporte");
                       estatus.addEventListener("click", async (event)=>{
                        console.log(event);
                         await fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           
           },     
         body: JSON.stringify({ ID_ADMIN:0,consulta:`
                     SELECT COMENTARIOS_REPORTE FROM tb_reporte_mantenimiento 
                     WHERE ID_REPORTE_MANTENIMIENTO=${event.target.parentElement.id}
            `
            })
    }).then( async data=>{
        //descerealizar la promesa
 
       return data.json()
     }).then( async respose=>{
textarea_modal.value=respose[0].COMENTARIOS_REPORTE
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
                // // console.log(`0${index+1}`)
                // let valor_dato=añadir.querySelector(`[id='0${respose[index].SEMANA}']`);
               
                // // valor_dato.textContent=respose[index]
                // valor_dato.style.backgroundColor="red"
                // tabla.append(añadir);
                
            }
            if(añadir){
                // console.log("añadido")
                tablas.append(añadir)
            }
            
        }else{
            alert("No hay mantenimientos para mostrar")
        }
    
    })

})
}
// function colocar_id(m){
    
// }
    // salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}

// Evento que revela el menu desplegable de pestañas


// Cuando el usuario presione en cualquier lugar se cierra el modal

// Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
  if (event.persisted ) {
      window.location.href = 'index.html';
  }})
  // Boton para ayuda

//  window.onload(()=>{
//     crear_background();}
//  )

fecha_final.addEventListener("change",(event=>{
    generar_archivo.disabled=true;
    // tabla.innerHTML="";
    carousel_contenedor.innerHTML="";
//     let valor_titulos=`
     
//                   <td scope="row" colspan="3" style="background-color: #1F4675; color: #eee; writing-mode:horizontal-tb;  left: 0px;
//                   z-index: 0;
//                   flex-shrink: 0;
//                   position: -webkit-sticky;
//                   position: sticky; ">
//                        Meses
//                   </td>
//                   <td style="
//                   background-color: #ecdbc8;
//                   left: 320px;
//                   z-index: 0;
//                   flex-shrink: 0;
//                   position: -webkit-sticky;
//                   position: sticky;">
//                     h
//                   </td>
    
//     `
//     try{
//          let añadir=document.createElement("tr");
//          añadir.innerHTML=valor_titulos;
//          añadir.className="Titulos_fechas";
//         tabla.append(añadir)
//         console.log(tabla)
// console.log("holasss")

//     console.log(fecha_final.value)
    año_actual=fecha_final.value.split("-")[0]
    
    date=new Date(año_actual,0,1)
    if(año_actual>2020){
        console.log(tabla_mantenimientos);
        fetch_inicializar_t(1,"Tecnico")
        console.log(reportes_mantenimiento[tabla_mantenimientos+1])
        calcular_funcion(reportes_mantenimiento[tabla_mantenimientos+1],semana_actual)
        console.log("kkk")
    }else{
        alert("Fecha no valida")
    }
// }catch (error){
// console.log(error)
// }

 }))
 let variable=document.querySelector(".carousel-inner");
 variable.addEventListener("change",(target)=>{
console.log(target)
 })
let next_carrusel=document.querySelector(".carousel-control-next")
next_carrusel.addEventListener("click",(evento)=>{
    disable_button("none")
     
    generar_archivo.disabled=true;
    tabla_mantenimientos++;
    if(tabla_mantenimientos>numero_mantenimientos-1){
        tabla_mantenimientos=0;
            }
console.log(tabla_mantenimientos)
actualizar_vista(tabla_mantenimientos)
calcular_funcion(reportes_mantenimiento[tabla_mantenimientos+1],semana_actual)

})
function disable_button(action){
    next_carrusel.style.display=action;
    before_carrusel.style.display=action;
    // next_carrusel.disabled=action;
}
let before_carrusel=document.querySelector(".carousel-control-prev")
before_carrusel.addEventListener("click",(evento)=>{
    disable_button("none")
    
    generar_archivo.disabled=true;
    tabla_mantenimientos--;
    if(tabla_mantenimientos<0){
tabla_mantenimientos=numero_mantenimientos-1;
    }
    console.log(tabla_mantenimientos)
    actualizar_vista(tabla_mantenimientos)
    calcular_funcion(reportes_mantenimiento[tabla_mantenimientos+1],semana_actual)
  
})
function actualizar_vista(tabla_mantenimientos){
                
            document.querySelector(".responsable").textContent=mantenimientos_base[tabla_mantenimientos].RESPONSABLE;
             document.querySelector(".tipo_mantenimiento").textContent=mantenimientos_base[tabla_mantenimientos].NOMBRE_TABLA;
             document.querySelector(".codigo_mantenimiento").textContent=mantenimientos_base[tabla_mantenimientos].CODIGO_TABLA;
            //  let tabla_active=document.querySelector("")
}


button_mezclar.addEventListener("click",async (props)=>{
    await fetch("./php/verificar_sesion.php", {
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
    
    }).then(async id=>{
        await fetch("./php/mezclar_users.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
               },     
             body: JSON.stringify({ ID_ADMIN:id,semana_s:semana_actual,trabajadores:props.target.id,mantenimiento_id:carousel_contenedor.querySelector(".active").id
                // `
    
                })
        }).then( data=>{
            //descerealizar la promesa
            console.log(data)
           return data.json()
         }).then( respose=>{
         alert("Usuarios actualizados");
         location.reload()
        })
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

let maquinas_semana=tabla_seleccionada.querySelectorAll(`[id='0${semana_actual}']`)
// añadir.querySelector(`[id='0${semana_actual}']`).style.backgroundColor="#afc7e5"
// console.log(maquinas_semana)
// console.log(tabla_mantenimientos+1)
// console.log(reportes_mantenimiento[tabla_mantenimientos+1])
console.log(reportes_id_mod)
if(reportes_id_mod.length){
    
//    await fetchData()

    setTimeout(async () => {
        await createAndDownloadExcel(reportes_id_mod,mantenimientos_base[tabla_mantenimientos],fecha_final.value)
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
        alert("No hay reportes en esta fecha")
    }, 1000);
}
// let a=reportes_mantenimiento[tabla_mantenimientos+1];
// a.forEach(element => {
//     console.log(Object.values(element).includes(12))
//  });

    // createAndDownloadExcel()
})

async function calcular_funcion(objeto,semana) {
    console.log(objeto,semana)
    reportes_id_mod=[];
    objeto.forEach(element => {
        // console.log(element)
        if(element.SEMANA==semana){
            reportes_id_mod.push(element)
        }        
    });
    generar_archivo.disabled=false;
    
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

        // Ocultar el spinner
        // spinner.style.display = 'none';

        // Mostrar los datos
        // dataContainer.innerHTML = JSON.stringify(data, null, 2);
        console.log("termine2")
         
      
    } catch (error) {
        console.error('Error fetching data:', error);

        // Ocultar el spinner en caso de error
        // spinner.style.display = 'none';

        // Mostrar mensaje de error
        // dataContainer.innerHTML = 'Error fetching data';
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
            console.log(dato_semana_actu);
            break;
        }
        semana_temp++;

    }
    let id_maquina_select=valor_bton.children[0].id;
    // boton_ver_inspe.id=id_maquina_select;
         

    await fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
    //         SELECT ID_MAQUINA,EQUIPO_SEGURIDAD,tb_maquina.ID_PROYECTOS,NOMBRE_PROYECTO, 
    //   tb_proyectos.ID_LINEA,NOMBRE_LINEA,tb_linea.ID_ESTACION,NOMBRE_ESTACION 
    //   FROM tb_maquina INNER JOIN tb_proyectos on tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS INNER JOIN 
    //   tb_linea on tb_linea.ID_LINEA=tb_proyectos.ID_LINEA INNER JOIN tb_estacion on 
    //   tb_estacion.ID_ESTACION=tb_linea.ID_ESTACION WHERE ID_MAQUINA=${id_maquina_select};
           },     
         body: JSON.stringify({ ID_ADMIN:0,consulta:`
                     SELECT ID_MAQUINA,EQUIPO_SEGURIDAD,tb_proyectos.ID_NOMBRE_PROYECTOS,NOMBRE_PROYECTO, 
      tb_proyectos.ID_LINEA,NOMBRE_LINEA,tb_estacion.ID_ESTACION,NOMBRE_ESTACION 
       FROM tb_maquina INNER JOIN tb_proyectos on tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS INNER JOIN tb_nombre_proyecto on tb_proyectos.ID_NOMBRE_PROYECTOS=tb_nombre_proyecto.ID_NOMBRE_PROYECTOS INNER JOIN 
      tb_linea on tb_linea.ID_LINEA=tb_proyectos.ID_LINEA INNER JOIN tb_estacion on 
       tb_estacion.ID_ESTACION=tb_proyectos.ID_ESTACION WHERE ID_MAQUINA=${id_maquina_select};
            `
            })
    }).then( async data=>{
        //descerealizar la promesa
 
       return data.json()
     }).then( async respose=>{
        if(respose.length){
            // valor_update[5].children[1]
            valor_update[5].children[1].value=respose[0].EQUIPO_SEGURIDAD;
            valor_update[6].children[1].children[0].textContent=respose[0].NOMBRE_PROYECTO;
            valor_update[6].children[1].children[0].id=respose[0].ID_NOMBRE_PROYECTOS;
            valor_update[7].children[1].children[0].textContent=respose[0].NOMBRE_LINEA;
            valor_update[7].children[1].children[0].id=respose[0].ID_LINEA;
            valor_update[8].children[1].children[0].textContent=respose[0].NOMBRE_ESTACION;
            valor_update[8].children[1].children[0].id=respose[0].ID_ESTACION;
            
            
            // valor_update[7].children[1]

        }
    //     await fetch("./php/proyectos.php", {
    //         method: "POST",
    //         headers: {
    //             'Accept': 'application/json',
    //             'Content-Type': 'application/json'
    //             //mandar la query con la que queremos obtener los datos de la tabla
                
    //            },     
    //          body: JSON.stringify({ ID_ADMIN:0,consulta:`SELECT * FROM 3 TABLAS;
    //             `
    //             })

    //     }).then( async data=>{
    //     //descerealizar la promesa
 
    //    return data.json()
    //  }).then( async respose=>{
    //     // lista_proyectos
    // })
    id_modificacion_maquina=valor_bton.children[0].id;
    valor_update[9].children[0].id=id_modificacion_maquina;
    valor_update[0].children[1].value=valor_bton.children[0].textContent;
    valor_update[1].children[1].value=valor_bton.children[1].textContent;
    valor_update[2].children[1].value=parseInt(valor_bton.children[2].textContent);
    valor_update[3].children[1].children[0].textContent=dato_semana_actu[0].children[0].textContent;
    valor_update[3].children[1].children[0].id=dato_semana_actu[0].children[0].id;
    valor_update[4].children[1].value=semana_temp;
    // valor_update[4].children[1].value=semana_temp;
    // document.querySelector(".l"). 
    // let valor_bton=event.parentElement.parentElement
  
 
    if(semana_temp>=53){
        alert("No se puede reprogramar")
    }else{
        
    }
    console.log(valor_bton.querySelector(`[id='0${semana_actual}']`).children,valor_update)
})

// await fetch("./php/obtener_tabla.php", {
//     method: "POST",
//     headers: {
//         'Accept': 'application/json',
//         'Content-Type': 'application/json'
//         //mandar la query con la que queremos obtener los datos de la tabla
// //         SELECT ID_MAQUINA,EQUIPO_SEGURIDAD,tb_maquina.ID_PROYECTOS,NOMBRE_PROYECTO, 
// //   tb_proyectos.ID_LINEA,NOMBRE_LINEA,tb_linea.ID_ESTACION,NOMBRE_ESTACION 
// //   FROM tb_maquina INNER JOIN tb_proyectos on tb_proyectos.ID_PROYECTOS=tb_maquina.ID_PROYECTOS INNER JOIN 
// //   tb_linea on tb_linea.ID_LINEA=tb_proyectos.ID_LINEA INNER JOIN tb_estacion on 
// //   tb_estacion.ID_ESTACION=tb_linea.ID_ESTACION WHERE ID_MAQUINA=${id_maquina_select};
//        },     
//      body: JSON.stringify({ ID_ADMIN:0,consulta:`
//                  sel;
//         `
//         })
// }).then( async data=>{
//     //descerealizar la promesa

//    return data.json()
//  }).then( async respose=>{
//     if(respose.length){

//     }})
     
}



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
    
    }).then( id=>{
         fetch("./php/obtener_tabla.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
               },     
             body: JSON.stringify({ ID_ADMIN:id,consulta:`
          SELECT 
tb_nombres_formatos.ID_NOMBRES_FORMATOS AS FORMATO_ID,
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
CONCAT(PM.LETRA_POSICION,PM.NUMERO_POSICION) AS POSICION_INFO_EXTRA

FROM tb_nombres_formatos
JOIN tb_posicion_excel AS PA ON tb_nombres_formatos.POSICION_CODIGO = PA.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PB ON tb_nombres_formatos.POSICION_REALIZADOR = PB.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PC ON tb_nombres_formatos.POSICION_PERIODICIDAD =PC.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PD ON tb_nombres_formatos.POSICION_EQUIPO_SEGURIDAD = PD.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PE ON tb_nombres_formatos.POSICION_SEMANA = PE.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PF ON tb_nombres_formatos.POSICION_FECHA = PF.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PG ON tb_nombres_formatos.POSICION_PROYECTO = PG.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PH ON tb_nombres_formatos.POSICION_LINEA = PH.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PI ON tb_nombres_formatos.POSICION_ESTACION = PI.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PJ ON tb_nombres_formatos.POSICION_TITULO = PJ.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PK ON tb_nombres_formatos.POSICION_INSPECCION = PK.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PL ON tb_nombres_formatos.POSICION_PASOS = PL.ID_POSICION_EXCEL
JOIN tb_posicion_excel AS PM ON tb_nombres_formatos.POSICION_INFO_EXTRA = PM.ID_POSICION_EXCEL
                `
                })
        }).then( data=>{
            //descerealizar la promesa
     
           return data.json()
         }).then( respose=>{
            console.log(respose)
            if(respose.length){
                
                formatos_base=respose;
                revisar_formato()
                insert_posiciones()
            }
        })
    })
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
function revisar_formato(){
    formatos_base.forEach(element=>{
        if(element.FORMATO_ID==id_reporte_m){
            // console.log(selects_posiciones.children[0].children[1])
            nombres_formatos.forEach(nombre=>{
                if(nombre.ID_NOMBRES_FORMATOS==id_reporte_m){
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
    
    }).then( id=>{
         fetch("./php/obtener_tabla.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
               },     
             body: JSON.stringify({ ID_ADMIN:id,consulta:`
          SELECT ID_POSICION_EXCEL, CONCAT(LETRA_POSICION,NUMERO_POSICION) AS POSICION FROM tb_posicion_excel;
                `
                })
        }).then( data=>{
            //descerealizar la promesa
            console.log(data)
           return data.json()
         }).then( respose=>{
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

const select_estacion_change=document.querySelector(".select_estacion_change");

const select_linea_change=document.querySelector(".select_linea_change");

const lista_encargado=document.querySelector(".lista_encargado");

// const select_inspeccion_change=document.querySelector(".select_inspeccion_change");

// const select_pasos_change=document.querySelector(".select_pasos_change");
async function llamar_proyecto(trabajadores){
    console.log(trabajadores)
await fetch("./php/proyectos.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ trabajadores:trabajadores})
    }).then( data=>{
        //descerealizar la promesa
        console.log(data)
       return data.json()
     }).then( respose=>{
        console.log(respose);
        if(respose){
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
       await fetch("./php/verificar_sesion.php", {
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
        
        }).then(async id=>{
            console.log(dic_modificar)
                // `      SELECT ID_PROYECTOS from tb_proyectos where ID_LINEA=${parseInt(valor_update[7].children[1].children[0].id)} and 
                //   ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                //   ID_ESTACION=${parseInt(valor_update[8].children[1].children[0].id)};
                // `);
                if (dic_modificar[1]==true){
                    if(parseInt(valor_update[4].children[1].value)>=parseInt(semana_static)){
                    
                    // console.log(id_modificacion_maquina,valor_update[4].children[1].value,valor_update[2].children[1].value,semana_static)
                    await fetch("./php/Reprogramar_reportes.php", {
                        method: "POST",
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                            //mandar la query con la que queremos obtener los datos de la tabla
                           },     
                        //    UPDATE `tb_reporte_mantenimiento` SET `ID_REPORTE_MANTENIMIENTO`=1903,`ID_USUARIO`=  ,`ID_SEMANA`= ,`ID_MAQUINA`= WHERE 1
                         body: JSON.stringify({ ID_ADMIN:id,ID_MAQUINA:id_modificacion_maquina,SEMANA:valor_update[4].children[1].value,PERIODICIDAD:valor_update[2].children[1].value,semana_s:semana_static})
                        
                        }).then(respuesta=>{
             
                        })
        
                }
            }
            if (dic_modificar[2]==true){
                // console.log(valor_update[8].children[1].selectedOptions[0])
               await fetch("./php/obtener_tabla.php", {
                    method: "POST",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                        //mandar la query con la que queremos obtener los datos de la tabla
                       },     
                     body: JSON.stringify({ ID_ADMIN:id,consulta:`
                  SELECT ID_PROYECTOS from tb_proyectos where ID_LINEA=${parseInt(valor_update[7].children[1].selectedOptions[0].id)} and
                  ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                  ID_ESTACION=${parseInt(valor_update[8].children[1].selectedOptions[0].id)} 
                        `
                        })
                }).then( data=>{
                    //descerealizar la promesa
                    console.log(data)
                   return data.json()
                 }).then(async respose=>{
                //     console.log(`SELECT ID_PROYECTOS from tb_proyectos where ID_LINEA=${parseInt(valor_update[7].children[1].children[0].id)} and
                //   ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                //   ID_ESTACION=${parseInt(valor_update[8].children[1].children[0].id)}`,"slsllslslsls",
                // `UPDATE tb_maquina SET ID_PROYECTOS=${parseInt(respose[0].ID_PROYECTOS)} WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                // `
                // )
                    if(respose.length){
                        await fetch("./php/subir_datos.php", {
                                        method: "POST",
                                        headers: {
                                            'Accept': 'application/json',
                                            'Content-Type': 'application/json'
                                           },     
                                         body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                                          UPDATE tb_maquina SET ID_PROYECTOS=${parseInt(respose[0].ID_PROYECTOS)} WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)}
                                          ;
                                `})
                                        }).then(respuesta=>{
                             
                                        })
                    }else{
                        await fetch("./php/subir_datos.php", {
                            method: "POST",
                            headers: {
                                'Accept': 'application/json',
                                'Content-Type': 'application/json'
                               },     
                             body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                            INSERT INTO tb_proyectos(ID_LINEA, ID_NOMBRE_PROYECTOS, ID_ESTACION) VALUES(
                            ${parseInt(valor_update[7].children[1].selectedOptions[0].id)},
                            ${parseInt(valor_update[6].children[1].children[0].id)},
                            ${parseInt(valor_update[8].children[1].selectedOptions[0].id)});
                            
                            UPDATE tb_maquina SET ID_PROYECTOS=(select ID_PROYECTOS from tb_proyectos where 
                            ID_LINEA=${parseInt(valor_update[7].children[1].selectedOptions[0].id)} and
                  ID_NOMBRE_PROYECTOS=${parseInt(valor_update[6].children[1].children[0].id)} and
                  ID_ESTACION=${parseInt(valor_update[8].children[1].selectedOptions[0].id)} ) WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                    `})
                            }).then(respuesta=>{
                            })
                    }
                  
                 });
            }
            if (dic_modificar[0]==true){
                // console.log(`
                //               UPDATE tb_maquina SET NOMBRE_EQUIPO='${valor_update[0].children[1].value}', CODIGO='${valor_update[1].children[1].value}',EQUIPO_SEGURIDAD='${valor_update[5].children[1].value}' WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                //               UPDATE tb_reporte_mantenimiento SET ID_USUARIO=${parseInt(valor_update[3].children[1].children[0].id)} where ID_REPORTE_MANTENIMIENTO=${parseInt(fecha_a)}
                //     `)
                await fetch("./php/subir_datos.php", {
                            method: "POST",
                            headers: {
                                'Accept': 'application/json',
                                'Content-Type': 'application/json'
                                //mandar la query con la que queremos obtener los datos de la tabla
                               },     
                            //    UPDATE `tb_reporte_mantenimiento` SET `ID_REPORTE_MANTENIMIENTO`=1903,`ID_USUARIO`=  ,`ID_SEMANA`= ,`ID_MAQUINA`= WHERE 1
                            // inner join tb_semana_mantenimiento on tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA
                             body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                              UPDATE tb_maquina SET NOMBRE_EQUIPO='${valor_update[0].children[1].value}', CODIGO='${valor_update[1].children[1].value}',EQUIPO_SEGURIDAD='${valor_update[5].children[1].value}' WHERE ID_MAQUINA=${parseInt(id_modificacion_maquina)};
                              UPDATE tb_reporte_mantenimiento SET ID_USUARIO=${parseInt(valor_update[3].children[1].children[0].id)} where ID_REPORTE_MANTENIMIENTO=${parseInt(fecha_a)}
                    `})
                            
                            }).then(respuesta=>{
                 
                            })
            }
            if (dic_modificar[3]==true){

                console.log(valor_update[9].children.length);
                for (let index = 1; index < valor_update[9].children.length-1; index++) {
                    console.log(`
                        UPDATE tb_actividades INNER JOIN tb_pasos_actividades on tb_pasos_actividades.ID_PASOS_ACTIVIDADES=tb_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion on tb_inspeccion.ID_INSPECCION=tb_pasos_actividades.ID_INSPECCION
                SET tb_pasos_actividades.PASOS="${valor_update[9].children[index].children[1].children[1].value}",
                 tb_pasos_actividades.N_PASO=${valor_update[9].children[index].children[2].children[1].value},
                 tb_inspeccion.NOMBRE_INSPECCION="${valor_update[9].children[index].children[0].children[1].value}" WHERE tb_actividades.ID_ACTIVIDAD=${valor_update[9].children[index].id};
                        `
                    )

                    await fetch("./php/subir_datos.php", {
                    method: "POST",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                        //mandar la query con la que queremos obtener los datos de la tabla
                       },     
                     body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                 UPDATE tb_actividades INNER JOIN tb_pasos_actividades on tb_pasos_actividades.ID_PASOS_ACTIVIDADES=tb_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion on tb_inspeccion.ID_INSPECCION=tb_pasos_actividades.ID_INSPECCION
                SET tb_pasos_actividades.PASOS="${valor_update[9].children[index].children[1].children[1].value}",
                 tb_pasos_actividades.N_PASO=${valor_update[9].children[index].children[2].children[1].value},
                 tb_inspeccion.NOMBRE_INSPECCION="${valor_update[9].children[index].children[0].children[1].value}" WHERE tb_actividades.ID_ACTIVIDAD=${valor_update[9].children[index].id};
                 `})
                }).then(async data=>{
                    //descerealizar la promesa
                    console.log(data)
                   return await data.json()
                 }).then(async respose=>{

                 })

                }
                // INSPECCION_HTML
                // valor_update[9].length
               
            }
            
            }).then(()=>{
                alert("Maquina actualizada correctamente")
                location.reload();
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
    console.log(list_meses)
let contador_meses=1;
let contenedor_count=carousel_contenedor.children[tabla_id];
let contador_12=0;
    list_meses.forEach(valor=>{
        let contador_realizar=0;
        // console.log(valor);
        let tope=valor+contador_meses;
        let sumatoria_mes=0;
        for (let i=contador_meses; i<tope;i++){
            // console.log(i,"Mes",Meses_letras[contador_12])
            // let valorSssss="el valor de i es: "+i+ "El valor de lista es: "+ valor;
            let valor_contenedor_v=contenedor_count.querySelectorAll(`[id='0${i}']  .Estatus_reporte`);
            // console.log(valor_contenedor_v);
        if(valor_contenedor_v){
        //    console.log("sol")
           valor_contenedor_v.forEach(element => {
            // console.log(element.textContent)
            element.id=Meses_letras[contador_12];
            sumatoria_mes=sumatoria_mes+parseInt(element.textContent);
            contador_realizar++;
           });
        }
           
             contador_meses++;
            //  valor_contenedor_v;
        }
        contenedor_count.querySelector(`.resultados_${Meses_letras[contador_12]}`).textContent=contador_realizar;
        contenedor_count.querySelector(`.realizados_${Meses_letras[contador_12]}`).textContent=sumatoria_mes;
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
    await fetch("./php/verificar_sesion.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
         body: JSON.stringify({ url:'info_materiales' })// }).then(response=>{
    // console.log(response)
    // }).catch(error=>console.log(error))
    }).then(async data=>{
        if (data.redirected){
            //salir
            window.location.assign(data.url)
        }
        else
        {   
            return data.json()
        }
    
    }).then( async id=>{
       await fetch("./php/subir_datos.php", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
                //mandar la query con la que queremos obtener los datos de la tabla
                // Lubricación  de las lineas de carrera  del pedestal .
               },     
             body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
            INSERT INTO tb_maquina( ID_MANTENIMIENTO ,ACTIVIDAD, NOMBRE_EQUIPO, CODIGO, PERIODICIDAD_SEM)
             VALUES (${parseInt(carousel_contenedor.querySelector(".active").id)},"NA","NUEVO","NUEVO",52);
             INSERT INTO tb_reporte_mantenimiento (ID_USUARIO,ID_SEMANA,ID_MAQUINA,REALIZADO) VALUES
            ((SELECT ID_USUARIO FROM tb_usuario WHERE tb_usuario.ACTIVO=1 AND tb_usuario.PUESTO="${trabajadores}" 
             LIMIT 1),
            ( SELECT ID_SEMANA FROM tb_semana_mantenimiento WHERE tb_semana_mantenimiento.SEMANA=52 
            AND tb_semana_mantenimiento.PERIODO=${periodo_actual} LIMIT 1),
            (SELECT ID_MAQUINA from tb_maquina ORDER BY ID_MAQUINA DESC LIMIT 1),0);
    `})
            
            }).then(respuesta=>{
                    alert("Maquina agregada correctamente");
                    location.reload();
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