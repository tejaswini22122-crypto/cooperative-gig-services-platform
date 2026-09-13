// Co-op Connect — Real Geo-Location & Distance Calculation Service
// SIH26-26089 Geo-Spatial Technology Component

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface GeolocationResult {
  coords: Coordinates | null;
  status: 'granted' | 'denied' | 'unavailable' | 'timeout' | 'unsupported';
  message?: string;
  isLive: boolean;
}

// Default fallback coordinate: Bengaluru Central (Vidhana Soudha / MG Road)
export const DEFAULT_DEMO_COORDINATES: Coordinates = {
  latitude: 12.9716,
  longitude: 77.5946
};

// Known regional hubs for fallback
export const CITY_COORDINATES: Record<string, Coordinates> = {
  'Bengaluru': { latitude: 12.9716, longitude: 77.5946 },
  'Mysuru': { latitude: 12.2958, longitude: 76.6394 },
  'Hubballi': { latitude: 15.3647, longitude: 75.1240 },
  'Belagavi': { latitude: 15.8497, longitude: 74.4977 }
};

class LocationService {
  private cachedLocation: Coordinates | null = null;
  private lastFetchTime: number = 0;
  private readonly CACHE_TTL_MS = 60000; // 1 minute cache

  /**
   * Haversine formula to compute great-circle distance between two GPS points in kilometers.
   */
  public calculateHaversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    if (
      typeof lat1 !== 'number' || !Number.isFinite(lat1) ||
      typeof lon1 !== 'number' || !Number.isFinite(lon1) ||
      typeof lat2 !== 'number' || !Number.isFinite(lat2) ||
      typeof lon2 !== 'number' || !Number.isFinite(lon2)
    ) {
      return 0;
    }

    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Return rounded to 1 decimal place
    return Math.round(distance * 10) / 10;
  }

  /**
   * Alias for calculateHaversineDistance
   */
  public calculateDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    return this.calculateHaversineDistance(lat1, lon1, lat2, lon2);
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Calculates distance between customer and a worker.
   * If either lacks valid coordinates, falls back gracefully to worker.distanceKm.
   */
  public calculateWorkerDistance(
    worker: { latitude?: number; longitude?: number; distanceKm: number },
    userCoords: Coordinates | null
  ): number {
    if (
      userCoords &&
      typeof userCoords.latitude === 'number' &&
      Number.isFinite(userCoords.latitude) &&
      typeof userCoords.longitude === 'number' &&
      Number.isFinite(userCoords.longitude) &&
      typeof worker.latitude === 'number' &&
      Number.isFinite(worker.latitude) &&
      typeof worker.longitude === 'number' &&
      Number.isFinite(worker.longitude)
    ) {
      return this.calculateHaversineDistance(
        userCoords.latitude,
        userCoords.longitude,
        worker.latitude,
        worker.longitude
      );
    }

    // Safe fallback to pre-existing distanceKm
    return worker.distanceKm || 2.0;
  }

  /**
   * Approximate ETA calculation based on distance and average urban travel speed (20 km/h)
   * plus standard dispatch preparation buffer.
   */
  public calculateETA(distanceKm: number, speedKmH: number = 20): number {
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 5;
    const transitMins = (distanceKm / speedKmH) * 60;
    return Math.max(5, Math.round(transitMins + 5));
  }

  /**
   * Sort array of workers by distance ascending
   */
  public sortWorkersByDistance<T extends { distanceKm: number }>(workers: T[]): T[] {
    return [...workers].sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  }

  /**
   * Request user's current GPS position via browser navigator.geolocation.
   * Returns a structured result with status and coordinates. Never throws or crashes.
   */
  public async getCurrentPosition(): Promise<GeolocationResult> {
    try {
      // Return cached coordinates if still fresh
      const now = Date.now();
      if (this.cachedLocation && now - this.lastFetchTime < this.CACHE_TTL_MS) {
        return {
          coords: this.cachedLocation,
          status: 'granted',
          isLive: true
        };
      }

      if (typeof window === 'undefined' || !navigator.geolocation) {
        return {
          coords: null,
          status: 'unsupported',
          message: 'Geolocation is not supported by your browser',
          isLive: false
        };
      }

      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const coords: Coordinates = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            };
            this.cachedLocation = coords;
            this.lastFetchTime = Date.now();

            resolve({
              coords,
              status: 'granted',
              isLive: true
            });
          },
          (error) => {
            let status: GeolocationResult['status'] = 'unavailable';
            let message = 'Location unavailable';

            switch (error.code) {
              case error.PERMISSION_DENIED:
                status = 'denied';
                message = 'Location access permission was denied';
                break;
              case error.POSITION_UNAVAILABLE:
                status = 'unavailable';
                message = 'Location information is unavailable';
                break;
              case error.TIMEOUT:
                status = 'timeout';
                message = 'Location request timed out';
                break;
            }

            resolve({
              coords: null,
              status,
              message,
              isLive: false
            });
          },
          {
            enableHighAccuracy: true,
            timeout: 8000,
            maximumAge: 60000
          }
        );
      });
    } catch (err: any) {
      return {
        coords: null,
        status: 'unavailable',
        message: err?.message || 'Error obtaining geolocation',
        isLive: false
      };
    }
  }

  /**
   * Get cached location without initiating a new GPS request
   */
  public getCachedLocation(): Coordinates | null {
    return this.cachedLocation;
  }

  /**
   * Clear in-memory cached location
   */
  public clearCache(): void {
    this.cachedLocation = null;
    this.lastFetchTime = 0;
  }
}

export const locationService = new LocationService();

// Standalone exports for convenience
export const getCurrentPosition = () => locationService.getCurrentPosition();
export const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) =>
  locationService.calculateDistanceKm(lat1, lon1, lat2, lon2);
export const calculateETA = (distanceKm: number, speedKmH?: number) =>
  locationService.calculateETA(distanceKm, speedKmH);
export const sortWorkersByDistance = <T extends { distanceKm: number }>(workers: T[]) =>
  locationService.sortWorkersByDistance(workers);
