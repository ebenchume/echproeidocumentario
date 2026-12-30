export const TOTAL_DURATION_SECONDS = 180;

export interface NarrationCue {
  startOffset: number;
  endOffset: number;
  text: string;
  contextNote?: string;
}

export interface CameraKeyframe {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface LightingProfile {
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  skyTop: string;
  skyHorizon: string;
  skyGlow: string;
  fogColor: string;
  fogDensity: number;
  exposure: number;
  waterDeep: string;
  waterShallow: string;
  waterGlint: string;
}

export interface DocumentaryChapter {
  id: number;
  slug: string;
  shortTitle: string;
  title: string;
  eraLabel: string;
  startTime: number;
  endTime: number;
  locationLabel: string;
  historicalNote: string;
  plateImage?: string;
  plateCaption?: string;
  camera: {
    start: CameraKeyframe;
    mid: CameraKeyframe;
    end: CameraKeyframe;
  };
  lighting: LightingProfile;
  narration: NarrationCue[];
}

export const DOCUMENTARY_CHAPTERS: DocumentaryChapter[] = [
  {
    id: 1,
    slug: 'origins',
    shortTitle: 'Origins',
    title: 'Origins of Humanity',
    eraLabel: 'Deep Prehistory',
    startTime: 0,
    endTime: 24,
    locationLabel: 'Southeastern African Coastline',
    historicalNote:
      'Artistic reconstruction inspired by broader Southern and East African palaeoanthropology; specific early hominin fossils have not been excavated at Maxixe.',
    plateImage: '/src/assets/images/ch1_ancient_origins_1798628330636.jpg',
    plateCaption: 'Artistic reconstruction of early hominins crafting stone tools at dawn along ancient coastal dunes.',
    camera: {
      start: { pos: [-78, 17.5, 42], target: [-54, 8.8, 12], fov: 42 },
      mid: { pos: [-66, 12.2, 31], target: [-52, 8.5, 10], fov: 39 },
      end: { pos: [-49, 11.4, 24], target: [-42, 7.6, -2], fov: 40 },
    },
    lighting: {
      sunElevationDeg: 9,
      sunAzimuthDeg: 108,
      sunColor: '#ffbe7b',
      sunIntensity: 3.1,
      hemiSky: '#7d8faa',
      hemiGround: '#4a3524',
      hemiIntensity: 0.72,
      skyTop: '#263854',
      skyHorizon: '#cf9164',
      skyGlow: '#ffd495',
      fogColor: '#be8e6a',
      fogDensity: 0.0046,
      exposure: 1.06,
      waterDeep: '#103542',
      waterShallow: '#28646e',
      waterGlint: '#ffcb86',
    },
    narration: [
      {
        startOffset: 1.2,
        endOffset: 11.5,
        text: 'Long before maps named these shores, the rhythm of southern Africa shaped humanity’s earliest steps between savanna ridge and Indian Ocean tide.',
      },
      {
        startOffset: 12.0,
        endOffset: 22.8,
        text: 'Across millennia of shifting climates, early toolmakers read stone, wood, and season—turning raw earth into the first instruments of survival.',
        contextNote: 'Artistic reconstruction inspired by regional Stone Age heritage.',
      },
    ],
  },
  {
    id: 2,
    slug: 'coastal-peoples',
    shortTitle: 'First Coasts',
    title: 'First Coastal Peoples',
    eraLabel: 'Early Homo sapiens',
    startTime: 24,
    endTime: 48,
    locationLabel: 'Ancestral Inhambane Shore',
    historicalNote:
      'Visual representation of coastal foraging lifeways documented along southern Mozambique and neighbouring Indian Ocean littorals.',
    plateImage: '/src/assets/images/ch2_coastal_sapiens_1798628331682.jpg',
    plateCaption: 'Early coastal communities gathering marine life and fishing along shallow turquoise tides.',
    camera: {
      start: { pos: [14, 7.6, 54], target: [-15, 2.5, 26], fov: 44 },
      mid: { pos: [6, 5.2, 34], target: [-18, 2.2, 21], fov: 40 },
      end: { pos: [-2, 6.8, 12], target: [-28, 3.0, 2], fov: 42 },
    },
    lighting: {
      sunElevationDeg: 22,
      sunAzimuthDeg: 116,
      sunColor: '#ffe0a8',
      sunIntensity: 3.3,
      hemiSky: '#88b4cf',
      hemiGround: '#6e5236',
      hemiIntensity: 0.85,
      skyTop: '#2f658e',
      skyHorizon: '#d9ccb2',
      skyGlow: '#ffe9b8',
      fogColor: '#c9bfab',
      fogDensity: 0.0033,
      exposure: 1.08,
      waterDeep: '#0e4c5e',
      waterShallow: '#2fa0a2',
      waterGlint: '#ffe4ad',
    },
    narration: [
      {
        startOffset: 0.8,
        endOffset: 11.4,
        text: 'Where warm tides met golden dunes, early Homo sapiens discovered a sheltered coastal sanctuary rich in fish, shellfish, and fresh coastal springs.',
      },
      {
        startOffset: 11.9,
        endOffset: 22.8,
        text: 'Guided by lunar tides and gentle bay currents, families gathered at dusk around driftwood fires—building knowledge passed across generations.',
        contextNote: 'Inspired by broader southern African coastal foraging traditions.',
      },
    ],
  },
  {
    id: 3,
    slug: 'bantu-ironwork',
    shortTitle: 'Bantu Era',
    title: 'Bantu Settlements & Ironwork',
    eraLabel: 'c. 1st Millennium CE',
    startTime: 48,
    endTime: 72,
    locationLabel: 'Coastal Ridge Overlooking the Bay',
    historicalNote:
      'Early farming and iron-smelting communities settled across southern Mozambique during the first millennium CE, forming the deep cultural roots of Inhambane Province.',
    plateImage: '/src/assets/images/ch3_bantu_ironwork_1798628331016.jpg',
    plateCaption: 'Thatched rondavel settlement, terraced crops, and a clay bloomery iron furnace above Inhambane Bay.',
    camera: {
      start: { pos: [-26, 13.8, -5], target: [-46, 7.0, -34], fov: 44 },
      mid: { pos: [-30, 10.6, -24], target: [-44, 6.9, -36], fov: 39 },
      end: { pos: [-20, 16.5, -52], target: [8, 4.0, -18], fov: 43 },
    },
    lighting: {
      sunElevationDeg: 14,
      sunAzimuthDeg: 248,
      sunColor: '#ffa961',
      sunIntensity: 3.1,
      hemiSky: '#7d8ea8',
      hemiGround: '#593c28',
      hemiIntensity: 0.72,
      skyTop: '#2c4161',
      skyHorizon: '#cf8e63',
      skyGlow: '#ffc984',
      fogColor: '#b98867',
      fogDensity: 0.004,
      exposure: 1.07,
      waterDeep: '#12394a',
      waterShallow: '#296c75',
      waterGlint: '#ffbe73',
    },
    narration: [
      {
        startOffset: 0.8,
        endOffset: 11.4,
        text: 'With the arrival of Bantu-speaking farming communities, the ridges above the bay came alive with thatched homes, cultivated millet, and enduring kinship.',
      },
      {
        startOffset: 11.9,
        endOffset: 22.8,
        text: 'In earthen bloomery furnaces fed by coastal hardwood and bellows, artisans forged iron hoes, blades, and tools that reshaped life along Inhambane Bay.',
      },
    ],
  },
  {
    id: 4,
    slug: 'dhow-trade',
    shortTitle: 'Dhow Era',
    title: 'Indian Ocean Dhow Trade',
    eraLabel: 'Maritime Trading Era',
    startTime: 72,
    endTime: 100,
    locationLabel: 'Inhambane Bay Channel',
    historicalNote:
      'Inhambane Bay connected southern Mozambique to the wider western Indian Ocean monsoon network navigated by wooden lateen-sail dhows.',
    plateImage: '/src/assets/images/ch4_dhow_bay_1798628332184.jpg',
    plateCaption: 'Traditional wooden lateen-sail dhows navigating the golden monsoon waters of Inhambane Bay.',
    camera: {
      start: { pos: [74, 10.5, 48], target: [34, 4.0, 2], fov: 44 },
      mid: { pos: [54, 7.6, 16], target: [22, 4.5, -18], fov: 40 },
      end: { pos: [34, 13.5, -36], target: [64, 3.0, 4], fov: 44 },
    },
    lighting: {
      sunElevationDeg: 18,
      sunAzimuthDeg: 98,
      sunColor: '#ffd48d',
      sunIntensity: 3.4,
      hemiSky: '#7fb0cf',
      hemiGround: '#4a554c',
      hemiIntensity: 0.82,
      skyTop: '#245880',
      skyHorizon: '#d9be94',
      skyGlow: '#ffe5ad',
      fogColor: '#c9b493',
      fogDensity: 0.0029,
      exposure: 1.09,
      waterDeep: '#0a4759',
      waterShallow: '#259196',
      waterGlint: '#ffde98',
    },
    narration: [
      {
        startOffset: 1.0,
        endOffset: 13.0,
        text: 'For centuries, the calm anchorage of Inhambane Bay drew wooden dhows across the Indian Ocean, their lateen sails curved to the seasonal monsoon winds.',
      },
      {
        startOffset: 13.8,
        endOffset: 26.2,
        text: 'Timber, woven cloth, ceramics, iron, and spice crossed these waters—linking coastal Mozambican communities with East Africa, Arabia, and distant seas.',
      },
    ],
  },
  {
    id: 5,
    slug: 'colonial-era',
    shortTitle: 'Colonial Era',
    title: 'Architectural Crossroads',
    eraLabel: '18th – Early 20th Century',
    startTime: 100,
    endTime: 126,
    locationLabel: 'Historic Inhambane & Opposite Shore',
    historicalNote:
      'Portuguese trading presence in the Inhambane region expanded from the 18th century, shaping coastal townscapes with ochre plaster arcades and stone quays.',
    plateImage: '/src/assets/images/ch5_colonial_inhambane_1798628332819.jpg',
    plateCaption: 'Ochre plaster arcades, terracotta roofs, stone jetty, and historic belfry reflecting on calm bay waters.',
    camera: {
      start: { pos: [74, 15.5, 42], target: [118, 6.2, 6], fov: 44 },
      mid: { pos: [88, 12.0, 22], target: [122, 6.8, -8], fov: 40 },
      end: { pos: [92, 18.0, -34], target: [116, 5.2, 10], fov: 43 },
    },
    lighting: {
      sunElevationDeg: 15,
      sunAzimuthDeg: 256,
      sunColor: '#ffbe7a',
      sunIntensity: 3.15,
      hemiSky: '#8aa5bd',
      hemiGround: '#634d3a',
      hemiIntensity: 0.78,
      skyTop: '#325073',
      skyHorizon: '#d9b18a',
      skyGlow: '#ffd89f',
      fogColor: '#c7a98c',
      fogDensity: 0.0031,
      exposure: 1.07,
      waterDeep: '#0f4152',
      waterShallow: '#287a82',
      waterGlint: '#ffcb86',
    },
    narration: [
      {
        startOffset: 0.8,
        endOffset: 12.5,
        text: 'Across the eastern peninsula, historic Portuguese colonial architecture took root beside local coastal life—whitewashed walls, arched verandas, and terracotta roofs.',
      },
      {
        startOffset: 13.2,
        endOffset: 24.8,
        text: 'Stone quays and belfries stood facing the western shore, where a growing landing and market town across the water would become known as Maxixe.',
      },
    ],
  },
  {
    id: 6,
    slug: 'transformation',
    shortTitle: 'Transformation',
    title: 'Transformation Through Time',
    eraLabel: 'Transition to the Present',
    startTime: 126,
    endTime: 144,
    locationLabel: 'Maxixe Western Waterfront',
    historicalNote:
      'Over the twentieth century and beyond, Maxixe grew into the largest city and commercial gateway of Inhambane Province along the EN1 coastal corridor.',
    camera: {
      start: { pos: [42, 42, 68], target: [-28, 3, -8], fov: 48 },
      mid: { pos: [26, 29, 36], target: [-26, 4.5, -14], fov: 45 },
      end: { pos: [14, 19, -4], target: [-26, 5.5, -36], fov: 43 },
    },
    lighting: {
      sunElevationDeg: 11,
      sunAzimuthDeg: 266,
      sunColor: '#ffab5e',
      sunIntensity: 3.3,
      hemiSky: '#7d8db0',
      hemiGround: '#4a3d33',
      hemiIntensity: 0.74,
      skyTop: '#243a5e',
      skyHorizon: '#d99562',
      skyGlow: '#ffc97f',
      fogColor: '#be8e68',
      fogDensity: 0.0029,
      exposure: 1.09,
      waterDeep: '#0d364a',
      waterShallow: '#216e78',
      waterGlint: '#ffbe70',
    },
    narration: [
      {
        startOffset: 0.7,
        endOffset: 8.6,
        text: 'Century by century, footpaths widened into avenues, timber jetties became concrete piers, and coastal hamlets grew into a thriving urban harbor.',
      },
      {
        startOffset: 9.2,
        endOffset: 17.2,
        text: 'Today, Maxixe bridges heritage and horizon—the vibrant commercial heart linking Mozambique’s southern corridor to the timeless beauty of Inhambane Bay.',
      },
    ],
  },
  {
    id: 7,
    slug: 'modern-maxixe',
    shortTitle: 'Modern Maxixe',
    title: 'Modern Maxixe & The Future',
    eraLabel: 'Present Day & Horizon',
    startTime: 144,
    endTime: 180,
    locationLabel: 'Maxixe Marginal & Inhambane Bay',
    historicalNote:
      'Aerial visualization highlighting Maxixe’s palm-lined Marginal waterfront, bustling markets, fishing boats, passenger ferry, urban corridor, and view toward Inhambane.',
    plateImage: '/src/assets/images/ch7_modern_maxixe_1798628332754.jpg',
    plateCaption: 'Golden-hour aerial panorama over Maxixe’s Marginal waterfront looking across Inhambane Bay toward historic Inhambane.',
    camera: {
      start: { pos: [28, 20.5, 76], target: [-18, 4.2, 6], fov: 44 },
      mid: { pos: [24, 15.0, -8], target: [-22, 4.8, -14], fov: 42 },
      end: { pos: [-54, 31.0, 68], target: [42, 4.5, -10], fov: 46 },
    },
    lighting: {
      sunElevationDeg: 7.5,
      sunAzimuthDeg: 274,
      sunColor: '#ff9d52',
      sunIntensity: 3.45,
      hemiSky: '#7d89ad',
      hemiGround: '#4a3a2f',
      hemiIntensity: 0.72,
      skyTop: '#213154',
      skyHorizon: '#df8c5c',
      skyGlow: '#ffd085',
      fogColor: '#c48660',
      fogDensity: 0.0025,
      exposure: 1.12,
      waterDeep: '#0d3145',
      waterShallow: '#216570',
      waterGlint: '#ffbe6e',
    },
    narration: [
      {
        startOffset: 1.0,
        endOffset: 11.2,
        text: 'Along the palm-lined Marginal waterfront, golden sunset dances over Inhambane Bay while fishing boats, traders, and families fill the promenade with life.',
      },
      {
        startOffset: 11.9,
        endOffset: 22.8,
        text: 'Colorful markets, shaded avenues, and rising coastal architecture reflect a city shaped by resilience, culture, and forward-looking urban spirit.',
      },
      {
        startOffset: 23.6,
        endOffset: 34.8,
        text: 'From the first human footprints to the ferries linking Maxixe and Inhambane today—the story of this bay shines onward toward Mozambique’s future.',
      },
    ],
  },
];

export interface DocumentaryPlate {
  chapterId: number;
  title: string;
  eraLabel: string;
  image: string;
  caption: string;
  note: string;
  startTime: number;
}

export const DOCUMENTARY_PLATES: DocumentaryPlate[] = DOCUMENTARY_CHAPTERS.filter(
  (ch): ch is DocumentaryChapter & { plateImage: string; plateCaption: string } =>
    Boolean(ch.plateImage && ch.plateCaption),
).map((ch) => ({
  chapterId: ch.id,
  title: ch.title,
  eraLabel: ch.eraLabel,
  image: ch.plateImage,
  caption: ch.plateCaption,
  note: ch.historicalNote,
  startTime: ch.startTime,
}));

export function getChapterAtTime(seconds: number): DocumentaryChapter {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SECONDS, seconds));
  for (let i = DOCUMENTARY_CHAPTERS.length - 1; i >= 0; i--) {
    if (clamped >= DOCUMENTARY_CHAPTERS[i].startTime) {
      return DOCUMENTARY_CHAPTERS[i];
    }
  }
  return DOCUMENTARY_CHAPTERS[0];
}

export function getActiveNarration(seconds: number): NarrationCue | null {
  const ch = getChapterAtTime(seconds);
  const offset = seconds - ch.startTime;
  for (const cue of ch.narration) {
    if (offset >= cue.startOffset && offset <= cue.endOffset) {
      return cue;
    }
  }
  return null;
}

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SECONDS, Math.floor(seconds)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
