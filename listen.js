"use strict";

const cinema = document.querySelector(".film-player");
const film = cinema.querySelector("video");
const previews = [...document.querySelectorAll("#listen audio"), film];

// Use native controls for all media. Only one preview can play at a time.
for (const player of previews) {
  const error = player.closest(".listen-card, .film-player").querySelector(".audio-error");
  player.addEventListener("play", () => {
    for (const other of previews) if (other !== player) other.pause();
    error.hidden = true;
  });
  player.addEventListener("error", () => { error.hidden = false; });
}

// Links still open the MP4 directly without dialog support or JavaScript.
if (typeof cinema.showModal === "function") {
  for (const link of document.querySelectorAll("#film, .film-replay")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      cinema.showModal();
      // Start on the user's gesture. Native controls remain available if playback is blocked.
      film.play().catch(() => {});
    });
  }
  cinema.querySelector(".film-close").addEventListener("click", () => cinema.close());
  cinema.querySelectorAll(".film-links a").forEach(link => {
    link.addEventListener("click", () => cinema.close());
  });
  cinema.addEventListener("click", event => {
    if (event.target !== cinema) return;
    const rect = cinema.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) cinema.close();
  });
  cinema.addEventListener("close", () => {
    film.pause();
    if (film.readyState) film.currentTime = 0;
  });
}
