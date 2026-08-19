import express from 'express';
import { getCurrentLocation, getGeocodedLocation, getNearby } from '../controllers/locationController.js';

const router = express.Router();

router.route('/current').get(getCurrentLocation);
router.route('/geocode').get(getGeocodedLocation);
router.route('/nearby').get(getNearby);

export default router;
