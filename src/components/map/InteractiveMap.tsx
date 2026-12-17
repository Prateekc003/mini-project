'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { GeocodedLocation, Hotspot } from '../../types';
import { Loader2 } from 'lucide-react';

const LeafletMapInner = dynamic(() => import('./LeafletMapInner'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#191B20] flex flex-col items-center justify-center text-[#9CA3AF] space-y-2 rounded-xl">
      <Loader2 className="w-5 h-5 text-[#A52832] animate-spin" />
      <p className="text-xs font-medium text-[#9CA3AF]">Loading map...</p>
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
  onResetView?: () => void;
  focusTrigger?: number;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = (props) => {
  return (
    <div className="w-full h-full relative z-0 isolate overflow-hidden rounded-xl bg-[#191B20]">
      <LeafletMapInner {...props} />
    </div>
  );
};
