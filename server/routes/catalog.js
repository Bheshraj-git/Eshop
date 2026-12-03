import { Router } from 'express';
import { getProduct, listCategories, listProducts } from '../controllers/catalog.js';

const catalogRouter = Router();

catalogRouter.get('/categories', listCategories);
catalogRouter.get('/products', listProducts);
catalogRouter.get('/products/:id', getProduct);

export default catalogRouter;
