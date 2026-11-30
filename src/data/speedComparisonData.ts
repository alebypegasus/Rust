export interface LanguagePerfProfile {
  id: 'rust' | 'cpp' | 'java' | 'go' | 'nodejs' | 'python';
  name: string;
  engine: string;
  /** Relative CPU time multiplier (1.0 = fastest baseline) */
  cpuFactor: number;
  /** Reference execution time in milliseconds for a 10M-op parsing/compute batch */
  cpuBatchMs: number;
  /** Visual race duration in ms so user clearly sees the gap live */
  raceDurationMs: number;
  /** Typical microservice/API RAM footprint under load in MB */
  ramMb: number;
  /** Typical serverless / CLI cold start in ms */
  coldStartMs: number;
  /** Reference energy efficiency index (1.0 = best, higher = more energy used) */
  energyFactor: number;
  gcModel: string;
  beginnerSummary: string;
  advancedSummary: string;
  highlight?: boolean;
}

export const LANGUAGE_PERF_PROFILES: LanguagePerfProfile[] = [
  {
    id: 'rust',
    name: 'Rust',
    engine: 'AOT Nativo (LLVM) · Sem GC',
    cpuFactor: 1.0,
    cpuBatchMs: 85,
    raceDurationMs: 260,
    ramMb: 15,
    coldStartMs: 5,
    energyFactor: 1.03,
    gcModel: 'Nenhum (RAII / Drop)',
    beginnerSummary: 'Chega praticamente empatado em 1º lugar na velocidade, gastando pouquíssima RAM e sem dar travadinhas.',
    advancedSummary: 'Compilação AOT via LLVM com metadados `noalias` derivados do Borrow Checker, sem runtime pesado nem pausas de coleta de lixo.',
    highlight: true,
  },
  {
    id: 'cpp',
    name: 'C++',
    engine: 'AOT Nativo (Clang/GCC) · Manual',
    cpuFactor: 1.05,
    cpuBatchMs: 90,
    raceDurationMs: 280,
    ramMb: 18,
    coldStartMs: 6,
    energyFactor: 1.0,
    gcModel: 'Nenhum (Manual)',
    beginnerSummary: 'Tão rápido quanto Rust, mas deixa o programador gerenciar memória manualmente — aumentando risco de crashes.',
    advancedSummary: 'Desempenho bruto equivalente ao Rust, porém sem provas estáticas contra Use-After-Free, Data Races e aliasing mutável.',
  },
  {
    id: 'java',
    name: 'Java (JVM)',
    engine: 'Bytecode + JIT HotSpot + GC',
    cpuFactor: 2.4,
    cpuBatchMs: 205,
    raceDurationMs: 640,
    ramMb: 320,
    coldStartMs: 900,
    energyFactor: 1.98,
    gcModel: 'GC Geracional (G1/ZGC)',
    beginnerSummary: 'Fica bem rápido depois que "aquece", mas demora mais para ligar e consome bastante memória RAM.',
    advancedSummary: 'Excelente throughput pós-warm-up do JIT C2, porém paga alto footprint base da JVM, cold start longo e overhead de object headers + GC.',
  },
  {
    id: 'go',
    name: 'Go',
    engine: 'AOT Nativo + Runtime/GC',
    cpuFactor: 2.8,
    cpuBatchMs: 240,
    raceDurationMs: 740,
    ramMb: 45,
    coldStartMs: 25,
    energyFactor: 3.23,
    gcModel: 'GC Tri-Color Concorrente',
    beginnerSummary: 'Equilíbrio ótimo para servidores web, mas ainda usa coletor de lixo que pode gerar picos de latência em caches grandes.',
    advancedSummary: 'Compilação ultrarrápida e goroutines leves; menor otimização agressiva de CPU (sem LLVM) e custos de varredura do GC sob heaps grandes.',
  },
  {
    id: 'nodejs',
    name: 'Node.js (JS)',
    engine: 'JIT V8 (Event Loop) + GC',
    cpuFactor: 6.5,
    cpuBatchMs: 550,
    raceDurationMs: 1550,
    ramMb: 120,
    coldStartMs: 140,
    energyFactor: 4.45,
    gcModel: 'GC V8 (Orinoco)',
    beginnerSummary: 'Excelente para web e interfaces, mas em tarefas pesadas de cálculo demora bem mais e usa mais RAM.',
    advancedSummary: 'V8 JIT entrega ótimo desempenho para I/O assíncrono, mas alocação dinâmica de objetos, tipagem dinâmica e single-thread limitam CPU-bound.',
  },
  {
    id: 'python',
    name: 'Python',
    engine: 'Interpretador CPython + GIL + GC',
    cpuFactor: 42.0,
    cpuBatchMs: 3570,
    raceDurationMs: 4200,
    ramMb: 140,
    coldStartMs: 180,
    energyFactor: 75.88,
    gcModel: 'Refcount + GC Cíclico',
    beginnerSummary: 'Super fácil de ler e ótimo para começar ou fazer protótipos, mas no processamento puro chega a ser dezenas de vezes mais lento.',
    advancedSummary: 'Overhead de interpretação de bytecode, boxing de `PyObject` e GIL. Na prática moderna, bibliotecas rápidas de Python delegam o núcleo para Rust (Polars, Ruff, uv, Pydantic v2).',
  },
];

