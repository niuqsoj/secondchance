interface AvatarLook {
  bg: string;
  accent: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'short' | 'long' | 'bob' | 'curly' | 'bun' | 'braids';
  shirt: string;
  glasses: boolean;
  earrings?: boolean;
}

export const AVATAR_LOOKS: readonly AvatarLook[] = [
  {
    bg: '#F7D8CF',
    accent: '#F2C14E',
    skin: '#C98F6B',
    skinShade: '#B67B58',
    hair: '#3E2A21',
    hairStyle: 'bun',
    shirt: '#6E9C7A',
    glasses: false,
  },
  {
    bg: '#DCE9DE',
    accent: '#F4E3C8',
    skin: '#F0C9A4',
    skinShade: '#D8AC87',
    hair: '#A96A3F',
    hairStyle: 'short',
    shirt: '#5C92A9',
    glasses: false,
  },
  {
    bg: '#E8DFF2',
    accent: '#F4D8B0',
    skin: '#B77D58',
    skinShade: '#A26947',
    hair: '#2D2320',
    hairStyle: 'long',
    shirt: '#D97757',
    glasses: false,
    earrings: true,
  },
  {
    bg: '#FBE4C0',
    accent: '#FFF1D6',
    skin: '#E8B48A',
    skinShade: '#D09B72',
    hair: '#D9A441',
    hairStyle: 'curly',
    shirt: '#6E9C7A',
    glasses: false,
  },
  {
    bg: '#F6DDE0',
    accent: '#5C92A9',
    skin: '#A66B48',
    skinShade: '#8F5839',
    hair: '#2E2420',
    hairStyle: 'braids',
    shirt: '#E3AF4A',
    glasses: true,
  },
  {
    bg: '#E1EBEE',
    accent: '#F5E6D0',
    skin: '#F2CFB1',
    skinShade: '#D9B292',
    hair: '#CBC4BA',
    hairStyle: 'short',
    shirt: '#8E80BA',
    glasses: true,
  },
  {
    bg: '#F9E6BD',
    accent: '#FFF1D6',
    skin: '#D9A079',
    skinShade: '#C28861',
    hair: '#7B4B2F',
    hairStyle: 'bob',
    shirt: '#D97757',
    glasses: false,
  },
  {
    bg: '#DDE8E2',
    accent: '#F2C14E',
    skin: '#E9BC93',
    skinShade: '#D0A078',
    hair: '#6B4A32',
    hairStyle: 'short',
    shirt: '#3F6B55',
    glasses: false,
  },
  {
    bg: '#E9E1F4',
    accent: '#F6E8CF',
    skin: '#8F5C3F',
    skinShade: '#7B4B31',
    hair: '#231C19',
    hairStyle: 'curly',
    shirt: '#D98C92',
    glasses: true,
  },
  {
    bg: '#F8E0CE',
    accent: '#FFF1D6',
    skin: '#F3D1B5',
    skinShade: '#DAB497',
    hair: '#C97845',
    hairStyle: 'bob',
    shirt: '#7FAE8F',
    glasses: false,
  },
  {
    bg: '#E2EAEE',
    accent: '#3F6B55',
    skin: '#C98E68',
    skinShade: '#B27853',
    hair: '#5A3B2A',
    hairStyle: 'short',
    shirt: '#E3AF4A',
    glasses: false,
  },
  {
    bg: '#F4DEE6',
    accent: '#F2C14E',
    skin: '#F0C8A6',
    skinShade: '#D9AF8C',
    hair: '#8A5A3B',
    hairStyle: 'bun',
    shirt: '#8E80BA',
    glasses: false,
  },
  {
    bg: '#E1ECE2',
    accent: '#F2C14E',
    skin: '#B77B56',
    skinShade: '#A06643',
    hair: '#3A2B25',
    hairStyle: 'curly',
    shirt: '#D97757',
    glasses: false,
  },
  {
    bg: '#F7E6C8',
    accent: '#FFF1D6',
    skin: '#EDC4A2',
    skinShade: '#D4AB89',
    hair: '#D8A15B',
    hairStyle: 'long',
    shirt: '#5F9179',
    glasses: true,
    earrings: true,
  },
];

