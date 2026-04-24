import type { PropertyDef } from '../types';

export const PROPERTIES: PropertyDef[] = [
  { id: 'studio_msk',  name: 'Студия в спальном районе', emoji: '🏠', city: 'Москва',     basePrice: 5_000_000,    baseRent: 1_200,    appreciation: 0.0002, description: 'Скромное начало портфеля.' },
  { id: 'flat_spb',    name: '2-комн. квартира',         emoji: '🏢', city: 'СПб',        basePrice: 12_000_000,   baseRent: 3_000,    appreciation: 0.0002, description: 'Вид на канал, вечная сырость.' },
  { id: 'house_sochi', name: 'Дом у моря',                emoji: '🌴', city: 'Сочи',       basePrice: 35_000_000,   baseRent: 9_000,    appreciation: 0.00025, description: 'Турист платит сам.' },
  { id: 'penthouse',   name: 'Пентхаус',                  emoji: '🏙️', city: 'Москва-Сити',basePrice: 120_000_000,  baseRent: 35_000,   appreciation: 0.0003, description: 'Облака — соседи.' },
  { id: 'office_msk',  name: 'Офисный этаж',              emoji: '🏬', city: 'Москва',     basePrice: 350_000_000,  baseRent: 110_000,  appreciation: 0.00025, description: 'Корпораты платят за квадратный метр.' },
  { id: 'mall',        name: 'Торговый центр',            emoji: '🛍️', city: 'Регион',     basePrice: 1_200_000_000,baseRent: 400_000,  appreciation: 0.0003, description: 'Фуд-корт + аренда.' },
  { id: 'island',      name: 'Частный остров',            emoji: '🏝️', city: 'Карибы',     basePrice: 8_000_000_000,baseRent: 2_500_000,appreciation: 0.0004, description: 'Свой пляж. Свой вертолёт.' },
  { id: 'skyscraper',  name: 'Небоскрёб',                 emoji: '🏗️', city: 'Дубай',      basePrice: 50_000_000_000,baseRent: 16_000_000, appreciation: 0.00045, description: 'На крыше — бассейн.' },
];