export interface LatencyPoint {
  tick: number;
  label: string;
  rustMs: number;
  gcLangMs: number;
  eventNote?: string;
}

/** 24-tick reference p99 latency profile contrasting Rust (deterministic) vs GC pause spikes */
export const P99_LATENCY_SERIES: LatencyPoint[] = [
  { tick: 1, label: '00s', rustMs: 1.7, gcLangMs: 4.2 },
  { tick: 2, label: '05s', rustMs: 1.8, gcLangMs: 4.8 },
  { tick: 3, label: '10s', rustMs: 1.9, gcLangMs: 5.1 },
  { tick: 4, label: '15s', rustMs: 1.7, gcLangMs: 5.9 },
  { tick: 5, label: '20s', rustMs: 1.8, gcLangMs: 62.0, eventNote: 'Ciclo menor de GC pausando threads' },
  { tick: 6, label: '25s', rustMs: 1.9, gcLangMs: 8.4 },
  { tick: 7, label: '30s', rustMs: 1.8, gcLangMs: 5.2 },
  { tick: 8, label: '35s', rustMs: 1.7, gcLangMs: 4.9 },
  { tick: 9, label: '40s', rustMs: 1.8, gcLangMs: 5.5 },
  { tick: 10, label: '45s', rustMs: 2.0, gcLangMs: 6.8 },
  { tick: 11, label: '50s', rustMs: 1.8, gcLangMs: 98.0, eventNote: 'Pico p99: Mark & Sweep sobre cache em RAM' },
  { tick: 12, label: '55s', rustMs: 1.9, gcLangMs: 14.5 },
  { tick: 13, label: '60s', rustMs: 1.7, gcLangMs: 5.0 },
  { tick: 14, label: '65s', rustMs: 1.8, gcLangMs: 4.7 },
  { tick: 15, label: '70s', rustMs: 1.8, gcLangMs: 5.3 },
  { tick: 16, label: '75s', rustMs: 1.9, gcLangMs: 54.0, eventNote: 'Coleta geracional sob pico de tráfego' },
  { tick: 17, label: '80s', rustMs: 1.7, gcLangMs: 7.2 },
  { tick: 18, label: '85s', rustMs: 1.8, gcLangMs: 5.4 },
  { tick: 19, label: '90s', rustMs: 1.8, gcLangMs: 5.1 },
  { tick: 20, label: '95s', rustMs: 1.9, gcLangMs: 6.2 },
  { tick: 21, label: '100s', rustMs: 1.8, gcLangMs: 112.0, eventNote: 'Pausa crítica de compactação do Heap (p99 > 100ms)' },
  { tick: 22, label: '105s', rustMs: 1.9, gcLangMs: 16.0 },
  { tick: 23, label: '110s', rustMs: 1.7, gcLangMs: 5.3 },
  { tick: 24, label: '115s', rustMs: 1.8, gcLangMs: 4.9 },
];

export interface DesktopComparisonMetric {
  label: string;
  tauriValue: string;
  electronValue: string;
  tauriPct: number;
  electronPct: number;
  note: string;
}

export const TAURI_VS_ELECTRON_METRICS: DesktopComparisonMetric[] = [
  {
    label: 'Tamanho do Instalador',
    tauriValue: '~6 MB',
    electronValue: '~140 MB',
    tauriPct: 5,
    electronPct: 100,
    note: 'Tauri reutiliza a WebView nativa do SO em vez de empacotar um navegador Chromium inteiro.',
  },
  {
    label: 'RAM em Repouso',
    tauriValue: '~45 MB',
    electronValue: '~320 MB',
    tauriPct: 14,
    electronPct: 100,
    note: 'Libera memória no notebook/PC para outras tarefas e reduz drasticamente uso de bateria.',
  },
  {
    label: 'Tempo de Abertura',
    tauriValue: '~0.25 s',
    electronValue: '~1.4 s',
    tauriPct: 18,
    electronPct: 100,
    note: 'Backend nativo em Rust inicializa instantaneamente sem carregar runtime Node.js completo.',
  },
];

export interface PracticalImpactScenario {
  id: string;
  title: string;
  subtitle: string;
  rustOutcome: string;
  traditionalOutcome: string;
  beginnerInsight: string;
  advancedInsight: string;
}

