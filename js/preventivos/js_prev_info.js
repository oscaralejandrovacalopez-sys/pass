const form = document.querySelector("body");
const preventivo_activo=form.querySelector(".preventivo_activo");
const preventivos_pendientes =form.querySelector(".preventivos_pendientes");
const preventivos_proximos=form.querySelector(".preventivos_proximos");
const preventivo_completado=form.querySelector(".preventivo_completado");
const conf_Iniciar_actividad=form.querySelector("#conf_Iniciar_actividad");
let dia_hoy= new Date();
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
verificar_sesion_activa().then(async ({ID})=>{
        //  OR (SEMANA=${dia_siguiente} AND PERIODO=${año_siguiente})
     await Query_obtener_t("../php/query_general/obtener_tabla.php",{consulta:`SELECT * FROM tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on 
        tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA INNER JOIN tb_maquina
        on tb_maquina.ID_MAQUINA=tb_reporte_mantenimiento.ID_MAQUINA WHERE ID_USUARIO=${ID} AND REPROGRAMADO=0 AND MAQUINA_ACTIVA=1 AND SEMANA=${dia_semana} AND 
        PERIODO=${año_actual}  `}).then(async respose=>{
     console.log(respose)
     if(respose.length){
        for (let index = 0; index < respose.length; index++) 
                {
                console.log(respose[index].ID_REPORTE_MANTENIMIENTO)
                if(respose[index].REALIZADO==0)
                {       
                        let desing_buttons=` 
                        <div class="task-footer">
                        <button class="btn btn-success" id="${respose[index].ID_REPORTE_MANTENIMIENTO}" data-bs-toggle="modal" data-bs-target="#modal_iniciar_actividad">Iniciar actividad</button>
                        </div> `
                        let actividad=document.createElement("div");
                        actividad.className="task-card";
                        actividad.innerHTML=crear_card(respose[index],desing_buttons)
                        preventivos_pendientes.children[1].append(actividad);
                }else if(respose[index].REALIZADO==1){
                        let desing_buttons=` 
                        <div class="task-footer">
                        <label class="btn btn-secondary">Completado</label>
                        </div> `
                        let actividad=document.createElement("div");
                        actividad.className="task-card";
                        actividad.innerHTML=crear_card(respose[index],desing_buttons)
                        preventivo_completado.children[1].append(actividad);
                }
                
        }
     }
})
})
function crear_card(tabla_in,fin_format){
        var fila=`
                <div class="task-title" id="${tabla_in.ID_REPORTE_MANTENIMIENTO}">
                    ${tabla_in.NOMBRE_EQUIPO}
                </div>

                <div class="task-description">
                    ${tabla_in.CODIGO}
                </div>

                <span class="task-status status-active" id="${tabla_in.ID_SEMANA}">
                   Semana ${tabla_in.SEMANA}
                </span>

                <div class="task-date">
                    <strong>Promedio para la actividad:</strong> ${tabla_in.MINUTOS_SOLUCION} min.
                </div>
                ${fin_format}
                      
        `
        return fila
}
conf_Iniciar_actividad.addEventListener("click",async function(e){
        e.preventDefault();
        
})