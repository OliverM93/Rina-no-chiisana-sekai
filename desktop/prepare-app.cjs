// Kopiert das fertig gebaute Spiel (`../dist`, vorher `npm run build` im Hauptordner) nach `app/` für die Desktop-App.
const fs = require('node:fs');
const path = require('node:path');

const src = path.join(__dirname, '..', 'dist');
const dest = path.join(__dirname, 'app');
if (!fs.existsSync(path.join(src, 'index.html'))) {
  console.error('Kein fertiges Spiel gefunden. Bitte zuerst im Hauptordner „npm run build“ ausführen.');
  process.exit(1);
}
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log('Spiel nach desktop/app kopiert.');