export const PRACTICAL_IMPACT_SCENARIOS: PracticalImpactScenario[] = [
  {
    id: 'startup-cloud',
    title: 'Startup com 50.000 usuários ativos',
    subtitle: 'API de chat + pagamentos na nuvem',
    rustOutcome: '2–3 servidores leves (~45 MB RAM total) · latência p99 ~2ms',
    traditionalOutcome: '10–14 servidores maiores (~2.5 GB RAM) · picos de GC sob tráfego',
    beginnerInsight:
      'Gastar menos memória e menos processador significa conta de nuvem muito menor e site que não cai em promoções.',
    advancedInsight:
      'Redução direta de custo de infraestrutura (EC2/Kubernetes pods) e eliminação de cascatas de timeout por tail-latency p99 em fan-out.',
  },
  {
    id: 'student-laptop',
    title: 'App Desktop no notebook do aluno (8 GB RAM)',
    subtitle: 'Ferramenta de notas / editor de código',
    rustOutcome: 'App Tauri (Rust): ~6 MB de download · ~45 MB de RAM aberto',
    traditionalOutcome: 'App Electron (JS): ~140 MB de download · ~320 MB de RAM aberto',
    beginnerInsight:
      'Você consegue deixar navegador, editor e aula ao vivo abertos juntos sem a ventoinha disparar nem o computador travar.',
    advancedInsight:
      'Eliminação de instâncias duplicadas de V8 + Blink por aplicativo desktop, mantendo UI moderna em HTML/CSS/React sobre IPC nativo em Rust.',
  },
  {
    id: 'log-processing',
    title: 'Analisar 10 milhões de linhas de log',
    subtitle: 'Auditoria de acessos e segurança',
    rustOutcome: 'Rust paralelo (Rayon): ~0.4 segundo usando todos os núcleos',
    traditionalOutcome: 'Python puro (1 núcleo / GIL): ~18 a 25 segundos',
    beginnerInsight:
      'Em vez de esperar quase meio minuto olhando a barra carregar, o relatório fica pronto num piscar de olhos.',
    advancedInsight:
      'Leitura zero-copy com slices `&[u8]` + paralelismo data-parallel em `rayon` sem alocação por linha nem contenção de GIL.',
  },
];

export interface DecisionRule {
  title: string;
  beginnerReason: string;
  advancedReason: string;
  examples: string;
}

export const WHEN_TO_USE_RUST: DecisionRule[] = [
  {
    title: 'Infraestrutura crítica, APIs de alta escala e proxies',
    beginnerReason: 'Quando o sistema precisa atender milhares de pessoas por segundo sem cair nem gastar fortunas em servidor.',
    advancedReason: 'Baixa latência p99 determinística, alto throughput por vCPU e ausência de pausas de GC.',
    examples: 'Cloudflare Pingora, Discord, AWS Firecracker, Axum/Tokio',
  },
  {
    title: 'Sistemas Operacionais, IoT, drivers e segurança crítica',
    beginnerReason: 'Onde um único erro de memória pode travar o aparelho inteiro ou abrir brecha para invasões.',
    advancedReason: 'Segurança de memória sem runtime (`#![no_std]`) substituindo C/C++ com zero overhead.',
    examples: 'Linux Kernel, Android, Windows, firmware embarcado',
  },
  {
    title: 'Ferramentas CLI, Dev Tools, WebAssembly e Apps Desktop leves',
    beginnerReason: 'Programas que precisam abrir instantaneamente e ocupar pouquíssimo espaço e memória.',
    advancedReason: 'Binários estáticos com cold start <10ms, módulos `.wasm` minúsculos e backend Tauri.',
    examples: 'Ruff, uv, Ripgrep, Turbopack, Figma, Tauri',
  },
  {
    title: 'Acelerar núcleos pesados dentro de apps Python ou JavaScript',
    beginnerReason: 'Você mantém o resto do app simples e coloca Rust apenas na peça que precisa de turbo.',
    advancedReason: 'Bindings nativos via PyO3 (Python) e NAPI-RS (Node.js) com segurança de threads e zero-copy.',
    examples: 'Polars, Pydantic v2, SWC, Biome, Tokenizers (Hugging Face)',
  },
];

export const WHEN_NOT_TO_USE_RUST: DecisionRule[] = [
  {
    title: 'Prototipagem super rápida de ideia em 1 fim de semana',
    beginnerReason: 'Se você só quer testar uma ideia simples rápido, Python ou JavaScript deixam experimentar com menos regras iniciais.',
    advancedReason: 'Curva inicial do Borrow Checker e tempos de compilação mais longos reduzem a velocidade de iteração em MVPs descartáveis.',
    examples: 'Hackathons de 24h, landing pages, scripts únicos',
  },
  {
    title: 'Ciência de dados exploratória e notebooks interativos',
    beginnerReason: 'Para explorar tabelas e treinar modelos de IA no dia a dia, o ecossistema Python é muito mais prático.',
    advancedReason: 'Use Python na camada exploratória (Jupyter, PyTorch) aproveitando bibliotecas com núcleo Rust (Polars, Ruff, uv) por baixo.',
    examples: 'Notebooks Jupyter, análises estatísticas ad-hoc',
  },
  {
    title: 'CRUD corporativo simples com prazo curtíssimo e equipe sem experiência',
    beginnerReason: 'Se um site simples tem poucos acessos e prazo apertado, a linguagem que a equipe já domina entrega mais rápido.',
    advancedReason: 'TypeScript/Node, Go, C# ou Java entregam produtividade imediata quando o gargalo está no banco de dados e não em CPU/RAM/p99.',
    examples: 'Sistemas administrativos internos de baixo tráfego',
  },
];
