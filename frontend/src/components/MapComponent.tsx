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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  // Initialise Leaflet once the wrapper has a non‑zero size.
  useEffect(() => {
    if (!wrapperRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width === 0 || height === 0) return;

      // If the map is not created yet, create it now.
      if (!mapInstanceRef.current) {
        if (!mapContainerRef.current) return;
        import('leaflet').then((L) => {
          // Fix default icon URLs for Next.js
          delete (L.Icon.Default.prototype as any)._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          });

          const map = L.map(mapContainerRef.current!).setView(center, zoom);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
          }).addTo(map);
          mapInstanceRef.current = map;

          // Invalidate size now that the container has a proper layout.
          map.invalidateSize();
        });
      } else {
        // Map already exists – just tell Leaflet to recalculate its size.
        mapInstanceRef.current.invalidateSize();
      }
    });
    observer.observe(wrapperRef.current);

    // Cleanup on unmount
    return () => {
      observer.disconnect();
      if (mapInstanceRef.current) {
        const map = mapInstanceRef.current as any;
        if (map._resizeObserver) {
          map._resizeObserver.disconnect();
        }
        map.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update privacy circles when listings change – keep a dedicated layer group.
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    import('leaflet').then((L) => {
      const map = mapInstanceRef.current as any;
      if (!map._circleGroup) {
        map._circleGroup = L.layerGroup().addTo(map);
      }
      const circleGroup = map._circleGroup;
      circleGroup.clearLayers();

      listings.forEach((item) => {
        if (item.approx_latitude && item.approx_longitude) {
          const circle = L.circle([item.approx_latitude, item.approx_longitude], {
            color: '#A66F52',
            fillColor: '#D9C8B3',
            fillOpacity: 0.35,
            radius: item.approx_radius_meters || 500,
            weight: 2,
          });
          circle.bindPopup(`
            <div style="font-family: inherit; font-size: 13px; color: #302820; padding: 2px;">
              <strong style="color: #A66F52; font-size: 14px;">${item.locality}</strong><br/>
              <span style="font-weight: 600;">₹${item.rent_per_person.toLocaleString()}/mo</span><br/>
              <span style="font-size: 11px; color: #7D8065;">(Approx 500m privacy area)</span><br/>
              <a href="/listings/${item.id}" style="display: inline-block; margin-top: 6px; color: #302820; font-weight: bold; text-decoration: underline;">View Details & Trust Card →</a>
            </div>
          `);
          circleGroup.addLayer(circle);
        }
      });
    });
  }, [listings]);

  return (
    <div ref={wrapperRef} className="relative h-[550px] w-full">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute top-3 right-3 z-[400] bg-warmLinen/95 dark:bg-[#1A1613]/95 backdrop-blur-sm px-3 py-1.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] shadow-subtle text-[11px] font-medium text-espresso/80 dark:text-sandstone">
        🛡️ Anti-Triangulation 500m Grid
      </div>
    </div>
  );
}


import React, { useLayoutEffect, useEffect, useRef } from 'react';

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

  // Initialise Leaflet map once the container is mounted and has size
  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    // Log container size for debugging
    const rect = mapContainerRef.current.getBoundingClientRect();
    console.log('Map container size on init:', rect.width, 'x', rect.height);

    // Dynamically import Leaflet (keeps bundle size low)
    import('leaflet').then((L) => {
      // Fix default icon URLs for Next.js
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      // Create map only once
      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current!).setView(center, zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);
        mapInstanceRef.current = map;

        // Ensure map knows its final size after the first paint
        map.once('load', () => {
          console.log('Leaflet map load event – calling invalidateSize');
          map.invalidateSize();
        });

        // Observe container size changes (e.g., window resize, layout shifts)
        const resizeObserver = new ResizeObserver(() => {
          console.log('ResizeObserver triggered – invalidating map size');
          map.invalidateSize();
        });
        resizeObserver.observe(mapContainerRef.current);
        // Store observer for cleanup
        (map as any)._resizeObserver = resizeObserver;
      } else {
        // If map already exists (unlikely on first render), just update view
        mapInstanceRef.current.setView(center, zoom);
      }
    });

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        const map = mapInstanceRef.current as any;
        if (map._resizeObserver) {
          map._resizeObserver.disconnect();
        }
        map.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers / circles whenever the listings array changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    import('leaflet').then((L) => {
      const map = mapInstanceRef.current as any;
      // Create a dedicated layer group for the privacy circles
      if (!(map as any)._circleGroup) {
        (map as any)._circleGroup = L.layerGroup().addTo(map);
      }
      const circleGroup = (map as any)._circleGroup;
      circleGroup.clearLayers();

      listings.forEach((item) => {
        if (item.approx_latitude && item.approx_longitude) {
          const circle = L.circle([item.approx_latitude, item.approx_longitude], {
            color: '#A66F52',
            fillColor: '#D9C8B3',
            fillOpacity: 0.35,
            radius: item.approx_radius_meters || 500,
            weight: 2,
          });
          circle.bindPopup(`
            <div style="font-family: inherit; font-size: 13px; color: #302820; padding: 2px;">
              <strong style="color: #A66F52; font-size: 14px;">${item.locality}</strong><br/>
              <span style="font-weight: 600;">₹${item.rent_per_person.toLocaleString()}/mo</span><br/>
              <span style="font-size: 11px; color: #7D8065;">(Approx 500m privacy area)</span><br/>
              <a href="/listings/${item.id}" style="display: inline-block; margin-top: 6px; color: #302820; font-weight: bold; text-decoration: underline;">View Details & Trust Card →</a>
            </div>
          `);
          circleGroup.addLayer(circle);
        }
      });
    });
  }, [listings]);

  return (
    <div className="w-full h-full relative rounded-card overflow-hidden border border-sandstone/60 dark:border-[#382F2A] shadow-subtle">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px]" />
      <div className="absolute top-3 right-3 z-[400] bg-warmLinen/95 dark:bg-[#1A1613]/95 backdrop-blur-sm px-3 py-1.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] shadow-subtle text-[11px] font-medium text-espresso/80 dark:text-sandstone">
        🛡️ Anti-Triangulation 500m Grid
      </div>
    </div>
  );
}
