import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';
import { createRandom } from './random.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');

const urlParams = new URLSearchParams(window.location.search);
const seed = Number(urlParams.get('seed')) || 12345;
const shot = urlParams.get('shot');

const rng = createRandom(seed);
const world = createWorld();
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const soundBank = new SoundBank();

let lastScreen = '';
let lastDialogue = '';

function updateStatus(screen, dialogue) {
  if (screen !== lastScreen || dialogue !== lastDialogue) {
    lastScreen = screen;
    lastDialogue = dialogue;
    if (statusEl) {
      statusEl.textContent = `Screen: ${screen}. ${dialogue}`;
    }
  }
}

if (shot) {
  stageShot(shot, world, renderer);
  updateStatus(world.state.screen, world.state.dialogue);
} else {
  function loop() {
    // Process input clicks
    const clicks = input.takeClicks();
    clicks.forEach(pos => {
      soundBank.ensure();
      if (world.state.screen === 'title') {
        world.handleKeyAction('start', soundBank);
      } else if (world.state.screen === 'won') {
        world.handleKeyAction('restart', soundBank);
      } else if (world.state.screen === 'play') {
        // Check inventory click first
        if (pos.y >= 385 && pos.y <= 445 && pos.x >= 660 && pos.x <= 940) {
          const idx = Math.floor((pos.x - 760) / 60);
          if (idx >= 0 && idx < world.state.inventory.length) {
            const ix = 760 + idx * 60;
            if (pos.x >= ix && pos.x <= ix + 45) {
              world.handleInventoryClick(world.state.inventory[idx], soundBank);
              return;
            }
          }
          if (world.state.selectedItem) {
            world.state.selectedItem = null;
            world.setDialogue('Deselected item.');
            soundBank.click();
          }
          return;
        }

        // Check hotspots via input.getHotspotAt
        const hotspotId = input.getHotspotAt(pos);
        if (hotspotId) {
          world.handleHotspotClick(hotspotId, soundBank);
        } else {
          // Empty space click clears selection
          if (world.state.selectedItem) {
            world.state.selectedItem = null;
            world.setDialogue('Deselected item.');
            soundBank.click();
          }
        }
      }
    });

    // Process actions (keys)
    const actions = input.takeActions();
    actions.forEach(action => {
      soundBank.ensure();
      if (action === 'mute') {
        soundBank.toggleMute();
      } else {
        world.handleKeyAction(action, soundBank);
      }
    });

    // Render & Update status
    const hover = input.getHoverHotspot();
    renderer.draw(world.state, hover);
    updateStatus(world.state.screen, world.state.dialogue);

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
