
/* =========================================================
   LEANFOSPACE · main.js
   1. Configuración
   2. Última novedad (directo + último video)
   3. Enlaces externos en pestaña nueva
   4. Daily Click
   5. Iniciar la página
   ========================================================= */


/* ---------- 1. CONFIGURACIÓN ---------- */

const CONFIG = {
  twitch: "Leanfo_",

  youtubeHandle: "@leanf01",
  youtubeApiKey: "PEGÁ_TU_NUEVA_API_KEY",

  proximoStream: "Streams: capaz todos los días a las 18:00 hs (Argentina)"
};


/* ---------- 2. ÚLTIMA NOVEDAD ---------- */

// Busca automáticamente el último video de YouTube.
async function obtenerUltimoVideo() {
  const apiKey = CONFIG.youtubeApiKey;
  const handle = CONFIG.youtubeHandle;

  if (!apiKey || apiKey === "PEGÁ_TU_NUEVA_API_KEY") {
    throw new Error("Falta configurar la API Key de YouTube.");
  }

  // Primero obtenemos la playlist de videos subidos del canal.
  const canalURL = new URL(
    "https://www.googleapis.com/youtube/v3/channels"
  );

  canalURL.search = new URLSearchParams({
    part: "contentDetails",
    forHandle: handle,
    key: apiKey
  });

  const respuestaCanal = await fetch(canalURL);

  if (!respuestaCanal.ok) {
    throw new Error("No se pudo consultar el canal de YouTube.");
  }

  const datosCanal = await respuestaCanal.json();
  const canal = datosCanal.items?.[0];

  if (!canal) {
    throw new Error("No se encontró el canal de YouTube.");
  }

  const playlistId = canal.contentDetails.relatedPlaylists.uploads;

  // Después buscamos el video más reciente de esa playlist.
  const videosURL = new URL(
    "https://www.googleapis.com/youtube/v3/playlistItems"
  );

  videosURL.search = new URLSearchParams({
    part: "snippet",
    playlistId: playlistId,
    maxResults: "1",
    key: apiKey
  });

  const respuestaVideos = await fetch(videosURL);

  if (!respuestaVideos.ok) {
    throw new Error("No se pudo consultar el último video.");
  }

  const datosVideos = await respuestaVideos.json();
  const video = datosVideos.items?.[0];

  if (!video) {
    throw new Error("No hay videos disponibles en el canal.");
  }

  const videoId = video.snippet.resourceId.videoId;

  return {
    id: videoId,
    titulo: video.snippet.title,
    enlace: "https://www.youtube.com/watch?v=" + videoId
  };
}


// Actualiza el botón con el último video encontrado.
async function actualizarUltimoVideo() {
  const botonVideo = document.getElementById("btn-video");

  if (!botonVideo) return;

  // Si falla la consulta, al menos lleva al canal.
  botonVideo.href =
    "https://www.youtube.com/" + CONFIG.youtubeHandle + "/videos";

  try {
    const video = await obtenerUltimoVideo();

    botonVideo.href = video.enlace;
    botonVideo.title = video.titulo;

    console.log("Último video actualizado:", video.titulo);

  } catch (error) {
    console.error("Error al actualizar YouTube:", error);
  }
}


// Reproductor y estado de Twitch.
function iniciarDirecto() {
  const caja = document.querySelector(".directo");
  const titulo = document.getElementById("directo-titulo");
  const detalle = document.getElementById("directo-detalle");

  if (!caja || !titulo || !detalle) return;

  const mostrarOnline = () => {
    caja.classList.add("es-directo");
    titulo.textContent = "¡ESTOY EN DIRECTO!";
    detalle.textContent = "¡Pasá a saludar a la manada!";
  };

  const mostrarOffline = () => {
    caja.classList.remove("es-directo");
    titulo.textContent = "No estoy en directo";
    detalle.textContent =
      "Puede que prenda a las 18:00 o 19:00 hs (ARG).";
  };

  if (typeof Twitch === "undefined") {
    titulo.textContent = "No se pudo conectar con Twitch";
    detalle.textContent = "Podés entrar a mi canal igualmente.";
    return;
  }

  const player = new Twitch.Player("twitch-embed", {
    width: "100%",
    height: "100%",
    channel: CONFIG.twitch,
    parent: [location.hostname],
    autoplay: true,
    muted: true
  });

  player.addEventListener(Twitch.Player.ONLINE, mostrarOnline);
  player.addEventListener(Twitch.Player.OFFLINE, mostrarOffline);
  player.addEventListener(Twitch.Player.ENDED, mostrarOffline);
}


// Inicializa los botones de la sección.
function iniciarNovedad() {
  const botonCanal = document.getElementById("btn-canal");

  if (botonCanal) {
    botonCanal.href =
      "https://www.twitch.tv/" + CONFIG.twitch;
  }

  actualizarUltimoVideo();
  iniciarDirecto();
}


/* ---------- 3. ENLACES EXTERNOS ---------- */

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
  const sonido = document.getElementById("beeh-sound");

  if (!boton || !contador) return;

  let clics = 0;

  boton.addEventListener("click", () => {
    clics++;

    contador.textContent = clics;

    boton.textContent = clics > 2
      ? "¡BÉÉÉ! 🐑"
      : "GRACIAS :)";

    if (sonido) {
      sonido.pause();
      sonido.currentTime = 0;

      sonido.play().catch((error) => {
        console.warn("No se pudo reproducir el balido:", error);
      });
    }
  });
}


/* ---------- 5. INICIAR LA PÁGINA ---------- */

function iniciarLeanfoSpace() {
  iniciarNovedad();
  abrirEnlacesEnPestanaNueva();
  iniciarDailyClick();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarLeanfoSpace);
} else {
  iniciarLeanfoSpace();
}
