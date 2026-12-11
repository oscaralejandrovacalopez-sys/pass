<?php
        include "../query_general/fecha.php";
        require_once '../phpmailer/src/PHPMailer.php';
        require_once '../phpmailer/src/SMTP.php';
        require_once '../phpmailer/src/Exception.php';
        $ID_AD = json_decode(file_get_contents('php://input'),true);

        if($ID_AD["ID_MATERIAL"]){
        $DESCRIPCION_MATERIAL=$ID_AD["DESCRIPCION_MATERIAL"];
		$ID_MATERIAL = $ID_AD["ID_MATERIAL"]; 
		$ID = $ID_AD["ID_ADMIN"];
        $STOCK = $ID_AD["STOCK"];
        $OPTIMO = $ID_AD["OPTIMO"];
        $MODELO = $ID_AD["MODELO"];
        $MARCA = $ID_AD["MARCA"];
        $ALMACEN=$ID_AD["ALMACEN"];
        $MINIMO=$ID_AD["STOCK_MINIMO"];
        // $split_almacen = explode(",", $almacenes);
        $RESULTADO_DIF=floatval($OPTIMO)-floatval($STOCK);
        
        $query = $connection->prepare("SELECT * FROM tb_correo_rfq WHERE ID_MATERIAL=$ID_MATERIAL ORDER BY FECHA_CREACION DESC");
        $query->execute();
        $mensaje_enviado = $query->fetch(PDO::FETCH_ASSOC);

        if($mensaje_enviado){
          if($mensaje_enviado["NUMERO_CORREOS"]==1 && intval($STOCK)<=intval($MINIMO)){
                  //     $query = $connection->prepare("SELECT ALMACEN FROM tb_admin WHERE ID_ADMIN=$ID");
        // $query->execute();
        // $almacenes = $query->fetch(PDO::FETCH_ASSOC);
        // $propietario=$almacenes["ALMACEN"];
        $query = $connection->prepare("SELECT PROPIETARIO FROM tb_almacen WHERE ID_ALMACEN= ($ALMACEN)  GROUP BY PROPIETARIO");
        $query->execute();
        $destinatarios = $query->fetch(PDO::FETCH_ASSOC);
        // echo json_encode($destinatarios);
         $ID_MES=$result["ID_MES"];
        $query = $connection->prepare("INSERT INTO tb_correo_rfq (ID_MATERIAL,ID_MES, ID_ADMIN,NUMERO_CORREOS) VALUES($ID_MATERIAL,$ID_MES,$ID,2)");
        $query->execute();
        $CORREO_SUBIDO = $query->fetch(PDO::FETCH_ASSOC);
         try {
		$oMail = new PHPMailer\PHPMailer\PHPMailer(); $oMail->isSMTP(); $oMail->Host="smtp.strato.de"; $oMail->Port=465; $oMail->SMTPSecure="ssl"; $oMail->SMTPAuth=true; $oMail->Username="ordenes.produccion@pass-mex.com"; $oMail->Password="YI2oZxaOr38tx!"; $oMail->CharSet = "UTF-8"; // Configuración de codificación UTF-8
		$oMail->setFrom("ordenes.produccion@pass-mex.com","Notificacion SIAM");
        // $oMail->addAddress('kassandra.apolinar@pass-mex.com');
        // $orden="MANTENIMIENTO";
		//Direcciones de correo electronico a las que se mandara la alerta.
        // foreach($destinatarios as $key=>$value) {
		switch ($destinatarios["PROPIETARIO"]) {
			case "MANTENIMIENTO":
				$oMail->addAddress('kassandra.apolinar@pass-mex.com');
                $oMail->addAddress('dariana.espinoza@pass-mex.com');
                $oMail->addAddress('tania.valtierra@pass-mex.com');
                $oMail->addAddress('german.gracida@pass-mex.com');

				break;
            case "PRODUCCION":   
				$oMail->addAddress('miguel.aguado@pass-mex.com');
				break;
            case "PRODUCCION2": 
				$oMail->addAddress('jose.medina@pass-mex.com');
				break;
            case "RH":
                $oMail->addAddress('maria.ayala@pass-mex.com');
				break;
			default:
				$oMail->addAddress('nestor.gallardo@pass-mex.com'); //en el caso de que no se cumpla ningúno, mandara a mi correo para corregirlo
		}
        // }
        // $oMail->AddEmbeddedImage('../../images/pass.png', 'logo_cid');
		$oMail->Subject="STOCK CRITICO ❗ ⚙️ Notificacion automatica para RFQs ⚙️";
		$oMail->msgHTML("
				<table>
                    <tr><td colspan='2'><h2>Este material se volvio <strong style=color:#E82525>URGENTE</strong>❗❗❗</h2></td></tr>   
					<tr><td colspan='2'><h4>Acaba de alcanzar un stock critico</h4></td></tr>
					<tr><td>Material:</td><td><b>$DESCRIPCION_MATERIAL</b></td></tr>
                    <tr><td>Marca:</td><td><b>$MODELO</b></td></tr>
                    <tr><td>Modelo:</td><td><b>$MARCA</b></td></tr>
					<tr><td>Stock actual:</td><td><b>$STOCK</b></td></tr>
				</table>                         
				<p> Comentarios: </p>
				<p><em><b>'" . mb_convert_encoding("Los materiales necesarios para alcanzar su stock optimo son: $RESULTADO_DIF, si no genera la RFQ el material podria llegar a agotarse", 'UTF-8') . "'</b></em></p>
			");
	$oMail->send();
    echo json_encode("Mensaje enviado exitosamente");


    } catch (Exception $e) {
        echo json_encode("Error al enviar: {$mail->ErrorInfo}");
    }
          }else{
        echo json_encode("Ya se tiene registro del mensaje");

          }
    
        }else{

        //     $query = $connection->prepare("SELECT ALMACEN FROM tb_admin WHERE ID_ADMIN=$ID");
        // $query->execute();
        // $almacenes = $query->fetch(PDO::FETCH_ASSOC);
        // $propietario=$almacenes["ALMACEN"];
        $query = $connection->prepare("SELECT PROPIETARIO FROM tb_almacen WHERE ID_ALMACEN= ($ALMACEN)  GROUP BY PROPIETARIO");
        $query->execute();
        $destinatarios = $query->fetch(PDO::FETCH_ASSOC);
        // echo json_encode($destinatarios);
         $ID_MES=$result["ID_MES"];
        $query = $connection->prepare("INSERT INTO tb_correo_rfq (ID_MATERIAL,ID_MES, ID_ADMIN) VALUES($ID_MATERIAL,$ID_MES,$ID)");
        $query->execute();
        $CORREO_SUBIDO = $query->fetch(PDO::FETCH_ASSOC);
         try {
		$oMail = new PHPMailer\PHPMailer\PHPMailer(); $oMail->isSMTP(); $oMail->Host="smtp.strato.de"; $oMail->Port=465; $oMail->SMTPSecure="ssl"; $oMail->SMTPAuth=true; $oMail->Username="ordenes.produccion@pass-mex.com"; $oMail->Password="YI2oZxaOr38tx!"; $oMail->CharSet = "UTF-8"; // Configuración de codificación UTF-8
		$oMail->setFrom("ordenes.produccion@pass-mex.com","Notificacion SIAM");
        // $oMail->addAddress('kassandra.apolinar@pass-mex.com');
        // $orden="MANTENIMIENTO";
		//Direcciones de correo electronico a las que se mandara la alerta.
        // foreach($destinatarios as $key=>$value) {
		switch ($destinatarios["PROPIETARIO"]) {
			case "MANTENIMIENTO":
				$oMail->addAddress('kassandra.apolinar@pass-mex.com');
                $oMail->addAddress('dariana.espinoza@pass-mex.com');
                $oMail->addAddress('tania.valtierra@pass-mex.com');
                $oMail->addAddress('german.gracida@pass-mex.com');

				break;
            case "PRODUCCION":   
				$oMail->addAddress('miguel.aguado@pass-mex.com');
				break;
            case "PRODUCCION2": 
				$oMail->addAddress('jose.medina@pass-mex.com');
				break;
            case "RH":
                $oMail->addAddress('maria.ayala@pass-mex.com');
				break;
			default:
				$oMail->addAddress('nestor.gallardo@pass-mex.com'); //en el caso de que no se cumpla ningúno, mandara a mi correo para corregirlo
		}
        // }
        // $oMail->AddEmbeddedImage('../../images/pass.png', 'logo_cid');
		$oMail->Subject="⚙️ Notificacion automatica para RFQs ⚙️";
		$oMail->msgHTML("
				<table>
					<tr><td colspan='2'><h4>Datos de generacion de RFQ</h4></td></tr>
					<tr><td>Material:</td><td><b>$DESCRIPCION_MATERIAL</b></td></tr>
                    <tr><td>Marca:</td><td><b>$MODELO</b></td></tr>
                    <tr><td>Modelo:</td><td><b>$MARCA</b></td></tr>
					<tr><td>Stock actual:</td><td><b>$STOCK</b></td></tr>
				</table>
				<p> Comentarios: </p>
				<p><em><b>'" . mb_convert_encoding("Los materiales necesarios para alcanzar su stock optimo son: $RESULTADO_DIF buen dia", 'UTF-8') . "'</b></em></p>
			");
	$oMail->send();
    echo json_encode("Mensaje enviado exitosamente");


    } catch (Exception $e) {
        echo json_encode("Error al enviar: {$mail->ErrorInfo}");
    }
        }
    // }

		
    }else{
        echo json_encode("No hay id del material");
    }
    ?>