let avatarCounter = 0;

function backHair(look: AvatarLook): string {
  const h = look.hair;
  switch (look.hairStyle) {
    case 'long':
      return `<path d="M19 40 C15 23 25 9 40 9 C56 9 66 23 61 40 L64 67 C56 64 52 57 52 50 L28 50 C28 57 24 64 16 67Z" fill="${h}"/>`;
    case 'bob':
      return `<path d="M18 40 C15 22 26 9 40 9 C55 9 65 22 61 40 L60 52 C57 49 56 44 56 39 L24 39 C24 44 23 49 20 52Z" fill="${h}"/>`;
    case 'curly':
      return `<g fill="${h}"><circle cx="25" cy="28" r="11"/><circle cx="40" cy="18" r="13"/><circle cx="55" cy="28" r="11"/><circle cx="22" cy="40" r="8"/><circle cx="58" cy="40" r="8"/></g>`;
    case 'bun':
      return `<circle cx="40" cy="8.5" r="8" fill="${h}"/><path d="M21 36 C20 20 29 12 40 12 C52 12 60 20 59 36 L57 43 L23 43Z" fill="${h}"/>`;
    case 'braids':
      return `<path d="M20 38 C18 21 28 10 40 10 C53 10 63 21 60 38 L58 45 L22 45Z" fill="${h}"/>`;
    default:
      return `<path d="M21 36 C20 20 29 12 40 12 C52 12 60 20 59 36 L57 42 L23 42Z" fill="${h}"/>`;
  }
}

function frontHair(look: AvatarLook): string {
  const h = look.hair;
  switch (look.hairStyle) {
    case 'curly':
      return `<g fill="${h}"><circle cx="30" cy="20" r="7.5"/><circle cx="42" cy="16" r="8.5"/><circle cx="52" cy="22" r="6.5"/><path d="M23 32 C30 25 37 24 44 25 C49 26 53 29 57 33 C50 29 44 29 38 30 C32 30 27 32 23 36Z"/></g>`;
    case 'braids':
      return `<path d="M21 33 C22 19 30 11 41 11 C52 11 59 20 59 33 C52 26 46 25 40 26 C34 25 27 27 21 33Z" fill="${h}"/>
        <g fill="${h}"><circle cx="19.5" cy="47" r="5.2"/><circle cx="18" cy="54" r="4.3"/><circle cx="18.6" cy="60.4" r="3.4"/><circle cx="60.5" cy="47" r="5.2"/><circle cx="62" cy="54" r="4.3"/><circle cx="61.4" cy="60.4" r="3.4"/></g>
        <g fill="${look.accent}"><circle cx="19" cy="51" r="1.5"/><circle cx="18.3" cy="57.4" r="1.2"/><circle cx="61" cy="51" r="1.5"/><circle cx="61.7" cy="57.4" r="1.2"/></g>`;
    case 'bun':
      return `<path d="M21 34 C21 20 30 12 41 12 C52 12 59 20 59 34 C52 27 46 24 40 24 C34 24 27 27 21 34Z" fill="${h}"/>
        <path d="M22 31 C20 35 21 39 24 42 L25 31Z" fill="${h}"/><path d="M58 31 C60 35 59 39 56 42 L55 31Z" fill="${h}"/>`;
    case 'long':
      return `<path d="M21 34 C21 19 30 11 41 11 C52 11 59 20 59 33 C53 26 47 24 40 25 C34 25 27 28 21 34Z" fill="${h}"/>
        <path d="M21 33 C19 39 20 45 23 49 L26 34Z" fill="${h}"/><path d="M59 33 C61 39 60 45 57 49 L54 34Z" fill="${h}"/>`;
    case 'bob':
      return `<path d="M20 34 C21 19 30 11 41 11 C52 11 60 20 60 34 C53 26 47 24 40 25 C34 25 27 27 20 34Z" fill="${h}"/>
        <path d="M22 32 C20 37 21 43 24 47 L26 33Z" fill="${h}"/><path d="M58 32 C60 37 59 43 56 47 L54 33Z" fill="${h}"/>`;
    default:
      return `<path d="M22 33 C21 19 30 12 41 12 C51 12 58 19 58 32 C52 25 46 23 40 23 C34 23 27 26 22 33Z" fill="${h}"/>
        <path d="M22 30 C21 34 22 38 24 40 L25 30Z" fill="${h}"/>`;
  }
}

