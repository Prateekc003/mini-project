'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { GeocodedLocation, Hotspot } from '../../types';
import { Loader2, MapPin } from 'lucide-react';

const MapLibreMapInner = dynamic(() => import('./MapLibreMapInner'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-center text-slate-500 space-y-3 border border-slate-200 rounded-lg">
      <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
      <p className="text-xs font-semibold text-slate-700">Loading MapLibre GL Vector Map Engine (OpenFreeMap)...</p>
    </div>
  ),
});

interface InteractiveMapProps {
  hotspots: Hotspot[];
  selectedHotspotId?: string;
  onSelectHotspot: (hotspot: Hotspot) => void;
  mapCenter?: [number, number];
  zoomLevel?: number;
  selectedCityLocation?: GeocodedLocation | null;
  radiusKm?: number;
  isLoading?: boolean;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = (props) => {
  return (
    <div className="w-full h-full relative overflow-hidden rounded-lg border border-slate-200">
      <MapLibreMapInner {...props} />
    </div>
  );
};
