const VALID_TRANSITIONS: Record<string, string[]> = {
  created: ['inTransit'],
  inTransit: ['hubIn', 'deliveryAttempt'],
  hubIn: ['pending'],
  pending: ['hubOut'],
  hubOut: ['inTransit'],
  deliveryAttempt: ['delivered'],
  returned: ['inTransit'],
};

const FINAL_STATUSES = ['delivered', 'cancelled'];

const CAN_BE_CANCELLED_FROM = ['created', 'inTransit', 'hubIn', 'pending', 'hubOut', 'returned'];
const CAN_BE_RETURNED_FROM = ['created', 'inTransit', 'hubIn', 'pending', 'hubOut'];

export function isValidTransition(currentStatus: string, newStatus: string): boolean {
  if (currentStatus === newStatus) return false;
  if (FINAL_STATUSES.includes(currentStatus)) return false;

  if (newStatus === 'cancelled') return CAN_BE_CANCELLED_FROM.includes(currentStatus);
  if (newStatus === 'returned') return CAN_BE_RETURNED_FROM.includes(currentStatus);

  return VALID_TRANSITIONS[currentStatus]?.includes(newStatus) ?? false;
}

export function isFinalStatus(status: string): boolean {
  return FINAL_STATUSES.includes(status);
}

export function getAvailableTransitions(currentStatus: string): string[] {
  if (FINAL_STATUSES.includes(currentStatus)) return [];
  if (currentStatus === 'deliveryAttempt') return ['delivered'];

  const transitions = VALID_TRANSITIONS[currentStatus] ?? [];
  const extra: string[] = [];

  if (CAN_BE_CANCELLED_FROM.includes(currentStatus)) extra.push('cancelled');
  if (CAN_BE_RETURNED_FROM.includes(currentStatus)) extra.push('returned');

  return [...transitions, ...extra];
}

const ROLE_ALLOWED_STATUSES: Record<string, string[]> = {
  sender: ['inTransit', 'pending'],
  carrier: ['inTransit', 'deliveryAttempt', 'delivered'],
  hub: ['hubIn', 'hubOut', 'pending', 'inTransit'],
  recipient: ['cancelled', 'returned'],
  inspector: [],
};

export function canRoleChangeToStatus(role: string, targetStatus: string): boolean {
  return ROLE_ALLOWED_STATUSES[role]?.includes(targetStatus) ?? false;
}
