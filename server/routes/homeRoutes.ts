import express from 'express';
import { getHomeData } from '../controllers/homeController';
import { sendContactEmail } from '../controllers/contactController';
import { validate } from '../middleware/validate';
import { ContactSchema } from '@vendora/shared';

const router = express.Router();

router.get('/', getHomeData);
router.post('/api/contact', validate(ContactSchema), sendContactEmail);

export default router;
