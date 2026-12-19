/* =========================================================
   LEANFOSPACE · main.js
   1. Configuración
   2. Última novedad (directo + botones)
   3. Enlaces externos en pestaña nueva
   4. Daily Click
   5. Iniciar la página
   ========================================================= */


/* ---------- 1. CONFIGURACIÓN ---------- */

const CONFIG = {
  twitch: "Leanfo_",    // tu canal de Twitch
  youtube: "@leanf01",  // tu canal de YouTube

  // Opcionales: si los completás, los botones van directo a ese video / VOD.
  // Si los dejás vacíos, van a la lista de tu canal (lo más nuevo aparece primero).
  ultimoVideoId: "",    // ID de YouTube: lo que va después de "v=" en el link
  ultimoVodId: "",      // número del link twitch.tv/videos/NÚMERO

  proximoStream: "Streams: capaz todos los días a las 18:00 hs (Argentina)"
};


/* ---------- 2. ÚLTIMA NOVEDAD ---------- */

function enlaceUltimoVideo() {
  if (/^[\w-]{11}$/.test(CONFIG.ultimoVideoId)) {
    return "https://www.youtube.com/watch?v=" + CONFIG.ultimoVideoId;
  }
  return "https://www.youtube.com/" + CONFIG.youtube + "/videos";
}

function enlaceUltimoVod() {
  if (/^\d{6,12}$/.test(CONFIG.ultimoVodId)) {
    return "https://www.twitch.tv/videos/" + CONFIG.ultimoVodId;
  }
  return "https://www.twitch.tv/" + CONFIG.twitch + "/videos?filter=archives&sort=time";
}

function iniciarDirecto() {
  const caja = document.querySelector(".directo");
  const titulo = document.getElementById("directo-titulo");
  const detalle = document.getElementById("directo-detalle");
  const botonCanal = document.getElementById("btn-canal");

  if (!caja || !titulo || !detalle) return;

  let resuelto = false;

  function enDirecto() {
    resuelto = true;
    caja.classList.add("es-directo");
  }

  function fueraDeDirecto() {
    resuelto = true;
    caja.classList.remove("es-directo");
    titulo.textContent = "No estoy en directo";
    detalle.textContent = CONFIG.proximoStream;
    if (botonCanal) botonCanal.hidden = true;
  }

  function sinComprobar() {
    if (resuelto) return;
    caja.classList.remove("es-directo");
    titulo.textContent = "No se pudo comprobar el directo";
    detalle.textContent = "Mirá mi canal por si estoy en vivo";
    if (botonCanal) botonCanal.hidden = false;
  }

  // Sin el script de Twitch (bloqueador, sin conexión) o con la página
  // abierta desde un archivo (sin dominio), Twitch no deja cargar el reproductor.
  if (typeof Twitch === "undefined" || !location.hostname) {
    sinComprobar();
    return;
  }

  const embed = new Twitch.Embed("twitch-embed", {
    width: "100%",
    height: "100%",
    channel: CONFIG.twitch,
    parent: [location.hostname],
    layout: "video",
    autoplay: true,
    muted: true
  });

  embed.addEventListener(Twitch.Embed.VIDEO_READY, () => {
    const reproductor = embed.getPlayer();
    reproductor.addEventListener(Twitch.Player.ONLINE, enDirecto);
    reproductor.addEventListener(Twitch.Player.OFFLINE, fueraDeDirecto);
  });

  // Si en 10 segundos Twitch no avisó nada, mostramos el aviso neutro
  setTimeout(sinComprobar, 10000);
}

function iniciarNovedad() {
  const botonVideo = document.getElementById("btn-video");
  const botonVod = document.getElementById("btn-vod");
  const botonCanal = document.getElementById("btn-canal");

  if (botonVideo) botonVideo.href = enlaceUltimoVideo();
  if (botonVod) botonVod.href = enlaceUltimoVod();
  if (botonCanal) botonCanal.href = "https://www.twitch.tv/" + CONFIG.twitch;

  iniciarDirecto();
}


/* ---------- 3. ENLACES EXTERNOS EN PESTAÑA NUEVA ---------- */

function abrirEnlacesEnPestanaNueva() {
  document.querySelectorAll('a[href^="http"]').forEach((enlace) => {
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
  });
}


/* ---------- 4. DAILY CLICK ---------- */

function iniciarDailyClick() {
  const boton = document.getElementById("daily");
  const contador = document.getElementById("cnt");

  if (!boton || !contador) return;

  let clics = 0;

  boton.addEventListener("click", () => {
    clics++;
    contador.textContent = clics;
    boton.textContent = clics > 2 ? "¡BÉÉÉ! 🐑" : "GRACIAS :)";
  });
}


/* ---------- 5. INICIAR LA PÁGINA ---------- */

function iniciarLeanfoSpace() {
  iniciarNovedad();
  abrirEnlacesEnPestanaNueva();  // después de iniciarNovedad, que completa los links
  iniciarDailyClick();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarLeanfoSpace);
} else {
  iniciarLeanfoSpace();
}