import { departments, sampleProducts } from '../shared/catalog.js';
import { closeDatabase, connectDatabase } from './database.js';
import { Category, Product } from './models/catalog.js';

function replacements(items) {
  return items.map(({ id, ...item }, position) => ({
    replaceOne: {
      filter: { _id: id },
      replacement: { ...item, _id: id, position },
      upsert: true,
    },
  }));
}

async function seedCatalog() {
  const categoryIds = new Set(departments.map(({ id }) => id));
  if (sampleProducts.some(({ categoryId }) => !categoryIds.has(categoryId))) {
    console.error('A sample product refers to a missing category.');
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  try {
    await Category.bulkWrite(replacements(departments));
    await Product.deleteMany({
      _id: { $in: ['studio-headphones', 'slim-smart-watch', 'gaming-keyboard', 'mesh-office-chair'] },
    });
    await Product.bulkWrite(replacements(sampleProducts));
    console.log('Sample categories and products are ready.');
  } catch {
    console.error('Catalog seeding failed. Check database write access and sample data.');
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}

await seedCatalog();
