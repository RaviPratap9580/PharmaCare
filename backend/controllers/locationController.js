import asyncHandler from 'express-async-handler';
import { geocodeLocation, getNearbyFacilities } from '../services/googleMapsService.js';

// @desc    Get current location logic (mock or rely on frontend IP/geolocation in real app)
// @route   GET /api/location/current
// @access  Public
const getCurrentLocation = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) {
    res.status(400);
    throw new Error('Latitude and Longitude are required');
  }

  // Real app might use an IP fallback if lat/lng missing, but here we expect frontend to pass them.
  res.json({
    lat: parseFloat(lat),
    lng: parseFloat(lng),
    message: 'Location received successfully',
  });
});

// @desc    Geocode a lat/lng to readable address
// @route   GET /api/location/geocode
// @access  Public
const getGeocodedLocation = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    res.status(400);
    throw new Error('Latitude and Longitude are required');
  }

  const address = await geocodeLocation(lat, lng);
  
  if (!address) {
    res.status(404);
    throw new Error('Could not resolve address for the given coordinates');
  }

  res.json({ address });
});

// @desc    Find nearby healthcare facilities
// @route   GET /api/location/nearby
// @access  Public
const getNearby = asyncHandler(async (req, res) => {
  const { lat, lng, type, radius, keyword } = req.query;

  if (!lat || !lng) {
    res.status(400);
    throw new Error('Latitude and Longitude are required');
  }

  const facilities = await getNearbyFacilities(
    lat, 
    lng, 
    type || 'hospital', 
    radius ? parseInt(radius) : 5000, 
    keyword || ''
  );

  res.json({ facilities });
});

export { getCurrentLocation, getGeocodedLocation, getNearby };
