import type { Species } from '../game/types';

interface BaseLook {
  bg: string;
  bgAccent: string;
  coat: string;
  light: string;
  ear: string;
  innerEar: string;
  eye: string;
  accessory: string;
  accessoryDark: string;
  accessoryType: 'bandana' | 'collar';
}

interface DogLook extends BaseLook {
  earStyle: 'floppy' | 'perky' | 'half';
  pattern: 'blaze' | 'patches' | 'mask' | 'brows' | 'none';
  tongue: boolean;
  freckles: boolean;
}

interface CatLook extends BaseLook {
  pattern: 'solid' | 'stripes' | 'points' | 'tuxedo' | 'calico' | 'patches';
  accent: string;
  tailTip: string;
}

export const DOG_LOOKS: readonly DogLook[] = [
  // 0 — Biscuit (beagle-ish honey and cream)
  {
    bg: '#FBE2C4',
    bgAccent: '#F2C796',
    coat: '#E2A35E',
    light: '#F9E9D2',
    ear: '#B87840',
    innerEar: '#E8AA8E',
    eye: '#3A2D27',
    accessory: '#5F9179',
    accessoryDark: '#3D6853',
    accessoryType: 'bandana',
    earStyle: 'floppy',
    pattern: 'blaze',
    tongue: true,
    freckles: true,
  },
  // 1 — Pepper (scruffy blue-grey terrier)
  {
    bg: '#DDE9DD',
    bgAccent: '#BDD4C0',
    coat: '#9BA7A1',
    light: '#EEE7D9',
    ear: '#6F7C78',
    innerEar: '#DAB0A2',
    eye: '#2E3537',
    accessory: '#DE8C58',
    accessoryDark: '#B56337',
    accessoryType: 'bandana',
    earStyle: 'half',
    pattern: 'brows',
    tongue: true,
    freckles: true,
  },
  // 2 — Marcel (gentle giant in warm browns)
  {
    bg: '#F3DDCB',
    bgAccent: '#E8C3A5',
    coat: '#A97452',
    light: '#ECD0AD',
    ear: '#7C5238',
    innerEar: '#CC8D77',
    eye: '#2E241F',
    accessory: '#E3AF4A',
    accessoryDark: '#B7872F',
    accessoryType: 'collar',
    earStyle: 'floppy',
    pattern: 'mask',
    tongue: false,
    freckles: false,
  },
  // 3 — Nala (golden shepherd mix)
  {
    bg: '#F7E3BA',
    bgAccent: '#EFCB8A',
    coat: '#D99D58',
    light: '#F8E8CD',
    ear: '#8A5D3C',
    innerEar: '#D8A084',
    eye: '#3A2A20',
    accessory: '#D97757',
    accessoryDark: '#AF553A',
    accessoryType: 'bandana',
    earStyle: 'perky',
    pattern: 'mask',
    tongue: true,
    freckles: true,
  },
  // 4 — Pixel (tiny cream chihuahua)
  {
    bg: '#F7DFE2',
    bgAccent: '#F0C3C8',
    coat: '#EACDA4',
    light: '#FCF2E1',
    ear: '#C79766',
    innerEar: '#E8ABA0',
    eye: '#342821',
    accessory: '#8E80BA',
    accessoryDark: '#6A5D97',
    accessoryType: 'collar',
    earStyle: 'perky',
    pattern: 'brows',
    tongue: false,
    freckles: true,
  },
  // 5 — Rusty (red scruffy pup)
  {
    bg: '#FBE0D0',
    bgAccent: '#F4C4AC',
    coat: '#C9794F',
    light: '#F3DAC0',
    ear: '#955532',
    innerEar: '#D79781',
    eye: '#32241D',
    accessory: '#5C92A9',
    accessoryDark: '#3E6F84',
    accessoryType: 'bandana',
    earStyle: 'floppy',
    pattern: 'patches',
    tongue: true,
    freckles: true,
  },
  // 6 — generated apricot fluff
  {
    bg: '#F4EBD9',
    bgAccent: '#E8D6B9',
    coat: '#E7CFAE',
    light: '#FBF5E8',
    ear: '#B9946C',
    innerEar: '#E4B0A3',
    eye: '#3B2F2A',
    accessory: '#6E9C7A',
    accessoryDark: '#4B7358',
    accessoryType: 'bandana',
    earStyle: 'half',
    pattern: 'patches',
    tongue: true,
    freckles: false,
  },
  // 7 — Java (chocolate sweetheart)
  {
    bg: '#E9E1D8',
    bgAccent: '#D8C9BD',
    coat: '#6F5446',
    light: '#D9BB9B',
    ear: '#4B382F',
    innerEar: '#BB897D',
    eye: '#2A211D',
    accessory: '#E39B63',
    accessoryDark: '#B36E3D',
    accessoryType: 'collar',
    earStyle: 'floppy',
    pattern: 'blaze',
    tongue: false,
    freckles: true,
  },
  // 8 — Pippin (spotted sweetheart)
  {
    bg: '#E8EEF0',
    bgAccent: '#CBD9DF',
    coat: '#F4EFE6',
    light: '#FFFDF8',
    ear: '#453F3C',
    innerEar: '#E3ADA2',
    eye: '#332B27',
    accessory: '#D97757',
    accessoryDark: '#AF553A',
    accessoryType: 'bandana',
    earStyle: 'half',
    pattern: 'patches',
    tongue: true,
    freckles: true,
  },
  // 9 — Tilly (golden floppy-eared cuddlebug)
  {
    bg: '#F6E8C9',
    bgAccent: '#ECCF9B',
    coat: '#E3B36F',
    light: '#FBF0D9',
    ear: '#B9864E',
    innerEar: '#E5AE9B',
    eye: '#3A2D23',
    accessory: '#D98C92',
    accessoryDark: '#B46A70',
    accessoryType: 'collar',
    earStyle: 'floppy',
    pattern: 'none',
    tongue: true,
    freckles: false,
  },
  // 10 — Zéphyr (silver-coated adventurer)
  {
    bg: '#E4EBEF',
    bgAccent: '#C9D7DF',
    coat: '#A9B5BF',
    light: '#EEF2F5',
    ear: '#6E7C87',
    innerEar: '#D4A6A8',
    eye: '#3F6B82',
    accessory: '#D97757',
    accessoryDark: '#AF553A',
    accessoryType: 'collar',
    earStyle: 'perky',
    pattern: 'mask',
    tongue: false,
    freckles: true,
  },
  // 11 — Nino (soft caramel-and-cream pup)
  {
    bg: '#F6E7D2',
    bgAccent: '#EACFB0',
    coat: '#C99562',
    light: '#FAEBD4',
    ear: '#8F6746',
    innerEar: '#DCA997',
    eye: '#3B2A1F',
    accessory: '#6E9C7A',
    accessoryDark: '#4B7358',
    accessoryType: 'bandana',
    earStyle: 'perky',
    pattern: 'blaze',
    tongue: true,
    freckles: true,
  },
];

