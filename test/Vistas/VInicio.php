<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Juego del Dado</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
    <?php require 'Vistas/VNav.php'; ?>

    <main>
        <h1>Juego del Dado</h1>

        <section class="tarjeta">
            <h2>Inserción masiva de datos</h2>
            <a class="boton" href="index.php?accion=insertarDatos">Insertar datos iniciales</a>
        </section>

        <section class="tarjeta">
            <h2>Insertar superadmin</h2>
            <a class="boton" href="index.php?accion=insertarSuperAdmin">Insertar superadmin</a>
        </section>

        <section class="tarjeta">
            <h2>Traer estados</h2>
            <a class="boton" href="index.php?accion=traerEstados">Ver estados</a>
        </section>

        <section class="tarjeta">
            <h2>Preguntas y respuestas</h2>
            <?php if(empty($datos)){ ?>
                <p class="mensaje">No hay datos en la base de datos. Pulsa en "Insertar datos iniciales".</p>
            <?php } else { ?>
                <form class="formulario" action="index.php" method="get">
                    <input type="hidden" name="accion" value="preguntasRespuestas">
                    <label for="idEtapa">Etapa</label>
                    <select name="idEtapa" id="idEtapa">
                        <?php foreach($datos as $etapa){ ?>
                            <option value="<?php echo $etapa['id']; ?>"><?php echo htmlspecialchars($etapa['texto_es']); ?></option>
                        <?php } ?>
                    </select>
                    <button class="boton" type="submit">Ver preguntas</button>
                </form>
            <?php } ?>
        </section>

        <section class="tarjeta">
            <h2>Vaciar datos</h2>
            <a class="boton boton-peligro" href="index.php?accion=vaciarDatos">Vaciar tablas</a>
        </section>
    </main>
</body>
</html>