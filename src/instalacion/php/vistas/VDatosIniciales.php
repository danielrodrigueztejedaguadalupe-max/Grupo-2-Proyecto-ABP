<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="css/index.css" rel="stylesheet"/>
  <link href="css/instalacion.css" rel="stylesheet"/>
  <title>Datos iniciales</title>
</head>
<body>
  <div id="imagen-dado">
    <img src="img/dado.png">
  </div>
  <form action="index.php" method="post">
    <h3>CONFIGURACION DE LA APLICACION</h3>

    <div class="campo">
      <label for="titulo">Titulo del sitio</label>
      <input type="text" id="titulo" name="titulo" maxlength="40">
      <p class="ayuda">El nombre del sitio web.</p>
    </div>

    <div class="campo">
      <label for="admin">Usuario administrador</label>
      <input type="text" id="admin" name="admin" maxlength="40">
      <p class="ayuda">El usuario con el que entras al panel de administracion.</p>
    </div>

    <div class="campo">
      <label for="password">Contrasena</label>
      <input type="password" id="password" name="password">
      <p class="ayuda">La contrasena del administrador.</p>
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

  <p class="ayuda" style="text-align:center; margin-top:15px;">
    <a href="index.php?reiniciar=1">Volver al paso 1 (reiniciar instalacion)</a>
  </p>
</body>
</html>