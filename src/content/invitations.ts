export interface Invitation { token: string; scenarioId: string; personalName: string }

// Simple invitation numbers select content; they are not access control.
export const invitations: Invitation[] = [
  { token: '1', scenarioId: 'artem', personalName: 'Артём' },
  { token: '2', scenarioId: 'sanya', personalName: 'Саня' },
  { token: '3', scenarioId: 'nastya', personalName: 'Настя' },
  { token: '4', scenarioId: 'tamo', personalName: 'любимая' },
  { token: '5', scenarioId: 'misha', personalName: 'Миша' },
  { token: '6', scenarioId: 'vova', personalName: 'Вова' },
  { token: '7', scenarioId: 'vlad', personalName: 'Влад' },
  { token: '8', scenarioId: 'milana', personalName: 'Милана' },
  { token: '9', scenarioId: 'tanya', personalName: 'Таня' },
];

export function resolveInvitation(hash: string): Invitation | undefined {
  const token = hash.replace(/^#/, '');
  return invitations.find((item) => item.token === token);
}
