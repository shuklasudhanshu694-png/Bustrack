'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useSocketEvent } from '@/hooks/useSocketEvent';

export type AdminBusMapData = {
  id: string;
  label: string;
  plate: string;
  lat: number | null;
  lng: number | null;
  driverName: string | null;
  onBoard: number;
  total: number;
};

type BusLocationEvent = {
  busId: string;
  lat: number;
  lng: number;
  onBoard: number;
  total: number;
};

export function AdminBusMapClient({ initialBuses }: { initialBuses: AdminBusMapData[] }) {
  const [buses, setBuses] = useState<AdminBusMapData[]>(initialBuses);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  useSocketEvent<BusLocationEvent>('bus:location', (data) => {
    setBuses((prev) =>
      prev.map((b) =>
        b.id === data.busId
          ? {
              ...b,
              lat: data.lat,
              lng: data.lng,
              onBoard: data.onBoard,
              total: data.total,
            }
          : b
      )
    );
  });

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const valid = initialBuses.filter((b) => b.lat !== null && b.lng !== null);
    const center: [number, number] =
      valid.length > 0 ? [valid[0].lat!, valid[0].lng!] : [12.9352, 77.6245];

    const map = L.map(containerRef.current).setView(center, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const valid = buses.filter((b) => b.lat !== null && b.lng !== null);
    valid.forEach((bus) => {
      const popupHtml = `
        <div style="min-width:170px">
          <div style="font-weight:700;font-size:13px">${bus.label} · ${bus.plate}</div>
          <div style="font-size:12px;color:#64748b;margin:4px 0 8px">Driver: ${
            bus.driverName ?? 'Unassigned'
          }</div>
          <div style="font-size:12px"><b>${bus.onBoard}</b> / ${bus.total} passengers on bus</div>
        </div>`;

      const existing = markersRef.current[bus.id];
      if (existing) {
        existing.setLatLng([bus.lat!, bus.lng!]).setPopupContent(popupHtml);
      } else {
        const icon = L.divIcon({
          html: '<div style="background:#2563eb;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3)">🚌</div>',
          className: '',
          iconSize: [38, 38],
          iconAnchor: [19, 19],
        });
        markersRef.current[bus.id] = L.marker([bus.lat!, bus.lng!], { icon })
          .addTo(map)
          .bindPopup(popupHtml);
      }
    });

    if (valid.length > 1 && Object.keys(markersRef.current).length === valid.length) {
      const group = L.featureGroup(Object.values(markersRef.current));
      map.fitBounds(group.getBounds().pad(0.15));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buses]);

  return <div ref={containerRef} className="w-full h-full" />;
}