export const CAT_LOOKS: readonly CatLook[] = [
  // 0 — Mochi (soft white cat)
  {
    bg: '#E7EEF1',
    bgAccent: '#CBDCE3',
    coat: '#F5EFE4',
    light: '#FFFDF8',
    ear: '#E6D7C8',
    innerEar: '#F2B5AF',
    eye: '#3D4858',
    accessory: '#D98C92',
    accessoryDark: '#B46A70',
    accessoryType: 'collar',
    pattern: 'solid',
    accent: '#F2B5AF',
    tailTip: '#E6D7C8',
  },
  // 1 — Luna (velvet charcoal with amber eyes)
  {
    bg: '#DDE1EC',
    bgAccent: '#C1C8DC',
    coat: '#4F4C5C',
    light: '#6E6A7D',
    ear: '#3B3947',
    innerEar: '#B98A95',
    eye: '#F2C14E',
    accessory: '#E9C46A',
    accessoryDark: '#5A5470',
    accessoryType: 'collar',
    pattern: 'solid',
    accent: '#F2C14E',
    tailTip: '#3B3947',
  },
  // 2 — Bijou (cream ragdoll with cocoa points and blue eyes)
  {
    bg: '#F3E5D9',
    bgAccent: '#E9D0BC',
    coat: '#F0E5D6',
    light: '#FBF5EB',
    ear: '#7D5D4C',
    innerEar: '#D8A9A4',
    eye: '#6E9EC4',
    accessory: '#D98C92',
    accessoryDark: '#B46A70',
    accessoryType: 'collar',
    pattern: 'points',
    accent: '#7D5D4C',
    tailTip: '#7D5D4C',
  },
  // 3 — Nougat (orange tabby)
  {
    bg: '#FBE4BE',
    bgAccent: '#F4CB8E',
    coat: '#E8A25D',
    light: '#FBEBD2',
    ear: '#CF7F3E',
    innerEar: '#EAB5A5',
    eye: '#5C6B3E',
    accessory: '#6E9C7A',
    accessoryDark: '#4B7358',
    accessoryType: 'collar',
    pattern: 'stripes',
    accent: '#CF7F3E',
    tailTip: '#F4C58A',
  },
  // 4 — Zaza (calico sweetheart)
  {
    bg: '#EEF0D9',
    bgAccent: '#D9DFC0',
    coat: '#D9B68D',
    light: '#F7E9D4',
    ear: '#7B6A5B',
    innerEar: '#DDA89F',
    eye: '#D8A63F',
    accessory: '#E3AF4A',
    accessoryDark: '#B7872F',
    accessoryType: 'bandana',
    pattern: 'calico',
    accent: '#E7A15C',
    tailTip: '#7B6A5B',
  },
  // 5 — Charlie (mellow brown tabby)
  {
    bg: '#E5EAE1',
    bgAccent: '#CBD6C8',
    coat: '#AB8668',
    light: '#F2E1CB',
    ear: '#8A684F',
    innerEar: '#DAA89D',
    eye: '#7A8A4A',
    accessory: '#D97757',
    accessoryDark: '#AF553A',
    accessoryType: 'collar',
    pattern: 'stripes',
    accent: '#8A684F',
    tailTip: '#F2E1CB',
  },
  // 6 — generated misty blue-grey
  {
    bg: '#E2E9EE',
    bgAccent: '#C7D5DF',
    coat: '#90A4B1',
    light: '#EEF3F4',
    ear: '#6E828F',
    innerEar: '#D8A9B0',
    eye: '#E7BC53',
    accessory: '#E0906B',
    accessoryDark: '#B66442',
    accessoryType: 'bandana',
    pattern: 'stripes',
    accent: '#6E828F',
    tailTip: '#DCE6EB',
  },
  // 7 — Sushi (tuxedo chatterbox)
  {
    bg: '#F1E8D7',
    bgAccent: '#E3D3BA',
    coat: '#3F3D48',
    light: '#F9F4EB',
    ear: '#2E2C35',
    innerEar: '#C89098',
    eye: '#8FB35B',
    accessory: '#E9C46A',
    accessoryDark: '#4B4858',
    accessoryType: 'collar',
    pattern: 'tuxedo',
    accent: '#F9F4EB',
    tailTip: '#F9F4EB',
  },
  // 8 — Moka (coffee-brown observer)
  {
    bg: '#EFE5DC',
    bgAccent: '#DDCABC',
    coat: '#7A5645',
    light: '#B98D72',
    ear: '#5C3F33',
    innerEar: '#C9968C',
    eye: '#E4B34C',
    accessory: '#E3AF4A',
    accessoryDark: '#B7872F',
    accessoryType: 'collar',
    pattern: 'solid',
    accent: '#5C3F33',
    tailTip: '#5C3F33',
  },
  // 9 — Capucine (cream with dove-grey patches)
  {
    bg: '#F1EBE2',
    bgAccent: '#DCD2C6',
    coat: '#EDE2D0',
    light: '#FBF5E9',
    ear: '#8D8378',
    innerEar: '#E4B1AC',
    eye: '#6E9EC4',
    accessory: '#8E80BA',
    accessoryDark: '#6A5D97',
    accessoryType: 'bandana',
    pattern: 'patches',
    accent: '#A89A8C',
    tailTip: '#A89A8C',
  },
  // 10 — Félix (silver tabby commentator)
  {
    bg: '#E8ECEA',
    bgAccent: '#CDD7D2',
    coat: '#A8AAA8',
    light: '#E9E8E3',
    ear: '#777A7B',
    innerEar: '#D7A6A2',
    eye: '#6F985E',
    accessory: '#E9C46A',
    accessoryDark: '#B7872F',
    accessoryType: 'collar',
    pattern: 'stripes',
    accent: '#747878',
    tailTip: '#E9E8E3',
  },
  // 11 — Loulou (ginger-and-white whirlwind)
  {
    bg: '#FBEFE0',
    bgAccent: '#F0D5B7',
    coat: '#E8A15D',
    light: '#FCEBD4',
    ear: '#C97E3F',
    innerEar: '#EAB5A5',
    eye: '#5C6B3E',
    accessory: '#5C92A9',
    accessoryDark: '#3E6F84',
    accessoryType: 'bandana',
    pattern: 'patches',
    accent: '#FCEBD4',
    tailTip: '#FCEBD4',
  },
];

