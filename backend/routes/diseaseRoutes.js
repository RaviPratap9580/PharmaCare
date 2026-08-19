import express from 'express';
import { predictDisease } from '../controllers/diseaseController.js';
import validate from '../middleware/validate.js';
import { diseasePredictSchema } from '../validators/schemas.js';

const router = express.Router();

router.use((req, res, next) => {
  console.log('[DiseaseRoute] incoming request', req.method, req.originalUrl, {
    body: req.body,
  });
  next();
});

router.route('/predict').post(validate(diseasePredictSchema), predictDisease);

export default router;
