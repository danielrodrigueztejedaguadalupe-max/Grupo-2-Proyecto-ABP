// función común de los modelos: es la única que habla con index.php
// controlador (nombre de la clase PHP), accion (método de esa clase), datos (cuerpo POST opcional), parametros (extras para la URL, ej: { idEtapa: 2 })
export async function pedirAPhp(controlador, accion, datos, parametros = {}) {
    const opciones = datos // si se pasan datos la petición es POST con JSON; si no, es un GET
        ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) } // convierte los datos a texto JSON
        : {}; // sin opciones fetch hace un GET
    const consulta = new URLSearchParams({ accion, controlador, ...parametros }); // monta "accion=..&controlador=..&idEtapa=.." escapando los valores
    const respuesta = await fetch(`./php/index.php?${consulta}`, opciones); // lanza la petición y espera la respuesta
    if (respuesta.status === 401) { // 401 = index.php dice que no hay sesión iniciada (ha caducado o se ha entrado sin login)
        window.location.href = "./index.html"; // lleva a la pantalla de inicio de sesión
        throw new Error("Sesión no iniciada"); // corta la función para que la vista no siga con datos que no tiene
    }
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`); // si el servidor responde con error, lo lanza
    return respuesta.json(); // convierte el texto JSON de la respuesta en un objeto
}
