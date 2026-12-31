export const TOTAL_DURATION_SECONDS = 963; // 10:00 documentary + 06:03 personal continuation (16:03 total)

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
    endTime: 48,
    locationLabel: 'Southeastern African Coastline',
    historicalNote:
      'Artistic reconstruction inspired by broader Southern and East African palaeoanthropology; specific early hominin fossils have not been excavated at Maxixe.',
    plateImage: '/src/assets/images/ch1_ancient_origins_1798628330636.jpg',
    plateCaption:
      'Artistic reconstruction of early hominins crafting stone tools at dawn along ancient coastal dunes.',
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
        startOffset: 1.5,
        endOffset: 12.5,
        text: 'Long before maps named these shores, the rhythm of southern Africa shaped humanity’s earliest steps between savanna ridge and Indian Ocean tide.',
      },
      {
        startOffset: 13.0,
        endOffset: 24.0,
        text: 'Across millennia of shifting climates, early toolmakers read stone, wood, and season—turning raw earth into the first instruments of survival.',
      },
      {
        startOffset: 24.6,
        endOffset: 35.6,
        text: 'Warm coastal winds carried moisture inland while quiet estuaries offered shelter from the harsher droughts of the deep interior.',
      },
      {
        startOffset: 36.2,
        endOffset: 46.8,
        text: 'From those distant dawns, the human story learned patience, curiosity, and harmony with a living landscape facing the rising sun.',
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
    startTime: 48,
    endTime: 94,
    locationLabel: 'Ancestral Inhambane Shore',
    historicalNote:
      'Visual representation of coastal foraging lifeways documented along southern Mozambique and neighbouring Indian Ocean littorals.',
    plateImage: '/src/assets/images/ch2_coastal_sapiens_1798628331682.jpg',
    plateCaption:
      'Early coastal communities gathering marine life and fishing along shallow turquoise tides.',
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
        startOffset: 1.2,
        endOffset: 12.0,
        text: 'Where warm tides met golden dunes, early Homo sapiens discovered a sheltered coastal sanctuary rich in fish, shellfish, and fresh coastal springs.',
      },
      {
        startOffset: 12.6,
        endOffset: 23.2,
        text: 'Every low tide opened a natural pantry along the reef and lagoon, sustaining families with knowledge passed carefully from elder to child.',
      },
      {
        startOffset: 23.8,
        endOffset: 34.2,
        text: 'Guided by lunar cycles and gentle bay currents, early fishers learned when to wade, when to cast, and when to shelter under coastal palms.',
      },
      {
        startOffset: 34.8,
        endOffset: 44.8,
        text: 'At dusk, driftwood fires illuminated voices, songs, and memory—laying the earliest social bonds along southern Mozambique’s shoreline.',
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
    startTime: 94,
    endTime: 142,
    locationLabel: 'Coastal Ridge Overlooking the Bay',
    historicalNote:
      'Early farming and iron-smelting communities settled across southern Mozambique during the first millennium CE, forming deep cultural roots in Inhambane Province.',
    plateImage: '/src/assets/images/ch3_bantu_ironwork_1798628331016.jpg',
    plateCaption:
      'Thatched rondavel settlement, terraced crops, and a clay bloomery iron furnace above Inhambane Bay.',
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
        startOffset: 1.2,
        endOffset: 12.2,
        text: 'With the arrival of Bantu-speaking farming communities during the first millennium, the ridges overlooking the bay came alive with permanent villages.',
      },
      {
        startOffset: 12.8,
        endOffset: 24.0,
        text: 'Circular thatched homes gathered around courtyards of kinship, while fertile sandy soils yielded millet, sorghum, cassava, and fruit.',
      },
      {
        startOffset: 24.6,
        endOffset: 35.6,
        text: 'In clay bloomery furnaces fed by coastal hardwood and bellows, skilled artisans smelted iron into hoes, blades, and durable household tools.',
      },
      {
        startOffset: 36.2,
        endOffset: 46.8,
        text: 'Agriculture and metallurgy transformed the region—anchoring enduring communities whose descendants still call Inhambane home.',
      },
    ],
  },
  {
    id: 4,
    slug: 'bitonga-timbila',
    shortTitle: 'Bitonga & Timbila',
    title: 'Bitonga Culture & Timbila Heritage',
    eraLabel: 'Living Cultural Roots',
    startTime: 142,
    endTime: 190,
    locationLabel: 'Inhambane Province Villages',
    historicalNote:
      'Before formal colonial settlement, the western shore of Inhambane Bay was inhabited by Bitonga communities—including nuclei linked to Nhafokuene/Maxixe Velha and fishing villages such as Mongué—rooted in the sea, subsistence farming, Gitonga language, and timbila music.',
    plateImage: '/src/assets/images/ch4_bitonga_timbila_1798702484218.jpg',
    plateCaption:
      'Bitonga community gathering beneath swaying palms listening to traditional wooden timbila musicians along the bay.',
    camera: {
      start: { pos: [-38, 12.0, -28], target: [-48, 6.2, -40], fov: 42 },
      mid: { pos: [-28, 10.5, -18], target: [-44, 6.4, -32], fov: 40 },
      end: { pos: [-18, 13.5, -8], target: [-36, 5.5, -24], fov: 42 },
    },
    lighting: {
      sunElevationDeg: 12,
      sunAzimuthDeg: 244,
      sunColor: '#ffba6e',
      sunIntensity: 3.2,
      hemiSky: '#879cb8',
      hemiGround: '#604128',
      hemiIntensity: 0.78,
      skyTop: '#294262',
      skyHorizon: '#d99e6e',
      skyGlow: '#ffd591',
      fogColor: '#be916d',
      fogDensity: 0.0034,
      exposure: 1.08,
      waterDeep: '#0f4152',
      waterShallow: '#28828a',
      waterGlint: '#ffd086',
    },
    narration: [
      {
        startOffset: 1.2,
        endOffset: 12.2,
        text: 'Long before formal colonial settlement, the western shore of the bay was home to Bitonga communities such as Nhafokuene and the fishing village of Mongué.',
      },
      {
        startOffset: 12.8,
        endOffset: 24.0,
        text: 'Their daily life wove together subsistence farming, coconut groves, coastal fishing, and the Gitonga language—giving name to winds, tides, and kinship.',
      },
      {
        startOffset: 24.6,
        endOffset: 35.6,
        text: 'Beneath the shade of towering palms, the resonant voice of wooden timbila xylophones united villagers in celebration, ceremony, and storytelling.',
      },
      {
        startOffset: 36.2,
        endOffset: 46.8,
        text: 'This living heritage became the moral compass and warm hospitality that visitors still feel on both sides of Inhambane Bay.',
      },
    ],
  },
  {
    id: 5,
    slug: 'dhow-trade',
    shortTitle: 'Dhow Era',
    title: 'Indian Ocean Dhow Trade',
    eraLabel: 'Maritime Trading Era',
    startTime: 190,
    endTime: 238,
    locationLabel: 'Inhambane Bay Channel',
    historicalNote:
      'Inhambane Bay connected southern Mozambique to the wider western Indian Ocean monsoon network navigated by wooden lateen-sail dhows.',
    plateImage: '/src/assets/images/ch4_dhow_bay_1798628332184.jpg',
    plateCaption:
      'Traditional wooden lateen-sail dhows navigating the golden monsoon waters of Inhambane Bay.',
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
        startOffset: 1.2,
        endOffset: 12.2,
        text: 'For centuries, the calm anchorage of Inhambane Bay drew wooden dhows across the Indian Ocean, their lateen sails curved to seasonal monsoon winds.',
      },
      {
        startOffset: 12.8,
        endOffset: 24.0,
        text: 'Navigators read stars, swells, and shifting currents—turning this sheltered natural harbor into a vital gateway along the southeastern coast.',
      },
      {
        startOffset: 24.6,
        endOffset: 35.6,
        text: 'Timber, woven cloth, ceramics, ironwork, beads, and spice crossed these waters—connecting Mozambique with East Africa, Arabia, and Asia.',
      },
      {
        startOffset: 36.2,
        endOffset: 46.8,
        text: 'More than cargo moved between ports: languages, boatbuilding skills, and coastal customs mingled forever along the bay’s golden horizon.',
      },
    ],
  },
  {
    id: 6,
    slug: 'colonial-era',
    shortTitle: 'First Settlers',
    title: 'Early Colonizers & Historic Inhambane',
    eraLabel: '18th – 19th Century',
    startTime: 238,
    endTime: 288,
    locationLabel: 'Eastern Peninsula · Historic Inhambane',
    historicalNote:
      'Portuguese trading presence in Inhambane expanded from the 18th century, shaping the eastern peninsula with ochre plaster arcades, civic buildings, and stone quays alongside local communities.',
    plateImage: '/src/assets/images/ch5_colonial_inhambane_1798628332819.jpg',
    plateCaption:
      'Ochre plaster arcades, terracotta roofs, stone jetty, and historic belfry reflecting on calm bay waters.',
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
        startOffset: 1.2,
        endOffset: 12.8,
        text: 'From the eighteenth century onward, Portuguese traders and administrators settled along the eastern peninsula of Inhambane, drawn by the calm deep bay.',
      },
      {
        startOffset: 13.4,
        endOffset: 24.8,
        text: 'Lime-washed facades, arched verandas, stone quays, and terracotta roofs rose beside an already vibrant coastal society built by local families.',
      },
      {
        startOffset: 25.4,
        endOffset: 36.8,
        text: 'The colonial era brought new commerce and architecture, yet also profound hardship and inequality that tested the resilience of the Mozambican people.',
      },
      {
        startOffset: 37.4,
        endOffset: 48.6,
        text: 'From Inhambane’s stone piers, settlers and merchants gazed west across the shimmering channel—where another peaceful settlement was quietly taking root.',
      },
    ],
  },
  {
    id: 7,
    slug: 'maxixe-velha',
    shortTitle: 'Maxixe Velha',
    title: 'The Birth of Nhafokuene & Maxixe Velha',
    eraLabel: 'Pre-Colonial Roots – 19th Century',
    startTime: 288,
    endTime: 342,
    locationLabel: 'Western Shore · Nhafokuene, Maxixe Velha & Mongué',
    historicalNote:
      'Before formal colonial settlement, Bitonga communities lived across the western bay shore—including Nhafokuene/Maxixe Velha and fishing villages like Mongué. Local tradition links the name Maxixe to the Matsitsi (Massissi) clan in Nhafokuene, while oral accounts also connect it to ancient exchanges among bay fishermen.',
    plateImage: '/src/assets/images/ch7_maxixe_velha_1798702521402.jpg',
    plateCaption:
      'Peaceful sunrise over historic Nhafokuene / Maxixe Velha and Mongué’s fishing shore facing Inhambane across the bay.',
    camera: {
      start: { pos: [12, 16.0, 56], target: [-28, 3.8, 12], fov: 44 },
      mid: { pos: [4, 11.5, 28], target: [-30, 3.4, -2], fov: 42 },
      end: { pos: [-16, 17.5, -24], target: [42, 3.5, 6], fov: 44 },
    },
    lighting: {
      sunElevationDeg: 10,
      sunAzimuthDeg: 106,
      sunColor: '#ffc88c',
      sunIntensity: 3.1,
      hemiSky: '#8fa3be',
      hemiGround: '#594230',
      hemiIntensity: 0.76,
      skyTop: '#314968',
      skyHorizon: '#e0b091',
      skyGlow: '#ffdcae',
      fogColor: '#cca890',
      fogDensity: 0.0036,
      exposure: 1.08,
      waterDeep: '#103b4d',
      waterShallow: '#287780',
      waterGlint: '#ffd59c',
    },
    narration: [
      {
        startOffset: 1.4,
        endOffset: 13.8,
        text: 'Long before formal colonial settlement, Bitonga communities flourished across the western shore—in nuclei linked to Nhafokuene, Maxixe Velha, and Mongué.',
      },
      {
        startOffset: 14.4,
        endOffset: 26.8,
        text: 'Local tradition links the name Maxixe to the Matsitsi, or Massissi, lineage in Nhafokuene, while other oral accounts recall ancient exchanges among fishermen across the bay.',
        contextNote: 'Based on local oral tradition and regional historical memory.',
      },
      {
        startOffset: 27.4,
        endOffset: 39.8,
        text: 'Each morning, carved wooden canoes from Mongué and Nhafokuene pushed off into the mist—linking subsistence harvests with broader Indian Ocean trade routes.',
      },
      {
        startOffset: 40.4,
        endOffset: 52.4,
        text: 'Deeply tied to sea and land, these founding Bitonga communities planted the enduring human foundation of the city of Maxixe.',
      },
    ],
  },
  {
    id: 8,
    slug: 'first-traders-crossing',
    shortTitle: 'The Crossing',
    title: 'Early Residents, Trade & The Crossing',
    eraLabel: 'Early 20th Century',
    startTime: 342,
    endTime: 392,
    locationLabel: 'Maxixe Landing Jetty & Market Shore',
    historicalNote:
      'As overland routes met the bay opposite Inhambane, Maxixe grew steadily into a lively crossing point, waterfront market, and commercial center.',
    plateImage: '/src/assets/images/ch8_first_traders_crossing_1798702486035.jpg',
    plateCaption:
      'Early timber-and-stone landing jetty, wooden sailboats, and lively open-air market along the historic Maxixe shore.',
    camera: {
      start: { pos: [26, 13.0, 42], target: [-18, 3.6, 8], fov: 44 },
      mid: { pos: [18, 9.8, 18], target: [-20, 3.6, -4], fov: 41 },
      end: { pos: [12, 14.5, -18], target: [-16, 4.0, -18], fov: 43 },
    },
    lighting: {
      sunElevationDeg: 17,
      sunAzimuthDeg: 252,
      sunColor: '#ffd08f',
      sunIntensity: 3.25,
      hemiSky: '#88abc4',
      hemiGround: '#5e4b38',
      hemiIntensity: 0.8,
      skyTop: '#2c587c',
      skyHorizon: '#d9bc94',
      skyGlow: '#ffe0a6',
      fogColor: '#c9b18f',
      fogDensity: 0.003,
      exposure: 1.08,
      waterDeep: '#0d4758',
      waterShallow: '#27888e',
      waterGlint: '#ffd895',
    },
    narration: [
      {
        startOffset: 1.2,
        endOffset: 12.8,
        text: 'As inland roads began converging on the western bank, Maxixe evolved from quiet coastal hamlet into a vital meeting point of land and sea.',
      },
      {
        startOffset: 13.4,
        endOffset: 24.8,
        text: 'Timber and stone jetties reached into turquoise shallows, welcoming small boats loaded with passengers, woven baskets, cashews, and daily provisions.',
      },
      {
        startOffset: 25.4,
        endOffset: 36.8,
        text: 'Local families, dockworkers, and early merchants built lively open-air markets beneath shaded verandas where trade and conversation intertwined.',
      },
      {
        startOffset: 37.4,
        endOffset: 48.6,
        text: 'Two shores, one bay: every crossing strengthened the bond between Maxixe’s growing neighborhoods and historic Inhambane across the water.',
      },
    ],
  },
  {
    id: 9,
    slug: 'independence-1975',
    shortTitle: 'Independence',
    title: 'Independence & Rebirth (1975)',
    eraLabel: 'June 25, 1975',
    startTime: 392,
    endTime: 444,
    locationLabel: 'Maxixe & Inhambane Province',
    historicalNote:
      'Mozambique proclaimed independence on June 25, 1975, opening a new chapter of national dignity, unity, education, and locally led urban development.',
    plateImage: '/src/assets/images/ch9_independence_1975_1798702486311.jpg',
    plateCaption:
      'Dignified golden-hour celebration of Mozambican independence and hope beneath palm trees along the bay.',
    camera: {
      start: { pos: [34, 15.0, 26], target: [-18, 4.2, 2], fov: 44 },
      mid: { pos: [20, 12.0, 4], target: [-24, 4.6, -10], fov: 41 },
      end: { pos: [6, 17.0, -24], target: [42, 4.0, 2], fov: 45 },
    },
    lighting: {
      sunElevationDeg: 11,
      sunAzimuthDeg: 262,
      sunColor: '#ffb56b',
      sunIntensity: 3.3,
      hemiSky: '#8697b5',
      hemiGround: '#523c2c',
      hemiIntensity: 0.76,
      skyTop: '#2a4164',
      skyHorizon: '#db9c6a',
      skyGlow: '#ffd28e',
      fogColor: '#c2926e',
      fogDensity: 0.0029,
      exposure: 1.09,
      waterDeep: '#0f394c',
      waterShallow: '#24737c',
      waterGlint: '#ffc77c',
    },
    narration: [
      {
        startOffset: 1.2,
        endOffset: 13.4,
        text: 'On June twenty-fifth, nineteen seventy-five, Mozambique claimed its independence—awakening a new era of freedom, dignity, and collective pride.',
      },
      {
        startOffset: 14.0,
        endOffset: 26.2,
        text: 'Along the palm-lined squares of Inhambane Province, elders, mothers, and children gathered beneath warm coastal skies to celebrate a sovereign future.',
      },
      {
        startOffset: 26.8,
        endOffset: 38.8,
        text: 'Schools expanded, neighborhoods reorganized, and generations stepped forward to guide the destiny of their own towns, harbors, and institutions.',
      },
      {
        startOffset: 39.4,
        endOffset: 50.6,
        text: 'With hope carried on the Indian Ocean breeze, Maxixe began its transformation into the vibrant commercial heart of the entire province.',
      },
    ],
  },
  {
    id: 10,
    slug: 'modern-city-rise',
    shortTitle: 'City Rising',
    title: 'Rise of the Modern City & EN1',
    eraLabel: 'Late 20th Century – Today',
    startTime: 444,
    endTime: 496,
    locationLabel: 'Maxixe Urban Corridor · EN1',
    historicalNote:
      'Over the late twentieth century, Maxixe grew into the largest city and primary commercial gateway of Inhambane Province along Mozambique’s EN1 national highway.',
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
        startOffset: 1.2,
        endOffset: 13.4,
        text: 'Decade by decade, red-earth paths widened into paved avenues, linking the province northward and southward along the vital EN1 coastal corridor.',
      },
      {
        startOffset: 14.0,
        endOffset: 26.2,
        text: 'Timber landings evolved into concrete piers, and small trading corners blossomed into banks, hospitals, schools, workshops, and busy districts.',
      },
      {
        startOffset: 26.8,
        endOffset: 38.8,
        text: 'Families arrived from surrounding districts seeking education, opportunity, and enterprise—shaping Maxixe into the province’s largest urban center.',
      },
      {
        startOffset: 39.4,
        endOffset: 50.6,
        text: 'Where Maxixe Velha once slept beneath quiet palms, a dynamic modern city rose while never forgetting its roots beside the water.',
      },
    ],
  },
  {
    id: 11,
    slug: 'modern-maxixe',
    shortTitle: 'Marginal & Bay',
    title: 'Life on the Marginal & Bay',
    eraLabel: 'Present Day',
    startTime: 496,
    endTime: 550,
    locationLabel: 'Maxixe Marginal & Inhambane Bay',
    historicalNote:
      'Aerial view celebrating Maxixe’s palm-lined Marginal waterfront, vibrant markets, fishing craft, daily passenger ferry, and sweeping panorama toward Inhambane.',
    plateImage: '/src/assets/images/ch7_modern_maxixe_1798628332754.jpg',
    plateCaption:
      'Golden-hour aerial panorama over Maxixe’s Marginal waterfront looking across Inhambane Bay toward historic Inhambane.',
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
        startOffset: 1.4,
        endOffset: 13.8,
        text: 'Along Maxixe’s palm-lined Marginal today, golden light dances across Inhambane Bay as fishing boats glide home and evening breezes cool the shore.',
      },
      {
        startOffset: 14.4,
        endOffset: 26.8,
        text: 'In colorful markets, capulanas, fresh seafood, cashews, and laughter capture the authentic rhythm and warmth of everyday Mozambican life.',
      },
      {
        startOffset: 27.4,
        endOffset: 39.8,
        text: 'Passenger ferries and traditional sailboats trace tireless paths between Maxixe and Inhambane, uniting twin cities across sparkling blue water.',
      },
      {
        startOffset: 40.4,
        endOffset: 52.4,
        text: 'Students, traders, fishers, and elders share this promenade—living proof that progress shines brightest when rooted in community.',
      },
    ],
  },
  {
    id: 12,
    slug: 'city-of-the-future',
    shortTitle: 'The Future',
    title: 'Maxixe: City of the Future',
    eraLabel: 'Horizon Ahead',
    startTime: 550,
    endTime: 600,
    locationLabel: 'Maxixe Waterfront & Future Horizon',
    historicalNote:
      'Visionary artistic visualization imagining sustainable coastal architecture, clean energy, green promenades, and ocean-connected prosperity for Maxixe.',
    plateImage: '/src/assets/images/ch12_maxixe_future_1798702486204.jpg',
    plateCaption:
      'Visionary golden sunset over sustainable future Maxixe: timber-and-limestone coastal architecture, green Marginal, and clean bay ferries.',
    camera: {
      start: { pos: [-48, 29.0, 62], target: [34, 4.5, -12], fov: 46 },
      mid: { pos: [-32, 34.0, 32], target: [18, 4.0, -8], fov: 45 },
      end: { pos: [-16, 40.0, 12], target: [52, 4.0, -4], fov: 48 },
    },
    lighting: {
      sunElevationDeg: 6.5,
      sunAzimuthDeg: 278,
      sunColor: '#ffa152',
      sunIntensity: 3.55,
      hemiSky: '#828fb5',
      hemiGround: '#4a3a2f',
      hemiIntensity: 0.74,
      skyTop: '#1e2c52',
      skyHorizon: '#e5925e',
      skyGlow: '#ffd48c',
      fogColor: '#c9885e',
      fogDensity: 0.0022,
      exposure: 1.14,
      waterDeep: '#0b2d42',
      waterShallow: '#1f6470',
      waterGlint: '#ffc374',
    },
    narration: [
      {
        startOffset: 1.2,
        endOffset: 12.8,
        text: 'Looking ahead, Maxixe imagines a future that honors its bay: shaded green promenades, renewable coastal energy, and architecture breathing with the sea.',
      },
      {
        startOffset: 13.4,
        endOffset: 24.8,
        text: 'Youth trained in science, tourism, art, and technology carry forward the ingenuity of ancestors who once shaped stone, smelted iron, and sailed the winds.',
      },
      {
        startOffset: 25.4,
        endOffset: 36.8,
        text: 'Clean ferries, vibrant parks, and thriving local businesses can preserve the calm beauty of Inhambane Bay for generations yet to be born.',
      },
      {
        startOffset: 37.4,
        endOffset: 48.6,
        text: 'From the first human footprints to the glowing city of tomorrow—this is Maxixe, a timeless beacon of heritage, resilience, and hope for Mozambique.',
      },
    ],
  },
  {
    id: 13,
    slug: 'noite-do-curandeiro',
    shortTitle: 'O Curandeiro',
    title: 'A Noite do Curandeiro (Parte I)',
    eraLabel: 'Agosto de 2012 · História Pessoal',
    startTime: 600,
    endTime: 745,
    locationLabel: 'Missão Chambone · Maxixe',
    historicalNote:
      'Continuação pessoal em primeira pessoa: a despedida em casa dos pais na Missão Chambone, antes da partida de Maxixe rumo a Chimoio.',
    plateImage: '/src/assets/images/ch13_healer_night_chambone_1798704392095.jpg',
    plateCaption:
      'Noite na Missão Chambone, Maxixe: braseiro aceso, búzios e plantas tradicionais sob o céu estrelado da costa.',
    camera: {
      start: { pos: [-38, 12.5, 22], target: [-26, 4.2, -8], fov: 44 },
      mid: { pos: [-28, 9.2, 8], target: [-24, 3.8, -14], fov: 41 },
      end: { pos: [-18, 11.0, -10], target: [8, 3.6, -4], fov: 43 },
    },
    lighting: {
      sunElevationDeg: 2.5,
      sunAzimuthDeg: 292,
      sunColor: '#9fb4e0',
      sunIntensity: 0.72,
      hemiSky: '#243558',
      hemiGround: '#3d281b',
      hemiIntensity: 0.52,
      skyTop: '#070f21',
      skyHorizon: '#1c2b48',
      skyGlow: '#d98a42',
      fogColor: '#131d32',
      fogDensity: 0.0042,
      exposure: 0.96,
      waterDeep: '#061524',
      waterShallow: '#133146',
      waterGlint: '#e8a25d',
    },
    narration: [
      {
        startOffset: 1.5,
        endOffset: 30.5,
        text: 'The Night of the Healer. For years I lived in Chimoio, in Manica Province. I went there because I moved cities with a broken heart. It was in August 2012 that I decided to leave Maxixe to heal a heart shattered into tiny grains of dust.',
        contextNote: 'Personal Story · Part II Continuation · Missão Chambone, Maxixe',
      },
      {
        startOffset: 31.2,
        endOffset: 49.2,
        text: 'I told my parents I was traveling that week. I was weak both physically and emotionally, yet I needed to leave. My parents did not view it kindly, because I was so fragile.',
      },
      {
        startOffset: 50.0,
        endOffset: 68.5,
        text: 'Because of that, and because we are Africans—and in Africa one does not travel without bidding farewell to the land of one’s birth—a traditional healer was called to our home in Missão Chambone.',
      },
      {
        startOffset: 69.2,
        endOffset: 97.2,
        text: 'The healer arrived at night, put on his tools as is customary here, consulted the cowrie shells, and detected that I suffered from an illness caused by love—for a woman—and that I needed a cleansing bath before traveling, or it could cost me my life.',
      },
      {
        startOffset: 98.0,
        endOffset: 126.0,
        text: 'He explained the procedures and I could not refuse, for these traditions are followed strictly here. A spirit from central Mozambique called Mandau was invoked, came to scent me, and drew out harmful souls that fed my illness and made me want to give up on life.',
      },
      {
        startOffset: 126.8,
        endOffset: 143.5,
        text: 'As the night deepened, amid many spirits, a male spirit was captured who claimed to be the husband of my ex-girlfriend at the time. The spirit introduced himself to me with a greeting.',
      },
    ],
  },
  {
    id: 14,
    slug: 'o-pacto-e-a-partida',
    shortTitle: 'A Partida',
    title: 'O Pacto da Madrugada e a Partida (Parte II)',
    eraLabel: 'Madrugada · Maxixe',
    startTime: 745,
    endTime: 963,
    locationLabel: 'Maxixe · Baía de Inhambane',
    historicalNote:
      'Desfecho do relato pessoal “A noite do curandeiro”: o acordo da 1:00 da madrugada, o alívio ao amanhecer e a partida às 5:00 horas com destino a Chimoio.',
    plateImage: '/src/assets/images/ch14_dawn_departure_maxixe_1798704392738.jpg',
    plateCaption:
      'Amanhecer ameno, húmido e nublado em Maxixe: malas prontas na varanda e o aparelho de som portátil antes da viagem.',
    camera: {
      start: { pos: [16, 13.5, 44], target: [-20, 4.0, 2], fov: 44 },
      mid: { pos: [28, 18.0, 22], target: [-18, 3.6, -12], fov: 43 },
      end: { pos: [-10, 28.0, 48], target: [42, 4.0, -6], fov: 46 },
    },
    lighting: {
      sunElevationDeg: 7,
      sunAzimuthDeg: 102,
      sunColor: '#d9d5cc',
      sunIntensity: 1.95,
      hemiSky: '#7d8fa4',
      hemiGround: '#4a4e52',
      hemiIntensity: 0.86,
      skyTop: '#3e4f66',
      skyHorizon: '#9eaab5',
      skyGlow: '#e8d4b4',
      fogColor: '#8d99a4',
      fogDensity: 0.0048,
      exposure: 1.04,
      waterDeep: '#223b4a',
      waterShallow: '#486c75',
      waterGlint: '#d8ccb8',
    },
    narration: [
      {
        startOffset: 1.5,
        endOffset: 18.5,
        text: 'He asked me a question: “Do you know that you are dating my wife?” Astonished and naive, I could not answer—I was dating a living person, how could I possibly know that?!',
        contextNote: 'Personal Story · Continuation · 01:00 AM',
      },
      {
        startOffset: 19.2,
        endOffset: 56.2,
        text: 'Then the spirit explained: “That fine lady you are seeing is my wife. Her father offered her to me because he wanted protection and respect at work. I, the spirit, will never leave her, yet I propose an agreement.” I could marry her, provided I built a little house beside our marital bed so the spirit could share the same room with us.',
      },
      {
        startOffset: 57.0,
        endOffset: 83.0,
        text: 'The spirit asked if I agreed. Amid uncertainty and pain of soul and spirit, I accepted. The condition was to offer a 20 meticais note so he would protect me on my journey and during my new life in Chimoio.',
      },
      {
        startOffset: 83.8,
        endOffset: 112.8,
        text: 'Trembling with fear and fatigue, I pulled out the 20 meticais note around 1:00 in the morning. The spirit had it burned, mixed the ash with pieces of traditional medicine, and had me eat it. I ate it; it tasted of salt and ashes.',
      },
      {
        startOffset: 113.6,
        endOffset: 136.6,
        text: 'Blade incisions followed, then steam treatment with medicinal leaves and chicken droppings blended with healing herbs. In the end, it brought a wave of relief that reopened both my emotional appetite and my stomach’s hunger, which love had sealed shut.',
      },
      {
        startOffset: 137.4,
        endOffset: 175.4,
        text: 'I received a plastic bottle containing Johnson’s oil with roots for good fortune and protection from ill spirits. The spirit promised to guard my entire journey until I returned to marry our wife M*lda and build the small house beside the bed. He added that even after months of silence, she would dream of me that night and call me the next day.',
      },
      {
        startOffset: 176.2,
        endOffset: 215.2,
        text: 'I went to sleep very late and woke up at 5:00 AM. I showered, cannot recall eating anything, took my bags and my strange-brand Chinese stereo that was good for its time. On August 11, 2026, the weather in Maxixe was mild, humid, and cloudy, with highs around 22 to 25 °C and lows between 17 and 20 °C.',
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
