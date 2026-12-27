import type { GameIconName } from '../game/types';

export type ExtraIconName =
  | 'bag'
  | 'soundOn'
  | 'soundOff'
  | 'fullscreenEnter'
  | 'fullscreenExit'
  | 'menu'
  | 'close'
  | 'x'
  | 'arrowRight'
  | 'arrowLeft'
  | 'chevronRight'
  | 'help'
  | 'info'
  | 'warning'
  | 'settings'
  | 'bed'
  | 'trash'
  | 'dots'
  | 'book';

export type IconName = GameIconName | ExtraIconName;

const FILLED = new Set<IconName>(['paw', 'heart']);

const ICONS: Record<IconName, string> = {
  paw: '<ellipse cx="12" cy="15.2" rx="5.1" ry="4.3"/><ellipse cx="5.5" cy="10.2" rx="2.2" ry="2.7" transform="rotate(-22 5.5 10.2)"/><ellipse cx="9.5" cy="6.4" rx="2.2" ry="2.8" transform="rotate(-8 9.5 6.4)"/><ellipse cx="14.5" cy="6.4" rx="2.2" ry="2.8" transform="rotate(8 14.5 6.4)"/><ellipse cx="18.5" cy="10.2" rx="2.2" ry="2.7" transform="rotate(22 18.5 10.2)"/>',
  heart:
    '<path d="M12 20.4S3.8 15.5 3.8 9.4A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.2 3c0 6.1-8.2 11-8.2 11Z"/>',
  coin: '<circle cx="12" cy="12" r="8.6"/><path d="M12 6.4v11.2M14.9 9c-.6-.8-1.7-1.3-3-1.3-1.6 0-2.8.9-2.8 2.1 0 1.4 1.2 1.8 3 2.2 1.8.4 3 1 3 2.3 0 1.3-1.3 2.1-3.1 2.1-1.3 0-2.5-.5-3.2-1.4"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>',
  calendar:
    '<rect x="3.6" y="5.2" width="16.8" height="14.6" rx="3"/><path d="M3.6 9.6h16.8M8.2 3.4v3.2M15.8 3.4v3.2"/><circle cx="8.4" cy="13.4" r=".7" fill="currentColor" stroke="none"/><circle cx="12" cy="13.4" r=".7" fill="currentColor" stroke="none"/><circle cx="15.6" cy="13.4" r=".7" fill="currentColor" stroke="none"/><circle cx="8.4" cy="16.4" r=".7" fill="currentColor" stroke="none"/><circle cx="12" cy="16.4" r=".7" fill="currentColor" stroke="none"/>',
  bowl: '<path d="M3.8 11.4h16.4c0 4.2-3.4 7.2-8.2 7.2s-8.2-3-8.2-7.2Z"/><path d="M7 11.4c.3-1.7 1.7-2.9 3.3-2.4.7-1.2 2.7-1.2 3.4 0 1.6-.5 3 .7 3.3 2.4"/><path d="M9.5 20h5"/>',
  ball: '<circle cx="12" cy="12" r="8.6"/><path d="M5.6 7.2c2.5 1.8 4.1 4.7 4.4 8.2M18.4 7.2c-2.5 1.8-4.1 4.7-4.4 8.2M4.1 14.2c2.7.2 5.4-.5 7.4-2.2 2 1.7 4.7 2.4 7.4 2.2"/>',
  sparkle:
    '<path d="M12 3.4c.6 4.2 2.4 6.2 7 7.2-4.6 1-6.4 3-7 7.2-.6-4.2-2.4-6.2-7-7.2 4.6-1 6.4-3 7-7.2Z" fill="currentColor" stroke="none"/><path d="M18.8 15.2c.2 1.5.9 2.2 2.4 2.6-1.5.4-2.2 1.1-2.4 2.5-.3-1.4-1-2.1-2.4-2.5 1.4-.4 2.1-1.1 2.4-2.6Z" fill="currentColor" stroke="none"/><circle cx="5.4" cy="17.8" r="1.2" fill="currentColor" stroke="none"/>',
  stethoscope:
    '<path d="M5.4 4.2v5.2a4 4 0 0 0 8 0V4.2M5.4 6.6h2.4M11 6.6h2.4M9.4 13.4v2.6a4.6 4.6 0 0 0 9.2 0v-2"/><circle cx="18.6" cy="11.8" r="2.3"/>',
  home: '<path d="M3.6 11.2 12 4l8.4 7.2"/><path d="M5.6 9.8v9.4a1.2 1.2 0 0 0 1.2 1.2h10.4a1.2 1.2 0 0 0 1.2-1.2V9.8"/><path d="M9.6 20.4v-5.2a1 1 0 0 1 1-1h2.8a1 1 0 0 1 1 1v5.2"/>',
  bed: '<path d="M3.6 17.8V9.2M3.6 14.4h16.8v3.4M20.4 17.8v-3.4a2.4 2.4 0 0 0-2.4-2.4h-7.2v2.4"/><path d="M6 17.8v1.8M18 17.8v1.8"/><circle cx="7.6" cy="11.2" r="1.9"/>',
  heartHands:
    '<path d="M12 10.6c-2.7-2.2-4.6-.4-4.6 1.6 0 2.5 4.6 5.4 4.6 5.4s4.6-2.9 4.6-5.4c0-2-1.9-3.8-4.6-1.6Z" fill="currentColor" stroke="none"/><path d="M4 10.4c-1.2 2.1-1.2 4.7.4 6.8 1.5 1.8 3.6 3 6 3.6M20 10.4c1.2 2.1 1.2 4.7-.4 6.8-1.5 1.8-3.6 3-6 3.6"/><path d="M4 10.4 6.6 7M20 10.4 17.4 7"/>',
  kibble:
    '<path d="M7 8.2c0-1.8 2.2-3.2 5-3.2s5 1.4 5 3.2l1.6 2.2v8.2a1.6 1.6 0 0 1-1.6 1.6H7a1.6 1.6 0 0 1-1.6-1.6v-8.2L7 8.2Z"/><path d="M7 8.2c1.2.9 2.9 1.4 5 1.4s3.8-.5 5-1.4"/><circle cx="9.4" cy="12.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.2" cy="13.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="10.8" cy="16.2" r="1.2" fill="currentColor" stroke="none"/>',
  users:
    '<circle cx="9" cy="8.2" r="3.2"/><path d="M3.2 19.4c.4-3.2 2.6-5.2 5.8-5.2s5.4 2 5.8 5.2"/><path d="M15.8 5.6a2.9 2.9 0 0 1 0 5.4M17.2 14.4c2 .6 3.3 2.4 3.6 5"/>',
  lock: '<rect x="5.2" y="10.4" width="13.6" height="9.8" rx="2.6"/><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/><circle cx="12" cy="15.2" r="1.2" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.6 4.4 4.4L19.2 6.8"/>',
  x: '<path d="M6.2 6.2l11.6 11.6M17.8 6.2 6.2 17.8"/>',
  award:
    '<circle cx="12" cy="9.4" r="6"/><path d="m9.2 14.6-1.4 6.2 4.2-2.2 4.2 2.2-1.4-6.2"/><path d="m12 6.4.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8Z" fill="currentColor" stroke="none"/>',
  moon: '<path d="M19.8 14.2A8.2 8.2 0 0 1 9.8 4.2a8.4 8.4 0 1 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
  leaf: '<path d="M19.8 4.2C11.4 4.2 5.2 8 5.2 14.2c0 1.6.5 3 1.3 4.2 3.2-.2 12.2-3.2 13.3-14.2Z"/><path d="M4.2 20c2.8-4.6 6.2-7.6 10.4-9.6"/>',
  bag: '<path d="M5.2 8.4h13.6l1.2 11.2H4L5.2 8.4Z"/><path d="M8.6 8.4V7a3.4 3.4 0 0 1 6.8 0v1.4"/><path d="M9.6 13.2c.8 1.2 1.6 1.8 2.4 1.8s1.6-.6 2.4-1.8" />',
  soundOn:
    '<path d="M4 9.4h3.2L11.6 5v14l-4.4-4.4H4a1 1 0 0 1-1-1V10.4a1 1 0 0 1 1-1Z"/><path d="M15.4 9a4.4 4.4 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2"/>',
  soundOff:
    '<path d="M4 9.4h3.2L11.6 5v14l-4.4-4.4H4a1 1 0 0 1-1-1V10.4a1 1 0 0 1 1-1Z"/><path d="m15.6 9.4 4.8 5.2M20.4 9.4l-4.8 5.2"/>',
  fullscreenEnter:
    '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/><path d="M4 4 9.2 9.2M20 4l-5.2 5.2M4 20l5.2-5.2M20 20l-5.2-5.2"/>',
  fullscreenExit:
    '<path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/><path d="M9 4 4 4M4 9l5.2 5.2M15 4h5M15 9l5.2-5.2M9 20H4M9 15l-5 5M15 20h5M15 15l5 5"/>',
  menu: '<path d="M4.2 7.2h15.6M4.2 12h15.6M4.2 16.8h15.6"/>',
  close: '<path d="M6.2 6.2l11.6 11.6M17.8 6.2 6.2 17.8"/>',
  arrowRight: '<path d="M4.4 12h15.2M13.4 5.8 19.6 12l-6.2 6.2"/>',
  arrowLeft: '<path d="M19.6 12H4.4M10.6 5.8 4.4 12l6.2 6.2"/>',
  chevronRight: '<path d="m9.4 5.8 6.2 6.2-6.2 6.2"/>',
  help: '<circle cx="12" cy="12" r="8.6"/><path d="M9.3 9.2a2.8 2.8 0 1 1 4.6 2.1c-.9.7-1.5 1.2-1.5 2.3"/><circle cx="12.1" cy="16.9" r=".9" fill="currentColor" stroke="none"/>',
  info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.2"/><circle cx="12" cy="7.9" r=".9" fill="currentColor" stroke="none"/>',
  warning:
    '<path d="M12 3.8 21 19.4H3L12 3.8Z"/><path d="M12 9.6v4.6"/><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none"/>',
  settings:
    '<path d="M4 7h8M17 7h3M4 12h3M12 12h8M4 17h10M19 17h1"/><circle cx="14.5" cy="7" r="2.2"/><circle cx="9.5" cy="12" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
  trash: '<path d="M4.4 7h15.2M9.2 7V4.6h5.6V7M6.4 7l.9 12.4h9.4L17.6 7M10 10.8v5.2M14 10.8v5.2"/>',
  dots: '<circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  book: '<path d="M12 6.7C10.3 5.4 8 4.9 4 5.2v12.5c4-.3 6.3.2 8 1.5 1.7-1.3 4-1.8 8-1.5V5.2c-4-.3-6.3.2-8 1.5Z"/><path d="M12 6.7v12.5"/>',
};

