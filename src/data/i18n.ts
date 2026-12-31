export type LanguageCode = 'pt' | 'en' | 'gto';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'pt', shortLabel: 'PT', label: 'Português' },
  { code: 'gto', shortLabel: 'GTO', label: 'Gitonga' },
  { code: 'en', shortLabel: 'EN', label: 'English' },
];

export interface LocalizedChapterText {
  shortTitle: string;
  title: string;
  eraLabel: string;
  locationLabel: string;
  historicalNote: string;
  plateCaption: string;
  narration: Array<{
    text: string;
    contextNote?: string;
  }>;
}

export interface UIStrings {
  appName: string;
  regionKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  chaptersWord: string;
  exportLabel: string;
  playDocumentary: string;
  exportVideo: string;
  referencePlates: string;
  platesButton: string;
  orbitButton: string;
  freeCameraButton: string;
  hideControls: string;
  showControls: string;
  captionsButton: string;
  videoButton: string;
  still4kButton: string;
  snapshotSaved: string;
  freeCameraHint: string;
  chapterWord: string;
  prevChapter: string;
  nextChapter: string;
  playAria: string;
  pauseAria: string;
  muteAria: string;
  unmuteAria: string;
  contextLostTitle: string;
  contextLostBody: string;
  openPlatesButton: string;
  // Plates gallery
  platesGalleryTitle: string;
  platesGallerySubtitle: string;
  closeButton: string;
  watchScene3D: string;
  // Video export modal
  exportModalTitle: string;
  exportModalSubtitle: string;
  durationLabel: string;
  highlightReelLabel: string;
  fullDocumentaryLabel: string;
  resolutionLabel: string;
  videoLanguageLabel: string;
  recordingLabel: string;
  recordingHint: string;
  videoReadyLabel: string;
  downloadVideoLabel: string;
  stopAndSaveLabel: string;
  generateVideoLabel: string;
  renderAgainLabel: string;
  openingCreditsSub: string;
  copyrightNotice: string;
  narrationButton: string;
  narratorMaleLabel: string;
  narratorFemaleLabel: string;
  narrationVoiceLabel: string;
  narrationOffLabel: string;
  narrationErrorLabel: string;
  // Optional linguistic note for Gitonga
  gitongaNote?: string;
}

