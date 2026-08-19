import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import { getNearbyFacilities, geocodeLocation } from '../services/googleMapsService.js';

// @desc    Find nearby healthcare facilities and save search history
// @route   GET /api/hospitals/nearby
// @access  Private
const getNearbyHospitals = asyncHandler(async (req, res) => {
  let { lat, lng, radius, keyword, location_text } = req.query;

  console.log(`[HospitalController] Search initiated: location_text="${location_text}", lat=${lat}, lng=${lng}, radius=${radius}`);

  if ((!lat || !lng) && !location_text) {
    res.status(400);
    throw new Error('Latitude and Longitude OR a valid location text are required');
  }

  // Geocode manual location text if coordinates aren't provided
  if ((!lat || !lng) && location_text) {
    console.log(`[HospitalController] Geocoding requested for text: "${location_text}"`);
    let geocodeData;
    try {
      const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location_text)}&key=${process.env.GOOGLE_MAPS_API_KEY}`);
      geocodeData = await response.json();
    } catch (err) {
      console.error(`[HospitalController] Network error during geocoding:`, err);
      res.status(500);
      throw new Error('Network error while connecting to Geocoding API');
    }

    console.log(`[HospitalController] Geocoding API Response Status: ${geocodeData.status}`);
    
    if (geocodeData.status === 'OK' && geocodeData.results.length > 0) {
      lat = geocodeData.results[0].geometry.location.lat;
      lng = geocodeData.results[0].geometry.location.lng;
      console.log(`[HospitalController] Geocoding successful: lat=${lat}, lng=${lng}`);
    } else {
      res.status(400);
      if (geocodeData.status === 'ZERO_RESULTS') {
        throw new Error('Invalid pincode or location. No matching area found.');
      } else if (geocodeData.status === 'REQUEST_DENIED') {
        throw new Error('Google API key missing or invalid configuration.');
      } else {
        throw new Error(`Geocoding failed: ${geocodeData.status}`);
      }
    }
  }

  try {
    const facilities = await getNearbyFacilities(
      parseFloat(lat), 
      parseFloat(lng), 
      radius ? parseInt(radius) : 5000, 
      keyword || ''
    );
    console.log(`[HospitalController] Found ${facilities.length} facilities within 5km.`);


    // Store the search history asynchronously
    if (req.user) {
      prisma.hospitalSearch.create({
        data: {
          user_id: Number(req.user._id),
          latitude: parseFloat(lat),
          longitude: parseFloat(lng),
          search_results_json: facilities
        }
      }).catch(err => console.error("Error saving hospital search history:", err));
    }

    res.json({ facilities });
  } catch (error) {
    console.error(`[HospitalController] Google Maps API Error:`, error);
    res.status(500);
    throw new Error(`Failed to fetch nearby facilities from Google: ${error.message}`);
  }
});

// @desc    Save a hospital for later
// @route   POST /api/hospitals/save
// @access  Private
const saveHospital = asyncHandler(async (req, res) => {
  const { place_id, hospital_name, hospital_data } = req.body;

  if (!place_id || !hospital_name) {
    res.status(400);
    throw new Error('Place ID and Hospital Name are required');
  }

  const existing = await prisma.savedHospital.findFirst({
    where: { user_id: Number(req.user._id), place_id }
  });

  if (existing) {
    res.status(400);
    throw new Error('Hospital already saved');
  }

  const saved = await prisma.savedHospital.create({
    data: {
      user_id: Number(req.user._id),
      place_id,
      hospital_name,
      hospital_data_json: hospital_data || {}
    }
  });

  res.status(201).json({ message: 'Hospital saved successfully', saved });
});

// @desc    Get saved hospitals
// @route   GET /api/hospitals/saved
// @access  Private
const getSavedHospitals = asyncHandler(async (req, res) => {
  const savedHospitals = await prisma.savedHospital.findMany({
    where: { user_id: Number(req.user._id) },
    orderBy: { created_at: 'desc' }
  });

  // Convert BigInt to Number
  const formatted = savedHospitals.map(h => ({
    ...h,
    id: Number(h.id),
    user_id: Number(h.user_id)
  }));

  res.json({ savedHospitals: formatted });
});

export { getNearbyHospitals, saveHospital, getSavedHospitals };
