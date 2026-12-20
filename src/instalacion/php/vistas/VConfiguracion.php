<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="css/index.css" rel="stylesheet"/>
  <link href="css/instalacion.css" rel="stylesheet"/>
  <title>Configuración de la base de datos</title>
</head>
<body>
  <div id="imagen-dado">
    <img src="img/dado.png">
  </div>
  <form action="index.php" method="post">
    <h3>CONEXIÓN CON LA BASE DE DATOS</h3>
    <p class="informacion">Paso 1 de 2. Indica en qué base de datos quieres instalar el juego y su administración. La base de datos tiene que existir ya: aquí solo se crean las tablas.</p>

    <?php if ($error != '') { ?>
      <p class="error"><?php echo $error; ?></p>
    <?php } ?>

    <div class="campo">
      <label for="bd">Nombre de la base de datos</label>
      <input type="text" id="bd" name="bd" placeholder="<?= BBDD ?>">
      <p class="ayuda">El nombre de la base de datos que quieres usar en el juego del dado.</p>
    </div>

    <div class="campo">
      <label for="usuario">Nombre de usuario</label>
      <input type="text" id="usuario" name="usuario" class="rellenado" value="<?= USUARIO ?>">
      <p class="ayuda">El nombre de usuario de tu base de datos.</p>
    </div>

    <div class="campo">
      <label for="password">Contraseña</label>
      <input type="password" id="password" name="password" class="rellenado">
      <p class="ayuda">La contraseña de tu base de datos.</p>
    </div>

    <div class="campo">
      <label for="host">Servidor de la base de datos</label>
      <input type="text" id="host" name="host" value="<?= SERVIDOR ?>">
      <p class="ayuda">Si <code>localhost</code> no funciona, deberías poder obtener esta información de tu proveedor de alojamiento web.</p>
    </div>

    <div class="campo">
      <label for="prefijo">Prefijo de tabla</label>
      <input type="text" id="prefijo" name="prefijo" value="<?= PREFIJO ?>">
      <p class="ayuda">Si quieres ejecutar varias instalaciones del juego del dado en una sola base de datos cambia esto. Si no lo necesitas, déjalo vacío.</p>
    </div>

    <input type="submit" name="enviar1">
  </form>
</body>
</html>
