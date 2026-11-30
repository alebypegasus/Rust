export interface RealWorldAppCase {
  id: string;
  title: string;
  brands: string[];
  category: string;
  image: string;
  imageAlt: string;
  headlineMetric: string;
  metricBadge: string;
  beforeTech: string;
  afterTech: string;
  forBeginners: string;
  everydayFeeling: string;
  forAdvanced: string;
  engineeringTakeaway: string;
  sourceLabel: string;
}

export const REAL_WORLD_APP_CASES: RealWorldAppCase[] = [
  {
    id: 'discord',
    title: 'Discord',
    brands: ['Discord', 'Chat & Voz em Tempo Real'],
    category: 'Comunicação & Games',
    image: '/src/assets/images/app_discord_realtime.jpg',
    imageAlt:
      'Ilustração arquitetural de canais de voz e chat em tempo real com linha de latência estável em cobre e esmeralda',
    headlineMetric: 'Zero picos periódicos de GC',
    metricBadge: 'Latência Estável',
    beforeTech: 'Go (serviço Read States com GC)',
    afterTech: 'Rust nativo (sem Garbage Collector)',
    forBeginners:
      'Quando você entra em servidores gigantes do Discord, o sistema precisa lembrar quais mensagens você já leu em milhões de canais ao mesmo tempo — sem dar aquelas travadinhas chatas a cada 2 minutos.',
    everydayFeeling:
      'Na prática: mensagens, notificações e canais carregam instantaneamente sem engasgos súbitos.',
    forAdvanced:
      'O serviço Read States em Go sofria ciclos forçados de Garbage Collection a cada ~2 minutos sobre um cache LRU gigante em RAM, gerando picos severos de latência p99 e CPU. Reescrito em Rust, eliminou completamente as pausas de GC e derrubou latência e consumo de CPU.',
    engineeringTakeaway:
      'Cargas de trabalho com grandes estruturas residentes em memória sofrem alto custo de marcação (mark phase) em coletores de lixo; RAII determinístico em Rust remove a causa raiz.',
    sourceLabel: 'Discord Engineering Blog — "Why Discord is switching from Go to Rust"',
  },
  {
    id: 'cloudflare',
    title: 'Cloudflare (Pingora)',
    brands: ['Cloudflare', 'Proxy Global da Internet'],
    category: 'Internet & Infraestrutura',
    image: '/src/assets/images/app_cloudflare_network.jpg',
    imageAlt:
      'Ilustração de rede global de borda com fluxos luminosos de dados passando por servidores hexagonais de alta velocidade',
    headlineMetric: '~70% menos CPU · ~67% menos RAM',
    metricBadge: 'Trilhões de req/dia',
    beforeTech: 'NGINX (C multi-processo)',
    afterTech: 'Pingora (Rust async com Tokio)',
    forBeginners:
      'Uma enorme fatia dos sites e aplicativos que você abre todos os dias passa pela rede da Cloudflare. Ao trocar o motor antigo por Rust, os sites carregam mais rápido e gastam muito menos servidores e eletricidade.',
    everydayFeeling:
      'Na prática: páginas abrem mais rápido e aguentam picos de acesso (como vendas de ingressos) sem cair.',
    forAdvanced:
      'A Cloudflare substituiu o proxy NGINX em C pelo framework Pingora escrito em Rust async (Tokio). O modelo multi-thread work-stealing compartilha pools de conexões com segurança de memória estática, entregando ~70% menos CPU e ~67% menos memória RAM em produção global.',
    engineeringTakeaway:
      'Rust não vence apenas linguagens com GC — também supera arquiteturas legadas em C ao permitir concorrência multi-thread segura sem medo de corrupção de memória.',
    sourceLabel: 'Cloudflare Engineering Blog — "How we built Pingora"',
  },
  {
    id: 'os-kernels',
    title: 'Android, Windows & Linux',
    brands: ['Google Android', 'Microsoft Windows', 'Kernel Linux'],
    category: 'Sistemas Operacionais',
    image: '/src/assets/images/app_os_linux_android.jpg',
    imageAlt:
      'Ilustração de processador e núcleo de sistema operacional protegendo smartphone e estação de trabalho desktop',
    headlineMetric: 'Falhas de memória: 76% → <25%',
    metricBadge: 'Segurança de SO',
    beforeTech: 'C e C++ em drivers e subsistemas',
    afterTech: 'Rust oficial no Kernel e módulos novos',
    forBeginners:
      'O sistema que faz seu celular Android, seu computador Windows e os servidores Linux ligarem precisa ser blindado contra invasões. Rust fecha a maior porta de entrada usada por hackers: erros de memória.',
    everydayFeeling:
      'Na prática: celular e PC com menos travamentos graves e muito mais protegidos contra falhas críticas.',
    forAdvanced:
      'A Google reportou que, à medida que novos componentes do Android (Bluetooth, Keystore, UWB, DNS) migraram para Rust, a proporção de vulnerabilidades de memória despencou de 76% para menos de 25%. O Kernel Linux (6.1+) e o kernel do Windows (Win32k/GDI) também adotaram Rust oficialmente.',
    engineeringTakeaway:
      'Cerca de ~70% das CVEs críticas históricas em bases C/C++ (Microsoft MSRC & Google) são bugs de memória — prevenidos estruturalmente em código Rust seguro.',
    sourceLabel: 'Google Android Security Blog · Linux Kernel 6.1+ · Microsoft BlueHat',
  },
  {
    id: 'aws-firecracker',
    title: 'AWS Firecracker (Lambda)',
    brands: ['Amazon AWS', 'Lambda & Fargate'],
    category: 'Nuvem & Serverless',
    image: '/src/assets/images/app_cloud_firecracker.jpg',
    imageAlt:
      'Ilustração isométrica de micro-servidores isolados em nuvem acendendo instantaneamente sobre barramentos ópticos',
    headlineMetric: 'Boot em ~125ms · <5 MiB RAM',
    metricBadge: 'Nuvem Ultrarrápida',
    beforeTech: 'Hipervisores tradicionais pesados',
    afterTech: 'Firecracker MicroVM em Rust',
    forBeginners:
      'Milhares de apps de bancos, entregas e streaming rodam na nuvem da Amazon (AWS). O Firecracker, feito em Rust, liga "mini-computadores" isolados em um piscar de olhos só na hora em que você precisa.',
    everydayFeeling:
      'Na prática: respostas instantâneas na nuvem, sem espera para o servidor "acordar", com isolamento seguro.',
    forAdvanced:
      'Firecracker é um Virtual Machine Monitor (VMM) minimalista escrito em Rust sobre KVM. Inicia microVMs com isolamento de hardware em ~125ms e overhead abaixo de 5 MiB de RAM por microVM, sustentando a escala multilocatário do AWS Lambda e Fargate.',
    engineeringTakeaway:
      'Sem runtime de GC e com controle preciso de layout de memória e syscalls, Rust viabiliza virtualização de altíssima densidade com superfície de ataque reduzida.',
    sourceLabel: 'AWS Open Source / USENIX NSDI — "Firecracker MicroVM"',
  },
  {
    id: 'figma-dropbox',
    title: 'Figma & Dropbox',
    brands: ['Figma', 'Dropbox'],
    category: 'Colaboração & Arquivos',
    image: '/src/assets/images/app_figma_dropbox.jpg',
    imageAlt:
      'Ilustração de pranchetas de design colaborativo com cursores múltiplos sincronizando arquivos em um cofre na nuvem',
    headlineMetric: 'Escala multiplayer & exabytes',
    metricBadge: 'Alta Vazão',
    beforeTech: 'TypeScript (Figma) / Python (Dropbox)',
    afterTech: 'Rust em motores críticos de sincronia',
    forBeginners:
      'No Figma, dezenas de pessoas editam a mesma tela juntas em tempo real; no Dropbox, bilhões de arquivos sincronizam no mundo inteiro. Rust entra exatamente nas peças mais pesadas para tudo fluir liso.',
    everydayFeeling:
      'Na prática: cursores de colegas se movem sem atraso e pastas grandes sincronizam sem travar o notebook.',
    forAdvanced:
      'A Figma reescreveu seu servidor multiplayer de TypeScript para Rust para eliminar gargalos de serialização e picos de CPU/GC sob salas lotadas. A Dropbox construiu seu sistema de armazenamento em exabytes (Magic Pocket) e o motor de sincronização Nucleus em Rust para reduzir RAM e bugs de concorrência.',
    engineeringTakeaway:
      'Estratégia prática de mercado: manter camadas de produto em TypeScript/Python e usar Rust nos caminhos críticos (hot paths) de sincronização, armazenamento e rede.',
    sourceLabel: 'Figma Engineering ("Rust in production") · Dropbox Tech Blog',
  },
  {
    id: 'devtools-tauri',
    title: 'Firefox, Tauri, Ruff & Turbopack',
    brands: ['Firefox', 'Tauri', 'Ruff / uv', 'Turbopack / SWC'],
    category: 'Apps Desktop & Dev Tools',
    image: '/src/assets/images/app_devtools_tauri.jpg',
    imageAlt:
      'Ilustração de janela desktop ultraleve e motor prismático de compilação processando blocos de código em alta velocidade',
    headlineMetric: '10×–100× mais rápido · Apps ~6 MB',
    metricBadge: 'Produtividade Extrema',
    beforeTech: 'Electron (~140 MB) · Ferramentas Python/JS',
    afterTech: 'Tauri · Stylo · Ruff/uv · SWC/Biome',
    forBeginners:
      'Sabe aqueles aplicativos de computador que ocupam espaço gigante e deixam a ventoinha do notebook barulhenta? Apps feitos com Tauri (Rust) pesam uma fração disso, e até o navegador Firefox usa Rust para desenhar páginas mais rápido.',
    everydayFeeling:
      'Na prática: downloads minúsculos, menos memória gasta no computador e ferramentas que rodam num piscar de olhos.',
    forAdvanced:
      'O ecossistema de ferramentas para Python (Ruff, uv, Pydantic v2) e JavaScript (SWC, Turbopack, Oxc, Biome, Rolldown) migrou núcleos de parsing e bundling para Rust — alcançando 10×–100× de speedup. No desktop, Tauri usa WebView nativa do SO + backend Rust (~6 MB vs ~140 MB do Electron).',
    engineeringTakeaway:
      'Mesmo quem programa diariamente em Python ou TypeScript hoje já colhe ganhos diretos de Rust sob o capô das ferramentas modernas de build, lint e runtime.',
    sourceLabel: 'Mozilla Hacks · Astral (Ruff/uv) · Tauri Docs · Vercel Turbopack',
  },
];
