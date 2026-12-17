<nav>
    <ul>
        <li <?php if($controlador->vista == 'VInicio'){ echo 'class="activo"'; } ?>><a href="index.php">Inicio</a></li>
        <li <?php if($controlador->vista == 'VEstados'){ echo 'class="activo"'; } ?>><a href="index.php?accion=traerEstados">Estados</a></li>
    </ul>
</nav>
