export function stageShot(name, world, renderer) {
  world.resetWorld();
  if (name === 'start') {
    world.state.screen = 'title';
    world.setDialogue('Mira stands in the quiet attic. Dusk settles outside.');
  } else if (name === 'play') {
    world.state.screen = 'play';
    world.state.lanternLit = true;
    world.state.trunkOpen = true;
    world.state.wickFound = true;
    world.state.wickFitted = true;
    world.state.inventory = ['key', 'oil'];
    world.state.selectedItem = 'oil';
    world.setDialogue('The lantern flares to life, casting a warm golden glow across the attic.');
  } else if (name === 'end') {
    world.state.screen = 'won';
    world.state.lanternLit = true;
    world.state.trunkOpen = true;
    world.state.wickFound = true;
    world.state.wickFitted = true;
    world.state.inventory = ['key', 'oil'];
    world.setDialogue('Dawn breaks over the sea. The light is safe until nightfall.');
  }
  if (renderer) {
    renderer.draw(world.state, null);
  }
  window.__shotReady = true;
  return {
    screen: world.state.screen,
    dialogue: world.state.dialogue
  };
}
