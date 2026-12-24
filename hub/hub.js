import { TIENDA } from "./config.js";
import { tiendaAbierta } from "./comun.js";

if (tiendaAbierta()) {
  const a = document.createElement("a");
  a.className = "puerta p-tienda";
  a.href = TIENDA.url;
  a.innerHTML = `<div><h2>Tienda</h2><p>Productos listos para comprar. El pago se hace en Shopify.</p><p class="ir">Entrar a la tienda</p></div>`;
  document.getElementById("puertas").append(a);
}
