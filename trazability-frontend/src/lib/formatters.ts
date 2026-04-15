export const SHIPMENT_STATUS_LABELS: Record<string, string> = {
  created: 'Creado',
  inTransit: 'En Transito',
  hubIn: 'Ingreso a Central de Distribucion',
  pending: 'Pendiente',
  hubOut: 'Egreso de Central de Distribucion',
  deliveryAttempt: 'Intento de Entrega',
  delivered: 'Entregado',
  returned: 'Devuelto',
  cancelled: 'Cancelado',
};

export const CHECKPOINT_TYPE_LABELS: Record<string, string> = {
  pickup: 'Recepcionado',
  hubIn: 'Ingreso a Central de Distribucion',
  hubOut: 'Egreso de Central de Distribucion',
  transit: 'En Transito',
  deliveryAttempt: 'Intento Entrega',
  delivered: 'Entregado',
  sensorData: 'Datos Sensor',
};

export const INCIDENT_TYPE_LABELS: Record<string, string> = {
  delay: 'Demora',
  damage: 'Afeccion',
  lost: 'Perdido',
  tempViolation: 'Violacion Temperatura',
  unauthorized: 'No Autorizado',
};

export const ACTOR_ROLE_LABELS: Record<string, string> = {
  sender: 'Remitente',
  carrier: 'Transportista',
  hub: 'Central de Distribucion',
  recipient: 'Destinatario',
  inspector: 'Inspector',
};

export const ACTOR_STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  approved: 'Aprobado',
  rejected: 'Rechazado',
};

export function getEnumKey(enumValue: Record<string, unknown> | null | undefined): string {
  if (!enumValue) return '';
  return Object.keys(enumValue)[0] ?? '';
}

export function getEnumLabel(enumValue: Record<string, unknown>, labels: Record<string, string>): string {
  const key = getEnumKey(enumValue);
  return labels[key] ?? key;
}

export function truncateWallet(wallet: string, chars = 4): string {
  return `${wallet.slice(0, chars)}...${wallet.slice(-chars)}`;
}

export function lamportsToSol(lamports: number): number {
  return lamports / 1_000_000_000;
}

export function formatPrice(priceInCents: number): string {
  return `$${(priceInCents / 100).toFixed(2)}`;
}

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
