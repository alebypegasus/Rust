export interface NarrationCue {
  id: string;
  /** Short label used on concept chips (never clipped!) */
  chipLabel: string;
  /** Full clear title shown in the live explainer */
  term: string;
  badge: string;
  simpleExplanation: string;
  metaphor: string;
  /** Deeper engineering explanation shown when audienceLevel === 'advanced' */
  advancedNote?: string;
  /** Word-bounded keywords/phrases matched against normalized Portuguese speech */
  keywords: string[];
  /** Index inside slide.keyPoints to highlight */
  keyPointIndex?: number;
  /** 1-based line numbers inside slide.code ONLY when that code genuinely demonstrates the term */
  codeLines?: number[];
  /** Highlight the slide's analogy card */
  highlightAnalogy?: boolean;
  /** Target state for KeynoteSlideVisuals */
  visualCue?: string;
}

export const SLIDE_NARRATION_CUES: Record<string, NarrationCue[]> = {
  abertura: [
    {
      id: 'dilema-cpp',
      chipLabel: 'C / C++',
      term: 'C / C++ e Brechas de Memória',
      badge: 'O Dilema',
      simpleExplanation:
        'C e C++ entregam velocidade máxima por falarem direto com o hardware, mas deixam a memória por conta do programador — abrindo brechas como Use-After-Free e Buffer Overflow.',
      metaphor: 'Um carro de Fórmula 1 sem freios ABS: rapidíssimo, mas qualquer descuido custa caro.',
      advancedNote:
        'Gerenciamento manual (`malloc`/`free`, `new`/`delete`) sem verificação de lifetimes produz Undefined Behavior e ~70% das CVEs graves.',
      keywords: [
        'c e c++',
        'c++',
        'dilema',
        'brechas graves',
        'falhas criticas',
        'velocidade maxima',
        'baixo nivel',
        'undefined behavior',
      ],
      keyPointIndex: 0,
      visualCue: 'cpp',
    },
    {
      id: 'garbage-collector',
      chipLabel: 'Garbage Collector',
      term: 'Garbage Collector (GC)',
      badge: 'Memória',
      simpleExplanation:
        'Usado por Java, Python e Go, limpa a memória automaticamente durante a execução — traz segurança, mas consome mais RAM e provoca pausas inesperadas.',
      metaphor: 'Como pausar uma fábrica de tempos em tempos para a equipe de limpeza varrer o chão.',
      advancedNote:
        'Coletores geracionais/tri-color exigem barreiras de leitura/escrita, headroom de 2×–4× em RAM e geram picos de tail-latency p99.',
      keywords: [
        'garbage collector',
        'coletor de lixo',
        'coleta de lixo',
        'pausas inesperadas',
        'travadinhas',
        'pausas',
        'memoria ram',
        'latencia p99',
        'java',
        'python',
      ],
      keyPointIndex: 0,
      visualCue: 'gc',
    },
    {
      id: 'borrow-checker-intro',
      chipLabel: 'Borrow Checker',
      term: 'Borrow Checker + LLVM',
      badge: 'Solução Rust',
      simpleExplanation:
        'O compilador Rust prova a segurança da memória antes do programa executar — gerando binários nativos ultrarrápidos sem precisar de Garbage Collector.',
      metaphor: 'Um engenheiro revisando a planta da ponte antes da obra: zero acidentes quando o trânsito passa.',
      advancedNote:
        'Análise estática no MIR com Non-Lexical Lifetimes (NLL) + otimização AOT via LLVM com metadados `noalias`.',
      keywords: [
        'borrow checker',
        'tempo de compilacao',
        'ainda na compilacao',
        'seguranca verificada',
        'quebrar essa escolha',
        'escolha impossivel',
        'binarios nativos',
        'performance nativa',
        'llvm',
        'mir',
        'ponte',
      ],
      keyPointIndex: 1,
      codeLines: [2, 3],
      highlightAnalogy: true,
      visualCue: 'rust',
    },
  ],

  historia: [
    {
      id: 'graydon-hoare',
      chipLabel: 'Origem 2006',
      term: 'Graydon Hoare (2006)',
      badge: 'Origem',
      simpleExplanation:
        'Rust nasceu em 2006 como projeto pessoal de Graydon Hoare para construir softwares de sistema confiáveis e imunes a falhas de memória.',
      metaphor: 'Começou como um projeto pessoal que acabou redesenhando a infraestrutura moderna.',
      advancedNote:
        'Projetada combinando programação de sistemas de baixo nível com sistema de tipos afim e algebraic data types.',
      keywords: ['2006', 'graydon', 'hoare', 'projeto pessoal'],
      keyPointIndex: 0,
      visualCue: 'timeline:0',
    },
    {
      id: 'mozilla-servo',
      chipLabel: 'Mozilla & 1.0',
      term: 'Mozilla & Rust 1.0 (2015)',
      badge: 'Evolução',
      simpleExplanation:
        'Patrocinada pela Mozilla para o motor Servo/Firefox, Rust atingiu a versão estável 1.0 em 2015 com promessa de estabilidade.',
      metaphor: 'O laboratório real que provou que segurança e velocidade podem caminhar juntas.',
      advancedNote:
        'Garantia de retrocompatibilidade entre edições (2015, 2018, 2021, 2024) mantendo código antigo compilando em toolchains novos.',
      keywords: ['mozilla', 'servo', 'firefox', '2015', 'versao 1.0', '1.0'],
      keyPointIndex: 0,
      visualCue: 'timeline:2',
    },
    {
      id: 'vulnerabilidades-70',
      chipLabel: '70% Memória',
      term: '70% das Falhas são de Memória',
      badge: 'Segurança Real',
      simpleExplanation:
        'Estudos independentes da Microsoft e do Google mostraram que cerca de 70% das vulnerabilidades críticas em C/C++ vêm de erros de memória.',
      metaphor: 'Eliminar 7 em cada 10 falhas críticas antes mesmo de o software ir para produção.',
      advancedNote:
        'Relatórios MSRC (Microsoft) e Project Zero / Chromium (Google) confirmam predominância de Use-After-Free e Out-of-Bounds.',
      keywords: [
        '70%',
        'setenta por cento',
        'vulnerabilidades',
        'cves',
        'gerenciamento de memoria',
        'erros de memoria',
      ],
      keyPointIndex: 1,
      visualCue: 'timeline:3',
    },
    {
      id: 'linux-big-techs',
      chipLabel: 'Kernel & Big Techs',
      term: 'Kernel Linux & Big Techs',
      badge: 'Adoção Global',
      simpleExplanation:
        'Rust foi aceita oficialmente no Kernel do Linux e hoje roda em componentes críticos da AWS, Google Android, Microsoft Windows, Cloudflare e Discord.',
      metaphor: 'Saiu da academia e dos navegadores direto para o coração dos sistemas operacionais.',
      advancedNote:
        'Segunda linguagem oficial no Kernel Linux (desde 6.1) para drivers e subsistemas isolados sem custo de GC.',
      keywords: [
        'kernel do linux',
        'kernel linux',
        'linux',
        'discord',
        'cloudflare',
        'amazon',
        'aws',
        'android',
        'windows',
      ],
      keyPointIndex: 2,
      highlightAnalogy: true,
      visualCue: 'timeline:4',
    },
    {
      id: 'cargo-cli',
      chipLabel: 'Cargo CLI',
      term: 'Cargo (Build & Pacotes)',
      badge: 'Ecossistema',
      simpleExplanation:
        'Gerenciador unificado do Rust que cria projetos, resolve dependências, executa testes unitários e gera binários otimizados via LLVM.',
      metaphor: 'Um canivete suíço oficial: um único comando para criar, testar e compilar.',
      advancedNote:
        'Integra `Cargo.lock` determinístico, `cargo test`, `cargo clippy` (linter) e `cargo fmt` de fábrica.',
      keywords: ['cargo', 'clippy', 'rustfmt', 'ferramentas de build', 'pacotes', 'testes unitarios'],
      codeLines: [2, 3, 4],
      visualCue: 'timeline:2',
    },
  ],

  'apps-famosos': [
    {
      id: 'app-discord',
      chipLabel: 'Discord',
      term: 'Discord: Go → Rust (Zero Spikes de GC)',
      badge: 'Chat & Voz',
      simpleExplanation:
        'O Discord reescreveu seu serviço de canais lidos (Read States) de Go para Rust e eliminou completamente as travadinhas periódicas de latência a cada ~2 minutos.',
      metaphor: 'Trocar um motor que engasgava para fazer faxina por um motor liso que nunca pausa.',
      advancedNote:
        'Caches LRU massivos em RAM puniam o GC tri-color do Go durante a fase de marcação; RAII em Rust derrubou CPU e p99.',
      keywords: ['discord', 'go para rust', 'travadinhas', 'read states', 'pausas periodicas'],
      keyPointIndex: 0,
      codeLines: [2],
      visualCue: 'app:discord',
    },
    {
      id: 'app-cloudflare',
      chipLabel: 'Cloudflare',
      term: 'Cloudflare Pingora: -70% CPU, -67% RAM',
      badge: 'Rede Global',
      simpleExplanation:
        'A Cloudflare trocou o NGINX por seu novo proxy Pingora escrito em Rust, atendendo trilhões de acessos com ~70% menos CPU e ~67% menos memória RAM.',
      metaphor: 'Fazer o mesmo tráfego de uma rodovia gigante fluir gastando menos de um terço do combustível.',
      advancedNote:
        'Arquitetura Tokio multi-thread work-stealing compartilhando pools de conexões entre threads com segurança de memória estática.',
      keywords: ['cloudflare', 'pingora', 'nginx', 'setenta por cento', 'sessenta e sete', 'trilhoes'],
      keyPointIndex: 0,
      codeLines: [3],
      visualCue: 'app:cloudflare',
    },
    {
      id: 'app-os-android',
      chipLabel: 'Android & SO',
      term: 'Android, Windows & Kernel Linux',
      badge: 'Segurança',
      simpleExplanation:
        'Com Rust nos novos módulos do Android, a fatia de falhas de segurança de memória caiu de 76% para menos de 25% — protegendo bilhões de celulares.',
      metaphor: 'Trocar fechaduras frágeis por portas blindadas direto na fábrica do sistema operacional.',
      advancedNote:
        'Componentes críticos como Bluetooth, Keystore, UWB e drivers do Kernel Linux/Windows agora nascem livres de Use-After-Free.',
      keywords: ['android', 'setenta e seis', 'vinte e cinco', 'windows', 'sistema operacional', 'celulares'],
      keyPointIndex: 1,
      codeLines: [4],
      visualCue: 'app:os-kernels',
    },
    {
      id: 'app-aws-firecracker',
      chipLabel: 'AWS Firecracker',
      term: 'AWS Firecracker: MicroVM em 125ms',
      badge: 'Nuvem AWS',
      simpleExplanation:
        'O AWS Firecracker (que sustenta o AWS Lambda) usa Rust para ligar "mini-computadores" isolados na nuvem em ~125 milissegundos usando menos de 5 MB de RAM.',
      metaphor: 'Acender uma sala de servidores segura num piscar de olhos, só no instante exato do pedido.',
      advancedNote:
        'VMM minimalista em Rust sobre KVM combinando isolamento forte de hardware com densidade altíssima multilocatário.',
      keywords: ['aws', 'amazon', 'firecracker', 'lambda', 'cento e vinte e cinco', 'microvm', 'micro-servidores'],
      keyPointIndex: 1,
      codeLines: [5],
      visualCue: 'app:aws-firecracker',
    },
    {
      id: 'app-figma-tauri',
      chipLabel: 'Figma & Tauri',
      term: 'Figma, Tauri & Dev Tools (Ruff / uv)',
      badge: 'Apps & Tools',
      simpleExplanation:
        'Figma acelera edição multiplayer com Rust, apps desktop em Tauri pesam ~6 MB (vs ~140 MB do Electron) e ferramentas como Ruff rodam 10× a 100× mais rápido.',
      metaphor: 'Levar o turbo do Rust direto para aplicativos de computador e ferramentas do dia a dia.',
      advancedNote:
        'WebView nativa + backend Rust no Tauri e extensões nativas PyO3/NAPI-RS em Ruff, uv, Pydantic v2, SWC e Turbopack.',
      keywords: ['figma', 'dropbox', 'tauri', 'electron', 'ruff', 'firefox', 'desktop'],
      keyPointIndex: 2,
      codeLines: [6],
      highlightAnalogy: true,
      visualCue: 'app:devtools-tauri',
    },
  ],

  'codigo-velocidade': [
    {
      id: 'velocidade-40x',
      chipLabel: 'Até 40× Rápido',
      term: 'Velocidade de CPU: Rust vs Outras Linguagens',
      badge: 'Performance',
      simpleExplanation:
        'Rust empata com C++ (~1.0×), é ~2.5×–3× mais rápido que Java/Go, ~6× mais rápido que Node.js e até ~40× mais rápido que Python puro em cálculos intensos.',
      metaphor: 'Enquanto um intérprete traduz frase por frase ao vivo, Rust já chega com o discurso pronto na ponta da língua.',
      advancedNote:
        'Compilação Ahead-of-Time via LLVM com inlining agressivo, monomorfização e auto-vetorização SIMD sem warm-up de JIT.',
      keywords: ['quarenta vezes', '40x', 'seis vezes', 'velocidade', 'empata com c++', 'throughput', 'mais rapido'],
      keyPointIndex: 0,
      visualCue: 'speed',
    },
    {
      id: 'ram-comparativo',
      chipLabel: '15 MB RAM',
      term: 'Consumo de RAM: ~15 MB vs ~320 MB',
      badge: 'Economia',
      simpleExplanation:
        'Sem máquina virtual gigante nem coletor de lixo, uma API web em Rust roda em ~15 MB de RAM contra ~120–140 MB em Node/Python e >300 MB em Java JVM.',
      metaphor: 'Fazer o mesmo trabalho numa mochila leve de 15 MB em vez de carregar um caminhão de mudança.',
      advancedNote:
        'Layout compacto em Stack/Heap contígua sem object headers inflados nem headroom de 2×–4× para evitar thrashing de GC.',
      keywords: ['quinze megabytes', '15 mb', 'trezentos', 'memoria ram', 'maquina virtual', 'jvm', 'axum'],
      keyPointIndex: 1,
      visualCue: 'ram',
    },
    {
      id: 'codigo-zero-cost',
      chipLabel: 'Iterador Zero-Cost',
      term: 'Código Limpo sem Alocar Listas Extras',
      badge: 'Zero-Cost',
      simpleExplanation:
        'Encadear `.iter().filter().map().sum()` em Rust é tão limpo quanto Python ou JavaScript — mas o compilador funde tudo em 1 único loop sem criar arrays extras na RAM.',
      metaphor: 'Escrever uma receita simples que o chef executa num único movimento sem sujar panelas extras.',
      advancedNote:
        'Em JS, `.filter().map()` aloca dois novos arrays na Heap; em Rust, iteradores lazy fundem-se em um único loop vetorizado.',
      keywords: ['iteradores', 'filter', 'map', 'sum', 'listas extras', 'alocacoes intermediarias', 'codigo limpo', 'null'],
      keyPointIndex: 2,
      codeLines: [3, 4, 5, 6],
      highlightAnalogy: true,
      visualCue: 'code',
    },
  ],

  'stack-heap': [
    {
      id: 'stack-lifo',
      chipLabel: 'Stack (Pilha)',
      term: 'Stack (Pilha LIFO)',
      badge: 'Memória Rápida',
      simpleExplanation:
        'Região ultrarrápida em ordem LIFO para valores de tamanho fixo conhecido na compilação, como `i32`, `f64` e `bool`.',
      metaphor: 'Uma pilha de pratos: colocar e tirar do topo é instantâneo, sem procurar espaço.',
      advancedNote:
        'Alocação O(1) movendo o stack pointer com excelente localidade em cache L1; tipos `Copy` residem 100% na Stack.',
      keywords: ['stack', 'pilha', 'lifo', 'tamanho fixo', 'numeros inteiros', 'booleanos', 'pratos', 'copy'],
      keyPointIndex: 0,
      codeLines: [2],
      visualCue: 'stack',
    },
    {
      id: 'heap-dinamica',
      chipLabel: 'Heap (Monte)',
      term: 'Heap (Monte Dinâmico)',
      badge: 'Memória Flexível',
      simpleExplanation:
        'Área flexível para dados que crescem durante a execução, como `String` e `Vec`. O sistema reserva um bloco e devolve seu endereço.',
      metaphor: 'Pedir uma mesa no restaurante: o garçom encontra um lugar compatível e anota o número.',
      advancedNote:
        'Buffer contíguo alocado dinamicamente; realoca automaticamente (em geral dobrando `capacity`) ao crescer com `push_str`.',
      keywords: ['heap', 'monte', 'crescer', 'vetor', 'vec', 'mesa', 'restaurante', 'push_str', 'buffer'],
      keyPointIndex: 1,
      codeLines: [3, 4],
      highlightAnalogy: true,
      visualCue: 'heap-expanded',
    },
    {
      id: 'ponteiro-string',
      chipLabel: 'ptr · len · cap',
      term: 'Cabeçalho da String na Stack',
      badge: 'Estrutura Interna',
      simpleExplanation:
        'Na Stack, `String` guarda apenas 3 campos fixos: `ptr` (endereço na Heap), `len` (tamanho em uso) e `capacity` (espaço reservado).',
      metaphor: 'Um cartão pequeno no bolso com o endereço exato do depósito onde o texto está.',
      advancedNote:
        'Exatamente 24 bytes em arquiteturas 64-bit (3 `usize`), garantindo invariante de texto UTF-8 válido.',
      keywords: ['cabecalho', 'ponteiro', 'ptr', 'capacidade', 'tamanho e capacidade', 'caracteres', 'vinte e quatro'],
      keyPointIndex: 2,
      codeLines: [3],
      visualCue: 'heap-expanded',
    },
  ],

  ownership: [
    {
      id: 'regra-dono',
      chipLabel: 'Dono Único',
      term: 'Regra 1: Todo Valor Tem um Dono',
      badge: 'Ownership',
      simpleExplanation:
        'Cada valor alocado na memória pertence a exatamente uma variável responsável pelo seu ciclo de vida.',
      metaphor: 'Cada cofre tem uma única chave com uma única pessoa responsável por trancá-lo.',
      advancedNote:
        'Invariante afim verificado no MIR: exatamente uma variável detém a responsabilidade de desalocação da Heap.',
      keywords: ['ownership', 'posse', 'todo valor tem um dono', 'tres regras', 'regra 1', 'primeiro', 'afins'],
      keyPointIndex: 0,
      codeLines: [2],
      visualCue: 'step:0',
    },
    {
      id: 'semantica-move',
      chipLabel: 'Move (E0382)',
      term: 'Regra 2: Semântica Move',
      badge: 'Transferência',
      simpleExplanation:
        'Ao fazer `let b = a;` com uma `String`, a posse passa para `b` e o compilador desativa `a` na hora (erro `E0382` se tentar reusar `a`).',
      metaphor: 'Entregar a escritura de um imóvel: o antigo dono não pode mais vendê-lo outra vez.',
      advancedNote:
        'Cópia rasa dos 24 bytes da Stack + invalidação estática da origem sem cópia profunda nem atomic refcounting.',
      keywords: ['move', 'movida', 'transferida', 'let b', 'deixa de ser valida', 'unico dono por vez', 'e0382'],
      keyPointIndex: 1,
      codeLines: [3, 5],
      visualCue: 'step:1',
    },
    {
      id: 'drop-double-free',
      chipLabel: 'Drop Automático',
      term: 'Regra 3: Drop & Zero Double Free',
      badge: 'Memória Limpa',
      simpleExplanation:
        'Quando a variável dona sai do bloco `{ }`, Rust chama `drop()` automaticamente uma única vez — eliminando vazamentos e Double Free.',
      metaphor: 'Ao sair da sala, o último responsável apaga a luz exatamente uma vez.',
      advancedNote:
        'RAII determinístico inserido no fechamento do escopo em ordem LIFO para memória, arquivos, sockets e mutexes.',
      keywords: ['drop', 'double free', 'duas vezes', 'libera a memoria', 'sai do bloco', 'escopo'],
      keyPointIndex: 2,
      codeLines: [7],
      highlightAnalogy: true,
      visualCue: 'step:2',
    },
  ],

  borrowing: [
    {
      id: 'borrow-imutavel',
      chipLabel: 'Leitura (&T)',
      term: 'Empréstimo Imutável (&T)',
      badge: 'Vários Leitores',
      simpleExplanation:
        'Com `&valor`, várias funções podem ler o mesmo dado simultaneamente sem tomar posse nem copiar a memória.',
      metaphor: 'Toda a turma pode ler o quadro branco ao mesmo tempo sem atrapalhar ninguém.',
      advancedNote:
        'Referências compartilhadas `&T` permitem N leitores simultâneos sem risco de invalidação ou mutação concorrente.',
      keywords: ['borrowing', 'emprestimo', 'e comercial', 'leitores', 'imutavel', 'varias partes', 'compartilhadas'],
      keyPointIndex: 0,
      codeLines: [8],
      visualCue: 'readers',
    },
    {
      id: 'borrow-mutavel',
      chipLabel: 'Escrita (&mut T)',
      term: 'Empréstimo Mutável (&mut T)',
      badge: 'Escritor Único',
      simpleExplanation:
        'Com `&mut valor`, você empresta permissão de alteração com exclusividade total: apenas UM escritor ativo por vez.',
      metaphor: 'Na hora de apagar e escrever no quadro branco, só uma pessoa segura o pincel.',
      advancedNote:
        'Exclusividade `&mut T` emite garantia `noalias` para o LLVM, destravando otimizações impossíveis com ponteiros comuns.',
      keywords: ['comercial mut', '&mut', 'escritor', 'escrita', 'modificar', 'exclusividade', 'exclusivo', 'noalias'],
      keyPointIndex: 1,
      codeLines: [1, 7],
      visualCue: 'writer',
    },
    {
      id: 'regra-conflito-lifetimes',
      chipLabel: 'Conflito & Lifetimes',
      term: 'Regra de Ouro & Lifetimes (E0502)',
      badge: 'Zero Data Race',
      simpleExplanation:
        'Nunca podem existir leitores e escritor juntos (erro `E0502`), e nenhuma referência pode viver mais do que o dado original.',
      metaphor: 'Ninguém lê o quadro enquanto outro apaga — e ninguém aponta para um quadro desmontado.',
      advancedNote:
        'Aliasing XOR Mutability + Non-Lexical Lifetimes (NLL) eliminam dangling pointers e iterator invalidation em compilação.',
      keywords: [
        'nunca os dois juntos',
        'regra de ouro',
        'quadro branco',
        'lifetimes',
        'lifetime',
        'conflito',
        'dangling',
        'e0502',
        'aliasing',
      ],
      keyPointIndex: 2,
      highlightAnalogy: true,
      visualCue: 'conflict',
    },
  ],

  'option-result': [
    {
      id: 'sem-null-option',
      chipLabel: 'Option<T>',
      term: 'Option<T>: Some ou None',
      badge: 'Sem null',
      simpleExplanation:
        'Rust não possui `null` solto. Quando um valor pode não existir, o tipo `Option<T>` deixa isso explícito com `Some(valor)` ou `None`.',
      metaphor: 'Uma caixa etiquetada: antes de abrir, você já sabe que ela pode ter um valor ou estar vazia.',
      advancedNote:
        'Null Pointer Optimization (niche optimization): `Option<&T>` ocupa exatamente 8 bytes (mesmo tamanho de um ponteiro puro).',
      keywords: ['nullpointerexception', 'nullpointer', 'null', 'option', 'some', 'none', 'nao existir', 'bilhao'],
      keyPointIndex: 0,
      codeLines: [1, 3, 4],
      visualCue: 'some',
    },
    {
      id: 'result-ok-err',
      chipLabel: 'Result<T, E>',
      term: 'Result<T, E>: Ok ou Err',
      badge: 'Erros Explícitos',
      simpleExplanation:
        'Operações que podem falhar retornam `Result` com `Ok(sucesso)` ou `Err(falha)`, eliminando exceções ocultas que derrubam o sistema.',
      metaphor: 'Um protocolo de entrega claro que informa sucesso ou o motivo exato da falha.',
      advancedNote:
        'Anotado com `#[must_use]` e composto ergonomicamente com `?` (via trait `From`), sem tabelas de stack unwinding.',
      keywords: ['result', 'ok ou err', 'dar erro', 'excecoes', 'operacao pode falhar', 'interrogacao'],
      keyPointIndex: 1,
      visualCue: 'err',
    },
    {
      id: 'match-exaustivo',
      chipLabel: 'match Exaustivo',
      term: 'Pattern Matching Exaustivo',
      badge: 'Compilador',
      simpleExplanation:
        'O `match` exige que todos os cenários possíveis sejam tratados — se esquecer `None` ou `Err`, o código nem compila.',
      metaphor: 'Um checklist obrigatório de decolagem: só libera o voo quando todo caso tem plano B.',
      advancedNote:
        'Checagem de exaustividade sobre Algebraic Data Types garante que toda nova variante seja tratada em refatorações.',
      keywords: ['match', 'todos os casos', 'exaustivo', 'plano b', 'pattern matching', 'variante'],
      keyPointIndex: 2,
      codeLines: [9, 10, 11],
      highlightAnalogy: true,
      visualCue: 'none',
    },
  ],

  concorrencia: [
    {
      id: 'zero-cost-llvm',
      chipLabel: 'Zero-Cost & LLVM',
      term: 'Abstrações Zero-Cost & LLVM',
      badge: 'Performance',
      simpleExplanation:
        'Iteradores funcionais e generics de alto nível são otimizados pelo LLVM para rodar com a mesma eficiência de código Assembly manual.',
      metaphor: 'Conforto de direção automática com desempenho bruto de carro de pista.',
      advancedNote:
        'Monomorfização gera código especializado sem boxing ou vtables implícitas; inlining funde pipelines inteiros.',
      keywords: ['custo zero', 'zero-cost', 'abstracoes', 'iteradores', 'generics', 'llvm', 'codigo de maquina'],
      keyPointIndex: 0,
    },
    {
      id: 'fearless-concurrency',
      chipLabel: 'Concorrência',
      term: 'Concorrência sem Medo',
      badge: 'Multi-Core',
      simpleExplanation:
        'As regras de Ownership bloqueiam condições de corrida (Data Races) entre threads ainda durante a compilação.',
      metaphor: 'Um controle de tráfego aéreo no compilador que impede colisões antes da decolagem.',
      advancedNote:
        'Paralelismo data-parallel em CPU (`rayon`) e I/O assíncrono M:N (`tokio`) sem data races silenciosos.',
      keywords: ['concorrencia sem medo', 'concorrencia', 'programacao paralela', 'condicoes de corrida', 'data race', 'threads', 'rayon', 'tokio'],
      keyPointIndex: 1,
      codeLines: [9, 11],
      highlightAnalogy: true,
      visualCue: 'run-threads',
    },
    {
      id: 'arc-mutex',
      chipLabel: 'Arc<Mutex<T>>',
      term: 'Arc<Mutex<T>> + Send/Sync',
      badge: 'Sincronização',
      simpleExplanation:
        '`Arc` compartilha posse segura entre threads e `Mutex` garante acesso exclusivo na hora de alterar o dado interno.',
      metaphor: 'Um bastão de revezamento com cadeado: cada thread soma sua parte na vez certa.',
      advancedNote:
        '`Send`/`Sync` validam transferência entre threads e `Mutex<T>` encapsula o dado garantindo desbloqueio via `Drop`.',
      keywords: ['arc e mutex', 'arc', 'mutex', 'send', 'sync', 'lock'],
      keyPointIndex: 2,
      codeLines: [5, 8, 9],
      visualCue: 'run-threads',
    },
  ],

  encerramento: [
    {
      id: 'ecossistema-web-desktop',
      chipLabel: 'Onde Brilha',
      term: 'Onde Rust é Imbatível',
      badge: 'Ecossistema',
      simpleExplanation:
        'Axum e Actix para APIs velozes, Tauri para apps desktop leves, SQLx para SQL verificado, além de nuvem, Kernel e WebAssembly.',
      metaphor: 'Uma caixa de ferramentas completa para sistemas onde velocidade e segurança são inegociáveis.',
      advancedNote:
        'Excelente em hot paths críticos, `#![no_std]` embarcado, WebAssembly sem GC e extensões nativas PyO3/NAPI-RS.',
      keywords: ['axum', 'actix', 'tauri', 'sqlx', 'servidores web', 'desktop', 'webassembly', 'latencia p99'],
      keyPointIndex: 0,
      visualCue: 'module:0',
    },
    {
      id: 'quando-nao-usar',
      chipLabel: 'Quando NÃO Usar',
      term: 'Visão Honesta: Quando Escolher Outra Linguagem',
      badge: 'Arquitetura',
      simpleExplanation:
        'Para protótipos super rápidos de 1 fim de semana ou análise exploratória em notebooks, Python e TypeScript continuam sendo excelentes aliados.',
      metaphor: 'Você não precisa de um guindaste industrial para pendurar um quadro leve na parede.',
      advancedNote:
        'Combine o melhor dos dois mundos: prototipagem/UI em Python/TS com núcleos críticos em Rust quando CPU, RAM ou p99 exigirem.',
      keywords: ['prototipos', 'python e javascript', 'python ou typescript', 'analise exploratoria', 'maturidade', 'equilibrio'],
      keyPointIndex: 1,
      visualCue: 'module:1',
    },
    {
      id: 'abrir-rustlab-cta',
      chipLabel: 'Abrir RustLab',
      term: 'Hora de Explorar o RustLab!',
      badge: 'Vamos Praticar',
      simpleExplanation:
        'Clique em "Abrir RustLab Completo" para ver a galeria de apps reais, comparar códigos, assistir à corrida de velocidade, jogar e rodar `rustc` de verdade.',
      metaphor: 'A melhor forma de dominar o Borrow Checker é colocar a mão no código!',
      advancedNote:
        'No portal completo você conta com Glossário A–Z, modo Simples/Avançado, benchmarks ao vivo e Playground sincronizado.',
      keywords: ['abrir sistema', 'rustlab completo', 'muito obrigado', 'pela atencao', 'executar codigo rust', 'galeria de apps'],
      keyPointIndex: 2,
      codeLines: [2, 3, 4],
      highlightAnalogy: true,
      visualCue: 'module:3',
    },
  ],
};

export const GLOBAL_RUST_CUES: NarrationCue[] = Object.values(SLIDE_NARRATION_CUES).flat();