let svgCounter = 0;

function backgroundMarkup(bg: string, accent: string): string {
  return `<path d="M24 142C18 83 55 25 120 25s104 49 98 110c-5 51-46 66-101 66S30 186 24 142Z" fill="${bg}"/>
  <path d="M191 44c2.2 7.6 5.4 10.8 13 13-7.6 2.3-10.8 5.5-13 13-2.2-7.5-5.4-10.7-13-13 7.6-2.2 10.8-5.4 13-13Z" fill="${accent}"/>
  <circle cx="34" cy="58" r="7" fill="${accent}" opacity=".8"/>
  <circle cx="207" cy="154" r="5.5" fill="${accent}" opacity=".8"/>
  <path d="M40 171c1.4 4.9 3.5 7 8.4 8.4-4.9 1.4-7 3.5-8.4 8.4-1.4-4.9-3.5-7-8.4-8.4 4.9-1.4 7-3.5 8.4-8.4Z" fill="${accent}"/>
  <path d="M204 92c.9 3.1 2.2 4.4 5.3 5.3-3.1.9-4.4 2.2-5.3 5.3-.9-3.1-2.2-4.4-5.3-5.3 3.1-.9 4.4-2.2 5.3-5.3Z" fill="${accent}" opacity=".75"/>`;
}

