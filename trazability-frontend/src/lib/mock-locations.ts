export const MOCK_LOCATIONS: Record<string, { lat: number; lng: number; label: string }> = {
  'CABA Centro':        { lat: -34.6037, lng: -58.3816, label: 'Microcentro, CABA' },
  'CABA Palermo':       { lat: -34.5795, lng: -58.4237, label: 'Palermo, CABA' },
  'CABA Puerto Madero': { lat: -34.6174, lng: -58.3632, label: 'Puerto Madero, CABA' },

  'La Plata':           { lat: -34.9205, lng: -57.9536, label: 'La Plata, Buenos Aires' },
  'Avellaneda':         { lat: -34.6623, lng: -58.3653, label: 'Avellaneda, Buenos Aires' },
  'Quilmes':            { lat: -34.7283, lng: -58.2535, label: 'Quilmes, Buenos Aires' },
  'Lomas de Zamora':    { lat: -34.7610, lng: -58.3996, label: 'Lomas de Zamora, Buenos Aires' },
  'San Isidro':         { lat: -34.4708, lng: -58.5299, label: 'San Isidro, Buenos Aires' },

  'Cordoba Centro':     { lat: -31.4201, lng: -64.1888, label: 'Centro, Cordoba' },
  'Cordoba Norte':      { lat: -31.3800, lng: -64.1800, label: 'Zona Norte, Cordoba' },
  'Villa Carlos Paz':   { lat: -31.4241, lng: -64.4978, label: 'Villa Carlos Paz, Cordoba' },
};

export const MOCK_LOCATION_KEYS = Object.keys(MOCK_LOCATIONS);

export const DEFAULT_ROLE_LOCATIONS: Record<string, string> = {
  sender:    'CABA Centro',
  carrier:   'La Plata',
  hub:       'Cordoba Centro',
  recipient: 'Cordoba Norte',
  inspector: 'CABA Palermo',
};

export function toOnChainCoord(value: number): number {
  return Math.round(value * 1_000_000);
}

export function fromOnChainCoord(value: number): number {
  return value / 1_000_000;
}
