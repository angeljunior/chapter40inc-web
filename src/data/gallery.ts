import type { ImageMetadata } from 'astro';
import type { Locale } from '../i18n/config';
import bootSplash from '../assets/gallery/boot_splash.png';
import loadingBg from '../assets/gallery/loading_bg.jpg';
import menuBg from '../assets/gallery/menu_bg.jpg';

// Imagens da galeria, na ordem de exibição. Para acrescentar uma imagem: copiar o arquivo para
// src/assets/gallery/, importá-lo aqui e incluir uma entrada com o texto alternativo de cada idioma.
// Só imagens sem HUD do jogo.
export interface GalleryItem {
  image: ImageMetadata;
  alt: Record<Locale, string>;
}

export const gallery: GalleryItem[] = [
  {
    image: menuBg,
    alt: {
      'pt-br':
        'Paisagem urbana ao anoitecer, com arranha-céus iluminados, chaminés fumegando e um pátio ferroviário, sob um mapa-múndi e um gráfico de bolsa traçados em linhas douradas no céu.',
      en: 'Cityscape at dusk, with lit skyscrapers, smoking chimneys and a rail yard, under a world map and a stock chart drawn in golden lines across the sky.',
    },
  },
  {
    image: loadingBg,
    alt: {
      'pt-br':
        'Arte do logotipo: Chapter 40 Inc. em letras de latão sobre um mapa-múndi e uma cidade industrial à noite, com chaminés, trilhos e arranha-céus.',
      en: 'Logo art: Chapter 40 Inc. in brass lettering over a world map and an industrial city at night, with smokestacks, rail yards and skyscrapers.',
    },
  },
  {
    image: bootSplash,
    alt: {
      'pt-br':
        'Tela de abertura do jogo: o logotipo Chapter 40 Inc. em metal envelhecido, com rebites e filetes, diante da cidade industrial e do mapa-múndi.',
      en: 'Game opening screen: the Chapter 40 Inc. logo in aged metal, with rivets and trim, in front of the industrial city and the world map.',
    },
  },
];
