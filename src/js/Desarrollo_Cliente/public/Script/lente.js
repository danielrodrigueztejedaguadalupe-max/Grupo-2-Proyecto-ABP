// Elementos del HTML que se necesitan para cambiar los colores y manejar el menú.
const raizColor = document.documentElement;
const dialogoLente = document.querySelector(".dlg-lente");
const botonesLente = document.querySelectorAll(".btn-lente");

// Clave de localStorage y lista de opciones válidas para el selector.
const claveLente = "lente-daltonismo";
const modosLente = ["original", "protanopia", "deuteranopia", "tritanopia"];

// Aplica el modo elegido y guarda la preferencia para la próxima visita.
function aplicarLente(modo) {
  // Si el valor no es uno de los modos conocidos, vuelve al modo original.
  const modoValido = modosLente.includes(modo) ? modo : "original";

  // El CSS usa data-lente para seleccionar la paleta correspondiente.
  // En modo original se quita el atributo y se usan los colores base.
  if (modoValido === "original") raizColor.removeAttribute("data-lente");
  else raizColor.dataset.lente = modoValido;

  // Puede fallar si el navegador bloquea el almacenamiento; en ese caso
  // el cambio de colores sigue funcionando durante esta visita.
  try { localStorage.setItem(claveLente, modoValido); } catch {}
}

// Recupera la preferencia guardada al cargar la página.
let modoGuardado = "original";
try { modoGuardado = localStorage.getItem(claveLente) || "original"; } catch {}
aplicarLente(modoGuardado);

// Al pulsar el icono del ojo, marca el modo activo y abre el diálogo.
botonesLente.forEach((boton) => boton.addEventListener("click", () => {
  const modoActual = raizColor.dataset.lente || "original";
  const opcionActual = dialogoLente.querySelector(`input[name="lente"][value="${modoActual}"]`);
  if (opcionActual) opcionActual.checked = true;
  dialogoLente.showModal();
}));

// El formulario cierra el diálogo. Solo se aplica el cambio si se pulsó
// el botón "Aplicar"; cancelar o cerrar el menú conserva el modo anterior.
dialogoLente.addEventListener("close", () => {
  if (dialogoLente.returnValue !== "aplicar") return;
  const seleccionado = dialogoLente.querySelector('input[name="lente"]:checked');
  if (seleccionado) aplicarLente(seleccionado.value);
});
