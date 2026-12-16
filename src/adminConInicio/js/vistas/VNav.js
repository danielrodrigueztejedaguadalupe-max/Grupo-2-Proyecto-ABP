// Vista del menú (<nav>) común a todas las páginas del admin con menú.
// La pestaña "Administradores" (<li id="pestana-administradores">) está escrita en el HTML
// pero empieza oculta con el atributo hidden. Este archivo pregunta a PHP el tipo de usuario:
//   - tipo 's' (superadministrador): se quita el hidden y la pestaña se ve
//   - tipo 'a' (administrador) o si algo falla: se borra el <li> de la página, así no queda
//     ni oculto (igual que con un "if" en PHP que no imprime el <li>)
// Además, las páginas de administradores llevan <body data-solo-superadmin>: si un tipo 'a'
// escribe su dirección a mano, se le manda a inicio.html (PHP tampoco le da los datos: responde 403).
import { Controlador } from "../controlador.js";

const controlador = new Controlador();

// enseña o quita la pestaña "Administradores" según el tipo de usuario, y saca de las páginas
// de administradores a quien no sea superadministrador
async function mostrarPestanaAdministradores() {
  let superadmin = false;
  try {
    superadmin = await controlador.esSuperadministrador(); // PHP mira el tipo guardado en la sesión al iniciarla
  } catch (error) { // si falla la petición, se trata como no superadministrador (mejor no enseñar que enseñar sin permiso)
    console.error("No se pudo comprobar el tipo de usuario:", error);
  }

  if (!superadmin && "soloSuperadmin" in document.body.dataset) { // página solo para superadministradores
    window.location.replace("./inicio.html"); // replace: así el botón "atrás" no vuelve a esta página
    return;
  }

  const pestana = document.getElementById("pestana-administradores");
  if (!pestana) return; // página sin esa pestaña (por ejemplo el login)
  if (superadmin) {
    pestana.hidden = false; // tipo 's': se enseña
  } else {
    pestana.remove(); // tipo 'a': se quita del menú
  }
}

mostrarPestanaAdministradores();
