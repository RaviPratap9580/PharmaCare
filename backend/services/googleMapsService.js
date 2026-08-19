import axios from 'axios';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const BASE_URL = 'https://maps.googleapis.com/maps/api';

/**
 * Reverse geocodes coordinates to a human-readable address.
 */
export const geocodeLocation = async (lat, lng) => {
  try {
    const response = await axios.get(`${BASE_URL}/geocode/json`, {
      params: {
        latlng: `${lat},${lng}`,
        key: GOOGLE_MAPS_API_KEY,
      }
    });

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      return response.data.results[0].formatted_address;
    }
    return null;
  } catch (error) {
    console.error('Error in Geocoding:', error.message);
    throw new Error('Failed to resolve location address');
  }
};

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

/**
 * Searches for nearby facilities (hospitals, doctors, pharmacies)
 */
export const getNearbyFacilities = async (lat, lng, radius = 5000, keyword = '') => {
  try {
    const typesToSearch = ['hospital', 'doctor', 'pharmacy', 'health'];
    
    // Fetch all types concurrently
    const requests = typesToSearch.map(type => {
      const params = {
        location: `${lat},${lng}`,
        radius: radius,
        type: type,
        key: GOOGLE_MAPS_API_KEY,
      };
      if (keyword) params.keyword = keyword;
      
      return axios.get(`${BASE_URL}/place/nearbysearch/json`, { params }).catch(err => {
        console.error(`Google Places API Error for type ${type}:`, err.message);
        return { data: { results: [] } }; // Fallback for single failed type
      });
    });

    const responses = await Promise.all(requests);
    
    const uniquePlaces = new Map();
    const maxDistanceKm = radius / 1000;

    const allowedTypes = [
      "hospital", "doctor", "pharmacy", "health", "clinic",
      "medical_center", "dentist", "physiotherapist", "diagnostic_center"
    ];

    const forbiddenTypes = [
      "school", "college", "university", "bank", "atm", "travel_agency",
      "restaurant", "cafe", "hotel", "gym", "shopping_mall", "electronics_store",
      "security", "insurance", "dairy", "grocery", "club", "salon", "spa", "park",
      "car_repair", "real_estate", "office", "government", "tourism"
    ];

    responses.forEach((response, index) => {
      const typeQuery = typesToSearch[index];
      if (response.data && (response.data.status === 'OK' || response.data.status === 'ZERO_RESULTS')) {
        response.data.results.forEach(place => {
          if (!place.types || place.types.length === 0) return;

          // STRICT FILTERING
          const hasForbidden = place.types.some(t => forbiddenTypes.includes(t));
          if (hasForbidden) return;

          const hasAllowed = place.types.some(t => allowedTypes.includes(t));
          if (!hasAllowed) return;

          if (!uniquePlaces.has(place.place_id)) {
            const placeLat = place.geometry.location.lat;
            const placeLng = place.geometry.location.lng;
            const distanceKm = getDistanceFromLatLonInKm(lat, lng, placeLat, placeLng);
            
            if (distanceKm <= maxDistanceKm) {
              // Normalize category
              let primaryCat = 'hospital';
              if (place.types.includes('pharmacy')) primaryCat = 'pharmacy';
              else if (place.types.includes('doctor') || place.types.includes('dentist') || place.types.includes('physiotherapist')) primaryCat = 'doctor';
              else if (place.types.includes('clinic') || place.types.includes('medical_center')) primaryCat = 'clinic';
              else if (place.types.includes('hospital')) primaryCat = 'hospital';

              uniquePlaces.set(place.place_id, {
                id: place.place_id,
                name: place.name,
                address: place.vicinity,
                rating: place.rating || 0,
                numReviews: place.user_ratings_total || 0,
                lat: placeLat,
                lng: placeLng,
                distance: parseFloat(distanceKm.toFixed(2)),
                distanceUnit: 'km',
                openNow: place.opening_hours ? place.opening_hours.open_now : null,
                photoReference: place.photos && place.photos.length > 0 ? place.photos[0].photo_reference : null,
                types: place.types || [],
                primaryType: primaryCat
              });
            }
          }
        });
      }
    });

    // Convert map to array and sort by distance ascending
    const sortedFacilities = Array.from(uniquePlaces.values()).sort((a, b) => a.distance - b.distance);
    return sortedFacilities;

  } catch (error) {
    console.error('Error in getNearbyFacilities:', error.message);
    throw new Error('Failed to fetch nearby facilities');
  }
};
