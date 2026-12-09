(function () {
  const URL_API = 'https://spotify-now-playing.unglitchonline.workers.dev';
  const art = document.getElementById('album-art');
  const label = document.getElementById('spotify-label');
  const title = document.getElementById('track-title');
  const artist = document.getElementById('track-artist');

  function render({ titulo, artista = '', imagen, sonando = false }) {
    label.hidden = !sonando;
    title.textContent = titulo;
    title.title = titulo; // nombre completo al pasar el cursor
    artist.textContent = artista;

    if (imagen) {
      art.src = imagen;
      art.hidden = false;
    } else {
      art.removeAttribute('src');
      art.hidden = true;
    }
  }

  async function update() {
    try {
      const res = await fetch(URL_API, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();

      if (data.isPlaying) {
        render({
          titulo: data.title || '',
          artista: data.artist || '',
          imagen: data.albumImage,
          sonando: true
        });
      } else {
        render({ titulo: 'no estoy escuchando nada', artista: 'spotify' });
      }
    } catch (e) {
      console.error('Spotify widget error:', e);
      render({ titulo: 'spotify no disponible' });
    }
  }

  update();
  setInterval(update, 30000);
})();
// movimiento: rebota por la pantalla
(function () {
  const box = document.getElementById('spotify-widget');
  let x = 0, y = 0;
  let vx = 60, vy = 45; // velocidad en px por segundo
  let pausado = false;
  let antes = null;

  box.addEventListener('pointerenter', () => (pausado = true));
  box.addEventListener('pointerleave', () => (pausado = false));

  function mover(ahora) {
    const dt = antes === null ? 0 : Math.min((ahora - antes) / 1000, 0.05);
    antes = ahora;

    if (!pausado) {
      const maxX = Math.max(0, document.documentElement.clientWidth - box.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - box.offsetHeight);

      x += vx * dt;
      y += vy * dt;

      if (x <= 0) vx = Math.abs(vx);
      if (x >= maxX) vx = -Math.abs(vx);
      if (y <= 0) vy = Math.abs(vy);
      if (y >= maxY) vy = -Math.abs(vy);

      x = Math.min(Math.max(x, 0), maxX);
      y = Math.min(Math.max(y, 0), maxY);

      box.style.transform = `translate(${x}px, ${y}px)`;
    }

    requestAnimationFrame(mover);
  }

  requestAnimationFrame(mover);
})();