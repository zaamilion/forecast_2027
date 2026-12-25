import { useEffect, useRef, useState } from 'react';
import '../styles/hearth-platformer.css';
import { generateLevel, zones, levelLength, finalHouseX } from './hearthLevel';

const makeWorld = () => ({ ...generateLevel(), x: 110, y: 274, vy: 0, grounded: false, facing: 1, checkpoint: 110, checkpointY: 274, lights: new Set<number>(), shots: [] as { x: number; y: number; direction: number; life: number }[], cooldown: 0, invincible: 0, won: false, victoryTime: 0 });
export function HearthPlatformer({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(makeWorld());
  const controls = useRef({ left: false, right: false, jump: false, shoot: false });
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active || paused) controls.current = { left: false, right: false, jump: false, shoot: false };
  }, [active, paused]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;
    const ctx = context;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    element.width = 480 * ratio; element.height = 360 * ratio;
    let frame = 0;
    let previous = 0;
    function rect(x: number, y: number, w: number, h: number, color: string) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
    function circle(x: number, y: number, radius: number, color: string) { ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
    function house(x: number, glow: number) {
      rect(x, 118, 380, 192, '#a74638');
      rect(x - 5, 113, 390, 9, '#e1d7bc'); rect(x, 206, 380, 10, '#e8dfc9');
      rect(x, 296, 380, 14, '#e4dfd0');
      ctx.fillStyle = '#b44b39'; ctx.beginPath(); ctx.moveTo(x + 135, 120); ctx.lineTo(x + 135, 73); ctx.lineTo(x + 175, 45); ctx.lineTo(x + 215, 73); ctx.lineTo(x + 215, 120); ctx.fill();
      rect(x + 139, 76, 8, 155, '#f0e2c6'); rect(x + 206, 76, 8, 155, '#f0e2c6'); rect(x + 147, 94, 59, 9, '#f0e2c6');
      rect(x + 160, 240, 33, 70, '#302824'); rect(x + 155, 232, 43, 9, '#eee3cb');
      for (const row of [0, 1]) for (const col of [0, 1, 2, 3, 4]) {
        if (col === 2) continue;
        const wx = x + 20 + col * 70; const wy = 140 + row * 93;
        rect(wx - 6, wy - 8, 39, 65, '#ede3ce'); rect(wx - 10, wy - 11, 47, 5, '#d7ceb9');
        rect(wx, wy, 27, 45, glow > col * .14 ? '#ffce67' : '#273d44');
        if (glow > col * .14) { ctx.save(); ctx.globalAlpha = .17; rect(wx - 10, wy - 10, 47, 65, '#ffc45b'); ctx.restore(); }
        rect(wx + 12, wy, 3, 45, '#a79776'); rect(wx, wy + 20, 27, 3, '#a79776');
      }
      for (const px of [0, 123, 245, 372]) rect(x + px, 122, 8, 177, '#ece0c5');
      rect(x - 8, 109, 400, 5, '#f5f2e7');
    }
    function tick(now: number) {
      const state = world.current;
      const { platforms, lightPositions } = state;
      const dt = previous ? Math.min((now - previous) / 1000, .033) : 0; previous = now;
      const running = active && started && !paused && !document.hidden;
      if (running && !state.won) {
        const input = controls.current;
        const speed = (Number(input.right) - Number(input.left)) * 165;
        if (speed) state.facing = Math.sign(speed);
        if (input.jump && state.grounded) { state.vy = -470; state.grounded = false; }
        input.jump = false;
        state.cooldown -= dt; state.invincible -= dt;
        if (input.shoot && state.cooldown <= 0) { state.shots.push({ x: state.x + 12, y: state.y + 17, direction: state.facing, life: .9 }); state.cooldown = .35; }
        state.x = Math.max(0, Math.min(levelLength - 28, state.x + speed * dt));
        const oldBottom = state.y + 36;
        state.vy += 1100 * dt; state.y += state.vy * dt; state.grounded = false;
        for (const platform of platforms) if (state.vy >= 0 && state.x + 24 > platform.x && state.x < platform.x + platform.w && oldBottom <= platform.y + 2 && state.y + 36 >= platform.y) { state.y = platform.y - 36; state.vy = 0; state.grounded = true; }
        for (const checkpoint of state.checkpoints) if (state.x >= checkpoint.x && checkpoint.x > state.checkpoint) { state.checkpoint = checkpoint.x; state.checkpointY = checkpoint.y; }
        for (let index = 0; index < lightPositions.length; index++) { const [x, y] = lightPositions[index]; if (Math.abs(state.x + 12 - x) < 24 && Math.abs(state.y + 18 - y) < 29 && !state.lights.has(index)) { state.lights.add(index); setCount(state.lights.size); } }
        for (const shot of state.shots) { shot.x += shot.direction * 330 * dt; shot.life -= dt; }
        state.shots = state.shots.filter((shot) => shot.life > 0);
        for (const ball of state.snowballs) {
          if (!ball.alive) continue;
          ball.x = ball.home + Math.sin(now / 750 + ball.home) * 55;
          if (state.shots.some((shot) => Math.abs(shot.x - ball.x) < 20 && Math.abs(shot.y - ball.y) < 26)) { ball.alive = false; continue; }
          if (Math.abs(state.x + 12 - ball.x) < 23 && state.y + 36 > ball.y - 16 && state.y < ball.y + 12 && state.invincible <= 0) {
            if (state.vy > 0 && oldBottom < ball.y - 7) { ball.alive = false; state.vy = -285; }
            else { state.x = state.checkpoint; state.y = state.checkpointY; state.vy = 0; state.invincible = 1.5; }
          }
        }
        if (state.y > 410) { state.x = state.checkpoint; state.y = state.checkpointY; state.vy = 0; state.invincible = 1.5; }
        if (state.x > finalHouseX + 170) { state.won = true; setWon(true); }
      }
      if (running && state.won) state.victoryTime += dt;
      const camera = state.won ? finalHouseX - 40 : Math.max(0, Math.min(levelLength - 480, state.x - 145));
      const zone = zones.find((item) => state.x >= item.start && state.x < item.end) ?? zones[0];
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      rect(0, 0, 480, 360, '#132f37');
      const sky = ctx.createLinearGradient(0, 0, 0, 310); sky.addColorStop(0, zone.theme === 'alley' ? '#090f22' : '#102c39'); sky.addColorStop(1, zone.theme === 'alley' ? '#26313d' : '#74958c'); ctx.fillStyle = sky; ctx.fillRect(0, 0, 480, 310);
      circle(389, 47, 22, '#f5e8b6');
      ctx.save(); ctx.translate(-camera, 0);
      for (const decoration of state.decorations) {
        const { x, height, width, variant } = decoration;
        if (x + 140 < camera || x > camera + 520) continue;
        const theme = zones.find((item) => x >= item.start && x < item.end)?.theme;
        if (theme === 'forest') {
          rect(x + width / 2 - 4, 310 - height, 8, height, '#493d31');
          for (let tier = 0; tier < 3; tier++) {
            const top = 310 - height + tier * 32;
            ctx.beginPath(); ctx.moveTo(x + width / 2, top); ctx.lineTo(x - tier * 8, top + 90); ctx.lineTo(x + width + tier * 8, top + 90); ctx.fillStyle = ['#1a4b3b', '#225d45', '#29684c'][tier]; ctx.fill();
            ctx.beginPath(); ctx.moveTo(x + width / 2, top); ctx.lineTo(x + width / 2 - 12, top + 24); ctx.lineTo(x + width / 2 + 11, top + 24); ctx.fillStyle = '#c9dcd0'; ctx.fill();
          }
        } else if (theme === 'alley') {
          rect(x, 310 - height, width, height, ['#252a37', '#32333f', '#3c3438', '#222b37'][variant]);
          rect(x - 3, 307 - height, width + 6, 5, '#a7b9b5');
          for (let wy = 330 - height; wy < 290; wy += 31) for (let wx = x + 8; wx < x + width - 8; wx += 22) rect(wx, wy, 10, 15, variant === 1 ? '#c29c54' : '#131d2b');
          if (variant === 2) { rect(x + 10, 280, 20, 30, '#1a1d23'); rect(x + 5, 272, 30, 5, '#62616a'); }
        } else if (theme === 'bridge') {
          rect(x, 316, width, 44, '#102d40');
          rect(x + 5, 96, 7, 215, '#5c727c');
          ctx.strokeStyle = '#718995'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 8, 100); ctx.lineTo(x + 115, 286); ctx.moveTo(x + 8, 286); ctx.lineTo(x + 115, 100); ctx.stroke();
          rect(x, 94, 135, 7, '#89999d'); rect(x, 274, 135, 4, '#aab4ae');
        } else if (theme === 'home' || theme === 'finish') {
          if (x > 320 && x < finalHouseX - 40) {
            rect(x, 277, width, 5, '#d6d1bc');
            for (let post = 0; post < width; post += 14) rect(x + post, 266, 5, 44, '#b8c2ad');
            if (variant === 1) { rect(x + 10, 203, 4, 107, '#364b42'); circle(x + 12, 198, 8, '#f3d37e'); }
            if (variant === 2) { circle(x + width / 2, 295, 15, '#35644a'); rect(x + width / 2 - 15, 281, 30, 4, '#dae6d6'); }
          }
        } else if (theme === 'tiles') {
          rect(x + 10, 246, 30, 4, '#9e8058'); rect(x + 13, 250, 4, 60, '#35453d'); rect(x + 34, 250, 4, 60, '#35453d');
          if (variant === 1) { rect(x + 58, 210, 4, 100, '#3e5149'); circle(x + 60, 205, 8, '#f3d37e'); }
        }
      }
      // The starting building is a separate landmark, not a reskin of the finish.
      rect(0, 45, 310, 265, '#e5e3d6'); rect(0, 38, 315, 10, '#f7f6ec');
      for (let floor = 0; floor < 4; floor++) for (let column = 0; column < 5; column++) { const x = 20 + column * 57; const y = 65 + floor * 53; rect(x - 3, y - 3, 30, 36, '#b8c5c0'); rect(x, y, 24, 30, '#758f95'); rect(x + 10, y, 3, 30, '#e6e4d7'); }
      rect(95, 254, 44, 56, '#354740'); rect(113, 279, 4, 4, '#f7d58d');
      house(finalHouseX, state.victoryTime);
      for (const platform of platforms) {
        if (platform.x + platform.w < camera || platform.x > camera + 480) continue;
        const theme = zones.find((item) => platform.x >= item.start && platform.x < item.end)?.theme;
        rect(platform.x, platform.y, platform.w, platform.h, theme === 'bridge' ? '#576875' : theme === 'tiles' ? '#93877c' : '#385246');
        rect(platform.x, platform.y, platform.w, 6, '#eaf2de'); rect(platform.x, platform.y + 6, platform.w, 4, '#a9c5b4');
        if (theme === 'tiles' && platform.h > 20) for (let x = platform.x; x < platform.x + platform.w; x += 24) { rect(x, platform.y + 10, 1, 50, '#5a625d'); rect(x, platform.y + 27, 24, 1, '#5a625d'); }
        if (theme === 'bridge' && platform.h > 20) for (let x = platform.x; x < platform.x + platform.w; x += 18) { rect(x, platform.y + 8, 10, 5, '#bcb09a'); rect(x, platform.y + 18, 18, 3, '#222e3a'); }
      }
      for (const checkpoint of state.checkpoints) { const x = checkpoint.x; rect(x, 235, 4, 75, '#594d3c'); rect(x - 7, 222, 18, 19, state.checkpoint >= x ? '#ffda71' : '#c4b786'); rect(x - 9, 219, 22, 4, '#24382e'); }
      lightPositions.forEach(([x, y], index) => { if (!state.lights.has(index)) { circle(x, y + Math.sin(now / 250 + index) * 3, 6, '#ffe29a'); circle(x - 1, y - 2 + Math.sin(now / 250 + index) * 3, 2, '#fffbea'); } });
      for (const ball of state.snowballs) if (ball.alive) { circle(ball.x, ball.y, 12, '#edf3e6'); ctx.strokeStyle = '#a4beb7'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ball.x, ball.y, 7, now / 180, now / 180 + 4); ctx.stroke(); }
      for (const shot of state.shots) { ctx.strokeStyle = '#ffdb77'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(shot.x, shot.y, 13, shot.direction > 0 ? -.9 : 2.2, shot.direction > 0 ? .9 : 4.1); ctx.stroke(); }
      if (state.invincible <= 0 || Math.floor(now / 100) % 2) {
        const x = state.x; const y = state.y;
        rect(x + 3, y + 26, 7, 10, '#233044'); rect(x + 16, y + 26, 7, 10, '#233044');
        rect(x + 1, y + 34, 10, 4, '#18232c'); rect(x + 15, y + 34, 12, 4, '#18232c');
        rect(x + 2, y + 11, 22, 17, '#c9683b'); circle(x + 13, y + 5, 9, '#eab58b');
        rect(x + 3, y - 5, 20, 7, '#c7373c'); rect(x + 18, y - 1, 9, 4, '#c7373c'); circle(x + 5, y - 5, 4, '#fff0cc');
        circle(x + (state.facing > 0 ? 17 : 9), y + 4, 1.5, '#21312f');
        ctx.fillStyle = '#e9b65f'; ctx.beginPath(); ctx.moveTo(x + 11, y + 14); ctx.lineTo(x + 25, y + 27); ctx.lineTo(x + 4, y + 27); ctx.fill(); rect(x + 13, y + 10, 3, 15, '#78522d');
      }
      if (state.won) for (let index = 0; index < 12; index++) { const x = finalHouseX + 10 + index * 29; circle(x, 113 + Math.sin(index) * 3, 3, index % 2 ? '#fcea8a' : '#ed7e64'); }
      ctx.restore();
      if (!state.won) { rect(10, 10, 235, 27, '#102a28cc'); ctx.font = '12px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff0bd'; ctx.fillText(zone.name, 20, 28); rect(10, 41, 460, 3, '#cedbba33'); rect(10, 41, Math.min(460, state.x / (finalHouseX + 170) * 460), 3, '#f4d57d'); }
      for (let index = 0; index < 35; index++) circle((index * 83 + now / 50) % 490, (index * 47 + now / 65) % 360, 1 + index % 2 * .5, '#e8efdf88');
      if (state.won) { rect(110, 30, 260, 54, '#102a28dc'); ctx.fillStyle = '#ffe4a0'; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center'; ctx.fillText('Победа!', 240, 68); }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, started, paused]);

  function restart() { world.current = makeWorld(); setCount(0); setWon(false); setPaused(false); setStarted(true); canvas.current?.focus(); }
  return <div className="hearth-game" onKeyDown={(event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyX'].includes(event.code)) event.preventDefault();
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') controls.current.left = true;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') controls.current.right = true;
    if ((event.code === 'ArrowUp' || event.code === 'Space' || event.code === 'KeyW') && !event.repeat) controls.current.jump = true;
    if (event.code === 'KeyX') controls.current.shoot = true;
  }} onKeyUp={(event) => { if (['ArrowLeft', 'KeyA'].includes(event.code)) controls.current.left = false; if (['ArrowRight', 'KeyD'].includes(event.code)) controls.current.right = false; if (event.code === 'KeyX') controls.current.shoot = false; }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) controls.current = { left: false, right: false, jump: false, shoot: false }; }}>
    <div className="hearth-hud"><span>ДОЙТИ ДО МУЗЫКАЛКИ</span><span>ОГОНЬКИ {count} / {world.current.lightPositions.length}</span></div>
    <div className="hearth-screen"><canvas ref={canvas} tabIndex={0} aria-label="Платформер: доберись до дома, собирая огоньки. Стрелки — движение, пробел — прыжок, X — балалайка." />{!started && <div className="hearth-start"><p>Доберись до музыкалки.<br />Прыгай через провалы и снежки.<br />Балалайка разбивает снежки.</p><button onClick={restart}>Играть</button></div>}</div>
    {!won && <div className="hearth-controls">{(['left', 'right', 'jump', 'shoot'] as const).map((action) => <button key={action} aria-label={{ left: 'Влево', right: 'Вправо', jump: 'Прыжок', shoot: 'Балалайка' }[action]} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); controls.current[action] = true; }} onPointerUp={() => { controls.current[action] = false; }} onPointerCancel={() => { controls.current[action] = false; }} onLostPointerCapture={() => { controls.current[action] = false; }}><svg viewBox="0 0 32 32" aria-hidden="true">{action === 'shoot' ? <><path d="M16 4v13M16 10l10 17H6z" /><path d="M13 18h6" /></> : <path d="M7 16h18M17 8l8 8-8 8" transform={`rotate(${action === 'left' ? 180 : action === 'jump' ? -90 : 0} 16 16)`} />}</svg></button>)}</div>}
    <div className="hearth-actions">{started && !won && <button onClick={() => setPaused((value) => !value)}>{paused ? 'Продолжить' : 'Пауза'}</button>}{started && <button onClick={restart}>Заново</button>}</div>
  </div>;
}
