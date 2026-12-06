import { HOTSPOTS, ITEMS } from './config.js';

export function createWorld() {
  const state = {
    screen: 'title', // 'title' | 'play' | 'won'
    selectedItem: null, // 'key' | 'oil' | 'wick' | null
    lanternLit: false,
    trunkOpen: false,
    wickFound: false,
    wickFitted: false,
    won: false,
    dialogue: 'Mira stands in the quiet attic. Dusk settles outside.',
    examined: new Set(),
    inventory: ['key', 'oil'],
    focusedHotspotIndex: 0
  };

  const hotspots = HOTSPOTS.map(h => ({ ...h }));

  function setDialogue(text) {
    state.dialogue = text;
  }

  function selectItem(itemId) {
    if (state.selectedItem === itemId) {
      state.selectedItem = null;
      setDialogue('Deselected item.');
    } else {
      state.selectedItem = itemId;
      const item = ITEMS[itemId];
      setDialogue(item ? `Selected ${item.name}.` : '');
    }
  }

  function handleHotspotClick(hotspotId, soundBank) {
    const hs = hotspots.find(h => h.id === hotspotId);
    if (!hs) return;

    state.examined.add(hotspotId);

    if (hotspotId === 'lantern') {
      if (state.lanternLit) {
        setDialogue('The lantern burns brightly, filling the room with steady amber light.');
        if (soundBank) soundBank.click();
      } else if (state.selectedItem === 'oil') {
        if (state.wickFitted) {
          state.lanternLit = true;
          state.selectedItem = null;
          state.inventory = state.inventory.filter(i => i !== 'oil');
          setDialogue('The lantern flares to life, casting a warm golden glow across the attic.');
          if (soundBank) soundBank.chime();
        } else {
          setDialogue('The lantern needs a wick before adding oil.');
          if (soundBank) soundBank.click();
        }
      } else if (state.selectedItem === 'wick') {
        if (state.wickFitted) {
          setDialogue('The lantern already has a wick fitted.');
          if (soundBank) soundBank.click();
        } else {
          state.wickFitted = true;
          state.inventory = state.inventory.filter(i => i !== 'wick');
          state.selectedItem = null;
          setDialogue('You fit the spare wick into the lantern burner.');
          if (soundBank) soundBank.chime();
        }
      } else if (state.selectedItem) {
        setDialogue("That won't work on the lantern.");
        if (soundBank) soundBank.click();
      } else {
        if (state.wickFitted) {
          setDialogue('An old brass lantern on the sturdy wooden table. The wick is fitted, but it needs oil.');
        } else {
          setDialogue(hs.lookText);
        }
        if (soundBank) soundBank.click();
      }
    } else if (hotspotId === 'trunk') {
      if (state.selectedItem === 'key') {
        if (state.trunkOpen) {
          setDialogue('The trunk is already open.');
          if (soundBank) soundBank.click();
        } else {
          state.trunkOpen = true;
          state.selectedItem = null;
          state.inventory = state.inventory.filter(i => i !== 'key');
          setDialogue('The brass key turns with a satisfying click, opening the trunk and revealing a spare wick.');
          if (soundBank) soundBank.thunk();
        }
      } else if (state.trunkOpen) {
        if (!state.wickFound) {
          state.wickFound = true;
          if (!state.inventory.includes('wick')) state.inventory.push('wick');
          setDialogue('You inspect the open trunk and take the spare cotton wick.');
          if (soundBank) soundBank.thunk();
        } else {
          setDialogue('The dusty wooden trunk is open and empty.');
          if (soundBank) soundBank.click();
        }
      } else if (state.selectedItem) {
        setDialogue("That doesn't fit the trunk lock.");
        if (soundBank) soundBank.click();
      } else {
        setDialogue(hs.lookText);
        if (soundBank) soundBank.click();
      }
    } else if (hotspotId === 'window') {
      if (state.lanternLit) {
        state.screen = 'won';
        state.won = true;
        setDialogue('Dawn breaks over the sea. The light is safe until nightfall.');
        if (soundBank) soundBank.dawn();
      } else {
        if (state.selectedItem) {
          setDialogue("You cannot use that on the window.");
          if (soundBank) soundBank.click();
        } else {
          setDialogue('It is too dark to open the shutter fully. The lighthouse lamp must be relit first.');
          if (soundBank) soundBank.click();
        }
      }
    }
  }

  function handleInventoryClick(itemId, soundBank) {
    if (state.inventory.includes(itemId)) {
      selectItem(itemId);
      if (soundBank) soundBank.click();
    }
  }

  function handleKeyAction(action, soundBank) {
    if (state.screen === 'title') {
      if (action === 'activate' || action === 'click' || action === 'start') {
        state.screen = 'play';
        setDialogue('Mira looks around the attic. The lantern must be relit before dawn.');
        if (soundBank) {
          soundBank.ensure();
          soundBank.click();
        }
      }
      return;
    }

    if (state.screen === 'won') {
      if (action === 'restart' || action === 'r') {
        resetWorld();
        setDialogue('The attic is quiet once more. A new night begins.');
        if (soundBank) soundBank.click();
      }
      return;
    }

    if (state.screen === 'play') {
      if (action === 'next_focus') {
        state.focusedHotspotIndex = (state.focusedHotspotIndex + 1) % hotspots.length;
        const focused = hotspots[state.focusedHotspotIndex];
        setDialogue(`Focused on ${focused.name}. Press Enter or Space to examine/use.`);
        if (soundBank) soundBank.click();
      } else if (action === 'activate_focus') {
        const focused = hotspots[state.focusedHotspotIndex];
        if (focused) {
          handleHotspotClick(focused.id, soundBank);
        }
      } else if (action === 'select_1') {
        if (state.inventory[0]) selectItem(state.inventory[0]);
        if (soundBank) soundBank.click();
      } else if (action === 'select_2') {
        if (state.inventory[1]) selectItem(state.inventory[1]);
        if (soundBank) soundBank.click();
      } else if (action === 'select_3') {
        if (state.inventory[2]) selectItem(state.inventory[2]);
        if (soundBank) soundBank.click();
      } else if (action === 'clear') {
        state.selectedItem = null;
        setDialogue('Cleared selection.');
        if (soundBank) soundBank.click();
      }
    }
  }

  function resetWorld() {
    state.screen = 'title';
    state.selectedItem = null;
    state.lanternLit = false;
    state.trunkOpen = false;
    state.wickFound = false;
    state.wickFitted = false;
    state.won = false;
    state.inventory = ['key', 'oil'];
    state.examined.clear();
    state.focusedHotspotIndex = 0;
  }

  return {
    state,
    hotspots,
    handleHotspotClick,
    handleInventoryClick,
    handleKeyAction,
    setDialogue,
    resetWorld
  };
}
