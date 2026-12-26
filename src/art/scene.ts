import { petPortrait } from './pets';

/**
 * Illustrated hero scene for the title screen: a sunny neighborhood shelter
 * with Biscuit the dog and Mochi the cat waiting out front. Original SVG art.
 */
export function shelterScene(title: string, description: string): string {
  const safeTitle = title.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char] ?? char);
  const safeDescription = description.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char] ?? char);
  const dog = petPortrait({ species: 'dog', look: 0, showBackground: false }).replace(
    '<svg ',
    '<svg x="86" y="322" width="208" height="182" ',
  );
  const cat = petPortrait({ species: 'cat', look: 0, showBackground: false }).replace(
    '<svg ',
    '<svg x="356" y="338" width="174" height="152" ',
  );

  return `<svg viewBox="0 0 640 560" class="scene-svg" role="img" aria-labelledby="scene-title scene-desc">
    <title id="scene-title">${safeTitle}</title>
    <desc id="scene-desc">${safeDescription}</desc>
    <defs>
      <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FDF5E6"/>
        <stop offset="1" stop-color="#F6E7CF"/>
      </linearGradient>
      <linearGradient id="scene-hill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#B8CDB0"/>
        <stop offset="1" stop-color="#95B394"/>
      </linearGradient>
      <linearGradient id="scene-roof" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#E08A68"/>
        <stop offset="1" stop-color="#C96849"/>
      </linearGradient>
      <linearGradient id="scene-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFFCF4"/>
        <stop offset="1" stop-color="#F7ECD9"/>
      </linearGradient>
      <linearGradient id="scene-window" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#BBDCE3"/>
        <stop offset="1" stop-color="#8FBBC9"/>
      </linearGradient>
      <radialGradient id="scene-warm" cx="0.5" cy="0.4" r="0.65">
        <stop offset="0" stop-color="#FFE9A9" stop-opacity=".8"/>
        <stop offset="1" stop-color="#FFE9A9" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- soft backdrop -->
    <path d="M42 300C42 139 150 38 326 34c170-4 286 100 283 262-3 151-108 242-281 246C151 546 42 460 42 300Z" fill="url(#scene-sky)"/>
    <circle cx="312" cy="283" r="252" fill="url(#scene-warm)"/>

    <!-- sun -->
    <g class="scene-sun" transform="translate(530 88)">
      <circle r="48" fill="#F7D48A" opacity=".35"/>
      <circle r="32" fill="#F4C566"/>
      <g stroke="#EAB65A" stroke-width="5" stroke-linecap="round" opacity=".8">
        <path d="M0-47v-11M0 47v11M-47 0h-11M47 0h11M-34-34l-8-8M34 34l8 8M34-34l8-8M-34 34l-8 8"/>
      </g>
    </g>

    <!-- clouds -->
    <g class="scene-cloud scene-cloud-one" fill="#FFFDF8" opacity=".92">
      <ellipse cx="112" cy="92" rx="42" ry="20"/>
      <ellipse cx="144" cy="80" rx="28" ry="22"/>
      <ellipse cx="80" cy="84" rx="24" ry="17"/>
    </g>
    <g class="scene-cloud scene-cloud-two" fill="#FFFDF8" opacity=".8">
      <ellipse cx="440" cy="58" rx="34" ry="14"/>
      <ellipse cx="466" cy="49" rx="21" ry="16"/>
      <ellipse cx="416" cy="51" rx="18" ry="12"/>
    </g>

    <!-- hills and trees behind the shelter -->
    <path d="M10 402C78 338 186 350 258 382c86 37 168-30 260-12 52 10 90 26 118 48v142H10Z" fill="url(#scene-hill)"/>
    <g>
      <path d="M78 408c8-38 6-82 2-127l22-2c2 48 5 91 14 130Z" fill="#9A6E4F"/>
      <circle cx="75" cy="264" r="47" fill="#7FA684"/>
      <circle cx="112" cy="284" r="36" fill="#90B293"/>
      <circle cx="42" cy="290" r="33" fill="#6F9A7E"/>
      <circle cx="86" cy="229" r="30" fill="#9CBB9B"/>
      <circle cx="64" cy="247" r="6" fill="#F5D48B" opacity=".85"/>
      <circle cx="106" cy="262" r="5" fill="#F4B9A0" opacity=".9"/>
      <circle cx="44" cy="272" r="5" fill="#F5D48B" opacity=".8"/>
    </g>
    <g>
      <path d="M568 420c-6-34-5-73-2-112l18-2c3 42 6 80 13 114Z" fill="#8E6448"/>
      <circle cx="574" cy="286" r="40" fill="#86AA8A"/>
      <circle cx="602" cy="306" r="29" fill="#9BBC9B"/>
      <circle cx="550" cy="309" r="27" fill="#749D80"/>
      <circle cx="578" cy="254" r="25" fill="#A2C0A0"/>
    </g>

    <!-- ground and path -->
    <path d="M0 442c104-36 216-26 311-8 114 22 218 10 329-24v150H0Z" fill="#A7C09D"/>
    <path d="M285 438c-5 35-45 67-114 124h309c-58-48-100-86-108-124Z" fill="#F4E6CF"/>
    <path d="M298 444c-3 30-28 56-69 94M345 446c4 30 29 56 68 92" fill="none" stroke="#E4D2B6" stroke-width="4" stroke-linecap="round" opacity=".75"/>

    <!-- shelter -->
    <g>
      <!-- chimney -->
      <path d="M408 96h38v78h-38Z" fill="#B65F45"/>
      <rect x="402" y="88" width="50" height="16" rx="6" fill="#D47C5D"/>
      <path d="M416 100h6v42h-6Z" fill="#F3B295" opacity=".35"/>
      <!-- chimney smoke hearts -->
      <g class="scene-smoke" fill="#D98C92">
        <path d="M428 76c-4-4-9-1-9 3 0 5 9 10 9 10s9-5 9-10c0-4-5-7-9-3Z" opacity=".75"/>
        <path d="M444 54c-2.5-2.4-5.4-.6-5.4 1.8 0 3 5.4 6 5.4 6s5.4-3 5.4-6c0-2.4-2.9-4.2-5.4-1.8Z" opacity=".5"/>
        <path d="M420 42c-1.8-1.8-4-.4-4 1.3 0 2.3 4 4.5 4 4.5s4-2.2 4-4.5c0-1.7-2.2-3.1-4-1.3Z" opacity=".35"/>
      </g>
      <!-- walls -->
      <rect x="146" y="218" width="328" height="204" rx="10" fill="url(#scene-wall)"/>
      <rect x="146" y="394" width="328" height="28" rx="8" fill="#E9D7BC"/>
      <path d="M146 234h328" stroke="#EADDC8" stroke-width="5" opacity=".8"/>
      <!-- roof -->
      <path d="M303 63c7-4 17-4 24 0 9 5 15 12 24 23l166 136c11 9 6 24-8 24H112c-14 0-19-15-8-24L272 86c9-11 15-18 31-23Z" fill="url(#scene-roof)"/>
      <path d="M310 77c5 0 9 3 14 9l157 129c5 4 3 9-3 9H137c-6 0-8-5-3-9l156-129c5-6 10-9 20-9Z" fill="none" stroke="#B5573A" stroke-width="4" opacity=".32"/>
      <g fill="none" stroke="#F0A687" stroke-width="5" stroke-linecap="round" opacity=".45">
        <path d="M204 148c18 4 34 13 46 26M426 153c-13 1-26 8-36 19M133 218c22 2 40 10 54 23M486 221c-18 1-33 8-46 19M261 104c12 2 24 9 33 19"/>
      </g>
      <!-- attic heart vent -->
      <circle cx="310" cy="156" r="17" fill="#F9EAD4" stroke="#B5573A" stroke-width="3.5" opacity=".95"/>
      <path d="M310 163c-4.6-3.6-8-1-8 2.4 0 4 8 8.2 8 8.2s8-4.2 8-8.2c0-3.4-3.4-6-8-2.4Z" fill="#D97757" transform="translate(0 -4)"/>

      <!-- bunting -->
      <path d="M152 252c56 22 106 30 158 30s102-8 158-30" fill="none" stroke="#B08D6B" stroke-width="2.6" opacity=".75"/>
      <g>
        <path d="m168 257 12 4-8 15Z" fill="#E3AF4A"/>
        <path d="m198 267 13 3-7 16Z" fill="#7FAE8F"/>
        <path d="m230 274 13 2-5 17Z" fill="#D98C92"/>
        <path d="m263 279 13 1-3 16Z" fill="#7DAFC4"/>
        <path d="m297 281 13 0-1 17Z" fill="#E3AF4A"/>
        <path d="m331 281 13-1-2 17Z" fill="#D98C92"/>
        <path d="m365 279 13-2-4 17Z" fill="#7FAE8F"/>
        <path d="m398 274 13-3-6 17Z" fill="#E3AF4A"/>
        <path d="m430 267 13-4-7 16Z" fill="#7DAFC4"/>
        <path d="m460 258 12-5-6 16Z" fill="#D98C92"/>
      </g>

      <!-- left window -->
      <g>
        <rect x="169" y="278" width="16" height="72" rx="6" fill="#7FA087"/>
        <rect x="248" y="278" width="16" height="72" rx="6" fill="#7FA087"/>
        <rect x="183" y="270" width="68" height="88" rx="30" fill="url(#scene-window)" stroke="#FFF7E9" stroke-width="8"/>
        <path d="M217 270v88M183 310h68" stroke="#FFF7E9" stroke-width="5"/>
        <path d="M191 300c10-14 26-19 44-16" fill="none" stroke="#D9EEF1" stroke-width="4" stroke-linecap="round" opacity=".65"/>
        <rect x="174" y="356" width="86" height="16" rx="7" fill="#D97757"/>
        <g>
          <circle cx="188" cy="350" r="8" fill="#7FAE8F"/>
          <circle cx="204" cy="346" r="9" fill="#F4C566"/>
          <circle cx="223" cy="347" r="9" fill="#E79A9A"/>
          <circle cx="242" cy="351" r="7" fill="#F4C566"/>
          <circle cx="214" cy="352" r="6" fill="#FFF3DB"/>
        </g>
      </g>

      <!-- right window -->
      <g>
        <rect x="375" y="278" width="16" height="72" rx="6" fill="#7FA087"/>
        <rect x="454" y="278" width="16" height="72" rx="6" fill="#7FA087"/>
        <rect x="389" y="270" width="68" height="88" rx="30" fill="url(#scene-window)" stroke="#FFF7E9" stroke-width="8"/>
        <path d="M423 270v88M389 310h68" stroke="#FFF7E9" stroke-width="5"/>
        <path d="M397 300c10-14 26-19 44-16" fill="none" stroke="#D9EEF1" stroke-width="4" stroke-linecap="round" opacity=".65"/>
        <rect x="380" y="356" width="86" height="16" rx="7" fill="#D97757"/>
        <g>
          <circle cx="394" cy="350" r="8" fill="#7FAE8F"/>
          <circle cx="410" cy="346" r="9" fill="#E79A9A"/>
          <circle cx="429" cy="347" r="9" fill="#F4C566"/>
          <circle cx="448" cy="351" r="7" fill="#E79A9A"/>
          <circle cx="420" cy="352" r="6" fill="#FFF3DB"/>
        </g>
      </g>

      <!-- door -->
      <g>
        <path d="M272 421V314c0-24 18-42 38-42s38 18 38 42v107Z" fill="#EAD9BE"/>
        <path d="M278 418V314c0-20 14-36 32-36s32 16 32 36v104Z" fill="#3F6B55"/>
        <path d="M287 415V316c0-15 10-27 23-27s23 12 23 27v99Z" fill="#4D7B63"/>
        <circle cx="310" cy="307" r="18" fill="#F8E9D0" stroke="#2F5642" stroke-width="4"/>
        <g transform="translate(299.5 296.5) scale(0.9)" fill="#D97757">
          <ellipse cx="12" cy="15.2" rx="5.1" ry="4.3"/>
          <ellipse cx="5.5" cy="10.2" rx="2.2" ry="2.7" transform="rotate(-22 5.5 10.2)"/>
          <ellipse cx="9.5" cy="6.4" rx="2.2" ry="2.8" transform="rotate(-8 9.5 6.4)"/>
          <ellipse cx="14.5" cy="6.4" rx="2.2" ry="2.8" transform="rotate(8 14.5 6.4)"/>
          <ellipse cx="18.5" cy="10.2" rx="2.2" ry="2.7" transform="rotate(22 18.5 10.2)"/>
        </g>
        <circle cx="337" cy="368" r="5" fill="#F2C14E"/>
        <rect x="290" y="333" width="40" height="10" rx="5" fill="#2F5642" opacity=".35"/>
        <rect x="290" y="380" width="40" height="10" rx="5" fill="#2F5642" opacity=".35"/>
        <!-- little welcome mat -->
        <rect x="262" y="420" width="96" height="15" rx="7" fill="#D98C92"/>
        <path d="M278 427h64" stroke="#F9E7D8" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 8" opacity=".85"/>
      </g>

      <!-- wall lanterns -->
      <g fill="#F6CF78" stroke="#B99B6C" stroke-width="2.5">
        <rect x="240" y="322" width="16" height="24" rx="7"/>
        <rect x="366" y="322" width="16" height="24" rx="7"/>
      </g>
      <path d="M248 310v12M374 310v12" stroke="#B99B6C" stroke-width="3" stroke-linecap="round"/>

      <!-- porch plants -->
      <g>
        <path d="M196 420h36l-5 27h-26Z" fill="#D97757"/>
        <path d="M214 420c-2-20-12-31-24-35 6 13 9 23 8 35Z" fill="#7FA087"/>
        <path d="M214 420c0-22 8-36 23-43-7 15-9 28-8 43Z" fill="#91B097"/>
        <circle cx="201" cy="390" r="7" fill="#F4C566"/>
        <circle cx="225" cy="386" r="6.5" fill="#E79A9A"/>
      </g>
      <g>
        <path d="M392 420h36l-5 27h-26Z" fill="#D97757"/>
        <path d="M410 420c-2-20-12-31-24-35 6 13 9 23 8 35Z" fill="#7FA087"/>
        <path d="M410 420c0-22 8-36 23-43-7 15-9 28-8 43Z" fill="#91B097"/>
        <circle cx="398" cy="389" r="6.5" fill="#E79A9A"/>
        <circle cx="422" cy="386" r="7" fill="#F4C566"/>
      </g>

      <!-- bushes by the walls -->
      <g>
        <circle cx="136" cy="416" r="26" fill="#7FA087"/>
        <circle cx="114" cy="425" r="20" fill="#90AF95"/>
        <circle cx="156" cy="430" r="19" fill="#6C987D"/>
        <circle cx="128" cy="424" r="3.2" fill="#F4C566"/>
        <circle cx="148" cy="408" r="3" fill="#F3B7AE"/>
      </g>
      <g>
        <circle cx="490" cy="418" r="27" fill="#7FA087"/>
        <circle cx="513" cy="426" r="20" fill="#90AF95"/>
        <circle cx="470" cy="432" r="18" fill="#6C987D"/>
        <circle cx="494" cy="407" r="3.2" fill="#F3B7AE"/>
        <circle cx="512" cy="420" r="3" fill="#F4C566"/>
      </g>
    </g>

    <!-- grass and flowers -->
    <g fill="#7EA284" opacity=".85">
      <path d="M168 486c4-12 10-16 17-17-4 7-5 12-4 18ZM182 490c5-10 12-13 18-13-5 6-6 10-5 16ZM492 474c-3-11-9-16-16-17 4 6 5 11 5 17ZM507 482c-4-10-11-14-17-14 4 6 6 10 5 16Z"/>
    </g>
    <g>
      <path d="M227 478v-20M211 462c5 2 10 7 16 12M243 462c-5 2-10 7-16 12" stroke="#6F9578" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="227" cy="456" r="7" fill="#F4C566"/>
      <circle cx="227" cy="456" r="2.6" fill="#D7953D"/>
      <path d="M462 468v-18M448 454c5 2 9 6 14 10M476 454c-5 2-9 6-14 10" stroke="#6F9578" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="462" cy="448" r="6.5" fill="#F3B7AE"/>
      <circle cx="462" cy="448" r="2.4" fill="#D97757"/>
    </g>

    <!-- golden-hour sparkles -->
    <g fill="#F2C14E" class="scene-sparkles">
      <path d="M148 126c1.8 6.2 4.4 8.8 10.6 10.6-6.2 1.8-8.8 4.4-10.6 10.6-1.8-6.2-4.4-8.8-10.6-10.6 6.2-1.8 8.8-4.4 10.6-10.6Z" opacity=".85"/>
      <path d="M578 200c1.3 4.4 3.2 6.3 7.6 7.6-4.4 1.3-6.3 3.2-7.6 7.6-1.3-4.4-3.2-6.3-7.6-7.6 4.4-1.3 6.3-3.2 7.6-7.6Z" opacity=".7"/>
      <path d="M494 112c1.1 3.8 2.7 5.4 6.5 6.5-3.8 1.1-5.4 2.7-6.5 6.5-1.1-3.8-2.7-5.4-6.5-6.5 3.8-1.1 5.4-2.7 6.5-6.5Z" opacity=".65"/>
    </g>

    <!-- foreground rescues -->
    ${dog}
    ${cat}
  </svg>`;
}
