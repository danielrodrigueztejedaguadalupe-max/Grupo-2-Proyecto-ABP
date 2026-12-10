
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Juego del Dado</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
    <header>
        <h1>Juego del Dado</h1>
    </header>

    <div class="contenedor">
        <div class="tarjeta">
            <h2>Inserción masiva de datos</h2>
            <a class="boton" href="index.php?accion=insertarDatos">Insertar datos iniciales</a>
        </div>

        <div class="tarjeta">
            <h2>F1.1 Traer estados</h2>
            <a class="boton" href="index.php?accion=traerEstados">Ver estados</a>
        </div>

        <div class="tarjeta">
            <h2>F1.2 Preguntas y respuestas</h2>
            <?php if(empty($datos)){ ?>
                <p class="mensaje">No hay datos en la base de datos. Pulsa en "Insertar datos iniciales".</p>
            <?php } else { ?>
                <form action="index.php" method="get">
                    <input type="hidden" name="accion" value="preguntasRespuestas">
                    <label for="idEtapa">Etapa:</label>
                    <select name="idEtapa" id="idEtapa">
                        <?php foreach($datos as $etapa){ ?>
                            <option value="<?php echo $etapa['id']; ?>"><?php echo $etapa['texto_es']; ?></option>
                        <?php } ?>
                    </select>
                    <input class="boton" type="submit" value="Ver preguntas">
                </form>
            <?php } ?>
        </div>

        <div class="tarjeta">
            <h2>Vaciar datos</h2>
            <a class="boton boton-rojo" href="index.php?accion=vaciarDatos">Vaciar tablas</a>
        </div>
    </div>
</body>
</html>