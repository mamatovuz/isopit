/**
 * Products shown in the "Do‘kondagi mahsulotlar" row. Photos are the shop's own
 * Ozon listing images, stored as public/products/<id>-400.webp and -750.webp.
 * To add a product: drop the two WebP files there and add an entry below.
 */
import type { Lang } from './site';

export type ProductCategory = 'protein' | 'creatine' | 'preworkout' | 'vitamins';

export interface Product {
  id: string;
  brand: string;
  name: string;
  /** Pack size; a per-language object when the unit needs translating. */
  size: string | Record<Lang, string>;
  category: ProductCategory;
  /** Product page in the Ozon store */
  ozon: string;
}

const OZON = 'https://www.ozon.uz/product/';

export const products: Product[] = [
  {
    id: 'superior-whey',
    brand: 'Superior 14',
    name: 'Whey Professional',
    size: '1 kg',
    category: 'protein',
    ozon: `${OZON}superior-whey-protein-1000-g-vkus-klubnika-33-portsii-6282595343/`,
  },
  {
    id: 'ml-creatine-pro',
    brand: 'MuscleLabs',
    name: 'Creatine Pro',
    size: '150 g',
    category: 'creatine',
    ozon: `${OZON}kreatin-ml-creatine-pro-150-g-poroshok-vkus-apelsin-klubnika-30-portsiy-6401765907/`,
  },
  {
    id: 'critical-whey',
    brand: 'Applied Nutrition',
    name: 'Critical Whey',
    size: '2 kg',
    category: 'protein',
    ozon: `${OZON}critical-whey-protein-2-kg-syvorotochnyy-protein-dlya-rosta-i-vosstanovleniya-myshts-6410817056/`,
  },
  {
    id: 'levrone-creatine',
    brand: 'Kevin Levrone',
    name: 'Gold Creatine',
    size: '300 g',
    category: 'creatine',
    ozon: `${OZON}kevin-levrone-creatine-monohydrate-300-g-poroshok-6377240510/`,
  },
  {
    id: 'animal-pak',
    brand: 'Universal Nutrition',
    name: 'Animal Pak',
    size: { uz: '44 paket', ru: '44 пакета' },
    category: 'vitamins',
    ozon: `${OZON}universal-nutrition-animal-pak-44-packs-vitaminno-mineralnyy-kompleks-dlya-sportsmenov-6483552856/`,
  },
  {
    id: 'xtend-whey',
    brand: 'Xtend',
    name: 'Whey Protein',
    size: '800 g',
    category: 'protein',
    ozon: `${OZON}xtend-whey-protein-syvorotochnyy-protein-800-g-30-portsiy-6462645500/`,
  },
  {
    id: 'almax-citrulline',
    brand: 'ALLMAX',
    name: 'Citrulline Malate 2:1',
    size: '300 g',
    category: 'preworkout',
    ozon: `${OZON}almax-tsitrullin-malat-2-1-citrulline-malate-6475320917/`,
  },
  {
    id: 'beef-xp',
    brand: 'Applied Nutrition',
    name: 'Beef-XP',
    size: '150 g',
    category: 'protein',
    ozon: `${OZON}govyazhiy-protein-beef-xp-150-g-izolyat-govyazhego-belka-sportivnoe-pitanie-6377007160/`,
  },
  {
    id: 'selecor-creatine',
    brand: 'Selecor',
    name: 'Creatine Monohydrate',
    size: '306 g',
    category: 'creatine',
    ozon: `${OZON}kreatin-monogidrat-selecor-306-g-90-portsiy-poroshok-bez-vkusa-6401491710/`,
  },
  {
    id: 'almax-creatine',
    brand: 'ALLMAX',
    name: 'Creatine',
    size: '100 g',
    category: 'creatine',
    ozon: `${OZON}kreatin-monogidrat-almax-100-g-poroshok-bez-vkusa-6390461611/`,
  },
];

export const productSize = (p: Product, lang: Lang) =>
  typeof p.size === 'string' ? p.size : p.size[lang];
