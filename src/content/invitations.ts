export interface Invitation { token: string; scenarioId: string; personalName: string }

// Simple invitation numbers select content; they are not access control.
export const invitations: Invitation[] = [
  { token: '10062757', scenarioId: 'artem', personalName: 'Артём' },
  { token: '10096571', scenarioId: 'sanya', personalName: 'Саня' },
  { token: '10138031', scenarioId: 'nastya', personalName: 'Настя' },
  { token: '10149761', scenarioId: 'tamo', personalName: 'любимая' },
  { token: '10238861', scenarioId: 'misha', personalName: 'Миша' },
  { token: '10256657', scenarioId: 'vova', personalName: 'Вова' },
  { token: '10309997', scenarioId: 'vlad', personalName: 'Влад' },
  { token: '10392443', scenarioId: 'milana', personalName: 'Милана' },
  { token: '10405951', scenarioId: 'tanya', personalName: 'Таня' },
];

export function resolveInvitation(hash: string): Invitation | undefined {
  const token = hash.replace(/^#/, '');
  return invitations.find((item) => item.token === token);
}
