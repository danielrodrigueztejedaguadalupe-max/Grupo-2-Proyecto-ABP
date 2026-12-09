<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <meta name="author" content="Teresa - Rubi - Daniel - Jose Antonio"/>
        <title>ADMINISTRACIÓN EL DADO</title>
        <link href="./css/index.css" rel="stylesheet"/>
        <link href="./css/listar_etapas.css" rel="stylesheet"/>
    </head>
    <body>
        <header>
            <nav>
                <ul>
                    <li>
                        <a href="./inicio.html"><button id="boton-inicio">Inicio</button></a>
                    </li>
                    <li class="activo">
                        <a href="./listar_etapas.html"><button id="boton-gestion-contenido">Gestión contenido</button></a>
                    </li>
                    <li>
                        <a href="./info.html"><button id="boton-info">Info</button></a>
                    </li>
                    <li>
                        <a href="./index.html"><button id="boton-cerrar-sesion">Cerrar Sesión</button></a>
                    </li>
                </ul>
            </nav>
        </header>
        <main>
            <h1>LISTAR ETAPAS</h1>
            <section id="section-listar-etapas">
                
                <!--<div class="etapa" data-id-etapa="1">
                    <p class="nombre-etapa">Etapa 1</p>
                    <div class="campo-traducible">
                        <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español" value="INFANCIA / EDUCACIÓN"/>
                        <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés"/>
                        <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
                    </div>
                    <button class="boton-eliminar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button>
                    <a href="./modificar_etapa.html?idEtapa=1"><button class="boton-editar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
                </div>-->

                <?php
                    echo 'hola';
                    ini_set('display_errors', 1);
                    error_reporting(E_ALL);
                    require_once __DIR__ . '/php/controladores/CEtapa.php';
                    $controlador = new CEtapa();
                    
                    $etapas = $controlador->datosEtapas();
                    echo $etapas;
                    foreach($etapas as $etapa){
                        echo '
                            <div class="etapa" data-id-etapa="'.$etapa["idEtapa"].'">
                                <p class="nombre-etapa">Etapa 1</p>
                                <div class="campo-traducible">
                                    <input type="text" class="texto-es" lang="es" aria-label="Texto en español" placeholder="Texto en español" value="'.$etapa["texto_es"].'"/>
                                    <input type="text" class="texto-en" lang="en" aria-label="Texto en inglés" placeholder="Texto en inglés" value="'.$etapa["texto_en"].'"/>
                                    <button class="boton-traducir" type="button" title="Traducir el texto en español al inglés"><svg class="icono"><use href="./icons/spline.svg#icon-languages"></use></svg></button>
                                </div>
                                <button class="boton-eliminar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-trash"></use></svg></button>
                                <a href="./modificar_etapa.html?idEtapa=1"><button class="boton-editar" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-pencil-line"></use></svg></button></a>
                            </div>
                        ';
                    }
                
                ?>


                <button id="boton-anadir-etapa" type="button"><svg class="icono"><use href="./icons/spline.svg#icon-plus"></use></svg></button>
            </section>
        </main>
        <footer>
            <button id="boton-aplicar-cambios">Aplicar cambios</button>
        </footer>
        <script type="module" src="./js/vistas/VEtapas.js"></script>
    </body>
</html>