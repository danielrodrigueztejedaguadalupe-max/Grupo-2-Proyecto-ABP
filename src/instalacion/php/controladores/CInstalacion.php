<?php
    require_once __DIR__ . '/../modelos/MInstalacion.php';

    class CInstalacion {

        public $vista;
        public $mensaje;

        public function __construct(){
            $this->vista = 'VConfiguracion';
            $this->mensaje = '';
        }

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

        public function configurar(){
            $this->vista = 'VConfiguracion';

            $bd = trim($_POST['bd']);
            $usuario = trim($_POST['usuario']);
            $password = $_POST['password'];
            $host = trim($_POST['host']);
            $prefijo = trim($_POST['prefijo']);

            if($bd == '' || $usuario == '' || $host == '' || $prefijo == ''){
                $this->mensaje = 'Rellena todos los campos';
                return;
            }

            if(!preg_match('/^[a-zA-Z0-9_]+$/', $prefijo)){
                $this->mensaje = 'El prefijo solo puede tener letras, numeros y _';
                return;
            }

            $todo = $bd.$usuario.$password.$host;

            if(str_contains($todo, "'") || str_contains($todo, "\\")){
                $this->mensaje = 'Los datos no pueden tener comillas simples ni barras \\';
                return;
            }

            $this->guardarConfiguracion($bd, $usuario, $password, $host, $prefijo, '');

            require __DIR__ . '/../config/configuracion.php';

            try{
                $modelo = new MInstalacion();
            }catch(PDOException $e){
                $this->mensaje = 'No se ha podido conectar a la base de datos. Revisa los datos';
                return;
            }

            if($modelo->existenTablas()){
                $this->mensaje = 'Ya hay una instalacion con el prefijo '.$prefijo.'. Usa otro prefijo';
                return;
            }

            if(!$modelo->crearTablas()){
                $this->mensaje = 'Error al crear las tablas: '.$modelo->error;
                return;
            }

            $_SESSION['paso'] = 2;

            $this->vista = 'VDatosIniciales';
        }

        public function datosIniciales(){
            if(!isset($_SESSION['paso']) || $_SESSION['paso'] != 2){
                $this->vista = 'VConfiguracion';
                $this->mensaje = 'Primero rellena los datos de la base de datos';
                return;
            }

            $this->vista = 'VError';

            $titulo = trim($_POST['titulo']);
            $admin = trim($_POST['admin']);
            $password = $_POST['password'];
            $tipo = $_POST['tipo'];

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

            if($tipo != 'a' && $tipo != 's'){
                $this->mensaje = 'El tipo de usuario no es valido';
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

            if(!$modelo->instalarDatos($admin, $password, $tipo)){
                $this->mensaje = 'Error al guardar los datos: '.$modelo->error;
                return;
            }

            $this->guardarConfiguracion(BBDD, USUARIO, PASSWORD, SERVIDOR, PREFIJO, $titulo);

            unset($_SESSION['paso']);

            $this->vista = 'VFin';
        }

        private function guardarConfiguracion($bd, $usuario, $password, $host, $prefijo, $titulo){
            $fichero = fopen(__DIR__ . '/../config/configuracion.php', 'w');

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