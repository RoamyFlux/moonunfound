// Read the same sprites and progress as the star map each time the index opens.
export function initWorldIndex(nodes: HTMLAnchorElement[]) {
  const trigger = document.querySelector<HTMLButtonElement>('#open-worlds')!;
  const dialog = document.querySelector<HTMLDialogElement>('#world-index')!;
  const links = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('nav a'));
  const counter = dialog.querySelector('#index-count')!;
  trigger.hidden = false;
  trigger.onclick = () => {
    let visited = 0;
    nodes.forEach((node, i) => {
      const link = links[i];
      const seen = node.classList.contains('charted');
      if (seen) visited++;
      link.classList.toggle('seen', seen);
      if (node.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      link.setAttribute('aria-label', node.querySelector('.orbit-label')!.textContent + (seen ? ', visited' : ', unvisited'));
      const source = node.querySelector('canvas')!;
      const image = link.querySelector('canvas')!;
      image.width = source.width;
      image.height = source.height;
      image.getContext('2d')?.drawImage(source, 0, 0);
    });
    counter.textContent = visited + ' of ' + nodes.length + ' visited';
    dialog.showModal();
    dialog.querySelector<HTMLAnchorElement>('a[aria-current]')?.focus();
  };
  dialog.addEventListener('keydown', event => {
    if (event.metaKey || event.altKey || event.ctrlKey) return;
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    const count = links.length;
    const columns = matchMedia('(min-width:540px) and (max-height:540px)').matches ? 2 : 1;
    const moves:Record<string,number> = {ArrowDown:columns,ArrowUp:-columns,ArrowLeft:-1,ArrowRight:1};
    if (!(event.key in moves)) return;
    event.preventDefault();
    links[index < 0 ? 0 : (index + moves[event.key] + count) % count].focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  return dialog;
}
