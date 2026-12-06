import { COLORS, ITEMS, HOTSPOTS } from './config.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let frameCount = 0;

  function draw(state, hoverHotspot = null) {
    frameCount++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Background / Room Walls
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 360);
    wallGrad.addColorStop(0, '#1a1226');
    wallGrad.addColorStop(1, '#2c203b');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, 960, 360);

    // Wooden Beams / Architecture
    ctx.fillStyle = COLORS.woodDark;
    ctx.fillRect(0, 0, 960, 24);
    ctx.fillRect(100, 0, 28, 360);
    ctx.fillRect(830, 0, 28, 360);

    // Floorboards
    const floorGrad = ctx.createLinearGradient(0, 360, 0, 540);
    floorGrad.addColorStop(0, '#362417');
    floorGrad.addColorStop(1, '#22150c');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 360, 960, 180);

    ctx.strokeStyle = '#1a1008';
    ctx.lineWidth = 2;
    for (let y = 390; y < 540; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(960, y);
      ctx.stroke();
    }
    // Perspective planks
    ctx.beginPath();
    ctx.moveTo(480, 360); ctx.lineTo(200, 540);
    ctx.moveTo(480, 360); ctx.lineTo(500, 540);
    ctx.moveTo(480, 360); ctx.lineTo(800, 540);
    ctx.strokeStyle = '#27190e';
    ctx.stroke();

    // 2. Round Window (x: 420, y: 70, w: 120, h: 120 -> centre 480, 130, radius 60)
    ctx.save();
    ctx.beginPath();
    ctx.arc(480, 130, 60, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const isWon = state.screen === 'won';
    const skyGrad = ctx.createLinearGradient(480, 70, 480, 190);
    if (isWon || state.lanternLit) {
      skyGrad.addColorStop(0, '#ff9933');
      skyGrad.addColorStop(0.5, '#ffcc66');
      skyGrad.addColorStop(1, '#6699cc');
    } else {
      skyGrad.addColorStop(0, '#1b102b');
      skyGrad.addColorStop(0.6, '#3d244e');
      skyGrad.addColorStop(1, '#241a2e');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(420, 70, 120, 120);

    // Sea horizon inside window
    ctx.fillStyle = COLORS.sea;
    ctx.fillRect(420, 150, 120, 40);

    // Stars if dusk
    if (!isWon && !state.lanternLit) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(450, 90, 2, 2);
      ctx.fillRect(510, 100, 2, 2);
      ctx.fillRect(490, 85, 1.5, 1.5);
    }
    ctx.restore();

    // Window Frame & Crossbars
    ctx.strokeStyle = COLORS.woodDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(480, 130, 63, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(480, 70); ctx.lineTo(480, 190);
    ctx.moveTo(420, 130); ctx.lineTo(540, 130);
    ctx.stroke();

    // 3. Table (centre-left)
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(220, 310, 210, 20); // Tabletop
    ctx.fillRect(235, 330, 15, 90);  // Left leg
    ctx.fillRect(400, 330, 15, 90);  // Right leg
    // Table shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(220, 420, 210, 15);

    // 4. Mira (Lantern Keeper) standing near table
    ctx.fillStyle = COLORS.teal;
    ctx.beginPath();
    ctx.ellipse(170, 340, 30, 50, 0, 0, Math.PI * 2); // Body / cloak
    ctx.fill();
    // Head & Hair
    ctx.fillStyle = '#bfa89b';
    ctx.beginPath();
    ctx.arc(170, 275, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2f1d';
    ctx.beginPath();
    ctx.arc(170, 270, 17, Math.PI, Math.PI * 2);
    ctx.fill();

    // 5. Brass Lantern on table (lx = 300, ly = 260)
    const lx = 300, ly = 260;
    // Lantern glow if lit
    if (state.lanternLit) {
      const glow = ctx.createRadialGradient(lx + 20, ly + 40, 10, lx + 20, ly + 40, 180);
      glow.addColorStop(0, 'rgba(255, 200, 100, 0.45)');
      glow.addColorStop(0.5, 'rgba(255, 150, 50, 0.15)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 120, ly - 100, 300, 300);
    }

    // Lantern body
    ctx.fillStyle = COLORS.brassDark;
    ctx.fillRect(lx + 10, ly + 75, 30, 15); // Base
    ctx.fillStyle = COLORS.glass;
    ctx.fillRect(lx + 12, ly + 25, 26, 50); // Glass chimney
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(lx + 8, ly + 15, 34, 12);  // Top cap
    ctx.beginPath();
    ctx.arc(lx + 25, ly + 10, 10, Math.PI, 0); // Handle ring
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Wick if fitted but not lit
    if (state.wickFitted && !state.lanternLit) {
      ctx.fillStyle = '#d4c5b9';
      ctx.fillRect(lx + 23, ly + 42, 4, 15);
    }

    // Flame inside lantern if lit
    if (state.lanternLit) {
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.ellipse(lx + 25, ly + 50, 5, 12 + Math.sin(frameCount * 0.2) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(lx + 25, ly + 48, 2, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Dusty Wooden Trunk on right (tx = 670, ty = 340)
    const tx = 670, ty = 340;
    ctx.fillStyle = COLORS.woodDark;
    ctx.fillRect(tx, ty, 190, 100);
    // Brass corners and straps
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(tx, ty, 190, 12); // Top rim
    ctx.fillRect(tx, ty + 40, 190, 8); // Middle strap
    ctx.fillRect(tx, ty, 12, 100); // Left edge
    ctx.fillRect(tx + 178, ty, 12, 100); // Right edge
    // Lock plate
    ctx.fillRect(tx + 82, ty + 35, 26, 30);
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(tx + 95, ty + 50, 5, 0, Math.PI * 2);
    ctx.fill();

    if (state.trunkOpen) {
      // Open lid drawn angled up
      ctx.fillStyle = COLORS.wood;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 20, ty - 50);
      ctx.lineTo(tx + 210, ty - 50);
      ctx.lineTo(tx + 190, ty);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.brass;
      ctx.lineWidth = 3;
      ctx.stroke();

      // If wick not found yet, draw a hint of wick inside trunk
      if (!state.wickFound) {
        ctx.fillStyle = '#e8dccc';
        ctx.fillRect(tx + 70, ty + 20, 30, 10);
      }
    }

    // 7. Hotspot Shimmer / Highlight Rings using HOTSPOTS config
    if (state.screen === 'play') {
      HOTSPOTS.forEach((hs, idx) => {
        const isHover = hoverHotspot === hs.id || (state.focusedHotspotIndex === idx);
        if (isHover) {
          ctx.strokeStyle = COLORS.highlight;
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          if (hs.id === 'window') {
            const cx = hs.x + hs.w / 2;
            const cy = hs.y + hs.h / 2;
            const r = hs.w / 2 + 6;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.strokeRect(hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12);
          }
          ctx.setLineDash([]);
        }
      });
    }

    // 8. UI / Dialogue Bar at bottom
    ctx.fillStyle = 'rgba(13, 10, 20, 0.9)';
    ctx.fillRect(0, 460, 960, 80);
    ctx.strokeStyle = COLORS.tealLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 460); ctx.lineTo(960, 460);
    ctx.stroke();

    ctx.fillStyle = COLORS.text;
    ctx.font = '18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.dialogue, 40, 505);

    // 9. Inventory Strip
    if (state.screen === 'play') {
      ctx.fillStyle = 'rgba(21, 16, 33, 0.85)';
      ctx.fillRect(660, 385, 280, 60);
      ctx.strokeStyle = COLORS.tealLight;
      ctx.lineWidth = 1;
      ctx.strokeRect(660, 385, 280, 60);

      ctx.fillStyle = COLORS.mutedText;
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('INVENTORY', 675, 405);

      state.inventory.forEach((itemId, i) => {
        const item = ITEMS[itemId];
        if (!item) return;
        const ix = 760 + i * 60;
        const iy = 395;
        const isSelected = state.selectedItem === itemId;

        ctx.fillStyle = isSelected ? COLORS.tealLight : '#221a35';
        ctx.strokeStyle = isSelected ? COLORS.highlight : COLORS.brassDark;
        ctx.lineWidth = isSelected ? 3 : 1.5;
        ctx.fillRect(ix, iy, 45, 40);
        ctx.strokeRect(ix, iy, 45, 40);

        // Simple icon drawing
        ctx.fillStyle = COLORS.text;
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        let label = item.name.split(' ')[0];
        ctx.fillText(label, ix + 22.5, iy + 25);
        ctx.textAlign = 'left';
      });
    }

    // 10. Title Screen Overlay
    if (state.screen === 'title') {
      ctx.fillStyle = 'rgba(13, 10, 20, 0.85)';
      ctx.fillRect(0, 0, 960, 540);

      ctx.fillStyle = COLORS.brass;
      ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("The Lantern Keeper's Attic", 480, 180);

      ctx.fillStyle = COLORS.mutedText;
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('Relight the old lighthouse lamp before dawn.', 480, 230);

      ctx.fillStyle = COLORS.text;
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText('Controls: Click hotspots & items | Tab to cycle | Enter/Space to use | M to mute', 480, 360);

      ctx.fillStyle = COLORS.highlight;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('Click anywhere or press Enter to begin', 480, 440);
      ctx.textAlign = 'left';
    }

    // 11. Won Screen Overlay
    if (state.screen === 'won') {
      ctx.fillStyle = 'rgba(13, 10, 20, 0.75)';
      ctx.fillRect(0, 0, 960, 540);

      ctx.fillStyle = COLORS.skyDawn;
      ctx.font = 'bold 40px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Dawn Breaks Over The Sea', 480, 180);

      ctx.fillStyle = COLORS.text;
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('The lighthouse lamp is safe until nightfall.', 480, 240);

      ctx.fillStyle = COLORS.highlight;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText('Press R or click to play again', 480, 380);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
