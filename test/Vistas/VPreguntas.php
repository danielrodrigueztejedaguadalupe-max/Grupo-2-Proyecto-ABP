<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Preguntas y respuestas</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
    <?php require 'Vistas/VNav.php'; ?>

    <main>
        <h1>Preguntas y respuestas</h1>

        <?php if(!empty($datos['etapa'])){ ?>
            <div class="titulo-etapa">
                <span class="nombre-etapa">Etapa <?php echo $datos['etapa']['posicion']; ?></span>
                <span class="descripcion-etapa"><?php echo htmlspecialchars($datos['etapa']['texto_es']); ?></span>
                <span class="descripcion-etapa-en"><?php echo htmlspecialchars($datos['etapa']['texto_en']); ?></span>
            </div>
        <?php } ?>

        <?php if($controlador->mensaje != ''){ ?>
            <p class="mensaje"><?php echo htmlspecialchars($controlador->mensaje); ?></p>
        <?php } else { ?>
            <?php foreach($datos['preguntas'] as $pregunta){ ?>
                <article class="pregunta">
                    <div class="fila">
                        <span class="nombre-pregunta">Pregunta <?php echo $pregunta['posicion']; ?></span>
                        <div>
                            <p class="texto-es"><?php echo htmlspecialchars($pregunta['texto_es']); ?></p>
                            <p class="texto-en"><?php echo htmlspecialchars($pregunta['texto_en']); ?></p>
                        </div>
                    </div>

                    <div class="lista-respuestas">
                        <?php foreach($pregunta['respuestas'] as $respuesta){ ?>
                            <div class="respuesta">
                                <div class="fila">
                                    <span class="nombre-respuesta">Respuesta <?php echo $respuesta['numRespuesta']; ?></span>
                                    <div>
                                        <p class="texto-es"><?php echo htmlspecialchars($respuesta['texto_es']); ?></p>
                                        <p class="texto-en"><?php echo htmlspecialchars($respuesta['texto_en']); ?></p>
                                    </div>
                                </div>

                                <div class="filtros">
                                    <div class="grupo-etiquetas">
                                        <span class="nombre-grupo">Barrera</span>
                                        <?php if($respuesta['barrera'] === null){ ?>
                                            <span class="etiqueta etiqueta-vacia">ninguna</span>
                                        <?php } else { ?>
                                            <span class="etiqueta etiqueta-barrera"><?php echo htmlspecialchars($respuesta['barrera']); ?></span>
                                        <?php } ?>
                                    </div>

                                    <div class="grupo-etiquetas">
                                        <span class="nombre-grupo">Requisitos</span>
                                        <?php if($respuesta['requisitos'] === null){ ?>
                                            <span class="etiqueta etiqueta-vacia">ninguno</span>
                                        <?php } else { ?>
                                            <?php foreach(explode(',', $respuesta['requisitos']) as $requisito){ ?>
                                                <span class="etiqueta"><?php echo htmlspecialchars($requisito); ?></span>
                                            <?php } ?>
                                        <?php } ?>
                                    </div>
                                </div>
                            </div>
                        <?php } ?>
                    </div>
                </article>
            <?php } ?>
        <?php } ?>
    </main>
</body>
</html>
