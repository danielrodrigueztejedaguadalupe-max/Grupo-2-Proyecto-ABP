// Vista de index.html: pantalla de entrada del administrador.
// ESTA CARPETA (admin) NO TIENE INICIO DE SESIÓN: el botón entra al panel sin comprobar
// el usuario ni la contraseña (como en el mockup de disenio/admin).
// La versión que sí los comprueba contra la tabla usuario_admin está en src/adminConInicio.
const formulario = document.getElementById("form-inicio-sesion");

// form: así también se entra pulsando Enter
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que el form recargue la página
  window.location.href = "./inicio.html"; // pasa directamente al panel de administración
});
