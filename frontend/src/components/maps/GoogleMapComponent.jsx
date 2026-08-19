import React, { useState, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '0.75rem'
};

export default function GoogleMapComponent({ center, markers = [] }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  const [map, setMap] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  if (!isLoaded) return <div className="w-full h-[400px] bg-gray-100 dark:bg-gray-800 animate-pulse rounded-xl flex items-center justify-center">Loading Maps...</div>;

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={12}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{
        mapTypeControl: false,
        streetViewControl: false,
      }}
    >
      {/* Current Location Marker */}
      <Marker 
        position={center} 
        icon={{
          url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
        }}
      />

      {/* Facility/Doctor Markers */}
      {markers.map((marker, index) => (
        <Marker
          key={marker.id || index}
          position={{ lat: marker.lat, lng: marker.lng }}
          onClick={() => setSelectedMarker(marker)}
        />
      ))}

      {selectedMarker && (
        <InfoWindow
          position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
          onCloseClick={() => setSelectedMarker(null)}
        >
          <div className="p-2 max-w-[200px] text-gray-900">
            <h3 className="font-bold text-sm mb-1">{selectedMarker.name}</h3>
            <p className="text-xs text-gray-600 mb-1">{selectedMarker.address}</p>
            {selectedMarker.rating && (
              <p className="text-xs font-medium text-yellow-600">★ {selectedMarker.rating} ({selectedMarker.numReviews})</p>
            )}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
