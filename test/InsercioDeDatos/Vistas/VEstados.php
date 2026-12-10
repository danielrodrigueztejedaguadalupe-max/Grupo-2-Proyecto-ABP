<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Estados</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
    <header>
        <h1>Estados</h1>
    </header>

    <div class="contenedor">
        <div class="tarjeta">
            <?php if($controlador->mensaje != ''){ ?>
                <p class="mensaje"><?php echo $controlador->mensaje; ?></p>
            <?php } else { ?>
                <table>
                    <tr>
                        <th>Id</th>
                        <th>Código</th>
                        <th>Categoría</th>
                    </tr>
                    <?php foreach($datos as $estado){ ?>
                        <tr>
                            <td><?php echo $estado['id']; ?></td>
                            <td><?php echo $estado['codigo']; ?></td>
                            <td><?php echo $estado['categoria']; ?></td>
                        </tr>
                    <?php } ?>
                </table>
            <?php } ?>
        </div>

        <a class="boton volver" href="index.php">Volver</a>
    </div>
</body>
</html>
