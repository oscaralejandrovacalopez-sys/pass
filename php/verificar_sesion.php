<?php
session_start();
echo '<pre>'; print_r($_SESSION); echo '</pre>';
if (!isset($_SESSION['user_id'])) {
    header('location: ../');
}else{
    
}
echo $_SESSION['user_id'];

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    
Hooooooooooooola
</body>
</html>