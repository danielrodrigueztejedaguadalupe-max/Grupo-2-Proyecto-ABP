<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Preguntas y respuestas</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
    <header>
        <h1>Preguntas y respuestas</h1>
    </header>

    <div class="contenedor">
        <?php if(!empty($datos['etapa'])){ ?>
            <div class="tarjeta">
                <h2>Etapa <?php echo $datos['etapa']['id']; ?>: <?php echo $datos['etapa']['texto_es']; ?></h2>
            </div>
        <?php } ?>

        <?php if($controlador->mensaje != ''){ ?>
            <div class="tarjeta">
                <p class="mensaje"><?php echo $controlador->mensaje; ?></p>
            </div>
        <?php } else { ?>
            <?php foreach($datos['preguntas'] as $pregunta){ ?>
                <div class="tarjeta pregunta">
                    <h3><?php echo $pregunta['posicion']; ?>. <?php echo $pregunta['texto_es']; ?></h3>
                    <ol>
                        <?php foreach($pregunta['respuestas'] as $respuesta){ ?>
                            <li><?php echo $respuesta['texto_es']; ?></li>
                        <?php } ?>
                    </ol>
                </div>
            <?php } ?>
        <?php } ?>

        <a class="boton volver" href="index.php">Volver</a>
    </div>
</body>
</html>
