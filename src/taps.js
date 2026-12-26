// Many people tap twice, as if on a computer. The second tap must not press whatever comes next in the same place.
let tapped = { at: -1000, x: 0, y: 0 };
document.addEventListener('click', event => {
  if (!event.detail) return;                                                        // from the keyboard or a screen reader
  const { timeStamp: at, clientX: x, clientY: y } = event;
  const twice = at - tapped.at < 350 && Math.hypot(x - tapped.x, y - tapped.y) < 30 && !event.target.closest('[data-a=digit]');
  if (!twice) { tapped = { at, x, y }; return; }
  event.stopPropagation(); event.preventDefault();
}, true);
