import { HOTSPOTS } from './config.js';

export function createInput(canvas) {
  let clicks = [];
  let actions = [];
  let hoverHotspot = null;

  function scaleCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function getHotspotAt(pos) {
    for (const hs of HOTSPOTS) {
      if (hs.id === 'window') {
        const cx = hs.x + hs.w / 2;
        const cy = hs.y + hs.h / 2;
        const r = hs.w / 2;
        if (Math.hypot(pos.x - cx, pos.y - cy) <= r) {
          return hs.id;
        }
      } else {
        if (pos.x >= hs.x && pos.x <= hs.x + hs.w && pos.y >= hs.y && pos.y <= hs.y + hs.h) {
          return hs.id;
        }
      }
    }
    return null;
  }

  canvas.addEventListener('click', (e) => {
    const pos = scaleCoords(e.clientX, e.clientY);
    clicks.push(pos);
  });

  canvas.addEventListener('mousemove', (e) => {
    const pos = scaleCoords(e.clientX, e.clientY);
    hoverHotspot = getHotspotAt(pos);
  });

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (e.key === 'Tab') {
      e.preventDefault();
      actions.push('next_focus');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      actions.push('activate_focus');
    } else if (key === '1') {
      actions.push('select_1');
    } else if (key === '2') {
      actions.push('select_2');
    } else if (key === '3') {
      actions.push('select_3');
    } else if (e.key === 'Escape') {
      actions.push('clear');
    } else if (key === 'm') {
      actions.push('mute');
    } else if (key === 'r') {
      actions.push('restart');
    }
  });

  function takeClicks() {
    const res = clicks;
    clicks = [];
    return res;
  }

  function takeActions() {
    const res = actions;
    actions = [];
    return res;
  }

  function getHoverHotspot() {
    return hoverHotspot;
  }

  return { takeClicks, takeActions, getHoverHotspot, getHotspotAt };
}
