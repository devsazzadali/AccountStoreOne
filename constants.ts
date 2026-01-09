import { Product, ProductType, DeliveryMethod } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Valorant Ascendant Account (NA)',
    description: 'Full access, email changeable, 5 skins included.',
    price: 49.99,
    image: 'https://picsum.photos/seed/valorant/400/300',
    category: 'Valorant',
    type: ProductType.ACCOUNT,
    deliveryMethod: DeliveryMethod.INSTANT,
    stock: 5,
    featured: true
  },
  {
    id: '2',
    title: 'WoW Dragonflight Gold (100k)',
    description: 'Hand-farmed gold on Illidan-Horde.',
    price: 15.00,
    image: 'https://picsum.photos/seed/wow/400/300',
    category: 'World of Warcraft',
    type: ProductType.CURRENCY,
    deliveryMethod: DeliveryMethod.MANUAL,
    stock: 100
  },
  {
    id: '3',
    title: 'Netflix Premium (1 Month)',
    description: '4K UHD private profile. 30 days warranty.',
    price: 4.50,
    image: 'https://picsum.photos/seed/netflix/400/300',
    category: 'Streaming',
    type: ProductType.SUBSCRIPTION,
    deliveryMethod: DeliveryMethod.INSTANT,
    stock: 50,
    subscriptionDurationDays: 30
  },
  {
    id: '4',
    title: 'Elden Ring - Steam Key (Global)',
    description: 'Global activation key for Steam.',
    price: 39.99,
    image: 'https://picsum.photos/seed/elden/400/300',
    category: 'Steam',
    type: ProductType.KEY,
    deliveryMethod: DeliveryMethod.INSTANT,
    stock: 20,
    featured: true
  },
  {
    id: '5',
    title: 'League of Legends Boosting (Iron to Gold)',
    description: 'Duo queue boosting service. Fast delivery.',
    price: 60.00,
    image: 'https://picsum.photos/seed/lol/400/300',
    category: 'League of Legends',
    type: ProductType.BOOSTING,
    deliveryMethod: DeliveryMethod.SERVICE,
    stock: 99
  }
];

export const CATEGORIES = [
  'All', 'Valorant', 'World of Warcraft', 'League of Legends', 'Steam', 'Streaming', 'Fortnite'
];

export const DEMO_ADMIN_USER = {
  id: 'admin-1',
  email: 'org.sajjadali@gmail.com',
  name: 'Sazzad Ali',
  role: 'admin',
  balance: 0
};

export const DEMO_CUSTOMER_USER = {
  id: 'user-1',
  email: 'customer@gmail.com',
  name: 'John Gamer',
  role: 'user',
  balance: 50.00
};