import { CitySearchRadiusResult, GeocodedLocation, Hotspot, HotspotWithDistance } from '../types';
import { calculateHaversineDistance } from './emergencyContactService';

// Fallback Database of 100+ Major Indian Cities, Districts, and Towns for zero-latency instant search
export const INDIAN_CITIES_DATABASE: GeocodedLocation[] = [
  { id: 'loc-101', displayName: 'Davangere, Karnataka, India', name: 'Davangere', city: 'Davangere', district: 'Davangere', state: 'Karnataka', country: 'India', latitude: 14.4644, longitude: 75.9218, type: 'city' },
  { id: 'loc-102', displayName: 'Bengaluru, Karnataka, India', name: 'Bengaluru', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, type: 'city' },
  { id: 'loc-103', displayName: 'Mysuru, Karnataka, India', name: 'Mysuru', city: 'Mysuru', district: 'Mysuru', state: 'Karnataka', country: 'India', latitude: 12.2958, longitude: 76.6394, type: 'city' },
  { id: 'loc-104', displayName: 'Hubballi-Dharwad, Karnataka, India', name: 'Hubballi', city: 'Hubballi', district: 'Dharwad', state: 'Karnataka', country: 'India', latitude: 15.3647, longitude: 75.1240, type: 'city' },
  { id: 'loc-105', displayName: 'Mangaluru, Karnataka, India', name: 'Mangaluru', city: 'Mangaluru', district: 'Dakshina Kannada', state: 'Karnataka', country: 'India', latitude: 12.9141, longitude: 74.8560, type: 'city' },
  { id: 'loc-106', displayName: 'Belagavi, Karnataka, India', name: 'Belagavi', city: 'Belagavi', district: 'Belagavi', state: 'Karnataka', country: 'India', latitude: 15.8497, longitude: 74.4977, type: 'city' },
  { id: 'loc-107', displayName: 'Ballari, Karnataka, India', name: 'Ballari', city: 'Ballari', district: 'Ballari', state: 'Karnataka', country: 'India', latitude: 15.1394, longitude: 76.9214, type: 'city' },
  { id: 'loc-108', displayName: 'Tumakuru, Karnataka, India', name: 'Tumakuru', city: 'Tumakuru', district: 'Tumakuru', state: 'Karnataka', country: 'India', latitude: 13.3379, longitude: 77.1173, type: 'city' },
  { id: 'loc-109', displayName: 'Shivamogga, Karnataka, India', name: 'Shivamogga', city: 'Shivamogga', district: 'Shivamogga', state: 'Karnataka', country: 'India', latitude: 13.9299, longitude: 75.5681, type: 'city' },
  { id: 'loc-110', displayName: 'Kolar, Karnataka, India', name: 'Kolar', city: 'Kolar', district: 'Kolar', state: 'Karnataka', country: 'India', latitude: 13.1367, longitude: 78.1291, type: 'city' },
  { id: 'loc-111', displayName: 'Ramanagara, Karnataka, India', name: 'Ramanagara', city: 'Ramanagara', district: 'Ramanagara', state: 'Karnataka', country: 'India', latitude: 12.7150, longitude: 77.2814, type: 'city' },
  { id: 'loc-112', displayName: 'Surat, Gujarat, India', name: 'Surat', city: 'Surat', district: 'Surat', state: 'Gujarat', country: 'India', latitude: 21.1702, longitude: 72.8311, type: 'city' },
  { id: 'loc-113', displayName: 'Hazira GIDC, Surat, Gujarat, India', name: 'Hazira', city: 'Surat', district: 'Surat', state: 'Gujarat', country: 'India', latitude: 21.1147, longitude: 72.6581, type: 'industrial_area' },
  { id: 'loc-114', displayName: 'Jamnagar, Gujarat, India', name: 'Jamnagar', city: 'Jamnagar', district: 'Jamnagar', state: 'Gujarat', country: 'India', latitude: 22.4707, longitude: 70.0577, type: 'city' },
  { id: 'loc-115', displayName: 'Ahmedabad, Gujarat, India', name: 'Ahmedabad', city: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, type: 'city' },
  { id: 'loc-116', displayName: 'Vadodara, Gujarat, India', name: 'Vadodara', city: 'Vadodara', district: 'Vadodara', state: 'Gujarat', country: 'India', latitude: 22.3072, longitude: 73.1812, type: 'city' },
  { id: 'loc-117', displayName: 'Vapi GIDC, Gujarat, India', name: 'Vapi', city: 'Vapi', district: 'Valsad', state: 'Gujarat', country: 'India', latitude: 20.3750, longitude: 72.9050, type: 'industrial_area' },
  { id: 'loc-118', displayName: 'Thane, Maharashtra, India', name: 'Thane', city: 'Thane', district: 'Thane', state: 'Maharashtra', country: 'India', latitude: 19.2183, longitude: 72.9781, type: 'city' },
  { id: 'loc-119', displayName: 'Mumbai, Maharashtra, India', name: 'Mumbai', city: 'Mumbai', district: 'Mumbai Suburban', state: 'Maharashtra', country: 'India', latitude: 19.0760, longitude: 72.8777, type: 'city' },
  { id: 'loc-120', displayName: 'Pune, Maharashtra, India', name: 'Pune', city: 'Pune', district: 'Pune', state: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, type: 'city' },
  { id: 'loc-121', displayName: 'Taloja MIDC, Navi Mumbai, Maharashtra, India', name: 'Taloja', city: 'Navi Mumbai', district: 'Thane', state: 'Maharashtra', country: 'India', latitude: 19.0580, longitude: 73.1110, type: 'industrial_area' },
  { id: 'loc-122', displayName: 'East Delhi, Delhi NCR, India', name: 'Ghazipur', city: 'East Delhi', district: 'East Delhi', state: 'Delhi NCR', country: 'India', latitude: 28.6250, longitude: 77.3280, type: 'locality' },
  { id: 'loc-123', displayName: 'New Delhi, Delhi NCR, India', name: 'Delhi', city: 'New Delhi', district: 'Central Delhi', state: 'Delhi NCR', country: 'India', latitude: 28.6139, longitude: 77.2090, type: 'city' },
  { id: 'loc-124', displayName: 'Chennai, Tamil Nadu, India', name: 'Chennai', city: 'Chennai', district: 'Chennai', state: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, type: 'city' },
  { id: 'loc-125', displayName: 'Sriperumbudur, Tamil Nadu, India', name: 'Sriperumbudur', city: 'Sriperumbudur', district: 'Kanchipuram', state: 'Tamil Nadu', country: 'India', latitude: 12.9650, longitude: 79.9450, type: 'town' },
  { id: 'loc-126', displayName: 'Hyderabad, Telangana, India', name: 'Hyderabad', city: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', country: 'India', latitude: 17.3850, longitude: 78.4867, type: 'city' },
  { id: 'loc-127', displayName: 'Pashamylaram GIDC, Telangana, India', name: 'Pashamylaram', city: 'Sangareddy', district: 'Sangareddy', state: 'Telangana', country: 'India', latitude: 17.5312, longitude: 78.2615, type: 'industrial_area' },
  { id: 'loc-128', displayName: 'Kolkata, West Bengal, India', name: 'Kolkata', city: 'Kolkata', district: 'Kolkata', state: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, type: 'city' },
  { id: 'loc-129', displayName: 'Durgapur, West Bengal, India', name: 'Durgapur', city: 'Durgapur', district: 'Paschim Bardhaman', state: 'West Bengal', country: 'India', latitude: 23.5204, longitude: 87.3118, type: 'city' },
  { id: 'loc-130', displayName: 'Haldia Industrial Zone, West Bengal, India', name: 'Haldia', city: 'Haldia', district: 'Purba Medinipur', state: 'West Bengal', country: 'India', latitude: 22.0647, longitude: 88.0934, type: 'industrial_area' },
  { id: 'loc-131', displayName: 'Bhubaneswar, Odisha, India', name: 'Bhubaneswar', city: 'Bhubaneswar', district: 'Khurda', state: 'Odisha', country: 'India', latitude: 20.2961, longitude: 85.8245, type: 'city' },
  { id: 'loc-132', displayName: 'Jharsuguda Industrial Zone, Odisha, India', name: 'Jharsuguda', city: 'Jharsuguda', district: 'Jharsuguda', state: 'Odisha', country: 'India', latitude: 21.8500, longitude: 84.0300, type: 'city' },
  { id: 'loc-133', displayName: 'Angul, Odisha, India', name: 'Angul', city: 'Angul', district: 'Angul', state: 'Odisha', country: 'India', latitude: 20.8402, longitude: 85.1523, type: 'city' },
  { id: 'loc-134', displayName: 'Kochi, Kerala, India', name: 'Kochi', city: 'Kochi', district: 'Ernakulam', state: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, type: 'city' },
  { id: 'loc-135', displayName: 'Ambalamugal, Ernakulam, Kerala, India', name: 'Ambalamugal', city: 'Kochi', district: 'Ernakulam', state: 'Kerala', country: 'India', latitude: 9.9710, longitude: 76.3680, type: 'locality' },
  { id: 'loc-136', displayName: 'Jaipur, Rajasthan, India', name: 'Jaipur', city: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, type: 'city' },
  { id: 'loc-137', displayName: 'Lucknow, Uttar Pradesh, India', name: 'Lucknow', city: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, type: 'city' },
  { id: 'loc-138', displayName: 'Kanpur, Uttar Pradesh, India', name: 'Kanpur', city: 'Kanpur', district: 'Kanpur Nagar', state: 'Uttar Pradesh', country: 'India', latitude: 26.4499, longitude: 80.3319, type: 'city' },
  { id: 'loc-139', displayName: 'Patna, Bihar, India', name: 'Patna', city: 'Patna', district: 'Patna', state: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, type: 'city' },
  { id: 'loc-140', displayName: 'Bhopal, Madhya Pradesh, India', name: 'Bhopal', city: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, type: 'city' },
];

/**
 * Searches and geocodes any Indian location using Nominatim API + local DB fallback.
 */
export async function geocodeIndiaLocation(query: string): Promise<GeocodedLocation[]> {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery || cleanQuery.length < 2) return [];

  // First, check local pre-populated database for instant matching
  const localMatches = INDIAN_CITIES_DATABASE.filter(c =>
    c.displayName.toLowerCase().includes(cleanQuery) ||
    c.name.toLowerCase().includes(cleanQuery) ||
    c.city.toLowerCase().includes(cleanQuery) ||
    c.district.toLowerCase().includes(cleanQuery) ||
    c.state.toLowerCase().includes(cleanQuery)
  );

  try {
    // Also query OpenStreetMap Nominatim restricted to India
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&format=jsonv2&addressdetails=1&countrycodes=in&limit=10`;

    const res = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'FireGuardAI-India-CommandCenter/2.0',
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const nominatimResults: GeocodedLocation[] = data.map((item: any, idx: number) => {
          const addr = item.address || {};
          const cityName = addr.city || addr.town || addr.village || addr.municipality || item.name || query;
          const districtName = addr.county || addr.state_district || addr.district || cityName;
          const stateName = addr.state || 'India';

          return {
            id: `nom-${item.place_id || idx}`,
            displayName: item.display_name,
            name: item.name || cityName,
            city: cityName,
            district: districtName,
            state: stateName,
            country: 'India',
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
            type: item.type || item.category || 'location',
            boundingbox: item.boundingbox ? item.boundingbox.map((b: string) => parseFloat(b)) : undefined,
          };
        });

        // Merge Nominatim results with local DB matches (avoiding duplicates)
        const combined = [...nominatimResults];
        for (const loc of localMatches) {
          if (!combined.some(c => c.name.toLowerCase() === loc.name.toLowerCase())) {
            combined.push(loc);
          }
        }
        return combined;
      }
    }
  } catch (err) {
    console.warn('Nominatim geocoding API fallback to local DB:', err);
  }

  return localMatches;
}

/**
 * Searches for FIRMS hotspots within a configurable radius around a geocoded location.
 * Uses Haversine formula to compute true geographic distance.
 */
export function findHotspotsNearLocation(
  location: GeocodedLocation,
  hotspotsList: Hotspot[],
  radiusKm: number = 25.0
): CitySearchRadiusResult {
  const timeIST = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';

  const hotspotsWithDistance: HotspotWithDistance[] = [];

  for (const h of hotspotsList) {
    const lat = h.latitude || h.firms.latitude;
    const lng = h.longitude || h.firms.longitude;
    const dist = calculateHaversineDistance(location.latitude, location.longitude, lat, lng);

    if (dist <= radiusKm) {
      hotspotsWithDistance.push({
        ...h,
        distanceKm: dist,
      });
    }
  }

  // Sort hotspots by distance in km ascending
  hotspotsWithDistance.sort((a, b) => a.distanceKm - b.distanceKm);

  return {
    location,
    radiusKm,
    nearbyHotspots: hotspotsWithDistance,
    hasHotspots: hotspotsWithDistance.length > 0,
    lastCheckedTimestamp: timeIST,
  };
}
