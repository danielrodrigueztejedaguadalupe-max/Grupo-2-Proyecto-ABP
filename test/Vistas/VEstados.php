<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Estados</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
    <?php require 'Vistas/VNav.php'; ?>

    <main>
        <h1>Estados</h1>

        <?php if($controlador->mensaje != ''){ ?>
            <p class="mensaje"><?php echo htmlspecialchars($controlador->mensaje); ?></p>
        <?php } else { ?>
            <div class="tabla">
                <table>
                    <tr>
                        <th>Id</th>
                        <th>Código</th>
                        <th>Categoría</th>
                    </tr>
                    <?php foreach($datos as $estado){ ?>
                        <tr>
                            <td><?php echo $estado['id']; ?></td>
                            <td><?php echo htmlspecialchars($estado['codigo']); ?></td>
                            <td><?php echo htmlspecialchars($estado['categoria']); ?></td>
                        </tr>
                    <?php } ?>
                </table>
            </div>
        <?php } ?>
    </main>
</body>
</html>