export function visitorAvatar(
  index: number,
  options: { label?: string; className?: string } = {},
): string {
  const look = AVATAR_LOOKS[((Math.floor(index) % AVATAR_LOOKS.length) + AVATAR_LOOKS.length) % AVATAR_LOOKS.length];
  const id = `avatar-${++avatarCounter}`;
  const aria = options.label
    ? `role="img" aria-label="${options.label.replace(/"/g, '&quot;')}"`
    : 'aria-hidden="true"';
  const earrings = look.earrings
    ? `<circle cx="20.5" cy="44.5" r="2" fill="${look.accent}"/><circle cx="59.5" cy="44.5" r="2" fill="${look.accent}"/>`
    : '';
  const glasses = look.glasses
    ? `<g fill="none" stroke="#3F3A37" stroke-width="1.6" opacity=".9"><circle cx="32.5" cy="37.2" r="6.3"/><circle cx="47.5" cy="37.2" r="6.3"/><path d="M38.8 37.2h2.4M26.2 36.4l-3.4-1M53.8 36.4l3.4-1"/></g>`
    : '';
  return `<svg viewBox="0 0 80 80" class="avatar-art${options.className ? ` ${options.className}` : ''}" ${aria}>
    <defs><clipPath id="${id}"><circle cx="40" cy="40" r="38"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <circle cx="40" cy="40" r="38" fill="${look.bg}"/>
      <circle cx="66" cy="15" r="5" fill="${look.accent}" opacity=".75"/>
      <circle cx="13" cy="24" r="3" fill="${look.accent}" opacity=".65"/>
      <path d="M9 83 C11 64 24 55 40 55 C56 55 69 64 71 83Z" fill="${look.shirt}"/>
      <path d="M32 56 Q40 64 48 56" fill="none" stroke="${look.accent}" stroke-width="2.8" stroke-linecap="round" opacity=".92"/>
      <circle cx="40" cy="70" r="2" fill="${look.accent}" opacity=".55"/>
      <rect x="35" y="48" width="10" height="13" rx="4.5" fill="${look.skinShade}"/>
      ${backHair(look)}
      <circle cx="21.5" cy="38" r="4.2" fill="${look.skin}"/>
      <circle cx="58.5" cy="38" r="4.2" fill="${look.skin}"/>
      ${earrings}
      <path d="M22 34 C22 20 30 13 40 13 C50 13 58 20 58 34 C58 47 50 55 40 55 C30 55 22 47 22 34Z" fill="${look.skin}"/>
      ${frontHair(look)}
      <path d="M29.2 31.2 Q32.4 29.8 35.6 31.2 M44.4 31.2 Q47.6 29.8 50.8 31.2" fill="none" stroke="#4B352B" stroke-width="1.4" stroke-linecap="round" opacity=".68"/>
      <ellipse cx="27.6" cy="42.2" rx="3.8" ry="2.1" fill="#E88672" opacity=".28"/>
      <ellipse cx="52.4" cy="42.2" rx="3.8" ry="2.1" fill="#E88672" opacity=".28"/>
      <circle cx="32.5" cy="37.2" r="2.2" fill="#33261F"/>
      <circle cx="31.8" cy="36.5" r=".8" fill="#FFFFFF"/>
      <circle cx="47.5" cy="37.2" r="2.2" fill="#33261F"/>
      <circle cx="46.8" cy="36.5" r=".8" fill="#FFFFFF"/>
      <path d="M40 38.6 q1.5 2 .2 3" fill="none" stroke="${look.skinShade}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M35.6 44.2 Q40 48.3 44.4 44.2" fill="none" stroke="#7C4638" stroke-width="1.8" stroke-linecap="round"/>
      ${glasses}
    </g>
  </svg>`;
}
