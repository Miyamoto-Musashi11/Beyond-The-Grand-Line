/**
 * Shared touch input state. The DOM joystick writes it; the Phaser scene reads it.
 * Keeping this outside Phaser means the touch UI has no engine dependency.
 */
export const touchState = {
  x: 0,
  y: 0,
  interact: false,
};

export function queueInteract(): void {
  touchState.interact = true;
}

export function consumeInteract(): boolean {
  if (!touchState.interact) return false;
  touchState.interact = false;
  return true;
}

export function resetTouchState(): void {
  touchState.x = 0;
  touchState.y = 0;
  touchState.interact = false;
}
