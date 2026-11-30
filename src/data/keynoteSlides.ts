export type KeynoteVisualType =
  | 'opening-dilemma'
  | 'history-adoption'
  | 'real-apps'
  | 'code-speed'
  | 'stack-heap'
  | 'ownership-move'
  | 'borrowing-rules'
  | 'option-result'
  | 'concurrency-llvm'
  | 'ecosystem-launch';

export interface KeynoteSlide {
  id: string;
  number: string;
  chapter: string;
  title: string;
  subtitle: string;
  visualType: KeynoteVisualType;
  keyPoints: {
    label: string;
    detail: string;
    advancedDetail?: string;
  }[];
  analogyTitle: string;
  analogyText: string;
  advancedSummary: string;
  codeTitle: string;
  code: string;
  narrationScript: string;
  advancedNarrationScript?: string;
  presenterNote: string;
}

export const KEYNOTE_SLIDES: KeynoteSlide[] = [
  {
    id: 'abertura',
    number: '01',
    chapter: 'Abertura da Apresentação',
    title: 'Por que Rust está reescrevendo a computação moderna?',
    subtitle:
      'Velocidade de C e C++ somada à segurança de memória garantida antes mesmo do programa executar.',
    visualType: 'opening-dilemma',
    keyPoints: [
      {
        label: 'O dilema clássico',
        detail:
          'Historicamente, você escolhia entre velocidade extrema (C/C++, sujeito a falhas críticas de memória) ou segurança com Garbage Collector (Java, Python, Go, com pausas e mais RAM).',
        advancedDetail:
          'Trade-off histórico entre controle manual de memória (UB, Use-After-Free, Buffer Overflow) vs runtimes gerenciados com tracing GC (headroom de RAM 2×–4× e spikes p99).',
      },
      {
        label: 'A virada de chave do Rust',
        detail:
          'Rust prova a segurança da memória em tempo de compilação através do Borrow Checker — gerando binários nativos ultrarrápidos sem precisar de Garbage Collector.',
        advancedDetail:
          'Sistema de tipos afim analisado no MIR (NLL) + geração de código nativo via LLVM com metadados `noalias` e RAII determinístico (`Drop`).',
      },
      {
        label: 'Aprovada pela indústria',
        detail:
          'Eleita a linguagem mais admirada pelos desenvolvedores há anos consecutivos e adotada em sistemas operacionais, nuvem, bancos e apps que usamos todo dia.',
        advancedDetail:
          'Adoção oficial no Kernel Linux, subsistemas do Windows/Android, AWS Firecracker, Cloudflare Pingora, Discord e toolchains modernos (Ruff, SWC, Turbopack).',
      },
    ],
    analogyTitle: 'Analogia para todos',
    analogyText:
      'Imagine um engenheiro estrutural revisando a planta de uma ponte antes de construir: dá um pouco mais de rigor no projeto, mas garante que ela não desabe quando os carros passarem.',
    advancedSummary:
      'Rust move verificações de segurança de memória e concorrência do runtime para o compilador, entregando performance nativa sem GC.',
    codeTitle: 'Olá, turma — binário nativo e seguro',
    code: `fn main() {
    let linguagem = "Rust";
    let pilares = ["Performance", "Segurança", "Controle"];
    println!("Bem-vindos à apresentação de {}!", linguagem);
    println!("Pilares: {:?}", pilares);
}`,
    narrationScript:
      'Olá professor e turma! Sejam muito bem-vindos à nossa apresentação sobre Rust. Durante décadas, a programação viveu um grande dilema: linguagens como C e C++ entregavam velocidade máxima, mas deixavam brechas graves de memória; já linguagens com Garbage Collector traziam segurança, mas custavam mais memória RAM e travadinhas inesperadas. Rust nasceu para quebrar essa escolha impossível, entregando performance nativa de baixo nível com segurança verificada ainda na compilação.',
    advancedNarrationScript:
      'Olá a todos! Bem-vindos ao mergulho técnico em Rust. Historicamente, engenharia de sistemas exigia escolher entre performance bare-metal em C e C++ com risco de Undefined Behavior, ou segurança gerenciada via Garbage Collector pagando latência p99 e overhead de RAM. Rust elimina esse trade-off com Ownership, Borrow Checker no MIR e otimização AOT via LLVM — sem Garbage Collector.',
    presenterNote:
      'Dê boas-vindas ao professor e à turma. Alterne entre Modo Simples e Avançado no topo para ver a profundidade se adaptar!',
  },
  {
    id: 'historia',
    number: '02',
    chapter: 'Origem & Adoção Global',
    title: 'De projeto pessoal na Mozilla ao Kernel do Linux',
    subtitle:
      'Como uma ideia nascida em 2006 virou padrão para infraestrutura crítica em Big Techs.',
    visualType: 'history-adoption',
    keyPoints: [
      {
        label: '2006–2015: Nascimento e 1.0',
        detail:
          'Criada por Graydon Hoare e patrocinada pela Mozilla para tornar o motor web Servo/Firefox mais rápido e livre de vulnerabilidades de memória.',
        advancedDetail:
          'Desenvolvida para viabilizar paralelismo seguro no motor CSS Stylo/Servo; estabilidade garantida desde Rust 1.0 (2015) com sistema de Edições (2018, 2021, 2024).',
      },
      {
        label: '70% das falhas de segurança',
        detail:
          'Estudos da Microsoft e do Google mostraram que cerca de 70% das vulnerabilidades críticas em grandes programas C/C++ vinham de erros de memória — exatamente o que Rust bloqueia.',
        advancedDetail:
          'Relatórios MSRC (Microsoft) e Chromium/Android (Google) confirmam ~70% de CVEs graves ligadas a memory safety; no Android, o uso de Rust derrubou essa fatia de 76% para <25%.',
      },
      {
        label: 'Presente no mundo real',
        detail:
          'Hoje Rust está no Kernel Linux, no Windows, no Android, nos servidores da AWS, Discord, Cloudflare, Dropbox e em ferramentas modernas de IA e Web.',
        advancedDetail:
          'Segunda linguagem oficial no Kernel Linux desde a 6.1, com Cargo + Crates.io unificando build, testes, lint (`clippy`) e formatação (`rustfmt`).',
      },
    ],
    analogyTitle: 'Por que empresas gigantes migram?',
    analogyText:
      'Em vez de contratar exércitos para caçar vazamentos e falhas de segurança depois que o app já está no ar, Rust fecha 7 em cada 10 portas de ataque antes mesmo de lançar.',
    advancedSummary:
      'Estabilidade semântica desde 2015 + toolchain unificada (Cargo) + queda comprovada em CVEs de memória explicam a adoção no Kernel e na nuvem.',
    codeTitle: 'Cargo: gerenciador unificado de projetos',
    code: `# Com um único ecossistema integrado:
cargo new meu_projeto   # cria o projeto
cargo test              # executa testes unitários
cargo build --release   # gera binário otimizado via LLVM`,
    narrationScript:
      'Rust começou em 2006 como um projeto pessoal de Graydon Hoare e ganhou força dentro da Mozilla até chegar à versão 1.0 em 2015. Por que empresas como Google, Microsoft, Amazon e até o próprio Kernel do Linux adotaram Rust? Porque cerca de setenta por cento das vulnerabilidades graves de sistemas vêm de erros de gerenciamento de memória. Rust resolve isso na raiz e ainda oferece o Cargo, uma das melhores ferramentas de build e pacotes do mercado.',
    advancedNarrationScript:
      'De um experimento de Graydon Hoare em 2006 ao motor Servo da Mozilla e à versão 1.0 em 2015, Rust conquistou a engenharia de sistemas por atacar dados concretos: relatórios da Microsoft e do Google provam que cerca de setenta por cento das CVEs críticas em C e C++ vêm de erros de memória. Hoje Rust é oficial no Kernel Linux e traz Cargo, Clippy e Rustfmt integrados de fábrica.',
    presenterNote:
      'Clique nos marcos da linha do tempo ao lado para mostrar a evolução de 2006 até o Kernel Linux.',
  },
  {
    id: 'apps-famosos',
    number: '03',
    chapter: 'Rust no Mundo Real',
    title: 'Apps famosos que você usa todo dia — movidos a Rust',
    subtitle:
      'De chats de voz e sites globais ao seu celular Android e à nuvem: veja resultados reais em produção.',
    visualType: 'real-apps',
    keyPoints: [
      {
        label: 'Discord & Cloudflare (Velocidade e Escala)',
        detail:
          'O Discord migrou um serviço de Go para Rust e zerou travadinhas periódicas de GC; a Cloudflare substituiu o NGINX pelo Pingora em Rust gastando ~70% menos CPU e ~67% menos RAM.',
        advancedDetail:
          'Discord eliminou mark-sweep spikes sobre caches LRU gigantes em RAM; Cloudflare Pingora (Tokio async multi-thread) economizou ~70% CPU e ~67% RAM sobre NGINX (C).',
      },
      {
        label: 'Android, Windows & AWS Firecracker',
        detail:
          'No Android, falhas de memória caíram de 76% para menos de 25% com Rust. Já o AWS Firecracker liga mini-servidores na nuvem em ~125ms usando menos de 5 MB de RAM.',
        advancedDetail:
          'Google reduziu drasticamente CVEs em Bluetooth/Keystore/UWB; AWS Firecracker (VMM em Rust sobre KVM) sustenta Lambda/Fargate com boot de ~125ms e <5 MiB overhead.',
      },
      {
        label: 'Figma, Firefox, Tauri & Dev Tools (Ruff/uv)',
        detail:
          'Figma usa Rust para edição multiplayer em tempo real, apps desktop Tauri pesam ~6 MB (vs ~140 MB do Electron) e ferramentas como Ruff e uv rodam 10× a 100× mais rápido.',
        advancedDetail:
          'Estratégia híbrida dominante: UI/produto em TS ou Python com hot paths em Rust (PyO3, NAPI-RS, WebAssembly e WebView nativa no Tauri).',
      },
    ],
    analogyTitle: 'Você já sente Rust todo dia!',
    analogyText:
      'Mesmo para quem nunca escreveu uma linha de código, Rust é o motivo pelo qual seu chat não engasga, sites aguentam picos de acesso e celulares ficam mais protegidos.',
    advancedSummary:
      'Casos públicos de Discord, Cloudflare, Google Android, AWS Firecracker, Figma e Astral comprovam ganhos simultâneos em CPU, RAM, latência p99 e segurança.',
    codeTitle: 'Resumo dos ganhos públicos em produção',
    code: `// Casos reais documentados em engenharia:
// Discord     -> Go -> Rust: zero spikes de GC (~2 min)
// Cloudflare  -> NGINX -> Pingora (Rust): -70% CPU, -67% RAM
// Android     -> C/C++ -> Rust: bugs memória 76% -> <25%
// AWS Lambda  -> Firecracker (Rust): boot ~125ms, <5 MiB RAM
// Tauri Apps  -> Electron (~140 MB) -> Tauri (~6 MB)`,
    narrationScript:
      'Talvez você pense que Rust é algo distante, mas você usa Rust todos os dias sem perceber! No Discord, migrar um serviço crítico de Go para Rust eliminou aquelas travadinhas periódicas de latência. Na Cloudflare, o proxy Pingora em Rust reduziu cerca de setenta por cento do uso de CPU e sessenta e sete por cento da memória RAM. No Android, as falhas de segurança de memória despencaram de setenta e seis para menos de vinte e cinco por cento. E na nuvem da Amazon AWS, o Firecracker em Rust liga micro-servidores em cento e vinte e cinco milissegundos!',
    advancedNarrationScript:
      'Em produção global, os números falam por si: o Discord eliminou pausas periódicas do coletor de lixo de Go sobre grandes caches em RAM; a Cloudflare substituiu o NGINX pelo Pingora em Tokio async cortando cerca de setenta por cento de CPU e sessenta e sete por cento de RAM; o Android derrubou vulnerabilidades de memória de setenta e seis para menos de vinte e cinco por cento; e o AWS Firecracker inicia microVMs isoladas em cento e vinte e cinco milissegundos com menos de cinco megabytes de overhead.',
    presenterNote:
      'Clique nas abas dos aplicativos ao lado (Discord, Cloudflare, Android, AWS, Figma, Tauri) para mostrar as imagens e ganhos reais.',
  },
  {
    id: 'codigo-velocidade',
    number: '04',
    chapter: 'Comparativo de Código & Velocidade',
    title: 'Rust vs Python, JavaScript, C++ e Java na prática',
    subtitle:
      'Compare o mesmo problema em diferentes linguagens e veja a diferença real de velocidade e RAM.',
    visualType: 'code-speed',
    keyPoints: [
      {
        label: 'Velocidade: até 40× mais rápido que Python',
        detail:
          'Por compilar direto para código de máquina via LLVM, Rust empata com C++ (~1.0×), é ~2.5×–3× mais rápido que Go/Java, ~6× mais rápido que Node.js e ~40× mais rápido que Python puro.',
        advancedDetail:
          'Compilação AOT + monomorfização + auto-vetorização SIMD no LLVM eliminam dispatch de bytecode (CPython), boxing de objetos e warm-up de JIT.',
      },
      {
        label: 'Memória RAM: até 20× menos consumo',
        detail:
          'Uma API web em Rust roda confortavelmente em ~15 MB de RAM, enquanto serviços equivalentes em Node.js ou Python usam ~120–140 MB e em Java (JVM) costumam passar de 300 MB.',
        advancedDetail:
          'Sem VM embarcada, sem object headers inflados e sem o headroom extra exigido por coletores de lixo geracionais para evitar thrashing de GC.',
      },
      {
        label: 'Código legível que trava bugs antes de rodar',
        detail:
          'Diferente da fama de ser "impossível", Rust moderno usa iteradores limpos como Python/JS — mas impede `null` surpresa, Use-After-Free e Data Races antes do programa executar.',
        advancedDetail:
          'Expressividade funcional (`.iter().filter().map().sum()`) fundida em um único loop nativo com 0 alocações extras na Heap, ao contrário de `.filter().map()` em JS.',
      },
    ],
    analogyTitle: 'Por que Python e JS são mais lentos?',
    analogyText:
      'Python traduz cada linha na hora como um intérprete ao vivo — super prático para protótipos. Rust traduz e otimiza o livro inteiro antes da palestra: na hora H, ninguém segura!',
    advancedSummary:
      'No portal RustLab logo após os slides, você poderá comparar 6 cenários completos linha a linha contra Python, JS, C++, Java e Go e disparar a corrida ao vivo.',
    codeTitle: 'Python/JS (aloca extras / null) vs Rust (zero-cost)',
    code: `// Rust: legível como Python/JS, velocidade de C++ (0 alocações!)
fn soma_pares_dobrados(nums: &[i64]) -> i64 {
    nums.iter()
        .filter(|&&n| n % 2 == 0)
        .map(|&n| n * 2)
        .sum() // 1 único loop nativo otimizado pelo LLVM!
}`,
    narrationScript:
      'Mas na prática, qual é a diferença de código e de velocidade entre Rust e linguagens famosas como Python, JavaScript, Java, Go e C++? Em processamento pesado, Rust empata com C++, chega a ser cerca de seis vezes mais rápido que Node.js e até quarenta vezes mais rápido que Python puro. Na memória RAM, um servidor em Rust usa cerca de quinze megabytes, contra mais de trezentos megabytes em uma máquina virtual Java típica. E o melhor: o código continua super limpo, com iteradores modernos que não criam listas extras na memória.',
    advancedNarrationScript:
      'Comparando linguagens lado a lado, Rust entrega throughput CPU-bound equivalente a C++ com uma fração da memória RAM de runtimes gerenciados: cerca de quinze megabytes em uma API Axum contra cento e vinte em Node e mais de trezentos na JVM. Além disso, encadeamentos como filter, map e sum são fundidos em um único loop vetorizado pelo LLVM com zero alocações intermediárias, enquanto o sistema de tipos bloqueia null e data races antes de rodar.',
    presenterNote:
      'Alterne entre "Corrida & RAM" e "Diff de Código" no painel ao lado para demonstrar o contraste imediato!',
  },
  {
    id: 'stack-heap',
    number: '05',
    chapter: 'Arquitetura de Memória',
    title: 'Stack vs Heap: Onde seus dados realmente vivem',
    subtitle:
      'Para dominar Rust, basta visualizar a diferença entre dados de tamanho fixo e dados dinâmicos.',
    visualType: 'stack-heap',
    keyPoints: [
      {
        label: 'Stack (Pilha — ultrarrápida)',
        detail:
          'Organizada em LIFO (último a entrar, primeiro a sair). Guarda números (i32, f64), booleanos e pequenos cabeçalhos com tamanho conhecido na compilação.',
        advancedDetail:
          'Alocação O(1) apenas deslocando o stack pointer, com excelente localidade em cache L1/L2 e liberação automática no retorno da função.',
      },
      {
        label: 'Heap (Monte — flexível)',
        detail:
          'Usada para textos que crescem (String) e listas dinâmicas (Vec). O sistema reserva um bloco sob medida e devolve um endereço de memória (ponteiro).',
        advancedDetail:
          'Gerenciada pelo alocador do sistema (ou jemalloc/mimalloc). Exige indireção por ponteiro e realocação quando `len` ultrapassa `capacity`.',
      },
      {
        label: 'Ponteiro Inteligente na Stack',
        detail:
          'Uma String guarda na Stack apenas 3 informações fixas: ptr (endereço na Heap), len (tamanho usado) e capacity (espaço reservado).',
        advancedDetail:
          'Layout de `String` em 64-bit: exatamente 24 bytes na Stack (`ptr: *mut u8`, `len: usize`, `cap: usize`) garantindo UTF-8 válido no buffer da Heap.',
      },
    ],
    analogyTitle: 'Analogia do restaurante',
    analogyText:
      'A Stack é uma pilha de pratos: pegar e devolver do topo é instantâneo. A Heap é pedir uma mesa para um grupo: o garçom procura um espaço compatível e anota o número da mesa para você.',
    advancedSummary:
      'Entender que `String` e `Vec<T>` são cabeçalhos de 24 bytes na Stack apontando para buffers na Heap torna as regras de Move e Borrowing imediatas.',
    codeTitle: 'Stack e Heap trabalhando juntos',
    code: `fn main() {
    let nota: i32 = 10;                 // 100% na Stack (4 bytes)
    let mut curso = String::from("Rust"); // ptr+len+cap na Stack; texto na Heap
    curso.push_str(" na Prática");        // cresce dinamicamente na Heap
    println!("{} — nota {}", curso, nota);
}`,
    narrationScript:
      'Antes de falar de Ownership, precisamos visualizar como a memória do computador funciona. Na Stack, que é uma pilha super rápida, ficam dados de tamanho fixo como números inteiros e booleanos. Já na Heap ficam dados que podem crescer durante a execução, como uma String ou um vetor. Em Rust, uma String mantém um pequeno cabeçalho na Stack com ponteiro, tamanho e capacidade, apontando para os caracteres guardados lá na Heap.',
    advancedNarrationScript:
      'A base do modelo de memória de Rust está na distinção entre Stack e Heap. Tipos `Copy` de tamanho conhecido em compilação vivem diretamente na Stack com custo O(1). Tipos dinâmicos como `String` e `Vec` mantêm um cabeçalho de vinte e quatro bytes na Stack — ponteiro, tamanho e capacidade — referenciando um buffer contíguo na Heap que realoca quando a capacidade estoura.',
    presenterNote:
      'Use o botão "Executar push_str()" na animação ao lado para mostrar a Heap realocando ao vivo.',
  },
  {
    id: 'ownership',
    number: '06',
    chapter: 'O Superpoder do Rust',
    title: 'Ownership: Um único dono por valor na memória',
    subtitle:
      'Três regras simples que eliminam vazamentos, Double Free e Garbage Collector.',
    visualType: 'ownership-move',
    keyPoints: [
      {
        label: 'Regra 1: Todo valor tem um dono',
        detail:
          'Cada alocação na memória pertence a exatamente uma variável responsável por ela.',
        advancedDetail:
          'Invariante verificado estaticamente: toda alocação na Heap possui um único proprietário responsável por chamar `Drop`.',
      },
      {
        label: 'Regra 2: Só existe UM dono por vez (Move)',
        detail:
          'Ao fazer `let b = a;` com uma String, a posse é transferida (Move) para `b`. A variável `a` é desativada na hora pelo compilador.',
        advancedDetail:
          'Semântica Move copia apenas os 24 bytes do cabeçalho na Stack e marca `a` como não-inicializada no MIR — zero cópia profunda acidental e erro `E0382` se reusar `a`.',
      },
      {
        label: 'Regra 3: Saiu do escopo, liberou (Drop)',
        detail:
          'Assim que a variável dona chega ao fechamento `}` do bloco, Rust insere automaticamente o `drop()`, limpando a Heap de forma determinística.',
        advancedDetail:
          'RAII completo: o compilador injeta `Drop::drop` em ordem LIFO para memória, file descriptors, sockets e `MutexGuard`, prevenindo leaks e Double Free.',
      },
    ],
    analogyTitle: 'Por que o Move salva o programa?',
    analogyText:
      'Se duas variáveis achassem que são donas do mesmo texto na Heap, ambas tentariam apagar o mesmo endereço no fim da função — causando o temido erro de Double Free.',
    advancedSummary:
      'Ownership substitui tanto `free()` manual quanto Garbage Collection por uma prova estática de posse única com custo zero em runtime.',
    codeTitle: 'Semântica Move na prática',
    code: `fn main() {
    let a = String::from("Seminário Rust");
    let b = a; // Move! Agora 'b' é o único dono

    // println!("{}", a); // <- Erro de compilação E0382!
    println!("Dono ativo: {}", b);
} // fim do escopo -> drop(b) libera a Heap automaticamente`,
    narrationScript:
      'Aqui está o coração de Rust: o sistema de Ownership, ou posse. Ele segue três regras muito claras: primeiro, todo valor tem um dono; segundo, só pode existir um único dono por vez; terceiro, quando o dono sai do bloco de código, Rust libera a memória automaticamente com o drop. Quando fazemos let b igual a, com uma String, a posse é movida para b e a deixa de ser válida. Assim, é matematicamente impossível liberar a mesma memória duas vezes.',
    advancedNarrationScript:
      'O sistema de Ownership aplica três regras afins no MIR: posse única por alocação, transferência via Move em tipos não-Copy com invalidação imediata da origem — gerando E0382 se reutilizada — e inserção determinística de Drop no encerramento do escopo. Isso elimina Use-After-Free e Double Free sem nenhum coletor de lixo.',
    presenterNote:
      'Clique nos botões 1, 2 e 3 no painel interativo para a turma ver o token de posse mudar de mão até o Drop!',
  },
  {
    id: 'borrowing',
    number: '07',
    chapter: 'Borrow Checker & Lifetimes',
    title: 'Borrowing: Emprestar dados sem perder a posse',
    subtitle:
      'Use `&T` para ler em conjunto ou `&mut T` para editar com exclusividade total.',
    visualType: 'borrowing-rules',
    keyPoints: [
      {
        label: 'Empréstimo Imutável (`&T`)',
        detail:
          'Permite passar um dado para funções ou variáveis lerem sem transferir a posse. Você pode ter vários leitores simultâneos com 100% de segurança.',
        advancedDetail:
          'Múltiplas referências compartilhadas `&T` garantem imutabilidade estrutural (salvo interior mutability controlada) e permitem leitura paralela livre de aliasing mutável.',
      },
      {
        label: 'Empréstimo Mutável (`&mut T`)',
        detail:
          'Permite modificar o dado original, mas exige exclusividade: apenas UM escritor pode estar ativo por vez.',
        advancedDetail:
          'Exclusividade `&mut T` é comunicada ao LLVM via atributo `noalias`, destravando otimizações de vetorização que ponteiros C++ comuns bloqueiam.',
      },
      {
        label: 'Lifetimes garantem referências válidas',
        detail:
          'O Borrow Checker prova que nenhuma referência vive mais tempo do que o dado original — eliminando ponteiros pendentes (Dangling Pointers).',
        advancedDetail:
          'Non-Lexical Lifetimes (NLL) rastreiam o último uso real de cada empréstimo no grafo de fluxo de controle, barrando `E0502` e ponteiros pendentes.',
      },
    ],
    analogyTitle: 'A regra do quadro branco na sala',
    analogyText:
      'Toda a turma pode ler o quadro branco ao mesmo tempo (`&T`). Mas na hora de apagar e escrever algo novo (`&mut T`), só uma pessoa segura o pincel por vez para ninguém ler metade apagada!',
    advancedSummary:
      'Aliasing XOR Mutability (`N × &T` OU `1 × &mut T`) protege simultaneamente contra invalidação de iteradores, dangling pointers e data races.',
    codeTitle: 'Empréstimo seguro para leitura e escrita',
    code: `fn destacar(texto: &mut String) {
    texto.push_str(" — 100% seguro!");
}

fn main() {
    let mut tema = String::from("Borrow Checker");
    destacar(&mut tema);           // empresta escrita exclusiva
    println!("Tema: {}", &tema);   // empresta leitura; 'tema' continua vivo!
}`,
    narrationScript:
      'Mas e se eu quiser apenas ler ou alterar uma variável em outra função sem abrir mão da posse dela? É aí que entra o Borrowing, o empréstimo de referências. Usando o e comercial, várias partes do código podem ler o mesmo dado juntas. Já com e comercial mut, você empresta permissão de escrita, mas com uma regra de ouro: muitos leitores ao mesmo tempo, OU um único escritor por vez, nunca os dois juntos. É como o quadro branco da sala de aula!',
    advancedNarrationScript:
      'Para evitar transferências de posse desnecessárias, Rust oferece Borrowing governado por Aliasing XOR Mutability: infinitas referências compartilhadas `&T` ou exatamente uma referência exclusiva `&mut T`. Com Non-Lexical Lifetimes, o Borrow Checker prova em compilação ausência de dangling pointers e ainda entrega garantias `noalias` diretamente ao otimizador LLVM.',
    presenterNote:
      'Alterne entre "Leitores (&T)", "Escritor (&mut T)" e "Conflito" no simulador.',
  },
  {
    id: 'option-result',
    number: '08',
    chapter: 'Confiabilidade & Expressividade',
    title: 'Adeus NullPointerException: Option, Result e Match',
    subtitle:
      'Em Rust, ausência de valor e erros são tipos explícitos verificados pelo compilador.',
    visualType: 'option-result',
    keyPoints: [
      {
        label: 'Rust não tem `null` solto',
        detail:
          'Tony Hoare chamou a referência nula de "o erro de um bilhão de dólares". Rust substitui isso pelo enum `Option<T>` com `Some(valor)` ou `None`.',
        advancedDetail:
          'Com niche optimization, `Option<&T>` e `Option<Box<T>>` têm exatamente o mesmo tamanho de um ponteiro nu (8 bytes em 64-bit), com zero custo em memória.',
      },
      {
        label: 'Erros tratados sem exceções ocultas',
        detail:
          'Operações que podem falhar (abrir arquivo, rede, parse) retornam `Result<T, E>` (`Ok` ou `Err`), propagados com elegância usando o operador `?`.',
        advancedDetail:
          '`Result<T, E>` marcado com `#[must_use]` elimina exceções invisíveis e custo de stack unwinding; o operador `?` converte erros via trait `From`.',
      },
      {
        label: 'Pattern Matching exaustivo',
        detail:
          'A expressão `match` obriga você a cobrir todos os cenários possíveis — se esquecer um caso, o compilador avisa imediatamente.',
        advancedDetail:
          'Algebraic Data Types (ADTs) + checagem exaustiva de `match` tornam estados inválidos irrepresentáveis e refatorações seguras.',
      },
    ],
    analogyTitle: 'Por que isso reduz bugs em produção?',
    analogyText:
      'Em vez de descobrir uma tela branca quando um dado vem vazio no computador do usuário, o compilador pede que você decida o plano B antes mesmo de publicar.',
    advancedSummary:
      'Ausência (`Option`) e falha (`Result`) explícitas na assinatura da função eliminam NPEs e exceções não documentadas.',
    codeTitle: 'Tratamento explícito com Option e match',
    code: `fn buscar_nota(aluno: &str) -> Option<u8> {
    match aluno {
        "Turma Rust" => Some(10),
        _ => None,
    }
}

fn main() {
    match buscar_nota("Turma Rust") {
        Some(n) => println!("Nota máxima: {}!", n),
        None => println!("Aluno ainda sem avaliação."),
    }
}`,
    narrationScript:
      'Quem já programou em Java, JavaScript ou C sabe a dor de cabeça de um NullPointerException quebrando tudo de surpresa. Rust simplesmente não tem null solto na linguagem. Se um valor pode não existir, usamos Option, com Some ou None. Se uma operação pode dar erro, usamos Result, com Ok ou Err. E com o comando match, o compilador só deixa o código passar se todos os casos estiverem tratados.',
    advancedNarrationScript:
      'Rust elimina o erro de um bilhão de dólares removendo referências nulas implícitas. Ausência é modelada por `Option<T>` com otimização de nicho de custo zero em ponteiros, e falhas recuperáveis por `Result<T, E>` com propagação via operador interrogação. O pattern matching exaustivo no `match` garante que nenhuma variante passe despercebida durante refatorações.',
    presenterNote:
      'Clique nos cenários "Some(10)", "None" e "Err" no painel interativo para ver o match em ação.',
  },
  {
    id: 'concorrencia',
    number: '09',
    chapter: 'Performance & Multi-Core',
    title: 'Abstrações Zero-Cost e Concorrência sem Medo',
    subtitle:
      'Código elegante de alto nível compilado para instruções nativas com threads protegidas.',
    visualType: 'concurrency-llvm',
    keyPoints: [
      {
        label: 'Zero-Cost Abstractions',
        detail:
          'Iteradores funcionais (`.iter().filter().map().sum()`) são otimizados pelo LLVM para rodar tão rápido quanto loops manuais em Assembly.',
        advancedDetail:
          'Monomorfização de generics e fusão de iteradores eliminam despacho dinâmico e alocações intermediárias na Heap.',
      },
      {
        label: 'Fearless Concurrency',
        detail:
          'As mesmas regras de Ownership impedem duas threads de modificarem a mesma memória sem sincronização (Data Races não compilam!).',
        advancedDetail:
          'Diferente de C++, Java e Go — onde data races compilam silenciosamente — Rust bloqueia compartilhamento mutável não sincronizado na compilação.',
      },
      {
        label: 'Traits `Send` e `Sync` + `Arc<Mutex<T>>`',
        detail:
          'O sistema de tipos sabe exatamente o que pode cruzar threads com segurança — permitindo explorar todos os núcleos da CPU com tranquilidade.',
        advancedDetail:
          '`Mutex<T>` encapsula o dado protegido (impossível acessá-lo sem adquirir o lock) e `Arc<T>` garante contagem atômica segura entre threads.',
      },
    ],
    analogyTitle: 'O compilador como copiloto multi-core',
    analogyText:
      'Em muitas linguagens, bugs de concorrência só aparecem uma vez por mês em produção. Em Rust, o compilador detecta a condição de corrida na sua mesa, em milissegundos.',
    advancedSummary:
      'Traits marcadores `Send`/`Sync` + `Rayon` (CPU-bound) e `Tokio` (async I/O) exploram hardware multi-core moderno sem Undefined Behavior.',
    codeTitle: '4 threads somando com segurança via Arc + Mutex',
    code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..4 {
        let t = Arc::clone(&total);
        handles.push(thread::spawn(move || { *t.lock().unwrap() += 25; }));
    }
    for h in handles { h.join().unwrap(); }
    println!("Soma paralela segura: {}", *total.lock().unwrap());
}`,
    narrationScript:
      'Além de seguro, Rust é extremamente rápido. Suas abstrações de custo zero permitem escrever código moderno com iteradores e generics que o LLVM transforma em código de máquina super enxuto. E na programação paralela, Rust brilha ainda mais com a chamada concorrência sem medo: usando Arc e Mutex junto às garantias de Ownership, condições de corrida entre threads são bloqueadas já na compilação.',
    advancedNarrationScript:
      'Na programação paralela, Rust transforma bugs intermitentes de produção em erros de compilação. Os marker traits Send e Sync validam o que pode atravessar fronteiras de thread, enquanto Arc combinado com Mutex acopla o dado diretamente ao lock — eliminando data races sem abrir mão de zero-cost abstractions e paralelismo real via Rayon ou Tokio.',
    presenterNote:
      'Dispare a simulação paralela ao lado para mostrar as 4 threads sincronizando sem colisões.',
  },
  {
    id: 'encerramento',
    number: '10',
    chapter: 'Ecossistema, Decisão & Hora da Prática',
    title: 'Onde Rust brilha (e quando NÃO usar) — vamos abrir o RustLab!',
    subtitle:
      'Visão madura de engenharia e acesso ao portal completo: Apps Reais, Diff de Código, Corrida, Jogos e Compilador.',
    visualType: 'ecosystem-launch',
    keyPoints: [
      {
        label: 'Onde Rust é imbatível',
        detail:
          'Servidores web ultrarrápidos (Axum/Actix), apps desktop leves (Tauri), nuvem/proxies, Kernel/IoT, WebAssembly e aceleração de ferramentas Python e JS.',
        advancedDetail:
          'Hot paths de baixa latência p99, `#![no_std]` embarcado, WebAssembly sem runtime GC e extensões nativas PyO3/NAPI-RS.',
      },
      {
        label: 'Quando outra linguagem faz mais sentido',
        detail:
          'Para protótipos rápidos de 1 fim de semana, scripts simples ou notebooks exploratórios de dados, Python e TypeScript continuam sendo excelentes aliados.',
        advancedDetail:
          'Engenharia madura escolhe a ferramenta certa: mantenha prototipagem/notebooks em Python/TS e aplique Rust onde segurança, custo de nuvem ou p99 realmente importam.',
      },
      {
        label: 'Tudo pronto no RustLab!',
        detail:
          'Clique para entrar no portal completo com Galeria de Apps Reais, Comparador de Código, Corrida de Velocidade, Glossário A–Z, Jogos, Memory Visualizer e Playground real.',
        advancedDetail:
          'Inclui execução real em `rustc` (Stable/Beta/Nightly), visualizador Stack/Heap, arena multiplayer WebSocket e modo Professor.',
      },
    ],
    analogyTitle: 'Obrigado, professor e turma!',
    analogyText:
      'A melhor forma de entender Rust — seja você iniciante total ou dev experiente — é ver os exemplos rodando na sua frente. Vamos abrir o RustLab agora!',
    advancedSummary:
      'Use o seletor Simples/Avançado e o Glossário A–Z dentro do portal para adaptar toda a aula ao nível de cada participante.',
    codeTitle: 'Próximo passo: colocar a mão no código!',
    code: `fn main() {
    let turma_pronta = true;
    if turma_pronta {
        println!("Iniciando RustLab completo: apps, diff, velocidade e compilador!");
    }
}`,
    narrationScript:
      'Para fechar com maturidade: Rust hoje brilha em servidores web com Axum, aplicativos desktop leves com Tauri, infraestrutura de nuvem, sistemas operacionais e WebAssembly — enquanto Python e JavaScript continuam ótimos para protótipos rápidos e análise exploratória. Muito obrigado professor e turma pela atenção! Agora clique no botão Abrir Sistema RustLab Completo para explorar a galeria de apps reais, comparar códigos lado a lado, assistir à corrida de velocidade, jogar na arena e executar código Rust de verdade!',
    advancedNarrationScript:
      'Para concluir com equilíbrio de arquitetura: adote Rust onde latência p99, consumo de RAM, segurança de memória e densidade em nuvem são decisivos — e combine-o pragmaticamente com Python ou TypeScript em protótipos rápidos e exploração de dados. Muito obrigado a todos! Clique em Abrir Sistema RustLab Completo para explorar os estudos de caso, comparar códigos, rodar benchmarks reais no compilador e testar a arena ao vivo.',
    presenterNote:
      'Agradeça ao professor e à turma e clique em "Abrir Sistema RustLab Completo" para iniciar a parte interativa!',
  },
];
