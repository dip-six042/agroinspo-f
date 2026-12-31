// Stock photos (credits are in the footer). Each has a small copy (-s) for phones.
const files = import.meta.glob<string>('../photos/*.jpg', { eager: true, query: '?url', import: 'default' });
const url = (n: string) => files[`../photos/${n}.jpg`];

export const ALT = {
  hens: 'Hens eating melon rinds in the sun', trays: 'Fresh eggs stacked in bright coloured trays', eggs: 'A tray of brown eggs', chick: 'A yellow day-old chick held in two hands',
  house: 'A farmer walking through a warm, well-lit chick house', layers: 'Brown laying hens reaching for feed', broilers: 'White broiler chickens behind wire netting',
  feeders: 'Young chickens at a red feeder in a long poultry house', ghana: 'A farmer in Ghana beside a wooden chicken coop', kampala: 'A farmer in Kampala feeding a full house of brown hens',
  uganda: 'A smiling farmer in Uganda holding a brown hen', man: 'A farmer in an orange shirt holding a hen inside the chicken house', nigeria: 'A smiling farmer in a field in Nigeria'
};
export type PhotoName = keyof typeof ALT;
export const POSITION: Partial<Record<PhotoName, string>> = { chick: '50% 22%', uganda: '47% 50%', nigeria: '50% 20%' };
export const src = (n: PhotoName) => ({ src: url(n), srcSet: `${url(`${n}-s`)} 700w, ${url(n)} 1400w` });
/** Used until an article has its own picture. */
export const TOPIC_PHOTO: Record<string, PhotoName> = { 'Getting started': 'chick', Feed: 'feeders', Health: 'house', Housing: 'ghana', Money: 'trays', Selling: 'eggs' };