function neckAccessory(look: BaseLook, species: Species): string {
  if (look.accessoryType === 'bandana') {
    return `<g class="pet-accessory">
      <path d="M84 146 Q120 168 156 146 L120 182 Z" fill="${look.accessory}" stroke="${look.accessoryDark}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M84 146 Q120 168 156 146" fill="none" stroke="${look.accessoryDark}" stroke-width="3" stroke-linecap="round" opacity=".45"/>
      <circle cx="107" cy="157" r="2.2" fill="#FFF8EA" opacity=".6"/>
      <circle cx="126" cy="160" r="2.2" fill="#FFF8EA" opacity=".6"/>
      <circle cx="117" cy="170" r="2.2" fill="#FFF8EA" opacity=".6"/>
    </g>`;
  }
  const charm =
    species === 'cat'
      ? `<path d="M115.6 160.5h8.8M120 149v3" stroke="${look.accessoryDark}" stroke-width="1.6" stroke-linecap="round"/>`
      : `<path d="M120 153.6c-1.7-1.4-3.1-.3-3.1 1 0 1.6 3.1 3.5 3.1 3.5s3.1-1.9 3.1-3.5c0-1.3-1.4-2.4-3.1-1Z" fill="${look.accessoryDark}" opacity=".8"/>`;
  return `<g class="pet-accessory">
    <path d="M81 142 Q120 166 159 142" fill="none" stroke="${look.accessory}" stroke-width="11" stroke-linecap="round"/>
    <path d="M85 148 Q120 166 155 148" fill="none" stroke="${look.accessoryDark}" stroke-width="1.5" stroke-dasharray="2 8" stroke-linecap="round" opacity=".55"/>
    <circle cx="120" cy="158" r="8" fill="#F2C14E" stroke="${look.accessoryDark}" stroke-width="1.6"/>
    ${charm}
  </g>`;
}

