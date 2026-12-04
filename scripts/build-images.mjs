// Gera em public/ a imagem de prévia de link (Open Graph) e os ícones do site a partir da arte do jogo.
//
// - public/og/og-1200x630.jpg: loading_bg.jpg (1920x1072) recortado só na altura, centrado,
//   para a proporção 1200:630 e reduzido; o logotipo fica inteiro.
// - public/favicon.ico (16, 32 e 48 px) e public/icon-192.png: o medalhão "40" sem fundo da HUD
//   (src/assets/medallion_40.png, 512x523) centrado num quadrado, sem distorcer, com fundo transparente.
// - public/apple-touch-icon.png (180 px): o mesmo medalhão centrado, com margem de ~8%, sobre fundo
//   ardósia opaco, porque o iOS preenche a transparência de preto.
//
// Uso: node scripts/build-images.mjs
// Origens: BRANDING_SRC (padrão /mnt/d/Chapter40Inc/assets/branding) para a imagem de prévia; os
// ícones saem do medalhão já versionado em src/assets, sem depender do projeto do jogo. Nunca usar
// pastas source/, que guardam os masters que não vão para o repositório público.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = process.env.BRANDING_SRC ?? '/mnt/d/Chapter40Inc/assets/branding';
const publicDir = join(root, 'public');
const medallion = join(root, 'src', 'assets', 'medallion_40.png');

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

const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

// Medalhão encaixado (sem distorcer) num quadrado de `size` px, com o fundo transparente
function medallionSquare(size) {
  return sharp(medallion).resize(size, size, { fit: 'contain', background: transparent }).ensureAlpha();
}

// PNG RGBA de 32 bits com fundo transparente (também o formato do PNG embutido num .ico)
function transparentIconPng(size) {
  return medallionSquare(size).png({ compressionLevel: 9 }).toBuffer();
}

// PNG opaco: medalhão com margem de ~8% de cada lado, achatado sobre a ardósia
async function opaqueIconPng(size, marginRatio = 0.08) {
  const margin = Math.round(size * marginRatio);
  const inner = await medallionSquare(size - 2 * margin).png().toBuffer();
  return sharp(inner)
    .extend({ top: margin, bottom: margin, left: margin, right: margin, background: transparent })
    .flatten({ background: slate })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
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
  const icoImages = await Promise.all(
    icoSizes.map(async (size) => ({ size, data: await transparentIconPng(size) })),
  );
  const files = {
    'favicon.ico': buildIco(icoImages),
    'icon-192.png': await transparentIconPng(192),
    'apple-touch-icon.png': await opaqueIconPng(180),
  };
  for (const [name, data] of Object.entries(files)) await writeFile(join(publicDir, name), data);
  return Object.keys(files).map((name) => join(publicDir, name));
}

const written = [await buildOgImage(), ...(await buildIcons())];
for (const file of written) console.log(`gerado ${file}`);
