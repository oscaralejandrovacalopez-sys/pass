<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;


require_once '../phpmailer/src/PHPMailer.php';
require_once '../phpmailer/src/SMTP.php';
require_once '../phpmailer/src/Exception.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $opcion = $_POST['opcion'];

    $mail = new PHPMailer(true);

    try {
        // CONFIGURACIÓN SMTP
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'gallardo.ne.pe@gmail.com';
        $mail->Password   = 'uuhq zgep bqsj ewja'; 
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;
        $mail->CharSet = 'UTF-8';
        // REMITENTE Y DESTINO
        $mail->setFrom('gallardo.ne.pe@gmail.com', 'Mensaje del SIAM (y)');
        $mail->addAddress('kassandra.apolinar@pass-mex.com'); // CORREO DESTINO kassandra.apolinar@pass-mex.com
        $mail->addBCC('nestor.gallardo@pass-mex.com');  

        // CONTENIDO
        $mail->isHTML(true);
        $mail->Subject = 'Nueva selección';
        $mail->Body    = "Este es un correo del SIAM asi es tienes materiales que necesitan una RFQ URGENTE de favor muchas graciasssssssssss";

        $mail->send();
        echo "Correo enviado correctamente";

    } catch (Exception $e) {
        echo "Error al enviar: {$mail->ErrorInfo}";
    }
}
?>