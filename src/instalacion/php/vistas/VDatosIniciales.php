<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="css/index.css" rel="stylesheet"/>
  <link href="css/instalacion.css" rel="stylesheet"/>
  <title>Configuración de la aplicación</title>
</head>
<body>
  <div id="imagen-dado">
    <img src="img/dado.png">
  </div>
  <form action="index.php" method="post">
    <h3>CONFIGURACIÓN DE LA APLICACIÓN</h3>
    <p class="informacion">Paso 2 de 2. Las tablas ya están creadas. Ahora crea el superadministrador, que es el usuario que podrá entrar en la administración y añadir a los demás.</p>

    <div class="campo">
      <label for="titulo">Título del sitio</label>
      <input type="text" id="titulo" name="titulo" maxlength="40">
      <p class="ayuda">El nombre del sitio web.</p>
    </div>

    <div class="campo">
      <label for="admin">Usuario superadministrador</label>
      <input type="text" id="admin" name="admin" maxlength="40">
      <p class="ayuda">El usuario con el que entras al panel de administración.</p>
    </div>

    <div class="campo">
      <label for="password">Contraseña</label>
      <input type="password" id="password" name="password">
      <p class="ayuda">La contraseña del superadministrador.</p>
    </div>

    <input type="submit" name="enviar2" value="Enviar">
  </form>

  <p class="ayuda" style="text-align:center; margin-top:15px;">
    <a href="index.php?reiniciar=1">Volver al paso 1 (reiniciar instalación)</a>
  </p>
</body>
</html>