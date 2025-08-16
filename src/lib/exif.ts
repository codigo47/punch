const exifr = require('exifr');
import { promises as fs } from 'fs';

export interface LocationData {
  latitude: number;
  longitude: number;
  altitude?: number;
  timestamp?: Date;
}

export interface ExifData {
  location?: LocationData;
  camera?: {
    make?: string;
    model?: string;
    software?: string;
  };
  settings?: {
    iso?: number;
    aperture?: number;
    shutterSpeed?: number;
    flash?: boolean;
  };
  timestamp?: Date;
}

/**
 * Extract EXIF data from image file
 */
export async function extractExifData(filePath: string): Promise<ExifData | null> {
  try {
    console.log(`Extracting EXIF data from: ${filePath}`);
    
    // Check if file exists first
    try {
      await fs.access(filePath);
    } catch (accessError) {
      console.error(`File not accessible: ${filePath}`);
      return null;
    }
    
    const exifData = await exifr.parse(filePath);
    
    if (!exifData) {
      console.log('No EXIF data found in image');
      return null;
    }

    const result: ExifData = {};

    // Extract GPS location data
    if (exifData.latitude && exifData.longitude) {
      result.location = {
        latitude: exifData.latitude,
        longitude: exifData.longitude,
        altitude: exifData.altitude || undefined
      };
      
      console.log(`GPS coordinates found: ${result.location.latitude}, ${result.location.longitude}`);
    } else if (exifData.GPSLatitude && exifData.GPSLongitude) {
      // Alternative GPS format
      result.location = {
        latitude: exifData.GPSLatitude,
        longitude: exifData.GPSLongitude,
        altitude: exifData.GPSAltitude || undefined
      };
      
      console.log(`GPS coordinates found (alt format): ${result.location.latitude}, ${result.location.longitude}`);
    }

    // Extract camera information
    if (exifData.Make || exifData.Model || exifData.Software) {
      result.camera = {
        make: exifData.Make,
        model: exifData.Model,
        software: exifData.Software
      };
    }

    // Extract camera settings
    if (exifData.ISO || exifData.FNumber || exifData.ExposureTime || exifData.Flash) {
      result.settings = {
        iso: exifData.ISO,
        aperture: exifData.FNumber,
        shutterSpeed: exifData.ExposureTime,
        flash: exifData.Flash !== undefined ? exifData.Flash !== 0 : undefined
      };
    }

    // Extract timestamp
    if (exifData.DateTimeOriginal) {
      result.timestamp = new Date(exifData.DateTimeOriginal);
    } else if (exifData.DateTime) {
      result.timestamp = new Date(exifData.DateTime);
    }

    return result;
  } catch (error) {
    console.error(`Error extracting EXIF data from ${filePath}:`, error);
    return null;
  }
}

/**
 * Extract only GPS location from image
 */
export async function extractLocationFromImage(filePath: string): Promise<LocationData | null> {
  try {
    const exifData = await extractExifData(filePath);
    return exifData?.location || null;
  } catch (error) {
    console.error(`Error extracting location from ${filePath}:`, error);
    return null;
  }
}

/**
 * Extract GPS data from buffer
 */
export async function extractLocationFromBuffer(buffer: Buffer): Promise<LocationData | null> {
  try {
    console.log('Extracting EXIF data from image buffer');
    
    const exifData = await exifr.parse(buffer);
    
    if (!exifData) {
      console.log('No EXIF data found in image buffer');
      return null;
    }

    // Extract GPS location data
    if (exifData.latitude && exifData.longitude) {
      const location = {
        latitude: exifData.latitude,
        longitude: exifData.longitude,
        altitude: exifData.altitude || undefined
      };
      
      console.log(`GPS coordinates found in buffer: ${location.latitude}, ${location.longitude}`);
      return location;
    } else if (exifData.GPSLatitude && exifData.GPSLongitude) {
      const location = {
        latitude: exifData.GPSLatitude,
        longitude: exifData.GPSLongitude,
        altitude: exifData.GPSAltitude || undefined
      };
      
      console.log(`GPS coordinates found in buffer (alt format): ${location.latitude}, ${location.longitude}`);
      return location;
    }

    console.log('No GPS coordinates found in image buffer');
    return null;
  } catch (error) {
    console.error('Error extracting location from buffer:', error);
    return null;
  }
}

/**
 * Check if image has GPS data without extracting all EXIF
 */
export async function hasGpsData(filePath: string): Promise<boolean> {
  try {
    const gpsData = await exifr.gps(filePath);
    return gpsData !== null && gpsData !== undefined;
  } catch (error) {
    console.error(`Error checking GPS data for ${filePath}:`, error);
    return false;
  }
}