function petAria(label: string | undefined): string {
  if (!label) return 'aria-hidden="true"';
  const safe = label.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char] ?? char);
  return `role="img" aria-label="${safe}"`;
}

function dogMarkup(look: DogLook, id: string): string {
  const p = `${id}`;
  const ears =
    look.earStyle === 'perky'
      ? `<g class="pet-ears">
          <path d="M72 86 C62 62 54 39 52 24 C76 26 96 42 108 64 Z" fill="${look.ear}"/>
          <path d="M76 77 C68 59 63 46 62 36 C78 40 90 50 98 64 Z" fill="${look.innerEar}" opacity=".8"/>
          <path d="M168 86 C178 62 186 39 188 24 C164 26 144 42 132 64 Z" fill="${look.ear}"/>
          <path d="M164 77 C172 59 177 46 178 36 C162 40 150 50 142 64 Z" fill="${look.innerEar}" opacity=".8"/>
        </g>`
      : look.earStyle === 'half'
        ? `<g class="pet-ears">
            <ellipse cx="64" cy="108" rx="23" ry="38" fill="${look.ear}" transform="rotate(22 64 108)"/>
            <ellipse cx="75" cy="109" rx="10" ry="22" fill="${look.innerEar}" opacity=".5" transform="rotate(22 75 109)"/>
            <path d="M168 86 C178 62 186 39 188 24 C164 26 144 42 132 64 Z" fill="${look.ear}"/>
            <path d="M164 77 C172 59 177 46 178 36 C162 40 150 50 142 64 Z" fill="${look.innerEar}" opacity=".8"/>
          </g>`
        : `<g class="pet-ears">
            <ellipse cx="64" cy="108" rx="23" ry="39" fill="${look.ear}" transform="rotate(22 64 108)"/>
            <ellipse cx="75" cy="109" rx="10" ry="23" fill="${look.innerEar}" opacity=".5" transform="rotate(22 75 109)"/>
            <ellipse cx="176" cy="108" rx="23" ry="39" fill="${look.ear}" transform="rotate(-22 176 108)"/>
            <ellipse cx="165" cy="109" rx="10" ry="23" fill="${look.innerEar}" opacity=".5" transform="rotate(-22 165 109)"/>
          </g>`;

  let pattern = '';
  if (look.pattern === 'blaze') {
    pattern = `<path d="M120 38 C110 62 108 84 114 105 C117 114 124 114 127 105 C133 84 130 62 120 38Z" fill="${look.light}" opacity=".95"/>`;
  } else if (look.pattern === 'patches') {
    pattern = `<ellipse cx="91" cy="88" rx="31" ry="29" fill="${look.ear}" opacity=".86"/>
      <ellipse cx="162" cy="118" rx="21" ry="18" fill="${look.ear}" opacity=".68"/>`;
  } else if (look.pattern === 'mask') {
    pattern = `<path d="M62 77 C84 69 101 82 104 102 C106 114 96 126 82 124 C69 122 62 112 62 100Z" fill="${look.ear}" opacity=".58"/>
      <path d="M178 77 C156 69 139 82 136 102 C134 114 144 126 158 124 C171 122 178 112 178 100Z" fill="${look.ear}" opacity=".58"/>`;
  } else if (look.pattern === 'brows') {
    pattern = `<ellipse cx="95" cy="88" rx="16" ry="14" fill="${look.light}" opacity=".58"/>
      <ellipse cx="145" cy="88" rx="16" ry="14" fill="${look.light}" opacity=".58"/>`;
  }

  const freckles = look.freckles
    ? `<g fill="${look.ear}" opacity=".5">
        <circle cx="102" cy="123" r="1.7"/><circle cx="108" cy="129" r="1.5"/><circle cx="97" cy="127" r="1.4"/>
        <circle cx="138" cy="123" r="1.7"/><circle cx="132" cy="129" r="1.5"/><circle cx="143" cy="127" r="1.4"/>
      </g>`
    : '';

  return `<svg viewBox="0 0 240 210" class="pet-art pet-dog">
    <g class="pet-bg">${backgroundMarkup(look.bg, look.bgAccent)}</g>
    <ellipse cx="120" cy="194" rx="72" ry="10" fill="#3E2E22" opacity=".1"/>
    <g class="pet-tail pet-tail-dog">
      <path d="M160 174 C186 170 199 150 192 126" fill="none" stroke="${look.coat}" stroke-width="16" stroke-linecap="round"/>
      <circle cx="192" cy="126" r="8.4" fill="${look.light}"/>
    </g>
    <g class="pet-body">
      <path d="M74 194 C68 156 84 128 120 128 C156 128 172 156 166 194 Z" fill="${look.coat}"/>
      <path d="M97 194 C93 166 103 141 120 141 C137 141 147 166 143 194 Z" fill="${look.light}" opacity=".9"/>
      <ellipse cx="102" cy="191" rx="15" ry="9" fill="${look.light}"/>
      <ellipse cx="138" cy="191" rx="15" ry="9" fill="${look.light}"/>
      <path d="M97 193v-4M104 193v-4M136 193v-4M143 193v-4" stroke="${look.ear}" stroke-width="2" stroke-linecap="round" opacity=".35"/>
      ${neckAccessory(look, 'dog')}
    </g>
    ${ears}
    <path d="M62 96 C62 61 88 42 120 42 C152 42 178 61 178 96 C178 131 154 154 120 154 C86 154 62 131 62 96Z" fill="${look.coat}"/>
    <g clip-path="url(#${p}-head)">${pattern}</g>
    <defs><clipPath id="${p}-head"><path d="M62 96 C62 61 88 42 120 42 C152 42 178 61 178 96 C178 131 154 154 120 154 C86 154 62 131 62 96Z"/></clipPath></defs>
    <ellipse cx="120" cy="126" rx="30" ry="23" fill="${look.light}"/>
    <ellipse cx="82" cy="121" rx="10" ry="5.5" fill="#E88672" opacity=".24"/>
    <ellipse cx="158" cy="121" rx="10" ry="5.5" fill="#E88672" opacity=".24"/>
    ${look.tongue ? `<path d="M112.5 132 Q120 147 127.5 132 Z" fill="#EE8B8B" stroke="#D46F72" stroke-width="1.5"/><path d="M120 134v7" stroke="#D46F72" stroke-width="1.3" stroke-linecap="round"/>` : ''}
    <path d="M87 83 Q95 79 103 82 M137 82 Q145 79 153 83" fill="none" stroke="${look.ear}" stroke-width="3" stroke-linecap="round" opacity=".45"/>
    <g class="pet-eyes">
      <ellipse cx="95" cy="97" rx="7.8" ry="8.8" fill="${look.eye}"/>
      <circle cx="92.4" cy="93.6" r="2.8" fill="#FFFFFF"/>
      <circle cx="97.2" cy="100.2" r="1.2" fill="#FFFFFF" opacity=".8"/>
      <ellipse cx="145" cy="97" rx="7.8" ry="8.8" fill="${look.eye}"/>
      <circle cx="142.4" cy="93.6" r="2.8" fill="#FFFFFF"/>
      <circle cx="147.2" cy="100.2" r="1.2" fill="#FFFFFF" opacity=".8"/>
    </g>
    <path d="M110.5 116 C110.5 111 129.5 111 129.5 116 C129.5 122 123.6 125.2 120 125.2 C116.4 125.2 110.5 122 110.5 116Z" fill="#3A2C27"/>
    <ellipse cx="117" cy="115" rx="4" ry="1.7" fill="#FFFFFF" opacity=".25"/>
    <path d="M120 125v5.2M120 130.2c-2.2 4.8-8.2 5.6-12 1.7M120 130.2c2.2 4.8 8.2 5.6 12 1.7" fill="none" stroke="#3A2C27" stroke-width="3" stroke-linecap="round"/>
    ${freckles}
  </svg>`;
}

