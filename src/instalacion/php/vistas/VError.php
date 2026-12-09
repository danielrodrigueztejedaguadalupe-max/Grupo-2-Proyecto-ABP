<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="css/index.css" rel="stylesheet"/>
  <link href="css/instalacion.css" rel="stylesheet"/>
  <title>Error en la instalación</title>
</head>
<body>
  <div id="imagen-dado">
    <img src="img/dado.png">
  </div>
  <div class="caja-error">
    <h3 class="error">ERROR EN LA INSTALACIÓN</h3>
    <p id="mensajeError" class="error"><?php echo $error; ?></p>
    <a class="boton-volver" href="index.php">Volver</a>
  </div>
</body>
</html>
