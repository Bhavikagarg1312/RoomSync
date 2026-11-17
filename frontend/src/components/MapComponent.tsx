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
            color: '#0f766e',
            fillColor: '#14b8a6',
            fillOpacity: 0.25,
            radius: item.approx_radius_meters || 500,
            weight: 2
          }).addTo(map);

          circle.bindPopup(`
            <div style="font-family: inherit; font-size: 13px;">
              <strong style="color: #0f766e;">${item.locality}</strong><br/>
              <span style="font-weight: 600;">₹${item.rent_per_person.toLocaleString()}/mo</span><br/>
              <span style="font-size: 11px; color: #64748b;">(Approx 500m area)</span><br/>
              <a href="/listings/${item.id}" style="display: inline-block; margin-top: 6px; color: #0d9488; font-weight: bold; text-decoration: underline;">View Details & Trust Card &rarr;</a>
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
    <div className="w-full h-full relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px]" />
      <div className="absolute top-3 right-3 z-[400] bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm text-[11px] font-medium text-slate-600 dark:text-slate-300">
        🛡️ Anti-Triangulation 500m Grid
      </div>
    </div>
  );
}
