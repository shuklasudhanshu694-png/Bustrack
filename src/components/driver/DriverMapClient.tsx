'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Props = {
  initialLat: number | null;
  initialLng: number | null;
  busLabel: string;
};

export function DriverMapClient({ initialLat, initialLng, busLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const lastPostRef = useRef<number>(0);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    initialLat !== null && initialLng !== null
      ? { lat: initialLat, lng: initialLng }
      : null
  );
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const start: [number, number] = coords
      ? [coords.lat, coords.lng]
      : [12.9352, 77.6245];
    const map = L.map(containerRef.current).setView(start, 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const icon = L.divIcon({
      html: '<div style="background:#2563eb;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3)">🚌</div>',
      className: '',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });
    markerRef.current = L.marker(start, { icon }).addTo(map).bindPopup(busLabel);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    async function broadcast(lat: number, lng: number) {
      try {
        await fetch('/api/driver/location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat, lng }),
        });
      } catch {
        // ignore transient errors
      }
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setError('');

        if (markerRef.current && mapRef.current) {
          markerRef.current.setLatLng([latitude, longitude]);
          mapRef.current.panTo([latitude, longitude], {
            animate: true,
            duration: 0.8,
          });
        }

        const now = Date.now();
        if (now - lastPostRef.current >= 5000) {
          lastPostRef.current = now;
          void broadcast(latitude, longitude);
        }
      },
      (err) => setError(err.message || 'Could not read location'),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm h-[calc(100vh-15rem)] min-h-[320px]">
        <div ref={containerRef} className="w-full h-full" />
      </div>

      <div className="bg-white rounded-2xl p-4">
        {error ? (
          <div className="flex items-start gap-2 text-sm text-red-600">
            <span className="text-lg">⚠️</span>
            <div>
              <div className="font-semibold">Location unavailable</div>
              <div className="text-xs text-slate-500 mt-1">{error}</div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 mt-1.5 animate-pulse" />
            <div>
              <div className="text-sm font-semibold text-green-700">
                Broadcasting live location
              </div>
              <div className="text-xs text-slate-500 font-mono mt-1">
                {coords
                  ? `Lat ${coords.lat.toFixed(5)}, Lng ${coords.lng.toFixed(5)} · ${new Date().toLocaleTimeString()}`
                  : 'Acquiring GPS…'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
