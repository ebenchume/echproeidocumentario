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
  shortFilmLabel: string;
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
  narratorDeepMaleLabel: string;
  narratorMaleLabel: string;
  narratorFemaleLabel: string;
  narrationVoiceLabel: string;
  narrationOffLabel: string;
  narrationErrorLabel: string;
  modeRealistaLabel: string;
  mode3DLabel: string;
  myVoiceButton: string;
  voiceStudioTitle: string;
  voiceStudioSubtitle: string;
  selectChapterLabel: string;
  selectCueLabel: string;
  recordButton: string;
  stopRecordingButton: string;
  uploadAudioButton: string;
  deleteRecordingButton: string;
  downloadRecordingButton: string;
  playSceneWithVoiceButton: string;
  recordedBadge: string;
  recordingsSavedCount: string;
  recordingInProgressLabel: string;
  noRecordingYetLabel: string;
  savedRecordingNotice: string;
  micErrorLabel: string;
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
    exportLabel: 'Filme Completo · 16:03',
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
    platesGallerySubtitle: 'Quadros fotorrealistas que acompanham os 14 capítulos (documentário e história pessoal)',
    closeButton: 'Fechar',
    watchScene3D: 'Ver Cena no Documentário',
    exportModalTitle: 'Exportar Filme Completo',
    exportModalSubtitle:
      'Gera um único vídeo reproduzível com os 14 capítulos, movimentos de câmera, raios de luz dourada, legendas e narração.',
    durationLabel: 'Duração',
    highlightReelLabel: 'Resumo Cinematográfico',
    shortFilmLabel: 'Edição Curta',
    fullDocumentaryLabel: 'Documentário Completo',
    resolutionLabel: 'Resolução (16:9 · 30 fps)',
    videoLanguageLabel: 'Idioma do Vídeo e Legendas',
    recordingLabel: 'A gravar',
    recordingHint: 'Mantenha este separador ativo enquanto o filme inteiro é gravado em tempo real com boa compressão.',
    videoReadyLabel: 'Vídeo pronto',
    downloadVideoLabel: 'Baixar Vídeo',
    stopAndSaveLabel: 'Parar e Guardar',
    generateVideoLabel: 'Gerar Vídeo',
    renderAgainLabel: 'Gerar Novamente',
    openingCreditsSub: 'PROVÍNCIA DE INHAMBANE · MOÇAMBIQUE',
    copyrightNotice: '© 2026 ECHPRO · Todos os direitos reservados',
    narrationButton: 'Voz',
    narratorDeepMaleLabel: 'Voz Grave',
    narratorMaleLabel: 'Narrador',
    narratorFemaleLabel: 'Narradora',
    narrationVoiceLabel: 'Voz da Narração',
    narrationOffLabel: 'Sem voz',
    narrationErrorLabel: 'Narração indisponível',
    modeRealistaLabel: 'Realista',
    mode3DLabel: '3D',
    myVoiceButton: 'Minha Voz',
    voiceStudioTitle: 'Gravar ou Incluir Minha Voz',
    voiceStudioSubtitle:
      'Grave diretamente no microfone ou envie um áudio (MP3, WAV, M4A, OGG) para qualquer cena. As suas gravações substituem automaticamente a voz automática e entram no vídeo exportado.',
    selectChapterLabel: 'Capítulo',
    selectCueLabel: 'Cena / Trecho',
    recordButton: 'Gravar Voz',
    stopRecordingButton: 'Parar Gravação',
    uploadAudioButton: 'Carregar Áudio',
    deleteRecordingButton: 'Remover',
    downloadRecordingButton: 'Baixar',
    playSceneWithVoiceButton: 'Ouvir no Documentário',
    recordedBadge: 'Gravado',
    recordingsSavedCount: 'gravação(ões) guardada(s) neste dispositivo',
    recordingInProgressLabel: 'A gravar microfone...',
    noRecordingYetLabel: 'Ainda sem áudio personalizado neste trecho (usando o narrador automático).',
    savedRecordingNotice: 'Áudio guardado e pronto para tocar neste trecho.',
    micErrorLabel: 'Não foi possível aceder ao microfone. Verifique a permissão do navegador ou carregue um ficheiro de áudio.',
  },
  en: {
    appName: 'Maxixe',
    regionKicker: 'Inhambane Province · Mozambique',
    heroTitle: 'Maxixe',
    heroSubtitle: 'From the Origins of Humanity to the City of the Future',
    chaptersWord: 'Chapters',
    exportLabel: 'Full Film · 16:03',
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
    platesGallerySubtitle: 'Photorealistic frames accompanying all 14 chapters (documentary & personal story)',
    closeButton: 'Close',
    watchScene3D: 'Watch Scene in Documentary',
    exportModalTitle: 'Export Full Film',
    exportModalSubtitle:
      'Renders a single playable video with all 14 chapters, animated camera moves, light rays, subtitles, and voice narration.',
    durationLabel: 'Duration',
    highlightReelLabel: 'Highlight Reel',
    shortFilmLabel: 'Short Cut',
    fullDocumentaryLabel: 'Full Documentary',
    resolutionLabel: 'Resolution (16:9 · 30 fps)',
    videoLanguageLabel: 'Video & Subtitle Language',
    recordingLabel: 'Recording',
    recordingHint: 'Keep this tab active while the full film encodes in real time with balanced compression.',
    videoReadyLabel: 'Video ready',
    downloadVideoLabel: 'Download Video',
    stopAndSaveLabel: 'Stop & Save',
    generateVideoLabel: 'Generate Video',
    renderAgainLabel: 'Render Again',
    openingCreditsSub: 'INHAMBANE PROVINCE · MOZAMBIQUE',
    copyrightNotice: '© 2026 ECHPRO · All rights reserved',
    narrationButton: 'Voice',
    narratorDeepMaleLabel: 'Deep Male',
    narratorMaleLabel: 'Narrator (M)',
    narratorFemaleLabel: 'Narrator (F)',
    narrationVoiceLabel: 'Narration Voice',
    narrationOffLabel: 'No voice',
    narrationErrorLabel: 'Narration unavailable',
    modeRealistaLabel: 'Realistic',
    mode3DLabel: '3D',
    myVoiceButton: 'My Voice',
    voiceStudioTitle: 'Record or Add My Voice',
    voiceStudioSubtitle:
      'Record straight from your microphone or upload an audio file (MP3, WAV, M4A, OGG) for any scene. Your clips automatically override the AI voice and are included when exporting video.',
    selectChapterLabel: 'Chapter',
    selectCueLabel: 'Scene / Cue',
    recordButton: 'Record Voice',
    stopRecordingButton: 'Stop Recording',
    uploadAudioButton: 'Upload Audio',
    deleteRecordingButton: 'Remove',
    downloadRecordingButton: 'Download',
    playSceneWithVoiceButton: 'Play in Documentary',
    recordedBadge: 'Recorded',
    recordingsSavedCount: 'recording(s) saved on this device',
    recordingInProgressLabel: 'Recording microphone...',
    noRecordingYetLabel: 'No custom recording for this cue yet (using automatic narrator).',
    savedRecordingNotice: 'Recording saved and active for this cue.',
    micErrorLabel: 'Could not access microphone. Check browser permissions or upload an audio file instead.',
  },
  gto: {
    appName: 'Maxixe',
    regionKicker: 'Nyakuvama nya Inhambane · Moçambique',
    heroTitle: 'Maxixe',
    heroSubtitle: 'Kuhuma Makhaleni nya Vathu guya Cidadi nya Mandziku',
    chaptersWord: 'Zikhatulo',
    exportLabel: 'Filmi Yotlhe · 16:03',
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
    platesGallerySubtitle: 'Zifoto nya zikhatulo 14 nya Maxixe ni historia pessoal',
    closeButton: 'Fala',
    watchScene3D: 'Wona Sikhatulo',
    exportModalTitle: 'Huma Filmi Yotlhe',
    exportModalSubtitle: 'Gira vídeo yimwe yotlhe ni zikhatulo 14, lilimi nya munhu woganelisa (narração), lidimi ni zifoto.',
    durationLabel: 'Tempu',
    highlightReelLabel: 'Resumo nya Vídeo',
    shortFilmLabel: 'Filmi nya Mpfumu',
    fullDocumentaryLabel: 'Filmi Yotlhe',
    resolutionLabel: 'Qualidade (16:9 · 30 fps)',
    videoLanguageLabel: 'Lidimi nya Vídeo',
    recordingLabel: 'Gugirwa',
    recordingHint: 'Linda vathu vangu: filmi yotlhe yiri gugirwa ni mpfumo.',
    videoReadyLabel: 'Vídeo yigiridwe',
    downloadVideoLabel: 'Baxa Vídeo',
    stopAndSaveLabel: 'Emisa & Gira',
    generateVideoLabel: 'Gira Vídeo',
    renderAgainLabel: 'Gira Moyo',
    openingCreditsSub: 'INHAMBANE · MOÇAMBIQUE (GITONGA)',
    copyrightNotice: '© 2026 ECHPRO · Direitos reservados',
    narrationButton: 'Lito',
    narratorDeepMaleLabel: 'Lito Nya Hansi',
    narratorMaleLabel: 'Mwamuna',
    narratorFemaleLabel: 'Mwansadzi',
    narrationVoiceLabel: 'Lito nya Filmi',
    narrationOffLabel: 'Khani lito',
    narrationErrorLabel: 'Lito khiriyi',
    modeRealistaLabel: 'Zifoto',
    mode3DLabel: '3D',
    myVoiceButton: 'Lito Langu',
    voiceStudioTitle: 'Grava amba Ronga Lito Langu',
    voiceStudioSubtitle:
      'Grava ngu microfone amba tuma áudio (MP3, WAV, M4A, OGG). Lito langu lini gubika lito nya automático.',
    selectChapterLabel: 'Sikhatulo',
    selectCueLabel: 'Lidimi / Trecho',
    recordButton: 'Grava Lito',
    stopRecordingButton: 'Emisa Gravação',
    uploadAudioButton: 'Carregar Áudio',
    deleteRecordingButton: 'Susuma',
    downloadRecordingButton: 'Baxa',
    playSceneWithVoiceButton: 'Engela mu Filmi',
    recordedBadge: 'Gravidwe',
    recordingsSavedCount: 'lito(s) ligiridwe',
    recordingInProgressLabel: 'Gugirwa microfone...',
    noRecordingYetLabel: 'Khani áudio pessoal (gugira lito automático).',
    savedRecordingNotice: 'Áudio ligiridwe.',
    micErrorLabel: 'Microfone khariluvuli. Tuma ficheiro nya áudio.',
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
        },
        {
          text: 'Os ventos quentes do litoral traziam humidade para o interior enquanto os estuários calmos serviam de refúgio nas secas mais longas.',
        },
        {
          text: 'Desde essas auroras distantes, a história humana aprendeu paciência, curiosidade e harmonia com uma paisagem viva voltada para o sol nascente.',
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
          text: 'Cada maré baixa revelava uma despensa natural ao longo dos recifes e lagoas, sustentando famílias com saberes passados dos mais velhos às crianças.',
        },
        {
          text: 'Guiadas pelos ciclos lunares e pelas correntes calmas da baía, as comunidades aprenderam o tempo certo de pescar e abrigar-se sob as palmeiras.',
        },
        {
          text: 'Ao cair da tarde, fogueiras iluminavam vozes, cantos e memórias — lançando os primeiros laços sociais na costa sul de Moçambique.',
          contextNote: 'Inspirado nas tradições costeiras da África Austral.',
        },
      ],
    },
    3: {
      shortTitle: 'Comunidades Bantu',
      title: 'Comunidades Bantu e Metalurgia',
      eraLabel: 'c. I Milénio d.C.',
      locationLabel: 'Encosta sobre a Baía de Inhambane',
      historicalNote:
        'Comunidades agrícolas e metalúrgicas de língua Bantu estabeleceram-se no sul de Moçambique no primeiro milénio d.C., lançando raízes culturais duradouras em Inhambane.',
      plateCaption:
        'Povoado de palhotas circulares, lavras em socalcos e forno tradicional de fundição de ferro acima da Baía de Inhambane.',
      narration: [
        {
          text: 'Com a chegada das comunidades agrícolas de língua Bantu durante o primeiro milénio, as colinas sobre a baía ganharam aldeias permanentes.',
        },
        {
          text: 'Palhotas circulares de colmo organizavam-se em torno de pátios familiares, enquanto os solos arenosos produziam mexoeira, sorgo, mandioca e frutas.',
        },
        {
          text: 'Em fornos de barro alimentados a madeira costeira e foles, artesãos forjavam enxadas, lâminas e instrumentos de ferro essenciais para o trabalho da terra.',
        },
        {
          text: 'A agricultura e a metalurgia transformaram a região — ancorando comunidades cujos descendentes continuam a dar vida a Inhambane.',
        },
      ],
    },
    4: {
      shortTitle: 'Bitonga e Timbila',
      title: 'Comunidades Bitonga e Tradição da Timbila',
      eraLabel: 'Povos Locais e Raízes Vivas',
      locationLabel: 'Margem Ocidental · Nhafokuene e Mongué',
      historicalNote:
        'Antes da fixação colonial formal, a margem ocidental da baía era habitada por comunidades Bitonga — incluindo núcleos ligados a Nhafokuene/Maxixe Velha e povoados piscatórios como Mongué — com forte ligação ao mar, à agricultura de subsistência e à tradição da timbila.',
      plateCaption:
        'Encontro comunitário Bitonga à sombra das palmeiras ao som tradicional dos xilofones de madeira timbila junto à baía.',
      narration: [
        {
          text: 'Antes da fixação colonial formal, a margem ocidental da baía era habitada por comunidades Bitonga — como os núcleos ligados a Nhafokuene, Maxixe Velha e o povoado piscatório de Mongué.',
        },
        {
          text: 'A sua vida unia pesca artesanal, agricultura de subsistência, palmares e a língua Gitonga — dando nome aos ventos, às marés e aos laços familiares.',
        },
        {
          text: 'À sombra das palmeiras altas, o som ressonante das timbilas de madeira unia aldeias em celebrações, cerimónias e narrativas de vida.',
        },
        {
          text: 'Esta herança viva e a ligação profunda ao Oceano Índico tornaram-se a identidade calorosa das duas margens da Baía de Inhambane.',
        },
      ],
    },
    5: {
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
          text: 'Durante séculos, o porto abrigado da Baía de Inhambane acolheu dhows de madeira vindos do Oceano Índico, com velas latinas enfunadas pelas monções.',
        },
        {
          text: 'Navegadores liam estrelas, ondulações e correntes — transformando esta baía natural num ponto estratégico do sudeste africano.',
        },
        {
          text: 'Madeira, tecidos, cerâmicas, ferro, missangas e especiarias cruzavam estas águas, ligando Moçambique à África Oriental, Arábia e Ásia.',
        },
        {
          text: 'Mais do que mercadorias, viajaram saberes de navegação, línguas e costumes que enriqueceram para sempre a cultura costeira.',
        },
      ],
    },
    6: {
      shortTitle: 'Primeiros Colonos',
      title: 'Primeiros Colonos e Inhambane Histórica',
      eraLabel: 'Séc. XVIII – XIX',
      locationLabel: 'Península Oriental · Inhambane Histórica',
      historicalNote:
        'A presença comercial portuguesa em Inhambane expandiu-se a partir do século XVIII, marcando a península oriental com arcadas de cal e cais de pedra ao lado das comunidades locais.',
      plateCaption:
        'Arcadas em tons ocre e branco, telhados de terracota, cais de pedra e torre histórica refletidos nas águas calmas.',
      narration: [
        {
          text: 'A partir do século XVIII, comerciantes e administradores portugueses fixaram-se na península oriental de Inhambane, atraídos pela baía calma e abrigada.',
        },
        {
          text: 'Fachadas caiadas, arcadas sombreadas, cais de pedra e telhados de terracota ergueram-se ao lado de uma sociedade costeira já rica e organizada.',
        },
        {
          text: 'O período colonial trouxe novas trocas e arquitetura, mas também profundas desigualdades que puseram à prova a resistência do povo moçambicano.',
        },
        {
          text: 'Dos cais de pedra de Inhambane, olhava-se para o oeste através do canal — onde outra povoação serena começava discretamente a nascer.',
        },
      ],
    },
    7: {
      shortTitle: 'Nhafokuene & Maxixe Velha',
      title: 'Nhafokuene, Maxixe Velha e Mongué',
      eraLabel: 'Raízes Pré-Coloniais – Séc. XIX',
      locationLabel: 'Margem Ocidental · Nhafokuene, Maxixe Velha e Mongué',
      historicalNote:
        'Antes da fixação colonial formal, a margem ocidental acolhia comunidades Bitonga em Nhafokuene/Maxixe Velha e povoados piscatórios como Mongué. A tradição local associa o nome Maxixe ao clã/linhagem Matsitsi (Massissi) em Nhafokuene, havendo também relatos orais ligados a trocas antigas de pescadores na baía.',
      plateCaption:
        'Amanhecer sereno sobre a margem ocidental de Nhafokuene / Maxixe Velha e o povoado piscatório de Mongué voltados para Inhambane.',
      narration: [
        {
          text: 'Antes mesmo da fixação colonial formal, a margem ocidental da baía pulsava com comunidades Bitonga em núcleos como Nhafokuene, Maxixe Velha e Mongué.',
        },
        {
          text: 'A tradição local associa o nome Maxixe ao clã Matsitsi — ou Massissi — na zona de Nhafokuene, enquanto relatos orais também o ligam a antigas trocas entre pescadores da baía.',
          contextNote: 'Baseado na tradição oral local e na memória histórica da região.',
        },
        {
          text: 'Todas as manhãs, canoas de madeira partiam de Mongué e Nhafokuene pela neblina, ligando a pesca e a agricultura de subsistência às rotas do Oceano Índico.',
        },
        {
          text: 'Com raízes sólidas na terra e no mar, estas comunidades Bitonga fundaram o alicerce humano que deu origem à atual cidade de Maxixe.',
        },
      ],
    },
    8: {
      shortTitle: 'A Travessia',
      title: 'Primeiros Residentes, Comércio e a Travessia',
      eraLabel: 'Início do Séc. XX',
      locationLabel: 'Cais e Mercado Histórico de Maxixe',
      historicalNote:
        'Com o encontro das rotas terrestres na margem ocidental frente a Inhambane, Maxixe tornou-se um vibrante ponto de travessia, mercado e comércio.',
      plateCaption:
        'Antigo cais de madeira e pedra, barcos à vela e mercado animado junto aos palmares da margem histórica de Maxixe.',
      narration: [
        {
          text: 'Quando as estradas do interior passaram a convergir na margem ocidental, Maxixe transformou-se de aldeia tranquila em encruzilhada entre terra e mar.',
        },
        {
          text: 'Cais de madeira e pedra avançaram sobre as águas turquesa, acolhendo embarcações cheias de passageiros, cestos, castanha de caju e mantimentos.',
        },
        {
          text: 'Famílias locais, trabalhadores do porto e primeiros comerciantes animavam mercados ao ar livre sob varandas sombreadas, unindo negócios e convivência.',
        },
        {
          text: 'Duas margens, uma só baía: cada travessia reforçava os laços entre os bairros crescentes de Maxixe e a histórica Inhambane.',
        },
      ],
    },
    9: {
      shortTitle: 'Independência',
      title: 'A Independência e o Renascer (1975)',
      eraLabel: '25 de Junho de 1975',
      locationLabel: 'Maxixe e Província de Inhambane',
      historicalNote:
        'Moçambique proclamou a sua independência a 25 de Junho de 1975, abrindo um novo capítulo de soberania, unidade, educação e desenvolvimento conduzido pelo povo.',
      plateCaption:
        'Celebração digna e luminosa da independência de Moçambique e da esperança coletiva sob as palmeiras junto à baía.',
      narration: [
        {
          text: 'A 25 de Junho de 1975, Moçambique conquistou a sua independência — inaugurando uma nova era de liberdade, dignidade e orgulho nacional.',
        },
        {
          text: 'Nas praças arborizadas da Província de Inhambane, anciãos, mães e crianças reuniram-se sob o sol dourado para celebrar um futuro soberano.',
        },
        {
          text: 'Escolas cresceram, bairros organizaram-se e novas gerações assumiram o destino das suas cidades, portos e instituições comunitárias.',
        },
        {
          text: 'Com esperança trazida pela brisa do Índico, Maxixe iniciou a sua jornada para se tornar o grande polo comercial da província.',
        },
      ],
    },
    10: {
      shortTitle: 'Cidade Atual',
      title: 'O Surgimento da Cidade Atual e a EN1',
      eraLabel: 'Final do Séc. XX – Hoje',
      locationLabel: 'Corredor Urbano de Maxixe · EN1',
      historicalNote:
        'Ao longo do final do século XX, Maxixe consolidou-se como a maior cidade e principal porta comercial da Província de Inhambane ao longo da estrada nacional EN1.',
      plateCaption:
        'Evolução urbana de Maxixe ligando a herança histórica da baía ao corredor comercial da EN1.',
      narration: [
        {
          text: 'Década após década, antigos trilhos de terra alargaram-se em avenidas asfaltadas ligando o norte e o sul através do corredor da estrada EN1.',
        },
        {
          text: 'Cais de madeira deram lugar a pontes de betão, enquanto pequenos pontos de comércio floresceram em escolas, bancos, hospitais e bairros dinâmicos.',
        },
        {
          text: 'Famílias chegaram de vários distritos em busca de educação e oportunidade — transformando Maxixe na maior cidade da Província de Inhambane.',
        },
        {
          text: 'Onde antes repousava a tranquila Maxixe Velha, ergueu-se uma cidade moderna que preserva a alma acolhedora da baía.',
        },
      ],
    },
    11: {
      shortTitle: 'Marginal e Baía',
      title: 'Vida na Marginal, Mercados e Baía',
      eraLabel: 'Presente',
      locationLabel: 'Marginal de Maxixe e Baía de Inhambane',
      historicalNote:
        'Panorama aéreo celebrando a Marginal arborizada de palmeiras, mercados vibrantes, barcos de pesca, ferry diário e vista sobre Inhambane.',
      plateCaption:
        'Panorama aéreo ao pôr do sol sobre a Marginal de Maxixe, contemplando a Baía de Inhambane e a cidade histórica.',
      narration: [
        {
          text: 'Hoje, ao longo da Marginal emoldurada por palmeiras, o sol dourado brilha sobre a Baía de Inhambane enquanto barcos de pesca regressam a casa.',
        },
        {
          text: 'Nos mercados coloridos, capulanas, marisco fresco, castanha e sorrisos revelam o ritmo autêntico e generoso do dia a dia moçambicano.',
        },
        {
          text: 'Ferries de passageiros e veleiros tradicionais cruzam sem cessar o canal, unindo Maxixe e Inhambane como duas metades da mesma história.',
        },
        {
          text: 'Estudantes, pescadores, comerciantes e anciãos partilham esta orla — prova viva de que o progresso brilha mais forte quando nasce da comunidade.',
        },
      ],
    },
    12: {
      shortTitle: 'Cidade do Futuro',
      title: 'Maxixe: Cidade do Futuro',
      eraLabel: 'Horizonte à Frente',
      locationLabel: 'Marginal de Maxixe e Futuro Sustentável',
      historicalNote:
        'Visualização artística imaginando arquitetura costeira sustentável, energias limpas, parques verdes e prosperidade ligada à Baía de Inhambane.',
      plateCaption:
        'Pôr do sol visionário sobre a futura Maxixe sustentável: arquitetura costeira em madeira e pedra, Marginal verde e travessia limpa.',
      narration: [
        {
          text: 'Olhando para o horizonte, Maxixe projeta um futuro que respeita a baía: passeios verdes arborizados, energia limpa e arquitetura em harmonia com o mar.',
        },
        {
          text: 'Jovens formados em ciência, arte, turismo e tecnologia levam adiante o génio dos antepassados que moldaram pedra, ferro e velas ao vento.',
        },
        {
          text: 'Embarcações silenciosas, comércio sustentável e espaços comunitários preservam a beleza serena da Baía de Inhambane para as próximas gerações.',
        },
        {
          text: 'Das primeiras pegadas humanas até à cidade luminosa do amanhã — esta é Maxixe, um farol de memória, força e futuro para Moçambique.',
        },
      ],
    },
    13: {
      shortTitle: 'O Curandeiro',
      title: 'A Noite do Curandeiro (Parte I)',
      eraLabel: 'Agosto de 2012 · História Pessoal',
      locationLabel: 'Missão Chambone · Maxixe',
      historicalNote:
        'Continuação pessoal em primeira pessoa: a despedida em casa dos pais na Missão Chambone, antes da partida de Maxixe rumo a Chimoio.',
      plateCaption:
        'Noite na Missão Chambone, Maxixe: braseiro aceso, búzios e plantas tradicionais sob o céu estrelado da costa.',
      narration: [
        {
          text: 'A noite do curandeiro. Durante anos vivi na cidade de Chimoio, na província de Manica. Fui para lá porque mudei de cidade e estava com o coração partido. Foi no mês de Agosto do ano de 2012 que decidi sair da cidade da Maxixe rumo a outra cidade, para curar o coração que estava dilacerado, em pedacinhos de pó.',
          contextNote: 'História Pessoal · Continuação · Missão Chambone, Maxixe',
        },
        {
          text: 'Avisei os meus pais de que ia viajar naquela semana… Estava debilitado física e emocionalmente, mas precisava de sair. Os meus pais não viram isso com bons olhos, pois eu estava debilitado.',
        },
        {
          text: 'Por causa disso, e porque somos africanos, e em África não se viaja sem se despedir da terra que nos viu nascer, foi chamado um curandeiro a casa, na zona da Missão Chambone.',
        },
        {
          text: 'O curandeiro veio de noite, vestiu as suas ferramentas, como sempre se faz por aqui, fez algumas consultas com os búzios e, naquele radar dele, detectou que eu padecia de uma enfermidade causada por amor, por amor de uma mulher, e que deveria receber um banho antes de viajar, porque podia custar-me a vida.',
        },
        {
          text: 'Recebi a explicação de como seriam os procedimentos e não podia negar, porque essas orientações por cá são seguidas à risca. Foi invocado um espírito vindo da região centro de Moçambique, um tal Mandau, que veio cheirar-me e arrancou algumas almas maldosas que causavam a minha enfermidade, que me consumiam e me fizeram desistir de viver.',
        },
        {
          text: 'A noite foi avançando e, no meio de muitos espíritos, foi capturado um espírito masculino que dizia ser o marido da minha ex-namorada na altura. O espírito apresentou-se a mim, saudando-me.',
        },
      ],
    },
    14: {
      shortTitle: 'A Partida',
      title: 'O Pacto da Madrugada e a Partida (Parte II)',
      eraLabel: 'Madrugada · Maxixe',
      locationLabel: 'Maxixe · Baía de Inhambane',
      historicalNote:
        'Desfecho do relato pessoal “A noite do curandeiro”: o acordo da 1:00 da madrugada, o alívio ao amanhecer e a partida às 5:00 horas.',
      plateCaption:
        'Amanhecer ameno, húmido e nublado em Maxixe: malas prontas na varanda e o aparelho de som portátil antes da viagem.',
      narration: [
        {
          text: 'Fez-me uma pergunta: “Sabes que estás a namorar com a minha esposa?” Eu, todo pasmado e ingénuo, não consegui responder, porque namorava uma pessoa viva, e como iria saber disso?!',
          contextNote: 'História Pessoal · Continuação · 1:00 da madrugada',
        },
        {
          text: 'Foi então que o espírito esclareceu o seguinte: “Aquela dama boa com quem tu andas é a minha esposa. Foi-me oferecida pelo pai dela, porque ele queria protecção para ser respeitado no trabalho. Eu, o espírito, nunca irei largar a esposa, mas proponho um acordo.” E o acordo era este: eu podia casar-me com ela, mas deveria construir uma casinha ao lado da nossa cama de casados, para que o espírito partilhasse o mesmo quarto connosco.',
        },
        {
          text: 'O espírito perguntou se eu concordava com a proposta; eu, no meio de incertezas e dores da alma e do espírito, aceitei o acordo. A condição era eu contribuir com uma nota de 20 meticais, para que ele me protegesse durante a viagem e durante a minha estadia na nova jornada em Chimoio.',
        },
        {
          text: 'Tirei a nota de 20 meticais, trémulo de medo e de cansaço, pois o pacto entre mim e o meu rival foi já por volta da 1:00 da madrugada. O espírito levou a nota, mandou queimar os vinte meticais, misturou-os com uns pedaços de remédio tradicional e fez-me comer. Comi; aquilo tinha gosto de sal e cinzas.',
        },
        {
          text: 'Seguiram-se as vacinas com lâmina, fui ao bafo com folhas e fezes de galinha, misturadas com algumas folhas de plantas medicinais e, no final, provocou-me um vómito de alívio, abriu o meu apetite emocional e o do estômago, que se tinha fechado por amor.',
        },
        {
          text: 'Recebi uma garrafa plástica que continha óleo Johnson com umas raízes, para dar sorte e afastar os maus espíritos, e no final o espírito prometeu proteger-me durante toda a minha jornada, até à minha volta para casar com a nossa esposa M*lda, e construir a casinha ao lado da cama para ele ficar junto no triangulo. Lembrou-me ainda que, mesmo depois de meses sem nos falarmos, ela iria sonhar comigo naquela noite e que no dia seguinte iria ligar-me.',
        },
        {
          text: 'Fui dormir bem tarde e, quando já eram 5 horas, levantei-me, fui tomar banho, não me lembro de ter comido algo, levei as minhas pastas e o meu aparelho de som chines de uma marca estranha mas, que na altura era bom para a época, no dia 11 de Agosto de 2026, o tempo na zona da Maxixe esteve ameno, húmido e nublado, com máximas de cerca de 22 a 25 °C e mínimas de 17 a 20 °C.',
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
      plateCaption:
        'Artistic reconstruction of early hominins crafting stone tools at dawn along ancient coastal dunes.',
      narration: [
        {
          text: 'Long before maps named these shores, the rhythm of southern Africa shaped humanity’s earliest steps between savanna ridge and Indian Ocean tide.',
        },
        {
          text: 'Across millennia of shifting climates, early toolmakers read stone, wood, and season—turning raw earth into the first instruments of survival.',
        },
        {
          text: 'Warm coastal winds carried moisture inland while quiet estuaries offered shelter from the harsher droughts of the deep interior.',
        },
        {
          text: 'From those distant dawns, the human story learned patience, curiosity, and harmony with a living landscape facing the rising sun.',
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
      plateCaption:
        'Early coastal communities gathering marine life and fishing along shallow turquoise tides.',
      narration: [
        {
          text: 'Where warm tides met golden dunes, early Homo sapiens discovered a sheltered coastal sanctuary rich in fish, shellfish, and fresh coastal springs.',
        },
        {
          text: 'Every low tide opened a natural pantry along the reef and lagoon, sustaining families with knowledge passed carefully from elder to child.',
        },
        {
          text: 'Guided by lunar cycles and gentle bay currents, early fishers learned when to wade, when to cast, and when to shelter under coastal palms.',
        },
        {
          text: 'At dusk, driftwood fires illuminated voices, songs, and memory—laying the earliest social bonds along southern Mozambique’s shoreline.',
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
        'Early farming and iron-smelting communities settled across southern Mozambique during the first millennium CE, forming deep cultural roots in Inhambane Province.',
      plateCaption:
        'Thatched rondavel settlement, terraced crops, and a clay bloomery iron furnace above Inhambane Bay.',
      narration: [
        {
          text: 'With the arrival of Bantu-speaking farming communities during the first millennium, the ridges overlooking the bay came alive with permanent villages.',
        },
        {
          text: 'Circular thatched homes gathered around courtyards of kinship, while fertile sandy soils yielded millet, sorghum, cassava, and fruit.',
        },
        {
          text: 'In clay bloomery furnaces fed by coastal hardwood and bellows, skilled artisans smelted iron into hoes, blades, and durable household tools.',
        },
        {
          text: 'Agriculture and metallurgy transformed the region—anchoring enduring communities whose descendants still call Inhambane home.',
        },
      ],
    },
    4: {
      shortTitle: 'Bitonga & Timbila',
      title: 'Bitonga Communities & Timbila Heritage',
      eraLabel: 'Local Peoples & Living Roots',
      locationLabel: 'Western Shore · Nhafokuene & Mongué',
      historicalNote:
        'Before formal colonial settlement, the western shore of Inhambane Bay was inhabited by Bitonga communities—including nuclei linked to Nhafokuene/Maxixe Velha and fishing villages such as Mongué—rooted in the sea, subsistence farming, Gitonga language, and timbila music.',
      plateCaption:
        'Bitonga community gathering beneath swaying palms listening to traditional wooden timbila musicians along the bay.',
      narration: [
        {
          text: 'Long before formal colonial settlement, the western shore of the bay was home to Bitonga communities such as Nhafokuene and the fishing village of Mongué.',
        },
        {
          text: 'Their daily life wove together subsistence farming, coconut groves, coastal fishing, and the Gitonga language—giving name to winds, tides, and kinship.',
        },
        {
          text: 'Beneath the shade of towering palms, the resonant voice of wooden timbila xylophones united villagers in celebration, ceremony, and storytelling.',
        },
        {
          text: 'This living heritage became the moral compass and warm hospitality that visitors still feel on both sides of Inhambane Bay.',
        },
      ],
    },
    5: {
      shortTitle: 'Dhow Era',
      title: 'Indian Ocean Dhow Trade',
      eraLabel: 'Maritime Trading Era',
      locationLabel: 'Inhambane Bay Channel',
      historicalNote:
        'Inhambane Bay connected southern Mozambique to the wider western Indian Ocean monsoon network navigated by wooden lateen-sail dhows.',
      plateCaption:
        'Traditional wooden lateen-sail dhows navigating the golden monsoon waters of Inhambane Bay.',
      narration: [
        {
          text: 'For centuries, the calm anchorage of Inhambane Bay drew wooden dhows across the Indian Ocean, their lateen sails curved to seasonal monsoon winds.',
        },
        {
          text: 'Navigators read stars, swells, and shifting currents—turning this sheltered natural harbor into a vital gateway along the southeastern coast.',
        },
        {
          text: 'Timber, woven cloth, ceramics, ironwork, beads, and spice crossed these waters—connecting Mozambique with East Africa, Arabia, and Asia.',
        },
        {
          text: 'More than cargo moved between ports: languages, boatbuilding skills, and coastal customs mingled forever along the bay’s golden horizon.',
        },
      ],
    },
    6: {
      shortTitle: 'First Settlers',
      title: 'Early Colonizers & Historic Inhambane',
      eraLabel: '18th – 19th Century',
      locationLabel: 'Eastern Peninsula · Historic Inhambane',
      historicalNote:
        'Portuguese trading presence in Inhambane expanded from the 18th century, shaping the eastern peninsula with ochre plaster arcades, civic buildings, and stone quays alongside local communities.',
      plateCaption:
        'Ochre plaster arcades, terracotta roofs, stone jetty, and historic belfry reflecting on calm bay waters.',
      narration: [
        {
          text: 'From the eighteenth century onward, Portuguese traders and administrators settled along the eastern peninsula of Inhambane, drawn by the calm deep bay.',
        },
        {
          text: 'Lime-washed facades, arched verandas, stone quays, and terracotta roofs rose beside an already vibrant coastal society built by local families.',
        },
        {
          text: 'The colonial era brought new commerce and architecture, yet also profound hardship and inequality that tested the resilience of the Mozambican people.',
        },
        {
          text: 'From Inhambane’s stone piers, settlers and merchants gazed west across the shimmering channel—where another peaceful settlement was quietly taking root.',
        },
      ],
    },
    7: {
      shortTitle: 'Nhafokuene & Maxixe Velha',
      title: 'The Birth of Nhafokuene & Maxixe Velha',
      eraLabel: 'Pre-Colonial Roots – 19th Century',
      locationLabel: 'Western Shore · Nhafokuene, Maxixe Velha & Mongué',
      historicalNote:
        'Before formal colonial settlement, Bitonga communities lived across the western bay shore—including Nhafokuene/Maxixe Velha and fishing villages like Mongué. Local tradition links the name Maxixe to the Matsitsi (Massissi) clan in Nhafokuene, while oral accounts also connect it to ancient exchanges among bay fishermen.',
      plateCaption:
        'Peaceful sunrise over historic Nhafokuene / Maxixe Velha and Mongué’s fishing shore facing Inhambane across the bay.',
      narration: [
        {
          text: 'Long before formal colonial settlement, Bitonga communities flourished across the western shore—in nuclei linked to Nhafokuene, Maxixe Velha, and Mongué.',
        },
        {
          text: 'Local tradition links the name Maxixe to the Matsitsi, or Massissi, lineage in Nhafokuene, while other oral accounts recall ancient exchanges among fishermen across the bay.',
          contextNote: 'Based on local oral tradition and regional historical memory.',
        },
        {
          text: 'Each morning, carved wooden canoes from Mongué and Nhafokuene pushed off into the mist—linking subsistence harvests with broader Indian Ocean trade routes.',
        },
        {
          text: 'Deeply tied to sea and land, these founding Bitonga communities planted the enduring human foundation of the city of Maxixe.',
        },
      ],
    },
    8: {
      shortTitle: 'The Crossing',
      title: 'Early Residents, Trade & The Crossing',
      eraLabel: 'Early 20th Century',
      locationLabel: 'Maxixe Landing Jetty & Market Shore',
      historicalNote:
        'As overland routes met the bay opposite Inhambane, Maxixe grew steadily into a lively crossing point, waterfront market, and commercial center.',
      plateCaption:
        'Early timber-and-stone landing jetty, wooden sailboats, and lively open-air market along the historic Maxixe shore.',
      narration: [
        {
          text: 'As inland roads began converging on the western bank, Maxixe evolved from quiet coastal hamlet into a vital meeting point of land and sea.',
        },
        {
          text: 'Timber and stone jetties reached into turquoise shallows, welcoming small boats loaded with passengers, woven baskets, cashews, and daily provisions.',
        },
        {
          text: 'Local families, dockworkers, and early merchants built lively open-air markets beneath shaded verandas where trade and conversation intertwined.',
        },
        {
          text: 'Two shores, one bay: every crossing strengthened the bond between Maxixe’s growing neighborhoods and historic Inhambane across the water.',
        },
      ],
    },
    9: {
      shortTitle: 'Independence',
      title: 'Independence & Rebirth (1975)',
      eraLabel: 'June 25, 1975',
      locationLabel: 'Maxixe & Inhambane Province',
      historicalNote:
        'Mozambique proclaimed independence on June 25, 1975, opening a new chapter of national dignity, unity, education, and locally led urban development.',
      plateCaption:
        'Dignified golden-hour celebration of Mozambican independence and hope beneath palm trees along the bay.',
      narration: [
        {
          text: 'On June twenty-fifth, nineteen seventy-five, Mozambique claimed its independence—awakening a new era of freedom, dignity, and collective pride.',
        },
        {
          text: 'Along the palm-lined squares of Inhambane Province, elders, mothers, and children gathered beneath warm coastal skies to celebrate a sovereign future.',
        },
        {
          text: 'Schools expanded, neighborhoods reorganized, and generations stepped forward to guide the destiny of their own towns, harbors, and institutions.',
        },
        {
          text: 'With hope carried on the Indian Ocean breeze, Maxixe began its transformation into the vibrant commercial heart of the entire province.',
        },
      ],
    },
    10: {
      shortTitle: 'City Rising',
      title: 'Rise of the Modern City & EN1',
      eraLabel: 'Late 20th Century – Today',
      locationLabel: 'Maxixe Urban Corridor · EN1',
      historicalNote:
        'Over the late twentieth century, Maxixe grew into the largest city and primary commercial gateway of Inhambane Province along Mozambique’s EN1 national highway.',
      plateCaption:
        'Urban evolution of Maxixe uniting Inhambane Bay heritage with the modern EN1 commercial corridor.',
      narration: [
        {
          text: 'Decade by decade, red-earth paths widened into paved avenues, linking the province northward and southward along the vital EN1 coastal corridor.',
        },
        {
          text: 'Timber landings evolved into concrete piers, and small trading corners blossomed into banks, hospitals, schools, workshops, and busy districts.',
        },
        {
          text: 'Families arrived from surrounding districts seeking education, opportunity, and enterprise—shaping Maxixe into the province’s largest urban center.',
        },
        {
          text: 'Where Maxixe Velha once slept beneath quiet palms, a dynamic modern city rose while never forgetting its roots beside the water.',
        },
      ],
    },
    11: {
      shortTitle: 'Marginal & Bay',
      title: 'Life on the Marginal & Bay',
      eraLabel: 'Present Day',
      locationLabel: 'Maxixe Marginal & Inhambane Bay',
      historicalNote:
        'Aerial view celebrating Maxixe’s palm-lined Marginal waterfront, vibrant markets, fishing craft, daily passenger ferry, and sweeping panorama toward Inhambane.',
      plateCaption:
        'Golden-hour aerial panorama over Maxixe’s Marginal waterfront looking across Inhambane Bay toward historic Inhambane.',
      narration: [
        {
          text: 'Along Maxixe’s palm-lined Marginal today, golden light dances across Inhambane Bay as fishing boats glide home and evening breezes cool the shore.',
        },
        {
          text: 'In colorful markets, capulanas, fresh seafood, cashews, and laughter capture the authentic rhythm and warmth of everyday Mozambican life.',
        },
        {
          text: 'Passenger ferries and traditional sailboats trace tireless paths between Maxixe and Inhambane, uniting twin cities across sparkling blue water.',
        },
        {
          text: 'Students, traders, fishers, and elders share this promenade—living proof that progress shines brightest when rooted in community.',
        },
      ],
    },
    12: {
      shortTitle: 'The Future',
      title: 'Maxixe: City of the Future',
      eraLabel: 'Horizon Ahead',
      locationLabel: 'Maxixe Waterfront & Future Horizon',
      historicalNote:
        'Visionary artistic visualization imagining sustainable coastal architecture, clean energy, green promenades, and ocean-connected prosperity for Maxixe.',
      plateCaption:
        'Visionary golden sunset over sustainable future Maxixe: timber-and-limestone coastal architecture, green Marginal, and clean bay ferries.',
      narration: [
        {
          text: 'Looking ahead, Maxixe imagines a future that honors its bay: shaded green promenades, renewable coastal energy, and architecture breathing with the sea.',
        },
        {
          text: 'Youth trained in science, tourism, art, and technology carry forward the ingenuity of ancestors who once shaped stone, smelted iron, and sailed the winds.',
        },
        {
          text: 'Clean ferries, vibrant parks, and thriving local businesses can preserve the calm beauty of Inhambane Bay for generations yet to be born.',
        },
        {
          text: 'From the first human footprints to the glowing city of tomorrow—this is Maxixe, a timeless beacon of heritage, resilience, and hope for Mozambique.',
        },
      ],
    },
    13: {
      shortTitle: 'The Healer',
      title: 'The Night of the Healer (Part I)',
      eraLabel: 'August 2012 · Personal Story',
      locationLabel: 'Missão Chambone · Maxixe',
      historicalNote:
        'First-person continuation: bidding farewell at the family home in Missão Chambone before departing Maxixe for Chimoio.',
      plateCaption:
        'Night in Missão Chambone, Maxixe: glowing clay brazier, cowrie shells, and medicinal herbs beneath the coastal stars.',
      narration: [
        {
          text: 'The Night of the Healer. For years I lived in Chimoio, in Manica Province. I went there because I moved cities with a broken heart. It was in August 2012 that I decided to leave Maxixe to heal a heart shattered into tiny grains of dust.',
          contextNote: 'Personal Story · Part II Continuation · Missão Chambone, Maxixe',
        },
        {
          text: 'I told my parents I was traveling that week. I was weak both physically and emotionally, yet I needed to leave. My parents did not view it kindly, because I was so fragile.',
        },
        {
          text: 'Because of that, and because we are Africans—and in Africa one does not travel without bidding farewell to the land of one’s birth—a traditional healer was called to our home in Missão Chambone.',
        },
        {
          text: 'The healer arrived at night, put on his tools as is customary here, consulted the cowrie shells, and detected that I suffered from an illness caused by love—for a woman—and that I needed a cleansing bath before traveling, or it could cost me my life.',
        },
        {
          text: 'He explained the procedures and I could not refuse, for these traditions are followed strictly here. A spirit from central Mozambique called Mandau was invoked, came to scent me, and drew out harmful souls that fed my illness and made me want to give up on life.',
        },
        {
          text: 'As the night deepened, amid many spirits, a male spirit was captured who claimed to be the husband of my ex-girlfriend at the time. The spirit introduced himself to me with a greeting.',
        },
      ],
    },
    14: {
      shortTitle: 'Departure',
      title: 'The Midnight Pact & Departure (Part II)',
      eraLabel: 'Early Dawn · Maxixe',
      locationLabel: 'Maxixe · Inhambane Bay',
      historicalNote:
        'Conclusion of “The Night of the Healer”: the 1:00 AM pact, relief before dawn, and the 5:00 AM departure toward Chimoio.',
      plateCaption:
        'Mild, humid overcast dawn in Maxixe: packed bags and a compact portable stereo ready before departure.',
      narration: [
        {
          text: 'He asked me a question: “Do you know that you are dating my wife?” Astonished and naive, I could not answer—I was dating a living person, how could I possibly know that?!',
          contextNote: 'Personal Story · Continuation · 01:00 AM',
        },
        {
          text: 'Then the spirit explained: “That fine lady you are seeing is my wife. Her father offered her to me because he wanted protection and respect at work. I, the spirit, will never leave her, yet I propose an agreement.” I could marry her, provided I built a little house beside our marital bed so the spirit could share the same room with us.',
        },
        {
          text: 'The spirit asked if I agreed. Amid uncertainty and pain of soul and spirit, I accepted. The condition was to offer a 20 meticais note so he would protect me on my journey and during my new life in Chimoio.',
        },
        {
          text: 'Trembling with fear and fatigue, I pulled out the 20 meticais note around 1:00 in the morning. The spirit had it burned, mixed the ash with pieces of traditional medicine, and had me eat it. I ate it; it tasted of salt and ashes.',
        },
        {
          text: 'Blade incisions followed, then steam treatment with medicinal leaves and chicken droppings blended with healing herbs. In the end, it brought a wave of relief that reopened both my emotional appetite and my stomach’s hunger, which love had sealed shut.',
        },
        {
          text: 'I received a plastic bottle containing Johnson’s oil with roots for good fortune and protection from ill spirits. The spirit promised to guard my entire journey until I returned to marry our wife M*lda and build the small house beside the bed. He added that even after months of silence, she would dream of me that night and call me the next day.',
        },
        {
          text: 'I went to sleep very late and woke up at 5:00 AM. I showered, cannot recall eating anything, took my bags and my strange-brand Chinese stereo that was good for its time. On August 11, 2026, the weather in Maxixe was mild, humid, and cloudy, with highs around 22 to 25 °C and lows between 17 and 20 °C.',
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
      plateCaption: 'Vathu nya gale-gale vakutirisa maribye ngu ligamba nya nyanza.',
      narration: [
        {
          text: 'Gale-gale, vathu va Makhaleni vatsambile avangela tiga nya África ni mati nya Nyanza Índico.',
          contextNote: 'Gitonga · Adaptação cultural sujeita a revisão por falantes nativos.',
        },
        {
          text: 'Vathu valangile maribye, miri ni mheho — vatumela zikurulo nya gupanya tiga yeyi.',
        },
        {
          text: 'Mheho nya nyanza yaruma mati ni wuhanya, vathu vawana ligamba nya guhanya.',
        },
        {
          text: 'Kuhuma muthani yoyo, historia nya vathu yigundzile wuthombi ni wutshama ni misava.',
        },
      ],
    },
    2: {
      shortTitle: 'Tiga nya Nyanza',
      title: 'Vathu nya Gale nya Nyanza',
      eraLabel: 'Homo sapiens nya Makhaleni',
      locationLabel: 'Nyanza nya Inhambane',
      historicalNote:
        'Os Bitonga têm ligação ancestral ao mar e à pesca na Baía de Inhambane (adaptação em Gitonga).',
      plateCaption: 'Vathu nya nyanza vakurava mala ni gukha mati nya guhanya ligamba.',
      narration: [
        {
          text: 'Laha mati nya nyanza makuguma ni misava nya ligamba, vathu vafulile mala ni nya nya guhanya.',
          contextNote: 'Gitonga · mala = peixe · mati = água · nyanza = mar/baía.',
        },
        {
          text: 'Kwa madziva ni milambu nya ligamba, dzifamilia dzawana nya nya gupanya vana.',
        },
        {
          text: 'Ngu mheho nya ligamba ni mwelo, vafambi nya nyanza vagundzile tempu nya gurava mala.',
        },
        {
          text: 'Muti ni mudzilo wa matshikulwani, dzifamilia dzahlangana dzigundzisa wutivi nya vathu.',
        },
      ],
    },
    3: {
      shortTitle: 'Midzi nya Bantu',
      title: 'Midzi nya Bantu ni Ntsimbo',
      eraLabel: 'c. I Milénio d.C.',
      locationLabel: 'Midzi Heya nya Nyanza',
      historicalNote:
        'As comunidades Bantu moldaram as aldeias (midzi) e a metalurgia de ferro em Inhambane.',
      plateCaption: 'Midzi nya zinyumba, masimu ni fornu nya ntsimbo heya nya nyanza nya Inhambane.',
      narration: [
        {
          text: 'Vathu nya Bantu vaakhile midzi nya zinyumba heya nya nyanza, varima masimu ni guhanya mwamuhile.',
          contextNote: 'Gitonga · midzi = aldeias · vathu = pessoas.',
        },
        {
          text: 'Masimu nya misava yilengile mapa milhetu, mandyoka ni zisaka nya gudla dzifamilia.',
        },
        {
          text: 'Ngu mudzilo ni mafumbu nya ntsimbo, vatirisi vagirile zikurulo nya gulima ni gupanya.',
        },
        {
          text: 'Wulimi ni ntsimbo zicicile historia — vana vavo va tsama Inhambane namuhla.',
        },
      ],
    },
    4: {
      shortTitle: 'Bitonga & Timbila',
      title: 'Midzi nya Bitonga ni Timbila',
      eraLabel: 'Vathu va Makhaleni',
      locationLabel: 'Nhafokuene · Maxixe Velha · Mongué',
      historicalNote:
        'Antes da fixação colonial formal, comunidades Bitonga habitavam a margem ocidental (incluindo Nhafokuene/Maxixe Velha e povoados piscatórios como Mongué), ligadas ao mar, à agricultura de subsistência e à timbila.',
      plateCaption: 'Vathu nya Bitonga vakubonga timbila heya nya miri nya kokonati ligamba nya Nhafokuene ni Mongué.',
      narration: [
        {
          text: 'Kale-kale, ligamba la Maxixe latsama vathu nya Bitonga kwa midzi ya Nhafokuene, Maxixe Velha ni Mongué.',
          contextNote: 'Gitonga · Nhafokuene, Maxixe Velha e Mongué · Adaptação cultural.',
        },
        {
          text: 'Vathu vatirile gurava mala, gulima masimu ni guhanya mwamuhile ngu lidimi nya Gitonga.',
        },
        {
          text: 'Hansi nya miri nya kokonati, mpfumo nya timbila wahlanganyisa midzi ngu tshilombe ni wubumo.',
        },
        {
          text: 'Wutomi owe wuhlanganyisa nyanza ni misava wupha wumunhu kwa magamba mambiri nya baía.',
        },
      ],
    },
    5: {
      shortTitle: 'Mabava / Dhows',
      title: 'Mabava nya Nyanza Índico',
      eraLabel: 'Tempu nya Tshikofa',
      locationLabel: 'Mati nya Baía nya Inhambane',
      historicalNote:
        'Os barcos tradicionais (bava / dhows) ligaram a Baía de Inhambane ao comércio do Oceano Índico.',
      plateCaption: 'Mabava nya muti makutsimbila ngu mheho heya nya mati nya Inhambane.',
      narration: [
        {
          text: 'Ngu mazana nya myaka, mabava nya muti makutsimbila mati nya Inhambane ngu mheho nya nyanza.',
          contextNote: 'Gitonga · bava = barco/canoa · mheho = vento.',
        },
        {
          text: 'Vafambi valangile dzinyenyezi ni mati, vagira baía yeyi yive porti nya wubumo.',
        },
        {
          text: 'Tshikofa nya nyanza yahlanganyisile vathu nya Moçambique ni matiga nya mwaa.',
        },
        {
          text: 'Wutivi, lidimi ni tshilombe zahlangana ligamba nya nyanza yeyi.',
        },
      ],
    },
    6: {
      shortTitle: 'Colonos & Inhambane',
      title: 'Vakoloni ni Inhambane nya Gale',
      eraLabel: 'Séc. XVIII – XIX',
      locationLabel: 'Inhambane nya Península',
      historicalNote:
        'A presença portuguesa em Inhambane cresceu no século XVIII frente às comunidades locais da baía.',
      plateCaption: 'Zinyumba nya ribye ni cais nya Inhambane heya nya mati.',
      narration: [
        {
          text: 'Kwa século XVIII, vacoloni nya Portugal vaakhile zinyumba kwa península nya Inhambane.',
        },
        {
          text: 'Zinyumba nya ribye ni mifula yadongwa palala ni midzi nya vathu va nyanza.',
        },
        {
          text: 'Tempu yoyo yileta tshikofa, kambe yileta na wukhaleli kwa vathu va Moçambique.',
        },
        {
          text: 'Kuhuma cais nya Inhambane, vathu valanga ligamba ligo — laha Maxixe Velha yakule.',
        },
      ],
    },
    7: {
      shortTitle: 'Nhafokuene & Maxixe Velha',
      title: 'Nhafokuene, Maxixe Velha ni Mongué',
      eraLabel: 'Makhaleni · Séc. XIX',
      locationLabel: 'Nhafokuene · Maxixe Velha · Mongué',
      historicalNote:
        'Núcleos Bitonga em Nhafokuene/Maxixe Velha e povoados como Mongué. A tradição local liga o nome Maxixe ao clã Matsitsi (Massissi) em Nhafokuene, e relatos orais referem trocas antigas de pescadores na baía.',
      plateCaption: 'Muthani nya Nhafokuene, Maxixe Velha ni Mongué: midzi, miri nya kokonati ni mabava ligamba nya nyanza.',
      narration: [
        {
          text: 'Ligo nya nyanza, antes nya vacoloni, kuakhilwe midzi nya Bitonga kwa Nhafokuene, Maxixe Velha ni Mongué.',
        },
        {
          text: 'Vathu va Nhafokuene vakulandzela dzina nya Maxixe kwa clã Matsitsi (Massissi), ni tshikofa nya mala nya vakulu va nyanza.',
          contextNote: 'Gitonga · Clã Matsitsi (Massissi) · Relato da tradição oral local.',
        },
        {
          text: 'Kwa mandziku yothe, mabava ma Mongué makutsimbila mati makuhlanganyisa tshikofa nya Nyanza Índico ni Inhambane.',
        },
        {
          text: 'Vathu veyi va Bitonga vatirile ngu wuthombi, vagira makhaleni nya cidadi nya Maxixe.',
        },
      ],
    },
    8: {
      shortTitle: 'Tshikofa & Travessia',
      title: 'Vathu va Makhaleni ni Travessia',
      eraLabel: 'Início do Séc. XX',
      locationLabel: 'Cais ni Tshikofa nya Maxixe',
      historicalNote:
        'Maxixe cresceu como ponto vital de travessia, mercado e encontro entre terra e mar.',
      plateCaption: 'Cais nya muti ni ribye, mabava ni tshikofa nya ligamba nya Maxixe.',
      narration: [
        {
          text: 'Laha dzindzila dzahlangana ni mati, Maxixe yikule yiva mbilu nya tshikofa ni vathu.',
        },
        {
          text: 'Cais nya muti ni ribye yawukelile mabava nya vathu, mala, kaju ni zisaka.',
        },
        {
          text: 'Vathu vangu ni vatirisi vaakhile tshikofa nya tshilombe hansi nya miri nya kokonati.',
        },
        {
          text: 'Magamba mambiri, nyanza yimwe: Maxixe ni Inhambane zahlangana ngu dzambu dzothe.',
        },
      ],
    },
    9: {
      shortTitle: 'Independência',
      title: 'Independência (1975)',
      eraLabel: '25 nya Junho 1975',
      locationLabel: 'Maxixe & Inhambane',
      historicalNote:
        'Moçambique proclamou a independência a 25 de Junho de 1975 — dia de liberdade, unidade e esperança.',
      plateCaption: 'Vathu nya Moçambique vakutsaka ngu Independência 1975 ligamba nya nyanza.',
      narration: [
        {
          text: 'Ngu 25 nya Junho 1975, Moçambique yiwana Independência — liberdadi ni wumunhu!',
        },
        {
          text: 'Vakulu, vamama ni vana va Inhambane vahlangana vakutsaka hansi nya dzambu.',
        },
        {
          text: 'Zikola zikule, midzi yagira wubumo — vathu vatira cidadi cavo ngu mbilu yimwe.',
        },
        {
          text: 'Ngu wuhanya nya Nyanza Índico, Maxixe yiranga gutira cidadi nya mandziku.',
        },
      ],
    },
    10: {
      shortTitle: 'Cidadi Namuhla',
      title: 'Cidadi nya Namuhla & EN1',
      eraLabel: 'Séc. XX – Namuhla',
      locationLabel: 'Maxixe · EN1',
      historicalNote:
        'Maxixe cresceu ao longo do corredor EN1 até se tornar a maior cidade comercial da província.',
      plateCaption: 'Gucica nya Maxixe guya cidadi nya tshikofa ni EN1.',
      narration: [
        {
          text: 'Ngu tempu, dzindzila dzahunduka dzirua dzikulu dzihlanganyisa EN1.',
        },
        {
          text: 'Cais yikula, tshikofa, zikola ni zibedela zikhile cidadi nya wubumo.',
        },
        {
          text: 'Dzifamilia dza Inhambane dzafika Maxixe — yiva cidadi tshikulu nya nyakuvama.',
        },
        {
          text: 'Laha Maxixe Velha yitsamile, cidadi nya namuhla yibeka ni historia yayo.',
        },
      ],
    },
    11: {
      shortTitle: 'Marginal & Nyanza',
      title: 'Marginal, Tshikofa & Nyanza',
      eraLabel: 'Namuhla',
      locationLabel: 'Marginal nya Maxixe',
      historicalNote:
        'Celebração da vida diária na Marginal de Maxixe, nos mercados e na travessia da Baía de Inhambane.',
      plateCaption: 'Maxixe namuhla ngu ligamba nya nyanza — Marginal, mabava ni Inhambane.',
      narration: [
        {
          text: 'Wamuhile Maxixe! Ligamba nya Marginal, miri nya kokonati ni mati makubeka ngu dzambu.',
          contextNote: 'Gitonga · Wamuhile = Olá / Bom dia (saudação tradicional).',
        },
        {
          text: 'Tshikofa nya tshilombe, mala ni vathu vangu vatirisa ngu wuthombi ni wutshama.',
        },
        {
          text: 'Mabava makuhlanganyisa Maxixe ni Inhambane ngu dzambu dzothe — cidadi zimbiri, mbilu yimwe.',
        },
        {
          text: 'Vana, vafambi ni vakulu vasengisa ligamba leli — mbilu nya wuhanya nya Inhambane.',
        },
      ],
    },
    12: {
      shortTitle: 'Mandziku',
      title: 'Maxixe: Cidadi nya Mandziku',
      eraLabel: 'Mandziku',
      locationLabel: 'Maxixe nya Mandziku',
      historicalNote:
        'Visão sustentável da futura Maxixe unindo natureza, arquitetura costeira, juventude e inovação.',
      plateCaption: 'Maxixe nya mandziku ngu dzambu — zinyumba nya guhanya, Marginal ni mabava.',
      narration: [
        {
          text: 'Guya mandziku, Maxixe yikhila cidadi yirefesa nyanza, miri ni mheho nya ligamba.',
        },
        {
          text: 'Vana va zikola ni vatirisi valandzela wutivi nya vakulu vakugira maribye, ntsimbo ni mabava.',
        },
        {
          text: 'Tshikofa, madziva ni mabava makulilela wuthombi nya Inhambane kwa dzitukulwana.',
        },
        {
          text: 'Kuhuma makhaleni nya vathu guya mandziku — yeyi i Maxixe, nguvu ni wuhanya nya Moçambique!',
        },
      ],
    },
    13: {
      shortTitle: 'A Noite do Curandeiro',
      title: 'A Noite do Curandeiro (Parte I)',
      eraLabel: 'Agosto de 2012 · Historia Pessoal',
      locationLabel: 'Missão Chambone · Maxixe',
      historicalNote:
        'Relato pessoal em primeira pessoa (em português): a despedida na Missão Chambone antes da partida para Chimoio.',
      plateCaption:
        'Nyanza ni vusiku kwa Missão Chambone, Maxixe: braseiro, búzios ni miri nya tshingulube.',
      narration: [
        {
          text: 'A noite do curandeiro. Durante anos vivi na cidade de Chimoio, na província de Manica. Fui para lá porque mudei de cidade e estava com o coração partido. Foi no mês de Agosto do ano de 2012 que decidi sair da cidade da Maxixe rumo a outra cidade, para curar o coração que estava dilacerado, em pedacinhos de pó.',
          contextNote: 'Relato pessoal preservado fielmente em português.',
        },
        {
          text: 'Avisei os meus pais de que ia viajar naquela semana… Estava debilitado física e emocionalmente, mas precisava de sair. Os meus pais não viram isso com bons olhos, pois eu estava debilitado.',
        },
        {
          text: 'Por causa disso, e porque somos africanos, e em África não se viaja sem se despedir da terra que nos viu nascer, foi chamado um curandeiro a casa, na zona da Missão Chambone.',
        },
        {
          text: 'O curandeiro veio de noite, vestiu as suas ferramentas, como sempre se faz por aqui, fez algumas consultas com os búzios e, naquele radar dele, detectou que eu padecia de uma enfermidade causada por amor, por amor de uma mulher, e que deveria receber um banho antes de viajar, porque podia custar-me a vida.',
        },
        {
          text: 'Recebi a explicação de como seriam os procedimentos e não podia negar, porque essas orientações por cá são seguidas à risca. Foi invocado um espírito vindo da região centro de Moçambique, um tal Mandau, que veio cheirar-me e arrancou algumas almas maldosas que causavam a minha enfermidade, que me consumiam e me fizeram desistir de viver.',
        },
        {
          text: 'A noite foi avançando e, no meio de muitos espíritos, foi capturado um espírito masculino que dizia ser o marido da minha ex-namorada na altura. O espírito apresentou-se a mim, saudando-me.',
        },
      ],
    },
    14: {
      shortTitle: 'A Partida',
      title: 'O Pacto da Madrugada e a Partida (Parte II)',
      eraLabel: 'Madrugada · Maxixe',
      locationLabel: 'Maxixe · Baía nya Inhambane',
      historicalNote:
        'Continuação fiel do relato pessoal “A noite do curandeiro” antes da viagem das 5:00 horas.',
      plateCaption:
        'Mandziku kwa Maxixe: mapas, pastas ni aparelho nya som antes nya gutsimbila.',
      narration: [
        {
          text: 'Fez-me uma pergunta: “Sabes que estás a namorar com a minha esposa?” Eu, todo pasmado e ingénuo, não consegui responder, porque namorava uma pessoa viva, e como iria saber disso?!',
          contextNote: 'Relato pessoal preservado fielmente em português.',
        },
        {
          text: 'Foi então que o espírito esclareceu o seguinte: “Aquela dama boa com quem tu andas é a minha esposa. Foi-me oferecida pelo pai dela, porque ele queria protecção para ser respeitado no trabalho. Eu, o espírito, nunca irei largar a esposa, mas proponho um acordo.” E o acordo era este: eu podia casar-me com ela, mas deveria construir uma casinha ao lado da nossa cama de casados, para que o espírito partilhasse o mesmo quarto connosco.',
        },
        {
          text: 'O espírito perguntou se eu concordava com a proposta; eu, no meio de incertezas e dores da alma e do espírito, aceitei o acordo. A condição era eu contribuir com uma nota de 20 meticais, para que ele me protegesse durante a viagem e durante a minha estadia na nova jornada em Chimoio.',
        },
        {
          text: 'Tirei a nota de 20 meticais, trémulo de medo e de cansaço, pois o pacto entre mim e o meu rival foi já por volta da 1:00 da madrugada. O espírito levou a nota, mandou queimar os vinte meticais, misturou-os com uns pedaços de remédio tradicional e fez-me comer. Comi; aquilo tinha gosto de sal e cinzas.',
        },
        {
          text: 'Seguiram-se as vacinas com lâmina, fui ao bafo com folhas e fezes de galinha, misturadas com algumas folhas de plantas medicinais e, no final, provocou-me um vómito de alívio, abriu o meu apetite emocional e o do estômago, que se tinha fechado por amor.',
        },
        {
          text: 'Recebi uma garrafa plástica que continha óleo Johnson com umas raízes, para dar sorte e afastar os maus espíritos, e no final o espírito prometeu proteger-me durante toda a minha jornada, até à minha volta para casar com a nossa esposa M*lda, e construir a casinha ao lado da cama para ele ficar junto no triangulo. Lembrou-me ainda que, mesmo depois de meses sem nos falarmos, ela iria sonhar comigo naquela noite e que no dia seguinte iria ligar-me.',
        },
        {
          text: 'Fui dormir bem tarde e, quando já eram 5 horas, levantei-me, fui tomar banho, não me lembro de ter comido algo, levei as minhas pastas e o meu aparelho de som chines de uma marca estranha mas, que na altura era bom para a época, no dia 11 de Agosto de 2026, o tempo na zona da Maxixe esteve ameno, húmido e nublado, com máximas de cerca de 22 a 25 °C e mínimas de 17 a 20 °C.',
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
