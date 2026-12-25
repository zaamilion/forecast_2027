export type Platform = { x: number; y: number; w: number; h: number };
export const levelLength = 17000;
export const finalHouseX = 16400;
export const zones = [
  { start: 0, end: 2200, name: 'ул. Белорусская', theme: 'home' },
  { start: 2200, end: 6200, name: 'Лес', theme: 'forest' },
  { start: 6200, end: 10000, name: 'Тёмные переулки', theme: 'alley' },
  { start: 10000, end: 13000, name: 'Железнодорожный мост', theme: 'bridge' },
  { start: 13000, end: 16000, name: 'Сташка', theme: 'tiles' },
  { start: 16000, end: levelLength, name: 'Почти в музыкалке', theme: 'finish' },
];

type SectionPattern = {
  name: string;
  gaps: [number, number][];
  ledges: [number, number, number][];
};

// Positions are fractions of a section; ledge heights are relative to the ground.
export const sectionPatterns: SectionPattern[] = [
  { name: 'Лестница вверх', gaps: [], ledges: [[.15, 50, .15], [.38, 95, .15], [.64, 140, .15]] },
  { name: 'Лестница вниз', gaps: [], ledges: [[.15, 140, .15], [.38, 95, .15], [.64, 50, .15]] },
  { name: 'Два острова', gaps: [[.28, .36], [.64, .72]], ledges: [[.4, 55, .16]] },
  { name: 'Верхний маршрут', gaps: [], ledges: [[.1, 55, .15], [.32, 110, .2], [.58, 110, .22], [.84, 55, .12]] },
  { name: 'Арка', gaps: [[.47, .55]], ledges: [[.16, 50, .15], [.37, 100, .25], [.7, 50, .15]] },
  { name: 'Гребёнка', gaps: [], ledges: [[.12, 45, .1], [.3, 80, .1], [.48, 45, .1], [.66, 80, .1], [.84, 45, .1]] },
  { name: 'Разбитая лестница', gaps: [[.32, .4], [.69, .77]], ledges: [[.16, 50, .1], [.44, 80, .14], [.8, 50, .12]] },
  { name: 'Два этажа', gaps: [], ledges: [[.12, 50, .18], [.36, 100, .18], [.36, 45, .18], [.6, 100, .18], [.82, 50, .14]] },
  { name: 'Три переправы', gaps: [[.2, .28], [.47, .55], [.74, .82]], ledges: [[.32, 50, .1], [.59, 50, .1]] },
  { name: 'Длинная галерея', gaps: [], ledges: [[.1, 55, .13], [.3, 100, .46], [.82, 55, .12]] },
  { name: 'Вершина', gaps: [], ledges: [[.08, 45, .12], [.26, 90, .12], [.44, 140, .14], [.65, 90, .12], [.83, 45, .12]] },
  { name: 'Прыжки над провалом', gaps: [[.35, .43], [.58, .66]], ledges: [[.18, 55, .13], [.44, 85, .13], [.7, 55, .13]] },
];

export function generateLevel() {
  const platforms: Platform[] = [];
  const lightPositions: number[][] = [];
  const snowballs: { x: number; home: number; alive: boolean; y: number }[] = [];
  const checkpoints: { x: number; y: number }[] = [{ x: 110, y: 274 }];
  const decorations: { x: number; height: number; width: number; variant: number }[] = [];
  const sections: { x: number; name: string }[] = [];
  const random = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  let patternBag: number[] = [];
  function nextPattern() {
    if (!patternBag.length) {
      patternBag = sectionPatterns.map((_, index) => index);
      for (let index = patternBag.length - 1; index > 0; index--) {
        const other = random(0, index);
        [patternBag[index], patternBag[other]] = [patternBag[other], patternBag[index]];
      }
    }
    return sectionPatterns[patternBag.pop()!];
  }
  for (const zone of zones) {
    let x = zone.start;
    let segments = 0;
    while (x < zone.end) {
      const startDoor = zone.theme === 'home' && x < 200;
      const finishDoor = zone.theme === 'finish' && x >= finalHouseX;
      const endSection = startDoor || finishDoor;
      const boundary = startDoor ? 200 : zone.theme === 'finish' && !finishDoor ? finalHouseX : zone.end;
      let w = Math.min(endSection ? boundary - x : random(450, 650), boundary - x);
      if (boundary - x - w < 300) w = boundary - x;
      const y = zone.theme === 'bridge' ? 294 : 310;
      if (segments % 2 === 0) checkpoints.push({ x: x + 24, y: y - 36 });
      if (endSection) platforms.push({ x, y, w, h: 360 - y });
      else {
        const pattern = nextPattern();
        sections.push({ x, name: pattern.name });
        let groundStart = x;
        for (const [gapStart, gapEnd] of pattern.gaps) {
          const begin = x + Math.round(gapStart * w);
          const end = begin + Math.min(60, Math.round((gapEnd - gapStart) * w));
          platforms.push({ x: groundStart, y, w: begin - groundStart, h: 360 - y });
          groundStart = end;
        }
        platforms.push({ x: groundStart, y, w: x + w - groundStart, h: 360 - y });
        for (const [position, height, width] of pattern.ledges) {
          const px = x + Math.round(position * w);
          const pw = Math.round(width * w);
          platforms.push({ x: px, y: y - height, w: pw, h: 14 });
          lightPositions.push([px + pw / 2, y - height - 27]);
        }
        lightPositions.push([x + w - 50, y - 32]);
        const candidates = platforms.filter((platform) => platform.x >= x && platform.x < x + w && platform.h > 20 && platform.w > 220);
        for (const ground of candidates.slice(0, 2)) {
          const home = ground.x + ground.w / 2;
          snowballs.push({ x: home, home, alive: true, y: y - 12 });
        }
      }
      x += w;
      segments++;
    }
    for (let dx = zone.start; dx < zone.end; dx += random(75, 135)) decorations.push({ x: dx, height: random(100, 220), width: random(40, 82), variant: random(0, 3) });
  }
  return { platforms, lightPositions, snowballs, checkpoints, decorations, sections };
}
