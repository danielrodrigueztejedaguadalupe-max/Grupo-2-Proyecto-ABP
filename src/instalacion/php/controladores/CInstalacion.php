<?php
    require_once __DIR__ . '/../modelos/MInstalacion.php';

    class CInstalacion {

        public $vista; // nombre del archivo de la vista que carga index.php
        public $mensaje;

        public function __construct(){
            $this->vista = 'VConfiguracion';
            $this->mensaje = '';

            // si no hay config de php se crea copiando la plantilla configuracion.txt
            if(!file_exists(__DIR__ . '/../config/configuracion.php')){
                copy(__DIR__ . '/../config/configuracion.txt', __DIR__ . '/../config/configuracion.php');
            }
        }

        // si las tablas ya están creadas pero falta el usuario, sigue por el segundo formulario
        public function inicio(){
            if(isset($_SESSION['paso']) && $_SESSION['paso'] == 2){
                $ruta = __DIR__ . '/../config/configuracion.php';
                if(file_exists($ruta)){
                    $this->vista = 'VDatosIniciales';
                } else {
                    unset($_SESSION['paso']);
                }
            }
        }

        // paso 1: guarda los datos de conexión y crea las tablas
        public function configurar(){
            $this->vista = 'VConfiguracion';

            $bd = trim($_POST['bd']);
            $usuario = trim($_POST['usuario']);
            $password = $_POST['password']; // sin trim, porque una contraseña puede llevar espacios
            $host = trim($_POST['host']);
            $prefijo = trim($_POST['prefijo']);

            if($bd == '' || $usuario == '' || $host == ''){
                $this->mensaje = 'Rellena todos los campos';
                return;
            }

            if(!preg_match('/^[a-zA-Z0-9_]*$/', $prefijo)){ // el prefijo puede ir vacío
                $this->mensaje = 'El prefijo solo puede tener letras, numeros y _';
                return;
            }

            $todo = $bd.$usuario.$password.$host;

            if(str_contains($todo, "'") || str_contains($todo, "\\")){ // romperían el archivo PHP donde se guardan los datos
                $this->mensaje = 'Los datos no pueden tener comillas simples ni barras \\';
                return;
            }

            $this->guardarConfiguracion($bd, $usuario, $password, $host, $prefijo, '');

            require __DIR__ . '/../config/configuracion.php'; // se carga después de guardarlo para conectar con los datos nuevos

            try{
                $modelo = new MInstalacion();
            }catch(PDOException $e){
                $this->mensaje = 'No se ha podido conectar a la base de datos. Revisa los datos';
                return;
            }

            if($modelo->existenTablas()){
                $this->mensaje = 'Ya hay tablas del juego en esa base de datos con ese prefijo (o sin prefijo). Usa otro prefijo';
                return;
            }

            if(!$modelo->crearTablas()){
                $this->mensaje = 'Error al crear las tablas: '.$modelo->error;
                return;
            }

            $_SESSION['paso'] = 2; // recuerda que las tablas ya están creadas

            $this->vista = 'VDatosIniciales';
        }

        // paso 2: crea el superadministrador
        public function datosIniciales(){
            if(!isset($_SESSION['paso']) || $_SESSION['paso'] != 2){
                $this->vista = 'VConfiguracion';
                $this->mensaje = 'Primero rellena los datos de la base de datos';
                return;
            }

            $this->vista = 'VError'; // si algo falla más abajo se queda esta vista

            $titulo = trim($_POST['titulo']);
            $admin = trim($_POST['admin']);
            $password = $_POST['password'];

            if($titulo == '' || $admin == '' || $password == ''){
                $this->mensaje = 'Rellena el titulo, el usuario y la contrasena';
                return;
            }

            if(strlen($titulo) > 40){
                $this->mensaje = 'El titulo no puede tener mas de 40 caracteres';
                return;
            }

            if(str_contains($titulo, "'") || str_contains($titulo, "\\")){
                $this->mensaje = 'El titulo no puede tener comillas simples ni barras \\';
                return;
            }

            if(strlen($admin) > 40){
                $this->mensaje = 'El usuario no puede tener mas de 40 caracteres';
                return;
            }

            require __DIR__ . '/../config/configuracion.php';

            try{
                $modelo = new MInstalacion();
            }catch(PDOException $e){
                $this->mensaje = 'No se ha podido conectar a la base de datos';
                return;
            }

            if($modelo->existeAdmin($admin)){
                $this->mensaje = 'El usuario '.$admin.' ya existe';
                return;
            }

            if(!$modelo->insertarAdmin($admin, $password)){
                $this->mensaje = 'Error al guardar el usuario: '.$modelo->error;
                return;
            }

            unlink(__DIR__ . '/../config/configuracion.php'); // al terminar se borra, porque tiene la contraseña de la base de datos

            unset($_SESSION['paso']);

            $this->vista = 'VFin';
        }

        // escribe configuracion.php con los datos del formulario (cada uno es un define)
        private function guardarConfiguracion($bd, $usuario, $password, $host, $prefijo, $titulo){
            $fichero = fopen(__DIR__ . '/../config/configuracion.php', 'w'); // "w" borra lo que había y lo escribe de nuevo

            fwrite($fichero, "<?php\n");
            fwrite($fichero, "    define('SERVIDOR', '".$host."');\n");
            fwrite($fichero, "    define('BBDD', '".$bd."');\n");
            fwrite($fichero, "    define('USUARIO', '".$usuario."');\n");
            fwrite($fichero, "    define('PASSWORD', '".$password."');\n");
            fwrite($fichero, "    define('PREFIJO', '".$prefijo."');\n");
            fwrite($fichero, "    define('TITULO', '".$titulo."');\n");
            fwrite($fichero, "?>\n");

            fclose($fichero);
        }
    }
?>