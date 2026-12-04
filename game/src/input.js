// Keyboard input for SHIFTWORD. Physical keys are queued as plain events and
// taken once by the loop, so a press between two frames is never lost and
// never counted twice. The on-screen keyboard in render.js calls the same
// queue through pushKey(), so mouse/touch and physical keys behave alike.

export function createInput() {
  const queue = [];

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') queue.push({ type: 'enter' });
    else if (event.key === 'Backspace') queue.push({ type: 'backspace' });
    else if (event.key === '0') queue.push({ type: 'freeze' });
    else if (/^[a-zA-Z]$/.test(event.key)) queue.push({ type: 'letter', ch: event.key.toUpperCase() });
    else return;
    event.preventDefault();
  });

  return {
    pushKey(key) {
      if (key === 'ENTER') queue.push({ type: 'enter' });
      else if (key === 'BACK') queue.push({ type: 'backspace' });
      else if (key === 'FREEZE') queue.push({ type: 'freeze' });
      else if (/^[A-Z]$/.test(key)) queue.push({ type: 'letter', ch: key });
    },
    /** All queued events since the last call. */
    takeEvents() {
      return queue.splice(0, queue.length);
    },
  };
}