export const UI_STRINGS: Record<LanguageCode, UIStrings> = {
  pt: {
    appName: 'Maxixe',
    regionKicker: 'Província de Inhambane · Moçambique',
    heroTitle: 'Maxixe',
    heroSubtitle: 'Das Origens da Humanidade à Cidade do Futuro',
    chaptersWord: 'Capítulos',
    exportLabel: 'Exportação 3840 × 2160',
    playDocumentary: 'Assistir Documentário',
    exportVideo: 'Exportar Vídeo',
    referencePlates: 'Pranchas de Referência',
    platesButton: 'Pranchas',
    orbitButton: 'Explorar',
    freeCameraButton: 'Câmera Livre',
    hideControls: 'Ocultar Controles',
    showControls: 'Mostrar Controles',
    captionsButton: 'Legendas',
    videoButton: 'Vídeo',
    still4kButton: 'Foto 4K',
    snapshotSaved: 'Quadro 4K guardado em PNG',
    freeCameraHint: 'Arraste para girar · Role para aproximar · Volte à câmera de cinema quando quiser',
    chapterWord: 'Capítulo',
    prevChapter: 'Capítulo anterior',
    nextChapter: 'Próximo capítulo',
    playAria: 'Reproduzir documentário',
    pauseAria: 'Pausar documentário',
    muteAria: 'Silenciar áudio',
    unmuteAria: 'Ativar áudio',
    contextLostTitle: 'Contexto Gráfico Interrompido',
    contextLostBody: 'O modo 3D foi pausado pelo navegador. Ainda pode explorar as pranchas visuais do documentário.',
    openPlatesButton: 'Abrir Pranchas',
    platesGalleryTitle: 'Pranchas de Referência',
    platesGallerySubtitle: 'Quadros fotorrealistas que acompanham os capítulos do documentário',
    closeButton: 'Fechar',
    watchScene3D: 'Ver Cena no Documentário',
    exportModalTitle: 'Exportar Animação em Vídeo',
    exportModalSubtitle:
      'Gera um vídeo reproduzível com movimentos de câmera, raios de luz dourada, legendas e trilha sonora.',
    durationLabel: 'Duração',
    highlightReelLabel: 'Resumo Cinematográfico',
    fullDocumentaryLabel: 'Documentário Completo',
    resolutionLabel: 'Resolução (16:9 · 30 fps)',
    videoLanguageLabel: 'Idioma do Vídeo e Legendas',
    recordingLabel: 'A gravar',
    recordingHint: 'Mantenha este separador ativo enquanto o vídeo é gerado em tempo real com a trilha sonora.',
    videoReadyLabel: 'Vídeo pronto',
    downloadVideoLabel: 'Baixar Vídeo',
    stopAndSaveLabel: 'Parar e Guardar',
    generateVideoLabel: 'Gerar Vídeo',
    renderAgainLabel: 'Gerar Novamente',
    openingCreditsSub: 'PROVÍNCIA DE INHAMBANE · MOÇAMBIQUE',
    copyrightNotice: '© 2026 ECHPRO · Todos os direitos reservados',
    narrationButton: 'Voz',
    narratorMaleLabel: 'Narrador',
    narratorFemaleLabel: 'Narradora',
    narrationVoiceLabel: 'Voz da Narração',
    narrationOffLabel: 'Sem voz',
    narrationErrorLabel: 'Narração indisponível',
  },
  en: {
    appName: 'Maxixe',
    regionKicker: 'Inhambane Province · Mozambique',
    heroTitle: 'Maxixe',
    heroSubtitle: 'From the Origins of Humanity to the City of the Future',
    chaptersWord: 'Chapters',
    exportLabel: '3840 × 2160 Export',
    playDocumentary: 'Play Documentary',
    exportVideo: 'Export Video',
    referencePlates: 'Reference Plates',
    platesButton: 'Plates',
    orbitButton: 'Orbit',
    freeCameraButton: 'Free Camera',
    hideControls: 'Hide Controls',
    showControls: 'Show Controls',
    captionsButton: 'Captions',
    videoButton: 'Video',
    still4kButton: '4K Still',
    snapshotSaved: '4K frame saved as PNG',
    freeCameraHint: 'Drag to orbit · Scroll to zoom · Switch back to cinema camera anytime',
    chapterWord: 'Chapter',
    prevChapter: 'Previous chapter',
    nextChapter: 'Next chapter',
    playAria: 'Play documentary',
    pauseAria: 'Pause documentary',
    muteAria: 'Mute audio',
    unmuteAria: 'Unmute audio',
    contextLostTitle: 'Graphics Context Interrupted',
    contextLostBody: 'The 3D viewport was paused by your browser. You can still browse the documentary reference plates.',
    openPlatesButton: 'Open Reference Plates',
    platesGalleryTitle: 'Reference Plates',
    platesGallerySubtitle: 'Photorealistic visual frames accompanying the documentary chapters',
    closeButton: 'Close',
    watchScene3D: 'Watch Scene in Documentary',
    exportModalTitle: 'Export Video Animation',
    exportModalSubtitle:
      'Renders a playable video with animated camera moves, volumetric light rays, subtitles, and soundtrack.',
    durationLabel: 'Duration',
    highlightReelLabel: 'Highlight Reel',
    fullDocumentaryLabel: 'Full Documentary',
    resolutionLabel: 'Resolution (16:9 · 30 fps)',
    videoLanguageLabel: 'Video & Subtitle Language',
    recordingLabel: 'Recording',
    recordingHint: 'Keep this tab active while the video renders in real time with the orchestral soundtrack.',
    videoReadyLabel: 'Video ready',
    downloadVideoLabel: 'Download Video',
    stopAndSaveLabel: 'Stop & Save',
    generateVideoLabel: 'Generate Video',
    renderAgainLabel: 'Render Again',
    openingCreditsSub: 'INHAMBANE PROVINCE · MOZAMBIQUE',
    copyrightNotice: '© 2026 ECHPRO · All rights reserved',
    narrationButton: 'Voice',
    narratorMaleLabel: 'Narrator (M)',
    narratorFemaleLabel: 'Narrator (F)',
    narrationVoiceLabel: 'Narration Voice',
    narrationOffLabel: 'No voice',
    narrationErrorLabel: 'Narration unavailable',
  },
  gto: {
    appName: 'Maxixe',
    regionKicker: 'Nyakuvama nya Inhambane · Moçambique',
    heroTitle: 'Maxixe',
    heroSubtitle: 'Kuhuma Makhaleni nya Vathu guya Cidadi nya Mandziku',
    chaptersWord: 'Zikhatulo',
    exportLabel: '3840 × 2160',
    playDocumentary: 'Wona Filmi',
    exportVideo: 'Huma Vídeo',
    referencePlates: 'Zifoto nya Historia',
    platesButton: 'Zifoto',
    orbitButton: 'Lola',
    freeCameraButton: 'Câmera Libre',
    hideControls: 'Fihla Zirimo',
    showControls: 'Kombisa Zirimo',
    captionsButton: 'Lidimi',
    videoButton: 'Vídeo',
    still4kButton: 'Foto 4K',
    snapshotSaved: 'Foto 4K yigiridwe (PNG)',
    freeCameraHint: 'Bela gujisa · Tsimbila ngu kamera',
    chapterWord: 'Sikhatulo',
    prevChapter: 'Sikhatulo nya guheta',
    nextChapter: 'Sikhatulo nya gulandzela',
    playAria: 'Rema filmi',
    pauseAria: 'Emisa filmi',
    muteAria: 'Fala mpfumo',
    unmuteAria: 'Tlhulela mpfumo',
    contextLostTitle: '3D yemisiwe ngu navegador',
    contextLostBody: 'Wuna guwona zifoto nya historia nya Maxixe.',
    openPlatesButton: 'Tlhulela Zifoto',
    platesGalleryTitle: 'Zifoto nya Historia',
    platesGallerySubtitle: 'Zifoto nya Maxixe ni baía nya Inhambane',
    closeButton: 'Fala',
    watchScene3D: 'Wona Sikhatulo',
    exportModalTitle: 'Huma Vídeo nya Animação',
    exportModalSubtitle: 'Gira vídeo ni mpfumo nya nyanza ni timbila, lidimi ni zifoto nya Maxixe.',
    durationLabel: 'Tempu',
    highlightReelLabel: 'Resumo nya Vídeo',
    fullDocumentaryLabel: 'Filmi Yotlhe',
    resolutionLabel: 'Qualidade (16:9 · 30 fps)',
    videoLanguageLabel: 'Lidimi nya Vídeo',
    recordingLabel: 'Gugirwa',
    recordingHint: 'Linda vathu vangu: vídeo yiri gugirwa ni mpfumo.',
    videoReadyLabel: 'Vídeo yigiridwe',
    downloadVideoLabel: 'Baxa Vídeo',
    stopAndSaveLabel: 'Emisa & Gira',
    generateVideoLabel: 'Gira Vídeo',
    renderAgainLabel: 'Gira Moyo',
    openingCreditsSub: 'INHAMBANE · MOÇAMBIQUE (GITONGA)',
    copyrightNotice: '© 2026 ECHPRO · Direitos reservados',
    narrationButton: 'Lito',
    narratorMaleLabel: 'Mwamuna',
    narratorFemaleLabel: 'Mwansadzi',
    narrationVoiceLabel: 'Lito nya Filmi',
    narrationOffLabel: 'Khani lito',
    narrationErrorLabel: 'Lito khiriyi',
    gitongaNote:
      'Adaptação cultural em Gitonga (língua dos Bitonga de Inhambane e Maxixe); expressões sujeitas a revisão por falantes nativos.',
  },
};

