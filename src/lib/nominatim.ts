import { LocationData } from './exif';

export interface AddressComponents {
  houseNumber?: string;
  road?: string;
  suburb?: string;
  city?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
  countryCode?: string;
}

export interface ReverseGeocodeResult {
  displayName: string;
  address: AddressComponents;
  latitude: number;
  longitude: number;
  importance?: number;
  type?: string;
  class?: string;
}

/**
 * Reverse geocode coordinates to get address information
 */
export async function reverseGeocode(
  latitude: number, 
  longitude: number
): Promise<ReverseGeocodeResult | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18`;
    
    console.log(`Reverse geocoding coordinates: ${latitude}, ${longitude}`);
    console.log(`Nominatim URL: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'TaskManagementApp/1.0 (contact@example.com)', // Required by Nominatim
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      console.error(`Nominatim API error: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    
    if (!data || data.error) {
      console.error('Nominatim API returned error:', data?.error || 'Unknown error');
      return null;
    }

    console.log('Raw Nominatim response:', JSON.stringify(data, null, 2));

    const result: ReverseGeocodeResult = {
      displayName: data.display_name || '',
      latitude: parseFloat(data.lat) || latitude,
      longitude: parseFloat(data.lon) || longitude,
      importance: data.importance,
      type: data.type,
      class: data.class,
      address: {}
    };

    // Map Nominatim address components to our structure
    if (data.address) {
      const addr = data.address;
      result.address = {
        houseNumber: addr.house_number,
        road: addr.road || addr.street,
        suburb: addr.suburb || addr.neighbourhood || addr.quarter,
        city: addr.city || addr.town || addr.village || addr.municipality,
        county: addr.county,
        state: addr.state || addr.province || addr.region,
        postcode: addr.postcode || addr.postal_code,
        country: addr.country,
        countryCode: addr.country_code
      };
    }

    console.log('Parsed address:', result.address);
    return result;
  } catch (error) {
    console.error('Error in reverse geocoding:', error);
    return null;
  }
}

/**
 * Reverse geocode from LocationData object
 */
export async function reverseGeocodeLocation(location: LocationData): Promise<ReverseGeocodeResult | null> {
  return reverseGeocode(location.latitude, location.longitude);
}

/**
 * Format address for single line display
 */
export function formatAddressOneLine(address: AddressComponents): string {
  const parts: string[] = [];
  
  // Build address in logical order
  if (address.houseNumber && address.road) {
    parts.push(`${address.houseNumber} ${address.road}`);
  } else if (address.road) {
    parts.push(address.road);
  }
  
  if (address.city) {
    parts.push(address.city);
  }
  
  if (address.state) {
    parts.push(address.state);
  }
  
  if (address.postcode) {
    parts.push(address.postcode);
  }
  
  return parts.join(', ');
}

/**
 * Extract street, state, zip for database storage
 */
export function extractAddressFields(address: AddressComponents) {
  const street = address.houseNumber && address.road 
    ? `${address.houseNumber} ${address.road}`
    : address.road || '';
    
  const state = address.state || '';
  const zip = address.postcode || '';
  
  return { street, state, zip };
}

/**
 * Get detailed location information from coordinates
 */
export async function getLocationDetails(
  latitude: number, 
  longitude: number
): Promise<{
  street: string;
  state: string;
  zip: string;
  location: string;
  fullAddress?: ReverseGeocodeResult;
} | null> {
  try {
    const geocodeResult = await reverseGeocode(latitude, longitude);
    
    if (!geocodeResult) {
      console.log('No geocoding result obtained');
      return null;
    }

    const { street, state, zip } = extractAddressFields(geocodeResult.address);
    const location = formatAddressOneLine(geocodeResult.address);
    
    console.log('Location details extracted:');
    console.log(`- Street: ${street}`);
    console.log(`- State: ${state}`);
    console.log(`- ZIP: ${zip}`);
    console.log(`- Location: ${location}`);
    
    return {
      street,
      state,
      zip,
      location,
      fullAddress: geocodeResult
    };
  } catch (error) {
    console.error('Error getting location details:', error);
    return null;
  }
}