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
            <p class="<?php echo $datos ? 'mensaje mensaje-ok' : 'mensaje'; ?>"><?php echo htmlspecialchars($controlador->mensaje); ?></p>
            <a class="boton boton-secundario" href="index.php">Volver</a>
        </section>
    </main>
</body>
</html>
