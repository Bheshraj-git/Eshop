const defaultDescription = 'Premium build quality combined with cutting-edge technology. This product guarantees an excellent experience for your daily needs. Designed to last and perform under any condition.';

export const departments = [
  {
    id: 'c1',
    name: 'Electronics',
    description: 'Audio and everyday tech',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&q=80',
  },
  {
    id: 'c2',
    name: 'Wearables',
    description: 'Tech you can take anywhere',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&q=80',
  },
  {
    id: 'c3',
    name: 'Gaming',
    description: 'Gear for your next session',
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500&q=80',
  },
  {
    id: 'c4',
    name: 'Furniture',
    description: 'A more comfortable workspace',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80',
  },
];

export const sampleProducts = [
  {
    id: 'p1',
    name: 'Premium Wireless Headphones Pro',
    categoryId: 'c1',
    price: 34999,
    previousPrice: 39999,
    rating: 4.8,
    reviewCount: 124,
    stock: 45,
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=80',
    description: defaultDescription,
  },
  {
    id: 'p2',
    name: 'Ultra Slim Smart Watch Series 8',
    categoryId: 'c2',
    price: 29950,
    rating: 4.5,
    reviewCount: 89,
    stock: 12,
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&q=80',
    description: defaultDescription,
  },
  {
    id: 'p3',
    name: 'Mechanical Gaming Keyboard RGB',
    categoryId: 'c3',
    price: 12900,
    previousPrice: 15900,
    rating: 4.9,
    reviewCount: 312,
    stock: 8,
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80',
    description: defaultDescription,
  },
  {
    id: 'p4',
    name: 'Ergonomic Office Chair Mesh',
    categoryId: 'c4',
    price: 19999,
    previousPrice: 24999,
    rating: 4.2,
    reviewCount: 56,
    stock: 30,
    image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=500&q=80',
    description: defaultDescription,
  },
];
