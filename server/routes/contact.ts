import express from 'express';
import { ContactSchema } from '@vendora/shared';
import { validate } from '../middleware/validate';
import { sendContactEmail } from '../controllers/contactController';

const router = express.Router();

router.post('/', validate(ContactSchema), sendContactEmail);

export default router;
