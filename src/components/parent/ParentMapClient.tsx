'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useSocketEvent } from '@/hooks/useSocketEvent';

type ParentPassenger = {
  id: string;
  name: string;
  isOnBus: boolean;
  bus: {
    id: string;
    label: string;
    lat: number | null;
    lng: number | null;
    lastSeen: string | null;
  };
};

type BusLocationEvent = {
  busId: string;
  lat: number;
  lng: number;
  at?: string;
};

export function ParentMapClient({ initial }: { initial: ParentPassenger[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [passengers, setPassengers] = useState<ParentPassenger[]>(initial);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const onBus = passengers.filter((p) => p.isOnBus);
  const activeBus = onBus[0]?.bus;
  const center: [number, number] =
    activeBus && activeBus.lat !== null && activeBus.lng !== null
      ? [activeBus.lat, activeBus.lng]
      : [12.9352, 77.6245];

  useSocketEvent<BusLocationEvent>('bus:location', (data) => {
    setPassengers((prev) =>
      prev.map((p) =>
        p.bus.id === data.busId
          ? {
              ...p,
              bus: { ...p.bus, lat: data.lat, lng: data.lng, lastSeen: data.at ?? null },
            }
          : p
      )
    );
    setLastUpdated(new Date());
  });

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current).setView(center, 15);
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
    if (activeBus && activeBus.lat !== null && activeBus.lng !== null) {
      markerRef.current = L.marker([activeBus.lat, activeBus.lng], { icon })
        .addTo(map)
        .bindPopup(`<b>${activeBus.label}</b><br>Your child is on board`);
    }
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fallback poll (30s) — socket is primary
  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const res = await fetch('/api/parent/passengers', { cache: 'no-store' });
        if (!res.ok) return;
        const data: { passengers: ParentPassenger[] } = await res.json();
        if (cancelled) return;
        setPassengers(data.passengers);
      } catch {
        /* ignore */
      }
    }
    const id = setInterval(poll, 30_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !activeBus) return;
    if (activeBus.lat === null || activeBus.lng === null) return;
    markerRef.current.setLatLng([activeBus.lat, activeBus.lng]);
    markerRef.current.setPopupContent(
      `<b>${activeBus.label}</b><br>Your child is on board`
    );
    mapRef.current.panTo([activeBus.lat, activeBus.lng], {
      animate: true,
      duration: 1,
    });
  }, [activeBus]);

  const childNames = onBus.map((p) => p.name).join(', ');

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm h-[calc(100vh-13rem)] min-h-[320px]">
        <div ref={containerRef} className="w-full h-full" />
      </div>
      <div className="bg-white rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-semibold text-green-700">
            {onBus.length > 0 ? 'Live tracking' : 'Not on bus'}
          </span>
        </div>
        <div className="text-xs text-slate-500 mt-1">
          {onBus.length > 0
            ? `${childNames} ${onBus.length === 1 ? 'is' : 'are'} on the bus${
                lastUpdated ? ` · updated ${lastUpdated.toLocaleTimeString()}` : ''
              }`
            : 'None of your relatives are currently on the bus'}
        </div>
      </div>
    </div>
  );
}
