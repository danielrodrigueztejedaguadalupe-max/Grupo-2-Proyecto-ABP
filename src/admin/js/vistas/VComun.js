// Botones "Traducir": los usan listar_etapas.html y modificar_etapa.html
import { Controlador } from "../controlador.js";

const controlador = new Controlador();

async function traducirCampo(boton) {
  const bloque = boton.closest(".campo-traducible");
  const texto = bloque.querySelector(".texto-es").value.trim();

  if (!texto) {
    alert("Escribe primero el texto en español para poder traducirlo.");
    return;
  }

  boton.disabled = true; // no se cambia el texto para no borrar el icono
  try {
    bloque.querySelector(".texto-en").value = await controlador.traducirAlIngles(texto);
  } catch (error) {
    console.error("No se pudo traducir:", error);
    alert("No se ha podido traducir el texto. Inténtalo más tarde.");
  }
  boton.disabled = false;
}

// Un solo listener para todos los botones del contenedor
export function iniciarTraduccion(contenedor) {
  contenedor.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".boton-traducir");
    if (boton) traducirCampo(boton);
  });
}