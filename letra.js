// La letra viene de Google y no puede frenar la página: si tarda o falla, se lee con la letra del teléfono
(() => {
  const hoja = document.createElement("link");
  hoja.rel = "stylesheet"; hoja.href = document.currentScript.dataset.letra;
  document.head.append(hoja);
})();
