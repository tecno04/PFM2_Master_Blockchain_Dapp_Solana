import { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { fromOnChainCoord } from '../../lib/mock-locations';
import { formatTimestamp, getEnumKey } from '../../lib/formatters';

import 'leaflet/dist/leaflet.css';

const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

interface GeoLocationAccount {
  account: {
    latitude: { toNumber: () => number };
    longitude: { toNumber: () => number };
    timestamp: { toNumber: () => number };
    actor: { toBase58: () => string };
    actorRole: Record<string, unknown>;
  };
}

interface ShipmentTrackingMapProps {
  geoLocations: GeoLocationAccount[];
  shipmentStatus: Record<string, unknown>;
}

export default function ShipmentTrackingMap({ geoLocations, shipmentStatus }: ShipmentTrackingMapProps) {
  const statusKey = getEnumKey(shipmentStatus);

  const points = useMemo(
    () =>
      geoLocations.map((g) => ({
        lat: fromOnChainCoord(g.account.latitude.toNumber()),
        lng: fromOnChainCoord(g.account.longitude.toNumber()),
        timestamp: g.account.timestamp.toNumber(),
        actorRole: getEnumKey(g.account.actorRole),
        actor: g.account.actor.toBase58(),
      })),
    [geoLocations],
  );

  if (points.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold mb-2">Mapa de Seguimiento</h3>
        <p className="text-gray-500 text-xs">Sin geolocalizaciones registradas.</p>
      </div>
    );
  }

  const positions: [number, number][] = points.map((p) => [p.lat, p.lng]);
  const center = positions[Math.floor(positions.length / 2)];

  const lineStyle = statusKey === 'delivered' || statusKey === 'returned'
    ? { color: '#6366f1', weight: 3, opacity: 0.8 }
    : { color: '#6366f1', weight: 3, opacity: 0.8, dashArray: '8 6' };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4" style={{ isolation: 'isolate' }}>
      <h3 className="text-sm font-semibold mb-3">Mapa de Seguimiento</h3>
      <div className="rounded-lg overflow-hidden" style={{ height: 400 }}>
        <MapContainer center={center} zoom={10} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Polyline positions={positions} pathOptions={lineStyle} />

          {points.map((point, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === points.length - 1;

            let label = `Punto ${idx + 1}`;
            if (isFirst) label = 'Origen';
            if (isLast && points.length > 1) label = statusKey === 'delivered' ? 'Destino (Entregado)' : 'Ultima ubicacion';

            return (
              <Marker key={idx} position={[point.lat, point.lng]}>
                <Tooltip direction="top" offset={[0, -30]} permanent={isFirst || isLast}>
                  {label}
                </Tooltip>
                <Popup>
                  <div className="text-xs space-y-1">
                    <p className="font-semibold">{label}</p>
                    <p>Fecha: {formatTimestamp(point.timestamp)}</p>
                    <p>Lat: {point.lat.toFixed(4)}, Lng: {point.lng.toFixed(4)}</p>
                    {point.actorRole && <p>Rol: {point.actorRole}</p>}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
