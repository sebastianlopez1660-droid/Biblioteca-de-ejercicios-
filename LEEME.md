# Respaldo: programa de videos 3D y Reels cortos (29 dic 2026)

Rama independiente. No la usa la biblioteca: los videos completos siguen en la rama `videos-3d`.

- `motor-videos-3d/`: programa que genera los videos 3D, con las correcciones del 28 de diciembre y el maniquí (`body.json`).
  Uso: `npm install three@0.160 playwright`, luego `node render.js video CODIGO salida.mp4 2`. Requiere Google Chrome en
  `/usr/bin/google-chrome` y ffmpeg. Imágenes sueltas: `node render.js still CODIGO carpeta 1,2.5,4`.
- `programa-reels/`: arma los Reels verticales. `mk5.py` es la última versión corta (inicio 2,0 s, duración 8,6 s);
  las versiones cortas de búlgara y puente con banda salen de `mk4.py` y `mk4b.py`.
  Necesita los videos en `../src/CODIGO.mp4` y la música en `../mus/`.
- `reels-cortos/`: los 10 Reels cortos del 29 de diciembre, con música.

No incluye las pistas de música sueltas (Gym-1-Trap, Gym-2-Rap, Gym-3-Phonk).