export const CHAPTER_TRANSLATIONS: Record<LanguageCode, Record<number, LocalizedChapterText>> = {
  pt: {
    1: {
      shortTitle: 'Origens',
      title: 'Origens da Humanidade',
      eraLabel: 'Pré-História Profunda',
      locationLabel: 'Litoral do Sudeste Africano',
      historicalNote:
        'Reconstrução artística inspirada na paleoantropologia da África Austral e Oriental; não há fósseis de hominídeos antigos escavados em Maxixe.',
      plateCaption:
        'Reconstrução artística de antigos hominídeos moldando ferramentas de pedra ao amanhecer nas dunas costeiras.',
      narration: [
        {
          text: 'Muito antes de os mapas darem nome a estas praias, o ritmo da África Austral moldou os primeiros passos da humanidade entre a savana e o Oceano Índico.',
        },
        {
          text: 'Ao longo de milénios de climas em mudança, os primeiros artesãos leram a pedra, a madeira e as estações — transformando a terra em instrumentos de sobrevivência.',
          contextNote: 'Reconstrução artística inspirada no património regional da Idade da Pedra.',
        },
      ],
    },
    2: {
      shortTitle: 'Primeiras Costas',
      title: 'Primeiros Povos Costeiros',
      eraLabel: 'Primeiros Homo sapiens',
      locationLabel: 'Costa Ancestral de Inhambane',
      historicalNote:
        'Representação visual dos modos de vida costeiros de pesca e recoleção documentados no sul de Moçambique e litoral do Índico.',
      plateCaption:
        'Primeiras comunidades costeiras pescando e recolhendo alimentos nas águas rasas e turquesa do Oceano Índico.',
      narration: [
        {
          text: 'Onde as marés quentes encontravam as dunas douradas, os primeiros Homo sapiens descobriram um refúgio costeiro rico em peixe, marisco e nascentes de água doce.',
        },
        {
          text: 'Guiadas pelas marés lunares e pelas correntes calmas da baía, as famílias reuniam-se ao entardecer junto às fogueiras — transmitindo saber de geração em geração.',
          contextNote: 'Inspirado nas tradições costeiras da África Austral.',
        },
      ],
    },
    3: {
      shortTitle: 'Era Bantu',
      title: 'Aldeias Bantu e Metalurgia do Ferro',
      eraLabel: 'c. I Milénio d.C.',
      locationLabel: 'Encosta sobre a Baía de Inhambane',
      historicalNote:
        'Comunidades agrícolas e metalúrgicas de língua Bantu estabeleceram-se no sul de Moçambique durante o primeiro milénio d.C., lançando as raízes culturais de Inhambane.',
      plateCaption:
        'Povoado de palhotas circulares, lavras em socalcos e forno tradicional de fundição de ferro acima da Baía de Inhambane.',
      narration: [
        {
          text: 'Com a chegada das comunidades agrícolas de língua Bantu, as colinas sobre a baía ganharam vida com palhotas de colmo, cultivos de mexoeira e laços de comunidade.',
        },
        {
          text: 'Em fornos de barro alimentados a madeira costeira e foles, artesãos forjavam enxadas, lâminas e ferramentas de ferro que transformaram a vida em Inhambane.',
        },
      ],
    },
    4: {
      shortTitle: 'Era dos Dhows',
      title: 'Comércio dos Dhows no Índico',
      eraLabel: 'Era Comercial Marítima',
      locationLabel: 'Canal da Baía de Inhambane',
      historicalNote:
        'A Baía de Inhambane ligava o sul de Moçambique às rotas sazonais de monções do Oceano Índico ocidental navegadas por dhows de madeira.',
      plateCaption:
        'Tradicionais barcos dhow de madeira e vela latina navegando nas águas douradas da Baía de Inhambane.',
      narration: [
        {
          text: 'Durante séculos, o porto abrigado da Baía de Inhambane acolheu dhows de madeira vindos do Oceano Índico, com velas latinas enfunadas pelos ventos de monção.',
        },
        {
          text: 'Madeira, tecidos, cerâmicas, ferro e especiarias cruzavam estas águas — ligando comunidades moçambicanas à África Oriental, Arábia e mares distantes.',
        },
      ],
    },
    5: {
      shortTitle: 'Era Colonial',
      title: 'Encruzilhada Arquitetónica',
      eraLabel: 'Séc. XVIII – Início Séc. XX',
      locationLabel: 'Inhambane Histórica e Margem Oposta',
      historicalNote:
        'A presença comercial portuguesa na região de Inhambane expandiu-se a partir do século XVIII, marcando a costa com arcadas de cal ocre e cais de pedra.',
      plateCaption:
        'Arcadas em tons ocre e branco, telhados de terracota, cais de pedra e torre histórica refletidos nas águas calmas.',
      narration: [
        {
          text: 'Na península oriental, a arquitetura histórica portuguesa ergueu-se ao lado da vida costeira local — fachadas caiadas, arcadas sombreadas e telhados de terracota.',
        },
        {
          text: 'Cais de pedra e campanários voltavam-se para a margem ocidental, onde um porto crescente e local de encontro viria a chamar-se Maxixe.',
        },
      ],
    },
    6: {
      shortTitle: 'Transformação',
      title: 'Transformação Através do Tempo',
      eraLabel: 'Transição para o Presente',
      locationLabel: 'Orla Ocidental de Maxixe',
      historicalNote:
        'Ao longo do século XX e até hoje, Maxixe tornou-se a maior cidade e porta comercial da Província de Inhambane ao longo do corredor da EN1.',
      plateCaption: 'Transição histórica entre as tradições da Baía de Inhambane e a cidade moderna de Maxixe.',
      narration: [
        {
          text: 'Século após século, trilhos alargaram-se em avenidas, pontes de madeira deram lugar a cais de betão e pequenas povoações cresceram até formar um porto vibrante.',
        },
        {
          text: 'Hoje, Maxixe une herança e horizonte — o coração comercial que liga o corredor sul de Moçambique à beleza eterna da Baía de Inhambane.',
        },
      ],
    },
    7: {
      shortTitle: 'Maxixe Moderna',
      title: 'Maxixe Moderna e o Futuro',
      eraLabel: 'Presente e Horizonte',
      locationLabel: 'Marginal de Maxixe e Baía de Inhambane',
      historicalNote:
        'Vista aérea destacando a Marginal arborizada de palmeiras, mercados movimentados, barcos de pesca, ferry de ligação a Inhambane e desenvolvimento urbano.',
      plateCaption:
        'Panorama aéreo ao pôr do sol sobre a Marginal de Maxixe, contemplando a Baía de Inhambane e a cidade histórica.',
      narration: [
        {
          text: 'Ao longo da Marginal emoldurada por palmeiras, o pôr do sol dourado dança sobre a Baía de Inhambane enquanto pescadores, comerciantes e famílias enchem o passeio de vida.',
        },
        {
          text: 'Mercados coloridos, avenidas arborizadas e nova arquitetura costeira refletem uma cidade moldada pela resiliência, cultura e espírito de futuro.',
        },
        {
          text: 'Das primeiras pegadas humanas aos ferries que ligam Maxixe e Inhambane hoje — a história desta baía continua a brilhar rumo ao futuro de Moçambique.',
        },
      ],
    },
  },
  en: {
    1: {
      shortTitle: 'Origins',
      title: 'Origins of Humanity',
      eraLabel: 'Deep Prehistory',
      locationLabel: 'Southeastern African Coastline',
      historicalNote:
        'Artistic reconstruction inspired by broader Southern and East African palaeoanthropology; specific early hominin fossils have not been excavated at Maxixe.',
      plateCaption: 'Artistic reconstruction of early hominins crafting stone tools at dawn along ancient coastal dunes.',
      narration: [
        {
          text: 'Long before maps named these shores, the rhythm of southern Africa shaped humanity’s earliest steps between savanna ridge and Indian Ocean tide.',
        },
        {
          text: 'Across millennia of shifting climates, early toolmakers read stone, wood, and season—turning raw earth into the first instruments of survival.',
          contextNote: 'Artistic reconstruction inspired by regional Stone Age heritage.',
        },
      ],
    },
    2: {
      shortTitle: 'First Coasts',
      title: 'First Coastal Peoples',
      eraLabel: 'Early Homo sapiens',
      locationLabel: 'Ancestral Inhambane Shore',
      historicalNote:
        'Visual representation of coastal foraging lifeways documented along southern Mozambique and neighbouring Indian Ocean littorals.',
      plateCaption: 'Early coastal communities gathering marine life and fishing along shallow turquoise tides.',
      narration: [
        {
          text: 'Where warm tides met golden dunes, early Homo sapiens discovered a sheltered coastal sanctuary rich in fish, shellfish, and fresh coastal springs.',
        },
        {
          text: 'Guided by lunar tides and gentle bay currents, families gathered at dusk around driftwood fires—building knowledge passed across generations.',
          contextNote: 'Inspired by broader southern African coastal foraging traditions.',
        },
      ],
    },
    3: {
      shortTitle: 'Bantu Era',
      title: 'Bantu Settlements & Ironwork',
      eraLabel: 'c. 1st Millennium CE',
      locationLabel: 'Coastal Ridge Overlooking the Bay',
      historicalNote:
        'Early farming and iron-smelting communities settled across southern Mozambique during the first millennium CE, forming the deep cultural roots of Inhambane Province.',
      plateCaption: 'Thatched rondavel settlement, terraced crops, and a clay bloomery iron furnace above Inhambane Bay.',
      narration: [
        {
          text: 'With the arrival of Bantu-speaking farming communities, the ridges above the bay came alive with thatched homes, cultivated millet, and enduring kinship.',
        },
        {
          text: 'In earthen bloomery furnaces fed by coastal hardwood and bellows, artisans forged iron hoes, blades, and tools that reshaped life along Inhambane Bay.',
        },
      ],
    },
    4: {
      shortTitle: 'Dhow Era',
      title: 'Indian Ocean Dhow Trade',
      eraLabel: 'Maritime Trading Era',
      locationLabel: 'Inhambane Bay Channel',
      historicalNote:
        'Inhambane Bay connected southern Mozambique to the wider western Indian Ocean monsoon network navigated by wooden lateen-sail dhows.',
      plateCaption: 'Traditional wooden lateen-sail dhows navigating the golden monsoon waters of Inhambane Bay.',
      narration: [
        {
          text: 'For centuries, the calm anchorage of Inhambane Bay drew wooden dhows across the Indian Ocean, their lateen sails curved to the seasonal monsoon winds.',
        },
        {
          text: 'Timber, woven cloth, ceramics, iron, and spice crossed these waters—linking coastal Mozambican communities with East Africa, Arabia, and distant seas.',
        },
      ],
    },
    5: {
      shortTitle: 'Colonial Era',
      title: 'Architectural Crossroads',
      eraLabel: '18th – Early 20th Century',
      locationLabel: 'Historic Inhambane & Opposite Shore',
      historicalNote:
        'Portuguese trading presence in the Inhambane region expanded from the 18th century, shaping coastal townscapes with ochre plaster arcades and stone quays.',
      plateCaption: 'Ochre plaster arcades, terracotta roofs, stone jetty, and historic belfry reflecting on calm bay waters.',
      narration: [
        {
          text: 'Across the eastern peninsula, historic Portuguese colonial architecture took root beside local coastal life—whitewashed walls, arched verandas, and terracotta roofs.',
        },
        {
          text: 'Stone quays and belfries stood facing the western shore, where a growing landing and market town across the water would become known as Maxixe.',
        },
      ],
    },
    6: {
      shortTitle: 'Transformation',
      title: 'Transformation Through Time',
      eraLabel: 'Transition to the Present',
      locationLabel: 'Maxixe Western Waterfront',
      historicalNote:
        'Over the twentieth century and beyond, Maxixe grew into the largest city and commercial gateway of Inhambane Province along the EN1 coastal corridor.',
      plateCaption: 'Historical transition uniting Inhambane Bay heritage with modern Maxixe.',
      narration: [
        {
          text: 'Century by century, footpaths widened into avenues, timber jetties became concrete piers, and coastal hamlets grew into a thriving urban harbor.',
        },
        {
          text: 'Today, Maxixe bridges heritage and horizon—the vibrant commercial heart linking Mozambique’s southern corridor to the timeless beauty of Inhambane Bay.',
        },
      ],
    },
    7: {
      shortTitle: 'Modern Maxixe',
      title: 'Modern Maxixe & The Future',
      eraLabel: 'Present Day & Horizon',
      locationLabel: 'Maxixe Marginal & Inhambane Bay',
      historicalNote:
        'Aerial visualization highlighting Maxixe’s palm-lined Marginal waterfront, bustling markets, fishing boats, passenger ferry, urban corridor, and view toward Inhambane.',
      plateCaption: 'Golden-hour aerial panorama over Maxixe’s Marginal waterfront looking across Inhambane Bay toward historic Inhambane.',
      narration: [
        {
          text: 'Along the palm-lined Marginal waterfront, golden sunset dances over Inhambane Bay while fishing boats, traders, and families fill the promenade with life.',
        },
        {
          text: 'Colorful markets, shaded avenues, and rising coastal architecture reflect a city shaped by resilience, culture, and forward-looking urban spirit.',
        },
        {
          text: 'From the first human footprints to the ferries linking Maxixe and Inhambane today—the story of this bay shines onward toward Mozambique’s future.',
        },
      ],
    },
  },
  gto: {
    1: {
      shortTitle: 'Makhaleni',
      title: 'Makhaleni nya Vathu',
      eraLabel: 'Tempu nya Gale-Gale',
      locationLabel: 'Tiga nya Nyanza nya África',
      historicalNote:
        'Adaptação respeitosa em Gitonga (Inhambane/Maxixe). Reconstrução artística inspirada na pré-história da África Austral.',
      plateCaption: 'Vathu nya gale-gale vakutirisa maribye nya tsimbila ngu ligamba nya nyanza.',
      narration: [
        {
          text: 'Gale-gale, mwana nya vathu atsambile avangela tiga nya África ni mati nya Nyanza Índico.',
          contextNote: 'Gitonga · Adaptação cultural sujeita a revisão por falantes nativos.',
        },
        {
          text: 'Vathu valangile maribye, miri ni mheho — vatumela zikurulo nya gupanya tiga yeyi.',
          contextNote: 'Adaptação artística inspirada no património antigo da África Austral.',
        },
      ],
    },
    2: {
      shortTitle: 'Tiga nya Nyanza',
      title: 'Vathu nya Gale nya Nyanza',
      eraLabel: 'Homo sapiens nya Makhaleni',
      locationLabel: 'Nyanza nya Inhambane',
      historicalNote:
        'Os Bitonga são historicamente um povo ligado ao mar e à pesca na Baía de Inhambane (adaptação em Gitonga).',
      plateCaption: 'Vathu nya nyanza vakurava mala ni gukha mati nya guhanya ligamba.',
      narration: [
        {
          text: 'Laha mati nya nyanza makuguma ni misava nya ligamba, vathu vafulile mala ni nya nya guhanya.',
          contextNote: 'Gitonga · mala = peixe · mati = água · nyanza = mar/baía.',
        },
        {
          text: 'Ngu mheho nya ligamba ni mwelo, dzifamilia dzahlangana muti ni mudzilo — dzigundzisa vana.',
        },
      ],
    },
    3: {
      shortTitle: 'Midzi nya Bantu',
      title: 'Midzi nya Bantu ni Ntsimbo',
      eraLabel: 'c. I Milénio d.C.',
      locationLabel: 'Midzi Heya nya Nyanza',
      historicalNote:
        'As comunidades agrícolas Bantu moldaram as aldeias (midzi) e a metalurgia de ferro em Inhambane.',
      plateCaption: 'Midzi nya zinyumba, masimu ni fornu nya ntsimbo heya nya nyanza nya Inhambane.',
      narration: [
        {
          text: 'Vathu nya Bantu vaakhile midzi nya zinyumba heya nya nyanza, varima masimu ni guhanya mwamuhile.',
          contextNote: 'Gitonga · midzi = aldeias · vathu = pessoas.',
        },
        {
          text: 'Ngu mudzilo ni mafumbu nya ntsimbo, vatirisi vagirile zikurulo nya gulima ni gupanya Inhambane.',
        },
      ],
    },
    4: {
      shortTitle: 'Mabava / Dhows',
      title: 'Mabava nya Nyanza Índico',
      eraLabel: 'Tempu nya Tshikofa nya Nyanza',
      locationLabel: 'Mati nya Baía nya Inhambane',
      historicalNote:
        'Os barcos tradicionais (bava / dhows) ligaram a Baía de Inhambane ao comércio do Oceano Índico.',
      plateCaption: 'Mabava nya muti (dhows) makutsimbila ngu mheho heya nya mati nya Inhambane.',
      narration: [
        {
          text: 'Ngu mazana nya myaka, mabava nya muti makutsimbila mati nya Inhambane, makusungulwa ngu mheho nya nyanza.',
          contextNote: 'Gitonga · bava = barco/canoa · mheho = vento.',
        },
        {
          text: 'Tshikofa nya nyanza yahlanganyisile vathu nya Moçambique ni matiga nya mwaa — tshilombe ni wubumo.',
        },
      ],
    },
    5: {
      shortTitle: 'Inhambane',
      title: 'Zinyumba nya Inhambane & Maxixe',
      eraLabel: 'Séc. XVIII – XX',
      locationLabel: 'Inhambane & Tiga nya Maxixe',
      historicalNote:
        'A arquitetura histórica ergueu-se em Inhambane frente à margem ocidental onde cresceu Maxixe.',
      plateCaption: 'Zinyumba nya gale nya Inhambane ni cais nya ribye heya nya mati.',
      narration: [
        {
          text: 'Kwa Inhambane, zinyumba nya ribye ni mifula yadongwa ligamba nya nyanza, palala ni vathu va nyanza.',
        },
        {
          text: 'Ngako kutshama tshikofa nya mandziku ligo nya mati — tiga yeyi yidhanwile Maxixe.',
        },
      ],
    },
    6: {
      shortTitle: 'Gucica',
      title: 'Gucica nya Tempu',
      eraLabel: 'Guya Mwakani',
      locationLabel: 'Maxixe Ligamba nya Nyanza',
      historicalNote:
        'Ao longo das gerações, Maxixe cresceu de pequena povoação costeira até se tornar o coração comercial da província.',
      plateCaption: 'Gucica nya Inhambane ni Maxixe guya cidadi nya mandziku.',
      narration: [
        {
          text: 'Ngu tempu, dzindzila dzahunduka dzirua, midzi yikula yihunduka cidadi nya vathu ni tshikofa.',
        },
        {
          text: 'Namuhla, Maxixe i mbilu nya Inhambane — yihlanganyisa historia ni mandziku nya Moçambique.',
        },
      ],
    },
    7: {
      shortTitle: 'Maxixe Namuhla',
      title: 'Maxixe & Mandziku',
      eraLabel: 'Namuhla ni Mandziku',
      locationLabel: 'Marginal nya Maxixe & Nyanza',
      historicalNote:
        'Celebração da cultura Bitonga, da beleza da Marginal de Maxixe e da ligação diária entre Maxixe e Inhambane.',
      plateCaption: 'Maxixe namuhla ngu ligamba nya nyanza — Marginal, mabava nya mala ni Inhambane mwaa.',
      narration: [
        {
          text: 'Wamuhile Maxixe! Ligamba nya Marginal, miri nya kokonati ni mati nya Inhambane makubeka ngu dzambu.',
          contextNote: 'Gitonga · Wamuhile = Olá / Bom dia (saudação tradicional).',
        },
        {
          text: 'Tshikofa nya tshilombe, dzirua ni vathu vangu vatirisa ni wuthombi ni wutshama nya cidadi.',
        },
        {
          text: 'Kuhuma makhaleni nya vathu guya mabava makuhlanganyisa Maxixe ni Inhambane — historia yeyi yibeka guya mandziku!',
        },
      ],
    },
  },
};

export function getLocalizedChapterText(
  chapterId: number,
  lang: LanguageCode,
): LocalizedChapterText {
  return CHAPTER_TRANSLATIONS[lang][chapterId] || CHAPTER_TRANSLATIONS.en[chapterId];
}
