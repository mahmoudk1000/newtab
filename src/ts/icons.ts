export const ICONS = {
  trashFilled: 'trashFilled',
  alignLeft: 'alignLeft',
  alignCenter: 'alignCenter',
  alignRight: 'alignRight',
  arrowOutward: 'arrowOutward',
} as const;

export type IconName = keyof typeof ICONS;

export function parseSvgIcon(name: IconName): SVGElement {
  const library = document.getElementById('icon-library') as HTMLTemplateElement | null;
  const source = library?.content.querySelector(`[data-icon="${name}"]`);
  if (!source) throw new Error(`Missing icon: ${name}`);
  return source.cloneNode(true) as SVGElement;
}
