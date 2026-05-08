import axios from 'axios';

// Fetch current ISS location + speed (HTTPS)
export const fetchISSLocation = async () => {
  try {
    const response = await axios.get('https://api.wheretheiss.at/v1/satellites/25544');
    return {
      latitude: response.data.latitude,
      longitude: response.data.longitude,
      timestamp: response.data.timestamp,
      speed: response.data.velocity,
    };
  } catch (error) {
    console.error('Error fetching ISS location:', error);
    throw error;
  }
};

// Fetch astronauts currently in space
export const fetchAstronauts = async () => {
  try {
    const response = await axios.get('https://corsproxy.io/?url=http://api.open-notify.org/astros.json');
    if (response.data.message === 'success') {
      return {
        count: response.data.number,
        people: response.data.people,
      };
    }
    throw new Error('Failed to fetch astronauts');
  } catch (error) {
    console.error('Error fetching astronauts:', error);
    throw error;
  }
};

// Reverse geocode to get city/ocean name using Nominatim API (OpenStreetMap)
export const getLocationName = async (lat, lon) => {
  try {
    const response = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
      params: {
        lat,
        lon,
        format: 'json',
        zoom: 10,
        addressdetails: 1,
      },
      headers: {
        'Accept-Language': 'en',
      }
    });

    if (response.data && response.data.address) {
      const { city, town, village, county, state, country } = response.data.address;
      return city || town || village || county || state || country || 'Unknown Land Area';
    } else if (response.data && response.data.error) {
      // Nominatim returns error when location is over water
      return 'Over Ocean / Sea';
    }
    return 'Unknown Location';
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return 'Unknown Location';
  }
};