function catMarkup(look: CatLook, id: string): string {
  const p = `${id}`;
  let pattern = '';
  if (look.pattern === 'stripes') {
    pattern = `<path d="M110 44 C112 57 114 66 116 77 M120 44 C120 56 120 65 120 75 M130 44 C128 57 126 66 124 77" fill="none" stroke="${look.accent}" stroke-width="5.6" stroke-linecap="round" opacity=".75"/>
      <path d="M63 102 C74 103 84 106 92 111 M65 115 C76 115 85 118 92 122 M177 102 C166 103 156 106 148 111 M175 115 C164 115 155 118 148 122" fill="none" stroke="${look.accent}" stroke-width="5" stroke-linecap="round" opacity=".58"/>`;
  } else if (look.pattern === 'points') {
    pattern = `<ellipse cx="93" cy="95" rx="27" ry="23" fill="${look.accent}" opacity=".8"/>
      <ellipse cx="147" cy="95" rx="27" ry="23" fill="${look.accent}" opacity=".8"/>
      <ellipse cx="120" cy="55" rx="30" ry="14" fill="${look.accent}" opacity=".45"/>`;
  } else if (look.pattern === 'tuxedo') {
    pattern = `<path d="M120 42 C103 72 101 102 108 128 C110 142 130 142 132 128 C139 102 137 72 120 42Z" fill="${look.light}" opacity=".96"/>`;
  } else if (look.pattern === 'calico') {
    pattern = `<ellipse cx="94" cy="80" rx="30" ry="26" fill="${look.accent}" opacity=".92"/>
      <ellipse cx="152" cy="68" rx="26" ry="23" fill="${look.ear}" opacity=".86"/>
      <ellipse cx="164" cy="124" rx="20" ry="17" fill="${look.ear}" opacity=".6"/>`;
  } else if (look.pattern === 'patches') {
    pattern = `<ellipse cx="92" cy="83" rx="28" ry="25" fill="${look.ear}" opacity=".76"/>
      <ellipse cx="154" cy="112" rx="22" ry="20" fill="${look.ear}" opacity=".6"/>`;
  }

  return `<svg viewBox="0 0 240 210" class="pet-art pet-cat">
    <g class="pet-bg">${backgroundMarkup(look.bg, look.bgAccent)}</g>
    <ellipse cx="120" cy="194" rx="70" ry="10" fill="#3E2E22" opacity=".1"/>
    <g class="pet-tail pet-tail-cat">
      <path d="M156 181 C185 185 203 163 193 143 C187 131 171 133 172 146" fill="none" stroke="${look.coat}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="172" cy="146" r="7" fill="${look.tailTip}"/>
    </g>
    <g class="pet-body">
      <path d="M80 194 C75 160 88 136 120 136 C152 136 165 160 160 194 Z" fill="${look.coat}"/>
      <ellipse cx="120" cy="177" rx="25" ry="24" fill="${look.light}" opacity=".85"/>
      <ellipse cx="102" cy="191" rx="14" ry="8.5" fill="${look.light}"/>
      <ellipse cx="138" cy="191" rx="14" ry="8.5" fill="${look.light}"/>
      <path d="M97 193v-3.6M104 193v-3.6M136 193v-3.6M143 193v-3.6" stroke="${look.ear}" stroke-width="1.8" stroke-linecap="round" opacity=".35"/>
      ${neckAccessory(look, 'cat')}
    </g>
    <g class="pet-ears">
      <path d="M70 92 L57 30 C84 34 101 48 109 68 Z" fill="${look.ear}"/>
      <path d="M74 80 L66 43 C82 47 94 56 100 68 Z" fill="${look.innerEar}" opacity=".85"/>
      <path d="M170 92 L183 30 C156 34 139 48 131 68 Z" fill="${look.ear}"/>
      <path d="M166 80 L174 43 C158 47 146 56 140 68 Z" fill="${look.innerEar}" opacity=".85"/>
    </g>
    <path d="M62 99 C62 64 88 46 120 46 C152 46 178 64 178 99 C178 133 154 154 120 154 C86 154 62 133 62 99Z" fill="${look.coat}"/>
    <g clip-path="url(#${p}-head)">${pattern}</g>
    <defs><clipPath id="${p}-head"><path d="M62 99 C62 64 88 46 120 46 C152 46 178 64 178 99 C178 133 154 154 120 154 C86 154 62 133 62 99Z"/></clipPath></defs>
    <ellipse cx="120" cy="126" rx="23" ry="16.5" fill="${look.light}"/>
    <ellipse cx="82" cy="123" rx="10" ry="5.5" fill="#E88672" opacity=".24"/>
    <ellipse cx="158" cy="123" rx="10" ry="5.5" fill="#E88672" opacity=".24"/>
    <g stroke="#58473C" stroke-width="1.8" stroke-linecap="round" opacity=".42" fill="none">
      <path d="M98 121 L65 114M97 125 L62 125M99 129 L68 136M142 121 L175 114M143 125 L178 125M141 129 L172 136"/>
    </g>
    <g class="pet-eyes">
      <ellipse cx="94" cy="97" rx="10" ry="11.5" fill="${look.eye}"/>
      <ellipse cx="94" cy="97" rx="3.7" ry="9" fill="#2B2420" opacity=".9"/>
      <circle cx="90.6" cy="93" r="3.2" fill="#FFFFFF"/>
      <circle cx="96.6" cy="101.2" r="1.4" fill="#FFFFFF" opacity=".8"/>
      <ellipse cx="146" cy="97" rx="10" ry="11.5" fill="${look.eye}"/>
      <ellipse cx="146" cy="97" rx="3.7" ry="9" fill="#2B2420" opacity=".9"/>
      <circle cx="142.6" cy="93" r="3.2" fill="#FFFFFF"/>
      <circle cx="148.6" cy="101.2" r="1.4" fill="#FFFFFF" opacity=".8"/>
    </g>
    <path d="M114 118.5 Q120 115.6 126 118.5 Q124.5 124.5 120 126 Q115.5 124.5 114 118.5Z" fill="#DE8F94"/>
    <path d="M120 126v4.2M120 130.2c-2 3.8-7 3.8-9.2.8M120 130.2c2 3.8 7 3.8 9.2.8" fill="none" stroke="#4A382F" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

export interface PetPortraitOptions {
  species: Species;
  look: number;
  label?: string;
  className?: string;
  showBackground?: boolean;
}

/** Original inline-SVG pet portrait. Portraits animate gently via CSS. */
export function petPortrait(options: PetPortraitOptions): string {
  const { species, label, className = '', showBackground = true } = options;
  const id = `pet-${++svgCounter}`;
  const looks = species === 'dog' ? DOG_LOOKS : CAT_LOOKS;
  const normalized = ((Math.floor(options.look) % looks.length) + looks.length) % looks.length;
  let inner: string;
  if (species === 'dog') {
    inner = dogMarkup(DOG_LOOKS[normalized] as DogLook, id);
  } else {
    inner = catMarkup(CAT_LOOKS[normalized] as CatLook, id);
  }
  // Add classes, role, and background preference to the outer SVG without another wrapper.
  let svg = inner.replace(
    /^<svg viewBox="0 0 240 210" class="pet-art ([^"]+)">/,
    `<svg viewBox="0 0 240 210" class="pet-art $1${className ? ` ${className}` : ''}" ${petAria(label)}>`,
  );
  if (!showBackground) {
    svg = svg.replace(/<g class="pet-bg">[\s\S]*?<\/g>\s*/, '');
  }
  return svg;
}

export function petLookFor(species: Species, look: number): { bg: string; accent: string } {
  const looks = species === 'dog' ? DOG_LOOKS : CAT_LOOKS;
  const normalized = ((Math.floor(look) % looks.length) + looks.length) % looks.length;
  return { bg: looks[normalized].bg, accent: looks[normalized].bgAccent };
}
