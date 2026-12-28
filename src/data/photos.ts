// Photos used across the site. Farm photos are from Unsplash (free to use); photographers are listed on the About page.
// "S" files are small copies for phones and thumbnails.
import herder from '../assets/photos/herder.jpg';
import herderS from '../assets/photos/herder-s.jpg';
import laptop from '../assets/photos/laptop.jpg';
import laptopS from '../assets/photos/laptop-s.jpg';
import planting from '../assets/photos/planting.jpg';
import plantingS from '../assets/photos/planting-s.jpg';
import fruitStall from '../assets/photos/fruit-stall.jpg';
import fruitStallS from '../assets/photos/fruit-stall-s.jpg';
import harvester from '../assets/photos/harvester.jpg';
import harvesterS from '../assets/photos/harvester-s.jpg';
import cocoaFarmer from '../assets/photos/cocoa-farmer.jpg';
import cocoaFarmerS from '../assets/photos/cocoa-farmer-s.jpg';
import beans from '../assets/photos/beans-s.jpg';
import cocoaPods from '../assets/photos/cocoa-pods-s.jpg';
import market from '../assets/photos/market-s.jpg';
import cow from '../assets/photos/cow-s.jpg';
import cocoaHarvest from '../assets/photos/cocoa-harvest-s.jpg';
import grain from '../assets/photos/grain-s.jpg';
import garlic from '../assets/photos/garlic-s.jpg';
import strawHat from '../assets/photos/straw-hat-s.jpg';
import greenhouse from '../assets/photos/greenhouse.jpg';
import greenhouseS from '../assets/photos/greenhouse-s.jpg';
import fieldFarmer from '../assets/photos/field-farmer.jpg';
import fieldFarmerS from '../assets/photos/field-farmer-s.jpg';
import agronomist from '../assets/photos/agronomist.jpg';
import agronomistS from '../assets/photos/agronomist-s.jpg';

export interface Photo { src: string; small: string; alt: string; position: string }

export const SLIDES: (Photo & { title: string; text: string })[] = [
  { src: herder, small: herderS, position: '70% 8%', alt: 'Woman standing with a herd of white cattle', title: 'Better farming starts with the right people', text: 'Ask experts, hire workers, find jobs and meet suppliers. All in one place.' },
  { src: laptop, small: laptopS, position: '60% 12%', alt: 'Woman using a laptop in a crop field', title: 'Ask an expert before you lose a crop', text: 'Book a video or audio call. You see the price first.' },
  { src: planting, small: plantingS, position: '62% 60%', alt: 'Workers planting along rows of dark soil', title: 'Find good workers, or find good work', text: 'Farms post jobs every season. Applying is always free.' },
  { src: fruitStall, small: fruitStallS, position: '60% 50%', alt: 'Fruit stall stacked with watermelons and mangoes', title: 'Meet the suppliers behind good farms', text: 'Seed, feed, tools and services, from people you can check.' },
  { src: harvester, small: harvesterS, position: '30% 50%', alt: 'Combine harvester cutting maize', title: 'See what is new in farming', text: 'Join live talks and watch them again when you have time.' },
  { src: cocoaFarmer, small: cocoaFarmerS, position: '50% 22%', alt: 'Smiling farmer holding cocoa pods', title: 'Share what works on your farm', text: 'Ask a question, post a photo and learn from other farmers.' }
];

/** `wide` pictures are landscape, the others nearly square. */
export const FARM_LIFE: { src: string; alt: string; caption: string; position: string; wide: boolean }[] = [
  { src: beans, alt: 'Farmer checking bean plants', caption: 'Checking the beans', position: '40% 50%', wide: true },
  { src: cocoaPods, alt: 'Hands holding four cocoa pods', caption: 'Cocoa, ready to open', position: '50% 50%', wide: false },
  { src: market, alt: 'Busy open-air market with umbrellas', caption: 'Market day', position: '50% 60%', wide: true },
  { src: cow, alt: 'Brown cow with long horns', caption: 'Cattle with great horns', position: '70% 40%', wide: false },
  { src: cocoaHarvest, alt: 'Farmer sitting with a basket of cocoa pods', caption: 'A good cocoa harvest', position: '60% 50%', wide: true },
  { src: grain, alt: 'Grain falling through two hands', caption: 'Clean grain', position: '60% 40%', wide: false },
  { src: garlic, alt: 'Woman sorting garlic at a market', caption: 'Sorting garlic', position: '50% 50%', wide: true },
  { src: strawHat, alt: 'Man in a straw hat in a dry field', caption: 'Sun hat weather', position: '50% 40%', wide: false }
];

export const GREENHOUSE: Photo = { src: greenhouse, small: greenhouseS, position: '50% 30%', alt: 'Agronomist checking plants in a greenhouse' };
export const FIELD_FARMER: Photo = { src: fieldFarmer, small: fieldFarmerS, position: '52% 45%', alt: '' };
export const AGRONOMIST: Photo = { src: agronomist, small: agronomistS, position: '60% 32%', alt: '' };

export const PHOTO_CREDITS = [
  'Ali Mkumbwa', 'Alexandr Kornienko', 'BLOG REGION', 'Fatima Yusuf', 'Hannah Shedrow', 'Jean Carlos Taravine Smith', 'Land O’Lakes, Inc.',
  'Lilishia Gounder', 'Musa Ajit', 'Richard Nyoni', 'Tobias Nii Kwatei Quartey', 'Wietse Jongsma'
];
