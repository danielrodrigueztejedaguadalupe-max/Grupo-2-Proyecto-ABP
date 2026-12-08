<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="../../disenio/MOCKUP_PROYECTO_ABP_GRUPO_2/public/styles/index.css" rel="stylesheet"/>
  <link href="./instalacion.css" rel="stylesheet"/>
  <title>Error en la instalación</title>
</head>
<body>
  <div id="imagen-dado">
    <img src="../../disenio/MOCKUP_PROYECTO_ABP_GRUPO_2/public/images/dado.png">
  </div>
  <div class="caja-error">
    <h3 class="error">ERROR EN LA INSTALACIÓN</h3>
    <p id="mensajeError" class="error"><?php echo $error; ?></p>
    <a class="boton-volver" href="index.php">Volver</a>
  </div>
</body>
</html>
