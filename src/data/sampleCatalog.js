export const departments = [
  { id: 'c1', name: 'Electronics', description: 'Audio and everyday tech' },
  { id: 'c2', name: 'Wearables', description: 'Tech you can take anywhere' },
  { id: 'c3', name: 'Gaming', description: 'Gear for your next session' },
  { id: 'c4', name: 'Furniture', description: 'A more comfortable workspace' },
];

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(cents) {
  return currency.format(cents / 100);
}

export const products = [
  {
    id: 'studio-headphones',
    name: 'Studio Wireless Headphones',
    categoryId: 'c1',
    price: 34999,
    previousPrice: 39999,
    image: 'studio-headphones.jpg',
    description: 'Over-ear wireless headphones with a padded headband and a fold-flat design for everyday listening.',
  },
  {
    id: 'slim-smart-watch',
    name: 'Slim Smart Watch',
    categoryId: 'c2',
    price: 29950,
    image: 'slim-smart-watch.jpg',
    description: 'A slim watch with a woven band and an easy-to-read display for activity and notifications.',
  },
  {
    id: 'gaming-keyboard',
    name: 'Mechanical Gaming Keyboard',
    categoryId: 'c3',
    price: 12900,
    previousPrice: 14900,
    image: 'gaming-keyboard.jpg',
    description: 'A compact mechanical keyboard with backlighting and a dedicated arrow cluster.',
  },
  {
    id: 'mesh-office-chair',
    name: 'Mesh Office Chair',
    categoryId: 'c4',
    price: 19999,
    image: 'mesh-office-chair.jpg',
    description: 'An adjustable office chair with a breathable mesh back and a supportive seat for desk work.',
  },
].map((product) => ({
  ...product,
  category: departments.find((department) => department.id === product.categoryId).name,
  imageUrl: `${import.meta.env.BASE_URL}images/${product.image}`,
}));
