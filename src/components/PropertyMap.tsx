import React, { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';

interface Comp {
  parcel_id: string;
  address: string;
  sale_date: string;
  sale_price: number;
  lat?: number;
  lng?: number;
  distance_miles: number;
}

interface PropertyMapProps {
  centerLat: number;
  centerLng: number;
  comps: Comp[];
  radius: number;
}

const PropertyMap: React.FC<PropertyMapProps> = ({ 
  centerLat, 
  centerLng, 
  comps, 
  radius 
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);

  useEffect(() => {
    // For now, show a placeholder map since we don't have Mapbox GL JS installed
    // In a real implementation, you would initialize Mapbox GL JS here
    if (mapContainer.current && !map.current) {
      // Placeholder implementation
      console.log('Map would initialize here with:', {
        centerLat,
        centerLng,
        comps: comps.length,
        radius
      });
    }
  }, [centerLat, centerLng, comps, radius]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="h-96">
      <div className="relative w-full h-full">
        {/* Placeholder map container */}
        <div 
          ref={mapContainer}
          className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center"
        >
          <div className="text-center p-8">
            <div className="text-gray-600 mb-4">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Interactive Map View
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Center: {centerLat.toFixed(4)}, {centerLng.toFixed(4)}
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Showing {comps.length} properties within {radius} miles
            </p>
            
            {/* Property pins preview */}
            <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
              {comps.slice(0, 4).map((comp, index) => (
                <div key={index} className="bg-white p-2 rounded border text-left">
                  <div className="font-medium truncate">{comp.address}</div>
                  <div className="text-blue-600">{formatCurrency(comp.sale_price)}</div>
                  <div className="text-gray-500">{comp.distance_miles.toFixed(2)} mi</div>
                </div>
              ))}
              {comps.length > 4 && (
                <div className="bg-gray-200 p-2 rounded border text-center">
                  +{comps.length - 4} more
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PropertyMap;