export const ICONS = {
  edit: 'edit',
  trash: 'trash',
  trashFilled: 'trashFilled',
  alignLeft: 'alignLeft',
  alignCenter: 'alignCenter',
  alignRight: 'alignRight',
  close: 'close',
  add: 'add',
  addCircle: 'addCircle',
  arrowOutward: 'arrowOutward',
  eye: 'eye',
  eyeOff: 'eyeOff',
} as const;

export type IconName = keyof typeof ICONS;

export function parseSvgIcon(name: IconName): SVGElement {
  const library = document.getElementById('icon-library') as HTMLTemplateElement | null;
  const source = library?.content.querySelector(`[data-icon="${name}"]`);
  if (!source) throw new Error(`Missing icon: ${name}`);
  return source.cloneNode(true) as SVGElement;
}
