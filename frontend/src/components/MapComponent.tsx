'use client';

import React, { useEffect, useRef } from 'react';

interface MapProps {
  center: [number, number]; // [lat, lng]
  zoom?: number;
  listings?: Array<{
    id: string;
    title: string;
    locality: string;
    rent_per_person: number;
    approx_latitude: number;
    approx_longitude: number;
    approx_radius_meters: number;
  }>;
}

export default function MapComponent({ center, zoom = 13, listings = [] }: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    // Dynamically load leaflet
    import('leaflet').then((L) => {
      // Fix leaflet default icons in Next.js
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current).setView(center, zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        mapInstanceRef.current = map;
      } else {
        mapInstanceRef.current.setView(center, zoom);
      }

      const map = mapInstanceRef.current;

      // Clear previous layers
      map.eachLayer((layer: any) => {
        if (layer instanceof L.Circle || layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });

      // Render 500m fuzzy circles for listings (Anti-Triangulation)
      listings.forEach((item) => {
        if (item.approx_latitude && item.approx_longitude) {
          const circle = L.circle([item.approx_latitude, item.approx_longitude], {
            color: '#A66F52',
            fillColor: '#D9C8B3',
            fillOpacity: 0.35,
            radius: item.approx_radius_meters || 500,
            weight: 2
          }).addTo(map);

          circle.bindPopup(`
            <div style="font-family: inherit; font-size: 13px; color: #302820; padding: 2px;">
              <strong style="color: #A66F52; font-size: 14px;">${item.locality}</strong><br/>
              <span style="font-weight: 600;">₹${item.rent_per_person.toLocaleString()}/mo</span><br/>
              <span style="font-size: 11px; color: #7D8065;">(Approx 500m privacy area)</span><br/>
              <a href="/listings/${item.id}" style="display: inline-block; margin-top: 6px; color: #302820; font-weight: bold; text-decoration: underline;">View Details & Trust Card &rarr;</a>
            </div>
          `);
        }
      });
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center, zoom, listings]);

  return (
    <div className="w-full h-full relative rounded-card overflow-hidden border border-sandstone/60 dark:border-[#382F2A] shadow-subtle">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px]" />
      <div className="absolute top-3 right-3 z-[400] bg-warmLinen/95 dark:bg-[#1A1613]/95 backdrop-blur-sm px-3 py-1.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] shadow-subtle text-[11px] font-medium text-espresso/80 dark:text-sandstone">
        🛡️ Anti-Triangulation 500m Grid
      </div>
    </div>
  );
}
