'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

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
    // optional additional fields from backend
    cover_image_url?: string;
    amenities?: string[];
    compatibility_score?: number;
    room_type?: string;
    property_type?: string;
    furnishing_status?: string;
    description?: string;
    total_rent?: number;
  }>;
}

export default function MapComponent({ center, zoom = 13, listings = [] }: MapProps) {
  // wrapperRef now points to the inner size‑holding div (no overflow hidden)
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  // Initialise Leaflet once the wrapper has a non‑zero size.
  useEffect(() => {
    // Track mounted state to avoid async actions after unmount
    let isMounted = true;
    // Debounce timer for resize‑triggered invalidateSize
    let resizeTimer: NodeJS.Timeout | null = null;

    if (!wrapperRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width === 0 || height === 0) return;

      // If the map already exists, debounce invalidateSize calls
      if (mapInstanceRef.current) {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (isMounted && mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 120);
        return;
      }

      // Map not yet created – create it now, but ensure component is still mounted
      if (!mapContainerRef.current) return;
      import('leaflet').then((L) => {
        if (!isMounted) return;
        // Fix default icon URLs for Next.js
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl:
            'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl:
            'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        const map = L.map(mapContainerRef.current!).setView(center, zoom);
        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);
        // Create layer groups for privacy circles and listing markers
        const circleGroup = L.layerGroup().addTo(map);
        const markerGroup = L.layerGroup().addTo(map);
        // Store references on map for later cleanup
        (map as any)._circleGroup = circleGroup;
        (map as any)._markerGroup = markerGroup;
        mapInstanceRef.current = map;

        // Give layout a moment before invalidating size
        setTimeout(() => {
          if (isMounted && mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 100);
      });
    });
    observer.observe(wrapperRef.current);

    // Cleanup on unmount
    return () => {
      isMounted = false;
      if (resizeTimer) clearTimeout(resizeTimer);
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
      // Ensure circle and marker groups exist
      if (!map._circleGroup) {
        map._circleGroup = L.layerGroup().addTo(map);
      }
      if (!map._markerGroup) {
        map._markerGroup = L.layerGroup().addTo(map);
      }
      const circleGroup = map._circleGroup;
      const markerGroup = map._markerGroup;
      circleGroup.clearLayers();
      markerGroup.clearLayers();

      listings.forEach((item) => {
        if (item.approx_latitude && item.approx_longitude) {
          // Privacy circle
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

          // Marker with price/locality label
          const markerHtml = `<div class="bg-espresso text-warmLinen px-2 py-1 rounded-sm text-xs font-medium shadow-subtle" style="white-space: nowrap;">₹${item.rent_per_person?.toLocaleString() ?? ''} — ${item.locality ?? ''}</div>`;
          const icon = L.divIcon({
            className: 'listing-marker',
            html: markerHtml,
            iconSize: [null, null],
          });
          const marker = L.marker([item.approx_latitude, item.approx_longitude], { icon });

          // Detailed popup for marker
          const imgPart = item.cover_image_url ? `<img src="${item.cover_image_url}" alt="${item.title}" class="w-full h-32 object-cover mb-2 rounded" />` : '';
          const amenitiesPart = Array.isArray(item.amenities) && item.amenities.length ? `<div class="mt-1"><strong>Amenities:</strong> ${item.amenities.join(', ')}</div>` : '';
          const scorePart = item.compatibility_score !== undefined && item.compatibility_score !== null ? `<div class="mt-1"><strong>Compatibility:</strong> ${item.compatibility_score}</div>` : '';
          const popupHtml = `
            <div class="max-w-xs">
              ${imgPart}
              <div class="text-sm font-semibold mb-1">${item.title}</div>
              <div class="text-xs text-espresso/70 dark:text-sandstone/70">${item.locality}</div>
              <div class="text-xs">₹${item.rent_per_person?.toLocaleString()}/mo</div>
              <div class="text-xs">${item.room_type?.replace('_', ' ')} • ${item.property_type?.toUpperCase()}</div>
              ${amenitiesPart}
              ${scorePart}
              <a href="/listings/${item.id}" class="inline-block mt-2 text-espresso underline dark:text-warmLinen">View Details →</a>
            </div>`;
          marker.bindPopup(popupHtml);
          markerGroup.addLayer(marker);
        }
      });
    });
  }, [listings]);

  return (
    // Decorative outer wrapper retains overflow‑hidden for rounded‑card styling
    <div className="relative h-[550px] w-full rounded-card border border-sandstone/60 dark:border-[#382F2A] shadow-subtle">
      {/* Inner wrapper observed for size – no overflow hidden */}
      <div ref={wrapperRef} className="relative h-full w-full">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>
      {/* Anti‑triangulation label stays on top */}
      <div className="absolute top-3 right-3 z-[400] bg-warmLinen/95 dark:bg-[#1A1613]/95 backdrop-blur-sm px-3 py-1.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] shadow-subtle text-[11px] font-medium text-espresso/80 dark:text-sandstone">
        🛡️ Anti‑Triangulation 500m Grid
      </div>
    </div>
  );
}
