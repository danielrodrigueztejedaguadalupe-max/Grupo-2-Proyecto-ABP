<?php

    require_once __DIR__ . '/../modelos/MUsuario.php';

    // CONTROLADOR de la sesión del administrador: iniciar y cerrar.
    // La sesión la abre index.php con session_start(); aquí solo se leen/escriben los datos de $_SESSION.
    class CSesion {

        // el modelo NO se crea en el constructor: al crearlo se conecta a MySQL, y si la base de datos
        // no existe o está apagada lanzaría la excepción fuera del try (error 500). Así además
        // cerrarSesion funciona aunque no haya base de datos, porque no la necesita.
        private $modelo = null;

        // recibe por POST { usuario, password } y comprueba si coinciden con un usuario de la base de datos
        public function iniciarSesion($datos){
            $usuario = trim($datos['usuario'] ?? ''); // quita espacios al principio y al final del usuario
            $password = $datos['password'] ?? ''; // la contraseña no se recorta: los espacios pueden ser parte de ella

            if($usuario === '' || $password === ''){ // si falta alguno no se consulta la base de datos
                return ['ok' => false, 'mensaje' => 'Escribe el usuario y la contraseña'];
            }

            try{
                $this->modelo ??= new MUsuario(); // se conecta aquí, dentro del try, para poder capturar el fallo
                $fila = $this->modelo->consultarUsuario($usuario);
            }catch(PDOException $e){ // por ejemplo, si MySQL está apagado: MConexion lanza la excepción al conectar
                return ['ok' => false, 'mensaje' => 'No se ha podido conectar con la base de datos'];
            }

            // password_verify compara la contraseña escrita con el hash guardado (el instalador lo creó con password_hash)
            // se da el mismo mensaje si el usuario no existe o si la contraseña falla, para no dar pistas de qué usuarios existen
            if($fila === null || !password_verify($password, $fila['password'])){
                return ['ok' => false, 'mensaje' => 'Usuario o contraseña incorrectos'];
            }

            session_regenerate_id(true); // cambia el id de la sesión al entrar (evita que alguien reutilice uno anterior)
            $_SESSION['idUsuario'] = $fila['id']; // con esto index.php sabe que hay un administrador dentro
            $_SESSION['usuario'] = $fila['usuario'];
            $_SESSION['tipo'] = $fila['tipo']; // 'a' administrador, 's' superadministrador

            return ['ok' => true, 'usuario' => $fila['usuario'], 'tipo' => $fila['tipo']]; // nunca se devuelve la contraseña
        }

        // borra los datos de la sesión y la destruye
        public function cerrarSesion(){
            $_SESSION = []; // vacía las variables de sesión
            session_destroy(); // borra la sesión del servidor
            return ['ok' => true];
        }

    }

?>
