// Pointer and keyboard input. Pointer moves update the hovered hotspot (so the renderer can
// glow it and the cursor can turn into a pointer); pointer presses and the confirm keys are
// queued as one-shot actions and taken once by the loop, so a press between two frames is
// never lost and never counted twice. Arrow keys move between scenes, Escape goes back to
// the title screen.

export const ACTION_CLICK = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_LEFT = 4;
export const ACTION_RIGHT = 8;
export const ACTION_TITLE = 16;

export function createInput(canvas, toLogical, onHover) {
  let actions = 0;
  let clickPoint = null;

  canvas.addEventListener('pointermove', (event) => {
    onHover(toLogical(event.clientX, event.clientY));
  });
  canvas.addEventListener('pointerdown', (event) => {
    // The click keeps its own coordinates: a pointermove before the next frame must not
    // move the click somewhere else.
    clickPoint = toLogical(event.clientX, event.clientY);
    actions |= ACTION_CLICK;
    event.preventDefault();
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'ArrowLeft') {
      if (!event.repeat) actions |= ACTION_LEFT;
    } else if (event.code === 'ArrowRight') {
      if (!event.repeat) actions |= ACTION_RIGHT;
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_TITLE;
    } else return;
    event.preventDefault();
  });

  return {
    /** The pointerdown position in logical coordinates, or null; taken once. */
    takePoint() {
      const taken = clickPoint;
      clickPoint = null;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
