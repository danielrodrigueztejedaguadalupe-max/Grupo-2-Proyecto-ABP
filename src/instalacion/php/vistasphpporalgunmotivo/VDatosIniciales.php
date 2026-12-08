<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="../../disenio/MOCKUP_PROYECTO_ABP_GRUPO_2/public/styles/index.css" rel="stylesheet"/>
  <link href="./instalacion.css" rel="stylesheet"/>
  <title>Datos iniciales</title>
</head>
<body>
  <div id="imagen-dado">
    <img src="../../disenio/MOCKUP_PROYECTO_ABP_GRUPO_2/public/images/dado.png">
  </div>
  <form action="index.php" method="post">
    <h3>CONFIGURACIÓN DE LA APLICACIÓN</h3>

    <div class="campo">
      <label for="titulo">Título del sitio</label>
      <input type="text" id="titulo" name="titulo" maxlength="40">
      <p class="ayuda">El nombre del sitio web.</p>
    </div>

    <div class="campo">
      <label for="admin">Usuario administrador</label>
      <input type="text" id="admin" name="admin" maxlength="40">
      <p class="ayuda">El usuario con el que entrarás al panel de administración.</p>
    </div>

    <div class="campo">
      <label for="password">Contraseña</label>
      <input type="password" id="password" name="password">
      <p class="ayuda">La contraseña del administrador.</p>
    </div>

    <div class="campo">
      <label for="tipo">Tipo de usuario</label>
      <select id="tipo" name="tipo" class="desplegable">
        <option value="a">Administrador (a)</option>
        <option value="s">Superadministrador (s)</option>
      </select>
      <p class="ayuda">El tipo de usuario administrador que se va a crear.</p>
    </div>

    <input type="submit" name="enviar2" value="Enviar">
  </form>
</body>
</html>
