// Gera os assets PNG do app a partir do logotipo do autor (assets/logo.png.b64).
// O logotipo fica versionado em base64 porque o canal de publicação do repo
// só transporta arquivos de texto; os PNGs são gerados no postinstall,
// antes do prebuild, para o ícone real entrar no APK/web em vez do placeholder.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const b64 = fs.readFileSync(path.join(root, 'assets', 'logo.png.b64'), 'utf8');
const png = Buffer.from(b64.replace(/\s+/g, ''), 'base64');
if (png.length < 8 || png[0] !== 0x89 || png[1] !== 0x50) {
  throw new Error('assets/logo.png.b64 não decodifica para um PNG válido');
}
fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
for (const name of ['icon.png', 'adaptive-icon.png', 'splash-icon.png', 'favicon.png']) {
  fs.writeFileSync(path.join(root, 'assets', name), png);
}
console.log('assets do logotipo gerados:', png.length, 'bytes');
