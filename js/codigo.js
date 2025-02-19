//verificar que hay sesion iniciada
// let descripciones=[]
const svge=document.querySelector(".Codigos");
// const data={}
// for (let index = 1000000; index < 1001046; index++) {
//       const svgNS = 'http://www.w3.org/2000/svg'
//     let svgElement = document.createElementNS(svgNS, 'svg')
//     JsBarcode(svgElement, index, {
//     format: "EAN8"
// });
// // console.log(data);

// svge.append(svgElement)
    
// }
fetch("./php/verificar_sesion.php").then(data=>{
    if (data.redirected){
       //salir
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }
   //Si hay sesion obtener los datos de los materiales
 }).then( id=>{
    fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
 SELECT ID_MATERIAL,DESCRIPCION_MATERIAL
 FROM 
    tb_material ORDER BY DESCRIPCION_MATERIAL; `})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
 console.log(respose)
 const svgNS = 'http://www.w3.org/2000/svg'
 if (respose.length){

    inventario_bases=respose
    for (let index = 0; index < respose.length; index++) {
       //meter todos los datos de los materiales dentro de un array
    //    descripciones.push(respose[index].DESCRIPCION_MATERIAL);
       
           let svgElement = document.createElementNS(svgNS, 'svg')
           JsBarcode(svgElement, respose[index].ID_MATERIAL, {
           format: "EAN8"});
          
           let text =document.createElement('label');
           let diva =document.createElement('div');
           text.textContent=respose[index].DESCRIPCION_MATERIAL;
           diva.append(text);
        //    diva.append(svge)
           diva.append(svgElement)
            svge.append(diva)
    }
 }else{
    descripciones.push(respose.DESCRIPCION_MATERIAL);
    inventario_bases.push(respose)
 }})})