export interface Invitation { token: string; scenarioId: string; personalName: string }

// Opaque invitation IDs select content; they are not access control.
export const invitations: Invitation[] = [
  { token: 'd729a4f6', scenarioId: 'artem', personalName: 'Артём' },
  { token: '7f2a9c41', scenarioId: 'sanya', personalName: 'Саня' },
  { token: 'b6e138d2', scenarioId: 'nastya', personalName: 'Настя' },
  { token: '4c9f20a7', scenarioId: 'tamo', personalName: 'любимая' },
  { token: 'e1837b5c', scenarioId: 'misha', personalName: 'Миша' },
  { token: '9a4d6f12', scenarioId: 'vova', personalName: 'Вова' },
  { token: '2d8b51e9', scenarioId: 'vlad', personalName: 'Влад' },
  { token: 'c5f072a3', scenarioId: 'milana', personalName: 'Милана' },
  { token: '8e3c16b4', scenarioId: 'tanya', personalName: 'Таня' },
];

export function resolveInvitation(hash: string): Invitation | undefined {
  const token = hash.replace(/^#/, '');
  return invitations.find((item) => item.token === token);
}
