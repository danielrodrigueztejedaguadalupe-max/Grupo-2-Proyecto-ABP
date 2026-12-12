// Botones "Traducir": los usan listar_etapas.html y modificar_etapa.html
import { Controlador } from "../controlador.js";

const controlador = new Controlador();

async function traducirCampo(boton) {
  const etapa = boton.closest(".etapa");
  const bloque = etapa?.querySelector(".campo-traducible");

  if (!bloque) {
    console.warn("No se encontró .campo-traducible para este botón");
    return;
  }

  const texto = bloque.querySelector(".texto-es").value.trim();

  if (!texto) {
    alert("Escribe primero el texto en español para poder traducirlo.");
    return;
  }

  boton.disabled = true;
  try {
    bloque.querySelector(".texto-en").value = await controlador.traducirAlIngles(texto);
  } catch (error) {
    console.error("No se pudo traducir:", error);
    alert("No se ha podido traducir el texto. Inténtalo más tarde.");
  } finally {
    boton.disabled = false;
  }
}

// Un solo listener para todos los botones del contenedor
export function iniciarTraduccion(contenedor) {
  contenedor.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".boton-traducir");
    if (boton) traducirCampo(boton);
  });
}