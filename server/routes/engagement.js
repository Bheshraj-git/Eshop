import { Router } from 'express';
import { submitContact, subscribeNewsletter } from '../controllers/engagement.js';

const router = Router();

router.post('/contact', submitContact);
router.post('/subscriptions', subscribeNewsletter);

export default router;
