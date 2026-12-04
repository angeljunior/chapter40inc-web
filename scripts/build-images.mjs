// Gera em public/ a imagem de prévia de link (Open Graph) e os ícones do site a partir da arte do jogo.
//
// - public/og/og-1200x630.jpg: loading_bg.jpg (1920x1072) recortado só na altura, centrado,
//   para a proporção 1200:630 e reduzido; o logotipo fica inteiro.
// - public/favicon.ico (16, 32 e 48 px), public/icon-192.png e public/apple-touch-icon.png (180 px),
//   feitos do medalhão "40" (icon_512.png).
//
// Uso: node scripts/build-images.mjs
// Origem: BRANDING_SRC (padrão /mnt/d/Chapter40Inc/assets/branding). Nunca usar branding/source,
// que guarda os masters que não vão para o repositório público.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = process.env.BRANDING_SRC ?? '/mnt/d/Chapter40Inc/assets/branding';
const publicDir = join(root, 'public');

// Cor de fundo do site (ardósia), usada onde o ícone precisa ser opaco
const slate = '#1A1E24';

const ogWidth = 1200;
const ogHeight = 630;

async function buildOgImage() {
  const input = join(source, 'loading_bg.jpg');
  const { width, height } = await sharp(input).metadata();
  // Mantém a largura toda (o logotipo vai quase de ponta a ponta) e corta o excesso de altura pelo centro
  const cropHeight = Math.round((width * ogHeight) / ogWidth);
  const top = Math.round((height - cropHeight) / 2);
  const output = join(publicDir, 'og', 'og-1200x630.jpg');
  await mkdir(join(publicDir, 'og'), { recursive: true });
  await sharp(input)
    .extract({ left: 0, top, width, height: cropHeight })
    .resize(ogWidth, ogHeight)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output);
  return output;
}

// PNG quadrado do medalhão, opaco sobre a ardósia; `withAlpha` mantém o canal alfa (opaco),
// pois o PNG embutido num .ico deve ser RGBA de 32 bits
function iconPng(size, withAlpha = false) {
  const image = sharp(join(source, 'icon_512.png')).resize(size, size).flatten({ background: slate });
  return (withAlpha ? image.ensureAlpha() : image).png({ compressionLevel: 9 }).toBuffer();
}

// Monta um .ico com imagens PNG embutidas (formato aceito pelos navegadores atuais)
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reservado
  header.writeUInt16LE(1, 2); // tipo 1 = ícone
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // largura
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // altura
    entry.writeUInt8(0, 2); // sem paleta
    entry.writeUInt8(0, 3); // reservado
    entry.writeUInt16LE(1, 4); // planos de cor
    entry.writeUInt16LE(32, 6); // bits por pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

async function buildIcons() {
  const icoSizes = [16, 32, 48];
  const icoImages = await Promise.all(icoSizes.map(async (size) => ({ size, data: await iconPng(size, true) })));
  const files = {
    'favicon.ico': buildIco(icoImages),
    'icon-192.png': await iconPng(192),
    'apple-touch-icon.png': await iconPng(180),
  };
  for (const [name, data] of Object.entries(files)) await writeFile(join(publicDir, name), data);
  return Object.keys(files).map((name) => join(publicDir, name));
}

const written = [await buildOgImage(), ...(await buildIcons())];
for (const file of written) console.log(`gerado ${file}`);