export function icon(name: IconName, className = ''): string {
  const filled = FILLED.has(name);
  const body = ICONS[name] ?? ICONS.paw;
  return `<svg class="ui-icon${className ? ` ${className}` : ''}" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" ${
    filled
      ? 'fill="currentColor" stroke="none"'
      : 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
  }>${body}</svg>`;
}

export function brandMark(className = ''): string {
  return `<svg class="brand-mark${className ? ` ${className}` : ''}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <rect x="3" y="3" width="58" height="58" rx="19" fill="#3f6b55"/>
    <circle cx="32" cy="33" r="21" fill="#fbf4e4" opacity=".97"/>
    <g transform="translate(16.5 17) scale(1.3)" fill="#d97757">
      <ellipse cx="12" cy="15.2" rx="5.1" ry="4.3"/>
      <ellipse cx="5.5" cy="10.2" rx="2.2" ry="2.7" transform="rotate(-22 5.5 10.2)"/>
      <ellipse cx="9.5" cy="6.4" rx="2.2" ry="2.8" transform="rotate(-8 9.5 6.4)"/>
      <ellipse cx="14.5" cy="6.4" rx="2.2" ry="2.8" transform="rotate(8 14.5 6.4)"/>
      <ellipse cx="18.5" cy="10.2" rx="2.2" ry="2.7" transform="rotate(22 18.5 10.2)"/>
    </g>
    <path d="M49.5 12.5c.5 2 1.4 2.9 3.4 3.4-2 .5-2.9 1.4-3.4 3.4-.5-2-1.4-2.9-3.4-3.4 2-.5 2.9-1.4 3.4-3.4Z" fill="#f2c14e"/>
    <path d="M13.2 21.2c.3 1.3.9 1.9 2.2 2.2-1.3.3-1.9.9-2.2 2.2-.3-1.3-.9-1.9-2.2-2.2 1.3-.3 1.9-.9 2.2-2.2Z" fill="#7fae8f"/>
  </svg>`;
}
