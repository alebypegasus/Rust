export type ModuleLevel = 'Iniciante' | 'Intermediário' | 'Avançado' | 'Especialista';

export interface LearningModule {
  id: string;
  number: string;
  title: string;
  level: ModuleLevel;
  summary: string;
  explanation: string;
  objectives: string[];
  codeTitle: string;
  code: string;
  diagramNote: string;
  comparisonLeft: { label: string; points: string[] };
  comparisonRight: { label: string; points: string[] };
  exercise: string;
  classQuestion: string;
  trivia: string;
  officialUrl: string;
  officialLabel: string;
}

export interface UniverseConcept {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  details: string[];
  codeSnippet: string;
  diagramNodes: string[];
}

export const RUST_TIMELINE = [
  {
    year: '2006',
    title: 'Projeto pessoal de Graydon Hoare',
    description:
      'Iniciado como um projeto paralelo motivado pela busca de segurança de memória sem depender de garbage collector.',
  },
  {
    year: '2009–2012',
    title: 'Patrocínio da Mozilla e evolução do compilador',
    description:
      'Mozilla adota a linguagem para construir o motor Servo, consolidando o modelo de ownership e borrowing estático.',
  },
  {
    year: '2015',
    title: 'Lançamento do Rust 1.0',
    description:
      'Estabilidade garantida e promessa de compatibilidade retroativa, inaugurando ciclos regulares de lançamento a cada 6 semanas.',
  },
  {
    year: '2021–Atual',
    title: 'Rust Foundation e Edições modernas',
    description:
      'Governança independente mantida pela Rust Foundation, com adoção em kernel Linux, sistemas em nuvem, WebAssembly e infraestrutura crítica.',
  },
];

export const UNIVERSE_CONCEPTS: UniverseConcept[] = [
  {
    id: 'what-is-rust',
    title: 'O que é Rust e Filosofia',
    subtitle: 'Engenharia de sistemas com garantias estáticas',
    summary:
      'Rust é uma linguagem multiparadigma compilada para código nativo via LLVM, projetada para oferecer controle de baixo nível com abstrações de custo zero.',
    details: [
      'Zero-Cost Abstractions: o que você não usa, você não paga; o que você usa não poderia ser escrito manualmente de forma mais rápida.',
      'Garantias verificadas em tempo de compilação: elimina classes inteiras de bugs como use-after-free, double free e data races.',
      'Tipagem estática forte com inferência local expressiva e sistema de Traits inspirado em typeclasses.',
    ],
    codeSnippet: `let soma: i32 = (1..=10)
    .filter(|n| n % 2 == 0)
    .sum(); // Compila para um loop otimizado sem alocações extras`,
    diagramNodes: ['Código Fonte', 'AST & HIR', 'Borrow Checker (MIR)', 'LLVM IR', 'Binário Nativo'],
  },
  {
    id: 'memory-ownership',
    title: 'Segurança de Memória e Ownership',
    subtitle: 'Gerenciamento determinístico sem Garbage Collector',
    summary:
      'Em vez de pausas de coleta de lixo ou liberação manual sujeita a falhas, cada valor em Rust possui exatamente um proprietário responsável por sua liberação.',
    details: [
      'Todo valor tem um único dono (owner) em qualquer instante.',
      'Ao atribuir ou passar tipos sem trait Copy, ocorre transferência de propriedade (Move).',
      'Quando o dono sai de escopo, a memória é liberada deterministicamente via trait Drop.',
    ],
    codeSnippet: `let s1 = String::from("engenharia");
let s2 = s1; // Ownership movido para s2; s1 torna-se inválido
println!("{}", s2);`,
    diagramNodes: ['Alocação', 'Proprietário Único', 'Move ou Borrow', 'Drop Determinístico'],
  },
  {
    id: 'borrowing-concurrency',
    title: 'Borrowing e Concorrência Segura',
    subtitle: 'Aliasing XOR Mutabilidade previne Data Races',
    summary:
      'O mesmo conjunto de regras que protege a memória sequencial impede condições de corrida entre threads antes mesmo da execução.',
    details: [
      'Múltiplas referências compartilhadas imutáveis (&T) podem coexistir simultaneamente.',
      'Uma referência mutável (&mut T) exige exclusividade absoluta durante seu tempo de vida.',
      'Traits Send e Sync codificam no sistema de tipos o que pode atravessar ou ser compartilhado entre threads.',
    ],
    codeSnippet: `let dados = std::sync::Arc::new(vec![1, 2, 3]);
let copia_ref = std::sync::Arc::clone(&dados);
std::thread::spawn(move || println!("{:?}", copia_ref));`,
    diagramNodes: ['Múltiplos &T', 'OU', 'Único &mut T', 'Zero Data Races'],
  },
  {
    id: 'ecosystem-apps',
    title: 'Compilação, Ecossistema e Aplicações Reais',
    subtitle: 'Cargo, Crates.io e infraestrutura de missão crítica',
    summary:
      'Rust entrega um ferramental unificado — Cargo, rustfmt, clippy e rustdoc — usado hoje em kernels, bancos de dados, navegadores e serviços distribuídos.',
    details: [
      'Sistemas operacionais e kernels (componentes do kernel Linux e Windows).',
      'Infraestrutura de nuvem, proxies e runtimes (Cloudflare Pingora, Firecracker, Tokio).',
      'Compiladores, ferramentas CLI de alta velocidade e WebAssembly no navegador.',
    ],
    codeSnippet: `// Cargo.toml unifica dependências, testes, benchmarks e documentação
// $ cargo build --release && cargo test`,
    diagramNodes: ['cargo new', 'cargo check', 'cargo test', 'cargo build --release'],
  },
];

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'mod-01',
    number: '01',
    title: 'Introdução ao Rust',
    level: 'Iniciante',
    summary: 'Por que Rust existe, seu modelo de compilação AOT e a estrutura mínima de um programa.',
    explanation:
      'Rust resolve o dilema histórico entre linguagens de alto desempenho com controle manual de memória (C/C++) e linguagens com segurança garantida por runtime (Java, Go, Python). Toda verificação de memória e concorrência ocorre estaticamente no compilador rustc, gerando executáveis nativos sem garbage collector.',
    objectives: [
      'Compreender a proposta de segurança sem perda de performance.',
      'Identificar a função main como ponto de entrada e o uso de macros como println!.',
      'Diferenciar erros em tempo de compilação de falhas em runtime.',
    ],
    codeTitle: 'Primeiro programa em Rust',
    code: `fn main() {
    let linguagem = "Rust";
    let ano_estabilizacao = 2015;
    println!("Bem-vindo ao {} (v1.0 em {})!", linguagem, ano_estabilizacao);
}`,
    diagramNote: 'Código .rs -> rustc (front-end + borrow checker) -> LLVM -> Binário executável nativo.',
    comparisonLeft: {
      label: 'Linguagens com GC',
      points: ['Coleta de lixo em runtime', 'Pausas imprevisíveis possíveis', 'Maior consumo base de RAM'],
    },
    comparisonRight: {
      label: 'Rust (RAII / Ownership)',
      points: ['Liberação decidida em compilação', 'Latência previsível', 'Binários enxutos e nativos'],
    },
    exercise: 'Modifique o programa para imprimir também a edição da linguagem que você está utilizando.',
    classQuestion: 'Por que detectar erros de memória na compilação reduz o custo de manutenção em produção?',
    trivia: 'O nome "Rust" faz referência tanto à robustez funcional quanto aos fungos rust (ferrugem), conhecidos por serem resilientes.',
    officialUrl: 'https://doc.rust-lang.org/book/ch01-00-getting-started.html',
    officialLabel: 'The Rust Book — Cap. 1',
  },
  {
    id: 'mod-02',
    number: '02',
    title: 'Instalação e ambiente',
    level: 'Iniciante',
    summary: 'Gerenciamento de toolchains com rustup e fluxo de trabalho integrado com Cargo.',
    explanation:
      'O instalador oficial rustup gerencia múltiplas versões do compilador (stable, beta, nightly) e alvos de compilação cruzada. Já o Cargo atua como gerenciador de pacotes, executor de testes, gerador de documentação e sistema de build.',
    objectives: [
      'Conhecer os papéis de rustup, rustc e cargo.',
      'Entender a função do arquivo Cargo.toml e da pasta src/.',
      'Usar cargo check para feedback rápido antes de compilar binários completos.',
    ],
    codeTitle: 'Estrutura canônica de um módulo Cargo',
    code: `// Em projetos locais:
// $ cargo new meu_projeto
// $ cargo check   -> valida tipos e borrow checker rapidamente
// $ cargo run     -> compila e executa em perfil debug
fn main() {
    println!("Cargo unifica build, testes e dependências.");
}`,
    diagramNote: 'rustup seleciona a toolchain -> cargo orquestra dependências -> rustc compila cada crate.',
    comparisonLeft: {
      label: 'cargo check',
      points: ['Não gera código de máquina', 'Ideal durante edição contínua', 'Verifica tipos e lifetimes'],
    },
    comparisonRight: {
      label: 'cargo build --release',
      points: ['Ativa otimizações LLVM (-O3)', 'Compilação mais lenta', 'Máxima velocidade de execução'],
    },
    exercise: 'Descreva a diferença prática entre usar cargo check e cargo build --release durante uma aula.',
    classQuestion: 'Qual problema o arquivo Cargo.lock resolve ao trabalhar em equipe?',
    trivia: 'Desde o Rust 1.0, o compilador mantém compatibilidade retroativa garantida através do sistema de Edições (2015, 2018, 2021, 2024).',
    officialUrl: 'https://doc.rust-lang.org/cargo/getting-started/installation.html',
    officialLabel: 'The Cargo Book',
  },
  {
    id: 'mod-03',
    number: '03',
    title: 'Sintaxe e fundamentos',
    level: 'Iniciante',
    summary: 'Expressões vs instruções (statements), blocos com valor de retorno e sombreamento (shadowing).',
    explanation:
      'Rust é uma linguagem orientada a expressões. Blocos delimitados por chaves { ... } avaliam para o valor da última expressão caso ela não termine com ponto e vírgula (;). Isso torna o código conciso e reduz mutabilidade desnecessária.',
    objectives: [
      'Distinguir expressões (produzem valor) de instruções (terminam com ;).',
      'Aplicar blocos como expressões de inicialização.',
      'Entender shadowing para transformar tipos com segurança.',
    ],
    codeTitle: 'Blocos como expressões e shadowing',
    code: `fn main() {
    let base = "42";
    let base: i32 = base.trim().parse().expect("número válido");

    let resultado = {
        let dobro = base * 2;
        dobro + 10 // sem ponto e vírgula: retorna 94
    };

    println!("Resultado da expressão: {}", resultado);
}`,
    diagramNote: 'Expressão final sem `;` -> valor retornado do bloco -> atribuído a `resultado`.',
    comparisonLeft: {
      label: 'Shadowing (let x = ...)',
      points: ['Cria nova variável no escopo', 'Permite mudar o tipo do valor', 'Mantém imutabilidade final'],
    },
    comparisonRight: {
      label: 'Mutabilidade (let mut x)',
      points: ['Altera o valor na mesma memória', 'Tipo original deve permanecer igual', 'Útil para acumuladores e buffers'],
    },
    exercise: 'Reescreva um bloco de cálculo de média onde a última linha retorna o valor sem usar return.',
    classQuestion: 'O que acontece se você adicionar ponto e vírgula na última linha de um bloco que deveria retornar i32?',
    trivia: 'Quando uma expressão termina com `;`, seu tipo passa a ser o tipo unitário `()`, representado por uma tupla vazia.',
    officialUrl: 'https://doc.rust-lang.org/book/ch03-03-how-functions-work.html',
    officialLabel: 'Rust Book — Expressões',
  },
  {
    id: 'mod-04',
    number: '04',
    title: 'Variáveis e tipos de dados',
    level: 'Iniciante',
    summary: 'Imutabilidade por padrão, tipos escalares, compostos (tuplas e arrays) e anotações explícitas.',
    explanation:
      'Em Rust toda ligação criada com let é imutável por padrão, incentivando design previsível. Os tipos dividem-se em escalares (inteiros i8..i128/u8..u128/isize/usize, floats f32/f64, bool, char Unicode) e compostos (tuplas heterogêneas e arrays de tamanho fixo).',
    objectives: [
      'Aplicar imutabilidade padrão e mutabilidade explícita com mut.',
      'Escolher tamanhos adequados de inteiros e índices usize.',
      'Desestruturar tuplas e acessar slices de arrays.',
    ],
    codeTitle: 'Escalares, tuplas e arrays tipados',
    code: `fn main() {
    let mut contador: u32 = 0;
    contador += 1;

    let coordenada: (f64, f64, &str) = (-23.55, -46.63, "SP");
    let (lat, lon, cidade) = coordenada;

    let primos: [i32; 4] = [2, 3, 5, 7];
    println!("{} ({}, {}) | contador={} | primeiro primo={}", cidade, lat, lon, contador, primos[0]);
}`,
    diagramNote: 'Stack: [contador: u32] [lat: f64, lon: f64, &str] [primos: 4 x i32 contíguos].',
    comparisonLeft: {
      label: 'Tupla (T1, T2)',
      points: ['Tamanho fixo em compilação', 'Elementos de tipos distintos', 'Acesso por .0, .1 ou desestruturação'],
    },
    comparisonRight: {
      label: 'Array [T; N]',
      points: ['Tamanho fixo em compilação', 'Todos os elementos do mesmo tipo', 'Alocado inline na Stack'],
    },
    exercise: 'Crie uma tupla contendo nome, nota e aprovação, desestruture e imprima em tela.',
    classQuestion: 'Por que `char` em Rust ocupa 4 bytes em vez de 1 byte como em C?',
    trivia: 'Em modo debug, Rust verifica overflow de inteiros e entra em panic; em release, aplica wrap-around em complemento de dois, a menos que use checked_add.',
    officialUrl: 'https://doc.rust-lang.org/book/ch03-02-data-types.html',
    officialLabel: 'Rust Book — Tipos de Dados',
  },
  {
    id: 'mod-05',
    number: '05',
    title: 'Funções e controle de fluxo',
    level: 'Iniciante',
    summary: 'Assinaturas tipadas, if como expressão, loop com retorno, while e iteração segura com for.',
    explanation:
      'Funções em Rust exigem anotação explícita em parâmetros e retorno. Estruturas de controle como `if` e `loop` são expressões que podem produzir valores, enquanto `for` sobre ranges evita erros clássicos de índice fora dos limites.',
    objectives: [
      'Escrever funções puras com tipos explícitos e retorno implícito.',
      'Usar if como expressão de atribuição sem operador ternário.',
      'Retornar valores de um loop com break valor;.',
    ],
    codeTitle: 'Funções e controle de fluxo idiomático',
    code: `fn classificar_nota(nota: f64) -> &'static str {
    if nota >= 7.0 { "Aprovado" } else { "Em recuperação" }
}

fn main() {
    let mut tentativas = 0;
    let valor_encontrado = loop {
        tentativas += 1;
        if tentativas == 3 {
            break tentativas * 10;
        }
    };

    for i in 1..=3 {
        println!("Iteração {} -> {} ({})", i, valor_encontrado, classificar_nota(8.5));
    }
}`,
    diagramNote: 'fn(param: T) -> R | if cond { A } else { B } exige que ambos os ramos retornem o mesmo tipo.',
    comparisonLeft: {
      label: 'while / loop manual',
      points: ['Exige controle explícito de índice', 'Susceptível a off-by-one', 'loop permite break com valor'],
    },
    comparisonRight: {
      label: 'for item in iter',
      points: ['Baseado no trait Iterator', 'Zero risco de acesso fora do índice', 'Otimizado por LLVM sem bounds check'],
    },
    exercise: 'Implemente uma função `fatorial(n: u64) -> u64` usando um laço `for` com intervalo inclusivo `1..=n`.',
    classQuestion: 'Por que Rust não possui o operador ternário `cond ? a : b`?',
    trivia: 'É possível nomear laços com labels como `\'externo: loop` para dar `break \'externo` em laços aninhados.',
    officialUrl: 'https://doc.rust-lang.org/book/ch03-05-control-flow.html',
    officialLabel: 'Rust Book — Controle de Fluxo',
  },
  {
    id: 'mod-06',
    number: '06',
    title: 'Ownership',
    level: 'Iniciante',
    summary: 'O coração de Rust: posse única, Stack vs Heap, Move, Copy e Clone.',
    explanation:
      'Ownership estabelece três invariantes verificadas em compilação: todo valor tem um dono; só há um dono por vez; quando o dono sai de escopo, o valor é descartado. Tipos simples na Stack implementam `Copy`; tipos que gerenciam recursos na Heap sofrem `Move` ao serem reatribuídos.',
    objectives: [
      'Diferenciar dados de tamanho fixo na Stack e dados dinâmicos na Heap.',
      'Prever quando ocorre Move vs Copy.',
      'Compreender o custo explícito de `.clone()`.',
    ],
    codeTitle: 'Move, Copy e Clone na prática',
    code: `fn consumir(texto: String) {
    println!("Consumido: {}", texto);
} // texto sofre drop aqui

fn main() {
    let x = 10;
    let y = x; // i32 implementa Copy: ambos válidos

    let s1 = String::from("Rust");
    let s2 = s1.clone(); // cópia explícita na Heap
    consumir(s1); // s1 foi movido; s2 continua válido!

    println!("x={}, y={}, s2={}", x, y, s2);
}`,
    diagramNote: 's1 (Stack ptr) --clone--> s2 (novo buffer Heap) | s1 --move--> parâmetro texto -> drop().',
    comparisonLeft: {
      label: 'Semântica Move',
      points: ['Copia apenas ponteiro/len/cap', 'Invalida a variável de origem', 'Zero custo de alocação'],
    },
    comparisonRight: {
      label: 'Semântica Clone',
      points: ['Duplica bytes na Heap', 'Mantém origem e destino válidos', 'Custo explícito e visível no código'],
    },
    exercise: 'Remova `.clone()` no exemplo acima e observe a mensagem exata do compilador E0382.',
    classQuestion: 'Por que Rust decidiu tornar a cópia profunda explícita com `.clone()` em vez de implícita como em C++?',
    trivia: 'Em C++, cópias profundas implícitas podem esconder alocações caras em chamadas de função; em Rust, `.clone()` torna o custo visível na leitura.',
    officialUrl: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html',
    officialLabel: 'Rust Book — Ownership',
  },
  {
    id: 'mod-07',
    number: '07',
    title: 'Borrowing e References',
    level: 'Intermediário',
    summary: 'Emprestar dados sem assumir propriedade: referências imutáveis (&T), mutáveis (&mut T) e slices.',
    explanation:
      'Passar propriedade para cada função seria inviável. Borrowing permite criar referências que apontam para um valor sem possuí-lo. A regra fundamental garante que em qualquer ponto do programa você tenha N referências compartilhadas (&T) OU exatamente 1 referência mutável (&mut T).',
    objectives: [
      'Usar &T para leitura sem transferência de posse.',
      'Usar &mut T para modificação segura sem data races.',
      'Trabalhar com string slices (&str) e array slices (&[T]).',
    ],
    codeTitle: 'Empréstimo e slices sem alocações',
    code: `fn adicionar_sufixo(alvo: &mut String) {
    alvo.push_str(" Systems");
}

fn primeira_palavra(s: &str) -> &str {
    match s.find(' ') {
        Some(idx) => &s[..idx],
        None => s,
    }
}

fn main() {
    let mut titulo = String::from("Rust");
    adicionar_sufixo(&mut titulo);
    let palavra = primeira_palavra(&titulo);
    println!("Completo: '{}' | Primeira: '{}'", titulo, palavra);
}`,
    diagramNote: 'titulo (dono) <-- &mut titulo (empréstimo exclusivo temporário) -- depois -- &titulo -> slice &str.',
    comparisonLeft: {
      label: 'Referência Compartilhada (&T)',
      points: ['Múltiplos leitores simultâneos', 'Implementa Copy', 'Impede mutação enquanto ativa'],
    },
    comparisonRight: {
      label: 'Referência Mutável (&mut T)',
      points: ['Exclusiva (única ativa)', 'Não implementa Copy (é movida)', 'Permite alterar o valor original'],
    },
    exercise: 'Crie uma função `normalizar(lista: &mut [i32])` que zere elementos negativos sem retornar um novo Vec.',
    classQuestion: 'Por que receber `&str` nos parâmetros de função é preferível a receber `&String`?',
    trivia: 'Graças à coerção Deref, um `&String` converte-se automaticamente em `&str`, aceitando tanto `String` quanto literais `"texto"`.',
    officialUrl: 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html',
    officialLabel: 'Rust Book — Borrowing',
  },
  {
    id: 'mod-08',
    number: '08',
    title: 'Lifetimes',
    level: 'Intermediário',
    summary: 'Anotações de tempo de vida (\'a), elisão de lifetimes e prevenção de dangling references.',
    explanation:
      'Todo empréstimo possui um lifetime — o escopo em que a referência permanece válida. Na maioria das vezes o compilador infere os lifetimes (regras de elisão), mas quando uma função recebe múltiplas referências e retorna uma referência, anotações como `\'a` conectam a validade da saída à das entradas.',
    objectives: [
      'Entender que \'a descreve relações entre lifetimes, não altera quanto tempo algo vive.',
      'Aplicar anotações em assinaturas de funções e structs que guardam referências.',
      'Reconhecer o lifetime \'static.',
    ],
    codeTitle: 'Anotação de lifetime em função comparadora',
    code: `fn maior<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let frase_longa = String::from("Engenharia de Software");
    let resultado;
    {
        let frase_curta = String::from("Rust");
        resultado = maior(frase_longa.as_str(), frase_curta.as_str());
        println!("Maior dentro do escopo: {}", resultado);
    }
}`,
    diagramNote: "'a representa a interseção (menor duração) entre os lifetimes de x e y.",
    comparisonLeft: {
      label: 'Lifetime Elidido',
      points: ['1 parâmetro de entrada &T -> saída usa mesmo lifetime', 'Métodos com &self -> saída usa lifetime de self'],
    },
    comparisonRight: {
      label: 'Lifetime Explícito <\'a>',
      points: ['Necessário quando há 2+ referências de entrada', 'Obrigatório em structs contendo &T'],
    },
    exercise: 'Tente mover o `println!` de `resultado` para fora do bloco interno e observe o erro E0597.',
    classQuestion: 'Um lifetime `\'a` faz uma variável viver mais tempo na memória?',
    trivia: 'Desde o Rust 2018 (NLL - Non-Lexical Lifetimes), o tempo de vida de uma referência termina em seu último uso real, não necessariamente na chave `}`.',
    officialUrl: 'https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html',
    officialLabel: 'Rust Book — Lifetimes',
  },
  {
    id: 'mod-09',
    number: '09',
    title: 'Structs e Enums',
    level: 'Intermediário',
    summary: 'Modelagem algébrica de dados (ADTs): Product Types (Structs) e Sum Types (Enums com payload).',
    explanation:
      'Structs agrupam campos relacionados junto a blocos `impl` para métodos. Enums em Rust são tipos soma completos (tagged unions): cada variante pode carregar dados distintos, permitindo modelar estados inválidos como irrepresentáveis no sistema de tipos.',
    objectives: [
      'Definir structs com métodos (`&self`, `&mut self`) e funções associadas (`Self::new`).',
      'Modelar máquinas de estado usando enums com variantes tipadas.',
      'Entender a ausência de null graças ao enum `Option<T>`.',
    ],
    codeTitle: 'Modelando domínio com Struct + Enum',
    code: `#[derive(Debug)]
enum EstadoConexao {
    Desconectado,
    Conectado { porta: u16 },
    Erro(String),
}

struct Servidor {
    host: String,
    estado: EstadoConexao,
}

impl Servidor {
    fn novo(host: &str) -> Self {
        Self { host: host.to_string(), estado: EstadoConexao::Desconectado }
    }
    fn conectar(&mut self, porta: u16) {
        self.estado = EstadoConexao::Conectado { porta };
    }
}

fn main() {
    let mut srv = Servidor::novo("127.0.0.1");
    srv.conectar(3000);
    println!("{} -> {:?}", srv.host, srv.estado);
}`,
    diagramNote: 'Struct (E = campo1 AND campo2) vs Enum (E = varianteA OR varianteB OR varianteC).',
    comparisonLeft: {
      label: 'Struct (Produto)',
      points: ['Todos os campos existem juntos', 'Composição explícita sem herança', 'Métodos definidos em blocos impl'],
    },
    comparisonRight: {
      label: 'Enum (Soma)',
      points: ['Apenas uma variante ativa por vez', 'Cada variante pode ter payload próprio', 'Exaustividade checada em compilação'],
    },
    exercise: 'Adicione uma variante `Reconectando { tentativa: u8 }` e crie um método que exiba o estado formatado.',
    classQuestion: 'Como os enums de Rust substituem padrões complexos de herança orientada a objetos?',
    trivia: 'O layout em memória de `Option<&T>` tem o mesmo tamanho de um ponteiro bruto (niche optimization): o valor 0 representa `None`.',
    officialUrl: 'https://doc.rust-lang.org/book/ch06-00-enums.html',
    officialLabel: 'Rust Book — Enums',
  },
  {
    id: 'mod-10',
    number: '10',
    title: 'Pattern Matching',
    level: 'Intermediário',
    summary: 'match exaustivo, if let, while let, guards e desestruturação profunda.',
    explanation:
      'O operador `match` obriga o programador a tratar todas as variantes possíveis de um tipo, eliminando casos esquecidos. Combinado com match guards (`if`), ranges e desestruturação de tuplas/structs, substitui longas cadeias de `if/else` com clareza declarativa.',
    objectives: [
      'Garantir exaustividade com match.',
      'Simplificar casos únicos com if let e let...else.',
      'Usar desestruturação com @ bindings e guards.',
    ],
    codeTitle: 'Match exaustivo com guards e desestruturação',
    code: `enum Pacote {
    Ping(u32),
    Dados { tamanho: usize, prioritario: bool },
}

fn processar(p: Pacote) {
    match p {
        Pacote::Ping(seq) if seq > 0 => println!("Ping #{} válido", seq),
        Pacote::Ping(_) => println!("Ping inicial"),
        Pacote::Dados { tamanho, prioritario: true } => {
            println!("Urgente: {} bytes", tamanho);
        }
        Pacote::Dados { tamanho, .. } => println!("Normal: {} bytes", tamanho),
    }
}

fn main() {
    processar(Pacote::Dados { tamanho: 512, prioritario: true });
}`,
    diagramNote: 'match -> verifica padrões de cima para baixo -> compilador garante 100% de cobertura.',
    comparisonLeft: {
      label: 'match',
      points: ['Exige exaustividade total', 'Retorna valor como expressão', 'Suporta guards e intervalos'],
    },
    comparisonRight: {
      label: 'if let / let else',
      points: ['Foca em uma única variante', 'Reduz boilerplate quando só 1 caso importa', 'let-else faz early return elegante'],
    },
    exercise: 'Use `match` em um `Option<i32>` para dobrar valores positivos, zerar negativos e tratar `None`.',
    classQuestion: 'Por que evitar o curinga `_` indiscriminadamente em `match` sobre enums de negócio?',
    trivia: 'Se você adicionar uma nova variante ao enum no futuro, omitir `_` faz o compilador apontar todos os pontos do sistema que precisam ser atualizados.',
    officialUrl: 'https://doc.rust-lang.org/book/ch18-00-patterns.html',
    officialLabel: 'Rust Book — Patterns',
  },
  {
    id: 'mod-11',
    number: '11',
    title: 'Collections',
    level: 'Intermediário',
    summary: 'Vec<T>, String (UTF-8) e HashMap<K, V> na Heap, além de manipulação de slices.',
    explanation:
      'Diferente de arrays fixos, as coleções da biblioteca padrão armazenam dados na Heap e crescem dinamicamente: `Vec<T>` para listas contíguas, `String` para texto UTF-8 válido e `HashMap<K, V>` para dicionários associativos com Entry API eficiente.',
    objectives: [
      'Gerenciar capacidade e realocações em Vec<T>.',
      'Compreender por que String não permite indexação direta s[0] (UTF-8 variável).',
      'Usar `entry().or_insert()` em HashMap sem múltiplas buscas.',
    ],
    codeTitle: 'Contagem de frequência com HashMap Entry API',
    code: `use std::collections::HashMap;

fn main() {
    let palavras = vec!["rust", "cargo", "rust", "trait", "cargo", "rust"];
    let mut contagem: HashMap<&str, usize> = HashMap::new();

    for p in &palavras {
        *contagem.entry(p).or_insert(0) += 1;
    }

    println!("Frequências: {:?}", contagem);
}`,
    diagramNote: 'HashMap::entry(k) calcula o hash uma única vez e retorna &mut V para leitura ou inserção.',
    comparisonLeft: {
      label: 'Vec<T>',
      points: ['Memória contígua (cache-friendly)', 'Push O(1) amortizado', 'Acesso por índice seguro via .get()'],
    },
    comparisonRight: {
      label: 'HashMap<K, V>',
      points: ['Busca média O(1)', 'Protegido contra HashDoS por padrão (SipHash)', 'Ideal para chaves esparsas'],
    },
    exercise: 'Agrupe notas de alunos por turma usando `HashMap<&str, Vec<f64>>` e `entry(...).or_default()`.',
    classQuestion: 'Por que indexar uma `String` por byte (`s[0]`) é proibido em Rust?',
    trivia: 'Em UTF-8, um caractere Unicode pode ocupar de 1 a 4 bytes; indexar por byte quebraria emojis ou acentos como `"ç"` ao meio.',
    officialUrl: 'https://doc.rust-lang.org/book/ch08-00-common-collections.html',
    officialLabel: 'Rust Book — Collections',
  },
  {
    id: 'mod-12',
    number: '12',
    title: 'Generics e Traits',
    level: 'Intermediário',
    summary: 'Polimorfismo estático via monomorfização, trait bounds e despacho dinâmico (dyn Trait).',
    explanation:
      'Generics permitem escrever algoritmos reutilizáveis sem perder tipagem estática. Traits definem contratos de comportamento compartilhado. Em compilação, Rust aplica monomorfização gerando código especializado por tipo concreto sem custo em runtime.',
    objectives: [
      'Definir e implementar traits personalizados para structs.',
      'Restringir tipos genéricos com `T: Trait` ou cláusulas `where`.',
      'Comparar despacho estático (`impl Trait`) e dinâmico (`&dyn Trait`).',
    ],
    codeTitle: 'Trait polimórfico com implementação genérica',
    code: `trait Resumivel {
    fn resumo(&self) -> String;
}

struct Artigo { titulo: String }

impl Resumivel for Artigo {
    fn resumo(&self) -> String {
        format!("Artigo: {}", self.titulo)
    }
}

fn publicar<T: Resumivel>(item: &T) {
    println!("{}", item.resumo());
}

fn main() {
    let a = Artigo { titulo: String::from("Monomorfização em Rust") };
    publicar(&a);
}`,
    diagramNote: 'Genérico publicar<T> -> Compilador gera publicar_Artigo() especializado (zero vtable).',
    comparisonLeft: {
      label: 'Despacho Estático (impl / <T>)',
      points: ['Inline possível pelo LLVM', 'Zero indireção por ponteiro', 'Aumenta tamanho do binário se houver muitos tipos'],
    },
    comparisonRight: {
      label: 'Despacho Dinâmico (dyn Trait)',
      points: ['Fat pointer (dados + vtable)', 'Permite coleções heterogêneas Vec<Box<dyn T>>', 'Menor tamanho de código gerado'],
    },
    exercise: 'Implemente `Resumivel` para uma segunda struct `Video` e armazene ambos em um `Vec<Box<dyn Resumivel>>`.',
    classQuestion: 'Quando você escolheria `&dyn Trait` em vez de `<T: Trait>` em um sistema real?',
    trivia: 'Traits padrão como `Debug`, `Clone`, `PartialEq` e `Default` podem ser gerados automaticamente com `#[derive(...)]`.',
    officialUrl: 'https://doc.rust-lang.org/book/ch10-00-generics.html',
    officialLabel: 'Rust Book — Generics & Traits',
  },
  {
    id: 'mod-13',
    number: '13',
    title: 'Tratamento de erros',
    level: 'Intermediário',
    summary: 'Erros recuperáveis com Result<T, E>, propagação com `?` e erros irrecuperáveis com panic!.',
    explanation:
      'Rust não usa exceções invisíveis no fluxo de execução. Falhas esperadas são valores retornados explicitamente via `Result<T, E>`, forçando o chamador a tratá-las ou propagá-las com o operador `?`. `panic!` reserva-se a invariantes violadas.',
    objectives: [
      'Usar Result<T, E> e Option<T> com combinadores (map, and_then, unwrap_or).',
      'Propagar erros de forma limpa usando o operador `?`.',
      'Evitar `.unwrap()` em código de produção.',
    ],
    codeTitle: 'Propagação ergonômica com operador ?',
    code: `#[derive(Debug)]
enum ErroDivisao {
    PorZero,
}

fn dividir(a: f64, b: f64) -> Result<f64, ErroDivisao> {
    if b == 0.0 { Err(ErroDivisao::PorZero) } else { Ok(a / b) }
}

fn calcular_media(total: f64, qtd: f64) -> Result<f64, ErroDivisao> {
    let media = dividir(total, qtd)?;
    Ok(media.round())
}

fn main() {
    println!("{:?} | {:?}", calcular_media(25.0, 4.0), calcular_media(10.0, 0.0));
}`,
    diagramNote: 'expr? -> se Ok(v) extrai v; se Err(e) converte via From e retorna Err(e) da função.',
    comparisonLeft: {
      label: 'Result<T, E>',
      points: ['Falhas recuperáveis e tipadas', 'Visível na assinatura da função', 'Componível com ? e combinadores'],
    },
    comparisonRight: {
      label: 'panic!',
      points: ['Invariante quebrada ou bug lógico', 'Executa unwinding da stack da thread', 'Não deve controlar fluxo normal'],
    },
    exercise: 'Encadeie duas operações com `?` convertendo um erro de parse para uma enum de erro própria.',
    classQuestion: 'Qual a vantagem de erros explícitos no tipo de retorno comparado a blocos try/catch?',
    trivia: 'Bibliotecas costumam usar `thiserror` para definir enums de erro limpos, enquanto aplicações usam `anyhow` para contexto rico.',
    officialUrl: 'https://doc.rust-lang.org/book/ch09-00-error-handling.html',
    officialLabel: 'Rust Book — Error Handling',
  },
  {
    id: 'mod-14',
    number: '14',
    title: 'Módulos e Crates',
    level: 'Intermediário',
    summary: 'Organização arquitetural: workspaces, crates binárias/bibliotecas, módulos e visibilidade pub.',
    explanation:
      'Uma crate é a unidade de compilação de Rust (biblioteca `lib.rs` ou binário `main.rs`). Dentro dela, módulos `mod` organizam código hierarquicamente mantendo tudo privado por padrão — apenas itens marcados com `pub` são expostos.',
    objectives: [
      'Estruturar módulos coesos com encapsulamento por padrão.',
      'Controlar visibilidade com `pub`, `pub(crate)` e `pub(super)`.',
      'Reexportar APIs limpas com `pub use`.',
    ],
    codeTitle: 'Encapsulamento com módulos internos',
    code: `mod financeiro {
    pub struct Fatura {
        pub numero: u32,
        valor_centavos: u64, // privado fora do módulo
    }

    impl Fatura {
        pub fn criar(numero: u32, valor_centavos: u64) -> Self {
            Self { numero, valor_centavos }
        }
        pub fn total_reais(&self) -> f64 {
            self.valor_centavos as f64 / 100.0
        }
    }
}

fn main() {
    let f = financeiro::Fatura::criar(101, 2590);
    println!("Fatura #{}: R$ {:.2}", f.numero, f.total_reais());
}`,
    diagramNote: 'Crate Root -> mod externo -> submod (privado por padrão) -> API pública controlada por pub.',
    comparisonLeft: {
      label: 'pub',
      points: ['Visível para usuários externos da crate', 'Parte do contrato semver'],
    },
    comparisonRight: {
      label: 'pub(crate)',
      points: ['Visível em toda a crate atual', 'Oculto para quem importa a biblioteca'],
    },
    exercise: 'Tente acessar `f.valor_centavos` diretamente em `main` e entenda como o encapsulamento protege invariantes.',
    classQuestion: 'Por que tornar itens privados por padrão incentiva APIs mais resilientes?',
    trivia: 'Workspaces do Cargo permitem agrupar dezenas de crates no mesmo repositório compartilhando um único `Cargo.lock`.',
    officialUrl: 'https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html',
    officialLabel: 'Rust Book — Módulos',
  },
  {
    id: 'mod-15',
    number: '15',
    title: 'Iterators e Closures',
    level: 'Intermediário',
    summary: 'Programação funcional de alta performance: funções anônimas, captura de ambiente e adaptadores lazy.',
    explanation:
      'Closures capturam variáveis do escopo pelos traits `Fn`, `FnMut` ou `FnOnce`. Iteradores são preguiçosos (lazy): cadeias de `.filter()`, `.map()` e `.take()` não executam nada até um consumidor como `.collect()` ou `.sum()` ser chamado, compilando frequentemente para loops equivalentes ao assembly manual.',
    objectives: [
      'Distinguir closures Fn, FnMut e FnOnce e o uso da palavra-chave `move`.',
      'Encadear adaptadores lazy sem criar vetores intermediários.',
      'Entender a diferença entre `.iter()`, `.iter_mut()` e `.into_iter()`.',
    ],
    codeTitle: 'Pipeline de iteradores sem alocações intermediárias',
    code: `fn main() {
    let leituras = [18, 25, 31, 40, 22, 35];
    let soma_altas: i32 = leituras
        .iter()
        .filter(|&&temp| temp >= 30)
        .map(|&temp| temp * 2)
        .sum();

    println!("Soma ponderada >= 30: {}", soma_altas);
}`,
    diagramNote: 'leituras.iter() -> filter (lazy) -> map (lazy) -> sum() puxa cada item sob demanda.',
    comparisonLeft: {
      label: 'Loop imperativo tradicional',
      points: ['Estado mutável manual', 'Risco de erro em índices ou acumuladores'],
    },
    comparisonRight: {
      label: 'Cadeia de Iteradores',
      points: ['Declarativo e sem alocações extras', 'LLVM aplica auto-vetorização SIMD com frequência'],
    },
    exercise: 'Converta uma lista de strings em seus comprimentos filtrando apenas palavras com mais de 4 caracteres.',
    classQuestion: 'Qual a diferença entre `vec.iter()` e `vec.into_iter()` em termos de ownership?',
    trivia: 'Nos benchmarks clássicos da própria equipe do Rust, iteradores frequentemente igualam ou superam loops `for` manuais por eliminarem checagens de limites.',
    officialUrl: 'https://doc.rust-lang.org/book/ch13-00-functional-features.html',
    officialLabel: 'Rust Book — Iterators & Closures',
  },
  {
    id: 'mod-16',
    number: '16',
    title: 'Smart Pointers',
    level: 'Avançado',
    summary: 'Box<T>, Rc<T>, Arc<T>, RefCell<T> e mutabilidade interior.',
    explanation:
      'Ponteiros inteligentes são structs que implementam `Deref` e `Drop` para gerenciar padrões avançados de posse: `Box<T>` aloca tipos recursivos na Heap; `Rc<T>` permite múltiplos donos na mesma thread; `Arc<T>` faz contagem atômica entre threads; `RefCell<T>` verifica regras de borrowing em runtime.',
    objectives: [
      'Usar Box<T> para tipos de tamanho desconhecido em compilação (listas ligadas, trait objects).',
      'Aplicar Rc<T> e Weak<T> evitando ciclos de referência.',
      'Entender quando mutabilidade interior com RefCell<T> é necessária.',
    ],
    codeTitle: 'Compartilhamento controlado com Rc e RefCell',
    code: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let saldo = Rc::new(RefCell::new(100));
    let conta_a = Rc::clone(&saldo);
    let conta_b = Rc::clone(&saldo);

    *conta_a.borrow_mut() += 50;
    println!("Saldo visto por B: {}", conta_b.borrow());
}`,
    diagramNote: 'Stack: conta_a, conta_b -> Heap: Rc { strong: 2, value: RefCell { borrow_state, 150 } }.',
    comparisonLeft: {
      label: 'Rc<T> / RefCell<T>',
      points: ['Single-thread apenas (!Send / !Sync)', 'Sem custo de operações atômicas', 'Borrow check em runtime no RefCell'],
    },
    comparisonRight: {
      label: 'Arc<T> / Mutex<T>',
      points: ['Thread-safe (Send + Sync)', 'Contagem atômica e lock de exclusão mútua', 'Ideal para estado compartilhado concorrente'],
    },
    exercise: 'Modele uma árvore binária simples utilizando `Option<Box<No>>`.',
    classQuestion: 'O que acontece se você chamar `.borrow_mut()` duas vezes simultâneas em um `RefCell`?',
    trivia: 'Em Rust, vazar memória com ciclos de `Rc` é considerado seguro em termos de acesso de memória (não causa UB), embora deva ser evitado com `Weak<T>`.',
    officialUrl: 'https://doc.rust-lang.org/book/ch15-00-smart-pointers.html',
    officialLabel: 'Rust Book — Smart Pointers',
  },
  {
    id: 'mod-17',
    number: '17',
    title: 'Concorrência e Threads',
    level: 'Avançado',
    summary: 'Fearless Concurrency: threads SO, canais MPSC, Arc<Mutex<T>> e traits Send/Sync.',
    explanation:
      'O sistema de tipos garante que referências mutáveis não sejam compartilhadas sem sincronização entre threads. Canais `std::sync::mpsc` incentivam comunicação por passagem de mensagens, enquanto `Arc<Mutex<T>>` protege estado compartilhado.',
    objectives: [
      'Criar threads nativas com `std::thread::spawn` e `thread::scope`.',
      'Comunicar threads via canais produtores/consumidor (mpsc).',
      'Compreender os marker traits automáticos Send e Sync.',
    ],
    codeTitle: 'Soma paralela segura com scoped threads',
    code: `use std::thread;

fn main() {
    let dados = vec![10, 20, 30, 40];
    let (esq, dir) = dados.split_at(2);

    let soma_total = thread::scope(|s| {
        let h1 = s.spawn(|| esq.iter().sum::<i32>());
        let h2 = s.spawn(|| dir.iter().sum::<i32>());
        h1.join().unwrap() + h2.join().unwrap()
    });

    println!("Soma paralela: {}", soma_total);
}`,
    diagramNote: 'thread::scope garante que h1 e h2 terminem antes do fim do bloco, permitindo emprestar `dados` sem Arc.',
    comparisonLeft: {
      label: 'Passagem de mensagens (mpsc)',
      points: ['Move ownership do dado enviado', 'Baixo acoplamento entre threads', 'Sem risco de deadlock por múltiplos locks'],
    },
    comparisonRight: {
      label: 'Estado compartilhado (Arc<Mutex<T>>)',
      points: ['Acesso direto protegido por trava', 'Obrigatório adquirir lock antes de ler/escrever', 'Liberação automática via RAII MutexGuard'],
    },
    exercise: 'Implemente um contador compartilhado incrementado por 4 threads usando `Arc<Mutex<i32>>`.',
    classQuestion: 'Por que `Rc<i32>` não compila quando tentamos movê-lo para `std::thread::spawn`?',
    trivia: '`thread::scope`, estabilizado no Rust 1.63, permite que threads emprestem dados locais da stack com segurança comprovada em compilação.',
    officialUrl: 'https://doc.rust-lang.org/book/ch16-00-concurrency.html',
    officialLabel: 'Rust Book — Concorrência',
  },
  {
    id: 'mod-18',
    number: '18',
    title: 'Async Rust',
    level: 'Avançado',
    summary: 'Máquinas de estado zero-cost: Future, async/await, Pin e runtimes como Tokio.',
    explanation:
      'Ao contrário de linguagens que embutem um runtime pesado de corrotinas no binário, Rust transforma funções `async fn` em máquinas de estado que implementam o trait `Future`. Elas são inertes (lazy) até serem conduzidas por um executor (como Tokio ou async-std).',
    objectives: [
      'Compreender que Futures em Rust são baseados em polling, não em threads agendadas automaticamente.',
      'Entender a diferença entre concorrência I/O-bound (async) e paralelismo CPU-bound (threads/Rayon).',
      'Reconhecer o papel do Pin para futuros auto-referenciais.',
    ],
    codeTitle: 'Conceito de Future e máquina de estados',
    code: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

struct Pronto(i32);

impl Future for Pronto {
    type Output = i32;
    fn poll(self: Pin<&mut Self>, _cx: &mut Context<'_>) -> Poll<i32> {
        Poll::Ready(self.0)
    }
}

fn main() {
    let f = Pronto(2026);
    println!("Future criado sem alocar thread (tamanho: {} bytes)", std::mem::size_of_val(&f));
}`,
    diagramNote: 'async fn -> gera enum StateMachine -> Executor chama poll() -> Poll::Pending ou Poll::Ready(T).',
    comparisonLeft: {
      label: 'Threads de SO (std::thread)',
      points: ['Ideal para cálculo intensivo (CPU)', 'Agendamento preemptivo pelo kernel', 'Cada thread possui stack própria (~2MB)'],
    },
    comparisonRight: {
      label: 'Async / Futures (Tokio)',
      points: ['Ideal para milhares de conexões I/O', 'Multiplexação cooperativa em poucas threads', 'Máquina de estado mínima na memória'],
    },
    exercise: 'Liste 3 cenários onde `tokio::join!` melhora a latência total comparado a `.await` sequencial.',
    classQuestion: 'Por que nunca devemos executar código bloqueante pesado (como `std::thread::sleep` longo) dentro de uma task async?',
    trivia: 'Em Rust, cancelar um `Future` significa simplesmente dar `drop` nele — nenhum callback pendente continuará rodando em segundo plano.',
    officialUrl: 'https://rust-lang.github.io/async-book/',
    officialLabel: 'Rust Async Book',
  },
  {
    id: 'mod-19',
    number: '19',
    title: 'Macros',
    level: 'Avançado',
    summary: 'Metaprogramação higiênica: macros declarativas (macro_rules!) e macros procedurais.',
    explanation:
      'Macros operam sobre a árvore sintática (AST / TokenStream) antes da checagem de tipos, permitindo número variável de argumentos (`vec!`, `println!`) ou geração de código em tempo de compilação (`#[derive(Serialize)]`). Macros declarativas em Rust são higiênicas, evitando colisões acidentais de nomes.',
    objectives: [
      'Ler e escrever regras de correspondência em `macro_rules!`.',
      'Diferenciar fragment specifiers (`expr`, `ident`, `ty`, `tt`).',
      'Conhecer os três tipos de macros procedurais: derive, attribute e function-like.',
    ],
    codeTitle: 'Macro declarativa com repetição variádica',
    code: `macro_rules! mapa_rapido {
    ( $( $chave:expr => $valor:expr ),* $(,)? ) => {{
        let mut m = std::collections::HashMap::new();
        $( m.insert($chave, $valor); )*
        m
    }};
}

fn main() {
    let portas = mapa_rapido! {
        "http" => 80,
        "https" => 443,
        "dev" => 3000,
    };
    println!("Portas configuradas: {:?}", portas);
}`,
    diagramNote: 'TokenStream entrada -> Expansão macro_rules! -> Código Rust validado pelo compilador.',
    comparisonLeft: {
      label: 'macro_rules! (Declarativa)',
      points: ['Escrita no mesmo arquivo/crate', 'Pattern matching de sintaxe', 'Rápida e simples para repetição'],
    },
    comparisonRight: {
      label: 'Proc Macro (crate separada)',
      points: ['Recebe e retorna TokenStream em Rust arbitrário', 'Base do Serde, Tokio, Clap', 'Permite #[derive(...)] customizado'],
    },
    exercise: 'Crie uma macro `log_execucao!(expr)` que imprima o nome da expressão (`stringify!`) e o valor avaliado.',
    classQuestion: 'Qual a diferença entre a macro `println!` e uma função comum em Rust?',
    trivia: 'A macro `println!` verifica sua string de formatação em tempo de compilação: passar `{}` a mais ou a menos gera erro de compilação imediato.',
    officialUrl: 'https://doc.rust-lang.org/book/ch19-06-macros.html',
    officialLabel: 'Rust Book — Macros',
  },
  {
    id: 'mod-20',
    number: '20',
    title: 'Testes e qualidade',
    level: 'Intermediário',
    summary: 'Testes unitários, de integração, doc-tests, Clippy e formatação padronizada com rustfmt.',
    explanation:
      'A cultura de engenharia de Rust integra testes diretamente na linguagem: `#[test]` em módulos `#[cfg(test)]` não entram no binário final; exemplos dentro de comentários `///` são compilados e testados automaticamente via doc-tests.',
    objectives: [
      'Escrever testes com assert!, assert_eq! e #[should_panic].',
      'Validar exemplos da documentação via `cargo test`.',
      'Adotar `cargo clippy` para diagnósticos idiomáticos e `cargo fmt` para estilo uniforme.',
    ],
    codeTitle: 'Módulo de testes unitários integrado',
    code: `pub fn eh_par(n: i32) -> bool {
    n % 2 == 0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn valida_pares_e_impares() {
        assert!(eh_par(4));
        assert!(!eh_par(7));
    }
}

fn main() {
    println!("4 é par? {}", eh_par(4));
}`,
    diagramNote: '#[cfg(test)] é incluído apenas em `cargo test`, mantendo o binário release limpo.',
    comparisonLeft: {
      label: 'Testes Unitários',
      points: ['Vivem no mesmo arquivo em mod tests', 'Acessam funções privadas do módulo', 'Executam em paralelo por padrão'],
    },
    comparisonRight: {
      label: 'Testes de Integração (tests/)',
      points: ['Compilam como crate externa', 'Testam exclusivamente a API pública', 'Validam contratos entre módulos'],
    },
    exercise: 'Escreva um teste com `#[should_panic]` garantindo que uma função rejeite entradas negativas.',
    classQuestion: 'Por que doc-tests evitam que a documentação de uma biblioteca fique desatualizada?',
    trivia: 'O linter oficial Clippy possui mais de 700 regras categorizadas entre corretude, performance, estilo e complexidade.',
    officialUrl: 'https://doc.rust-lang.org/book/ch11-00-testing.html',
    officialLabel: 'Rust Book — Testing',
  },
  {
    id: 'mod-21',
    number: '21',
    title: 'Cargo e ecossistema',
    level: 'Intermediário',
    summary: 'Feature flags, perfis de compilação, crates.io, semantic versioning e auditoria.',
    explanation:
      'Cargo gerencia dependências transitivas por meio de feature flags aditivas, garantindo que múltiplas crates compartilhem bibliotecas sem conflito de símbolos. Perfis `[profile.release]` permitem ajustar LTO, codegen-units e panic=abort.',
    objectives: [
      'Configurar features opcionais em Cargo.toml.',
      'Entender LTO (Link Time Optimization) e stripping de símbolos.',
      'Avaliar crates com docs.rs e auditoria de segurança (cargo-audit).',
    ],
    codeTitle: 'Configuração de perfis e features (referência)',
    code: `// Exemplo conceitual de configuração no Cargo.toml:
// [profile.release]
// lto = "thin"
// opt-level = 3
// strip = true

fn main() {
    println!("Cargo gerencia perfis debug, release, test e bench.");
}`,
    diagramNote: 'Cargo.toml -> Resolução SemVer -> Cache global (~/.cargo) -> Build determinístico (Cargo.lock).',
    comparisonLeft: {
      label: 'Features Aditivas',
      points: ['Ativam capacidades extras (ex: derive, tls)', 'Nunca devem remover APIs existentes'],
    },
    comparisonRight: {
      label: 'LTO (Link Time Optimization)',
      points: ['Otimiza através das fronteiras entre crates', 'Reduz tamanho do binário e melhora inlining'],
    },
    exercise: 'Compare o tamanho de um binário compilado com e sem `strip = true` e `lto = "thin"`.',
    classQuestion: 'Por que feature flags em Cargo devem sempre ser aditivas e nunca mutuamente exclusivas?',
    trivia: 'Toda crate publicada no crates.io tem sua documentação gerada e hospedada automaticamente no portal docs.rs.',
    officialUrl: 'https://doc.rust-lang.org/cargo/reference/manifest.html',
    officialLabel: 'Cargo Reference',
  },
  {
    id: 'mod-22',
    number: '22',
    title: 'Desenvolvimento aplicado',
    level: 'Avançado',
    summary: 'Arquitetura de CLIs, APIs web assíncronas, parsers e sistemas embarcados (#![no_std]).',
    explanation:
      'Os mesmos princípios de ownership e tipagem forte escalam de microcontroladores sem sistema operacional (`#![no_std]`) até APIs web de alta taxa de transferência usando extratores tipados (Axum) e parsers zero-copy.',
    objectives: [
      'Aplicar Newtype Pattern para evitar troca acidental de IDs ou unidades.',
      'Estruturar estado compartilhado imutável em servidores HTTP.',
      'Conhecer o subconjunto `#![no_std]` com `core` e `alloc`.',
    ],
    codeTitle: 'Newtype Pattern e estado de domínio seguro',
    code: `#[derive(Debug, Clone, Copy)]
struct UsuarioId(u64);

#[derive(Debug, Clone, Copy)]
struct PedidoId(u64);

fn buscar_pedido(pedido: PedidoId, usuario: UsuarioId) {
    println!("Buscando pedido {:?} do usuário {:?}", pedido, usuario);
}

fn main() {
    buscar_pedido(PedidoId(99), UsuarioId(7));
}`,
    diagramNote: 'UsuarioId(u64) e PedidoId(u64) têm custo zero em runtime, mas o compilador impede invertê-los.',
    comparisonLeft: {
      label: 'std (Padrão)',
      points: ['Threads, arquivos, rede, alocador padrão', 'Ideal para CLIs, serviços web e desktop'],
    },
    comparisonRight: {
      label: '#![no_std] (Core)',
      points: ['Sem alocador nem SO obrigatórios', 'Ideal para microcontroladores, kernels e WASM enxuto'],
    },
    exercise: 'Tente passar `UsuarioId(7)` no primeiro argumento de `buscar_pedido` e veja o erro de tipo.',
    classQuestion: 'Qual o custo em memória de usar uma struct tuple wrapper `struct Metro(f64)` em relação a um `f64` puro?',
    trivia: 'O padrão `#[repr(transparent)]` garante que um Newtype tenha exatamente o mesmo ABI e layout em memória do tipo interno.',
    officialUrl: 'https://doc.rust-lang.org/rust-by-example/',
    officialLabel: 'Rust by Example',
  },
  {
    id: 'mod-23',
    number: '23',
    title: 'Unsafe Rust',
    level: 'Especialista',
    summary: 'As cinco superpotências do unsafe, ponteiros brutos, invariantes e encapsulamento seguro.',
    explanation:
      '`unsafe` não desliga o Borrow Checker nem os tipos; ele apenas libera 5 operações específicas cujo cumprimento de invariantes não pode ser provado estaticamente (desreferenciar raw pointers, chamar funções unsafe, acessar statics mutáveis, implementar unsafe traits, ler campos de union). A boa prática é isolar `unsafe` atrás de uma abstração segura.',
    objectives: [
      'Listar as exatas 5 capacidades desbloqueadas por blocos `unsafe`.',
      'Documentar comentários `// SAFETY:` justificando cada invariante.',
      'Testar blocos inseguros com Miri para detectar Undefined Behavior.',
    ],
    codeTitle: 'Raw pointers e bloco unsafe isolado',
    code: `fn main() {
    let mut valor = 42;
    let ptr_const: *const i32 = &valor;
    let ptr_mut: *mut i32 = &mut valor;

    // SAFETY: ptr_mut aponta para 'valor' válido e alinhado nesta stack.
    unsafe {
        *ptr_mut += 8;
        println!("Valor lido via raw pointer: {}", *ptr_const);
    }
}`,
    diagramNote: 'API Pública Segura (garante pré-condições) -> Bloco `unsafe { // SAFETY: ... }` mínimo.',
    comparisonLeft: {
      label: 'Safe Rust',
      points: ['Zero Undefined Behavior garantido pelo compilador', '99% do código de aplicação'],
    },
    comparisonRight: {
      label: 'Unsafe Rust',
      points: ['Transfere a prova de invariantes para o engenheiro', 'Indispensável para FFI, hardware e estruturas como Vec'],
    },
    exercise: 'Pesquise por que `split_at_mut` na std precisa de `unsafe` internamente para devolver dois `&mut [T]` disjuntos.',
    classQuestion: 'Um bloco `unsafe` desativa o Borrow Checker para referências `&T` e `&mut T` dentro dele?',
    trivia: 'A ferramenta **Miri** (disponível no canal nightly) interpreta o MIR de Rust para detectar violações de Stacked Borrows e Undefined Behavior em testes.',
    officialUrl: 'https://doc.rust-lang.org/nomicon/',
    officialLabel: 'The Rustonomicon',
  },
  {
    id: 'mod-24',
    number: '24',
    title: 'FFI e integração com outras linguagens',
    level: 'Especialista',
    summary: 'ABI C com extern "C", #[repr(C)], no_mangle, bindgen e pontes para Python/Node/WASM.',
    explanation:
      'Rust não exige um runtime pesado, tornando-se excelente para escrever núcleos de performance integrados via Foreign Function Interface (FFI) a C, C++, Python (PyO3), Node.js (napi-rs) ou WebAssembly.',
    objectives: [
      'Alinhar layout de structs usando `#[repr(C)]`.',
      'Exportar símbolos compatíveis com C via `#[no_mangle] pub extern "C"`.',
      'Prevenir unwind de `panic!` através de fronteiras FFI.',
    ],
    codeTitle: 'Interface ABI compatível com C',
    code: `#[repr(C)]
pub struct Ponto2D {
    pub x: f64,
    pub y: f64,
}

#[no_mangle]
pub extern "C" fn distancia_origem(p: Ponto2D) -> f64 {
    (p.x * p.x + p.y * p.y).sqrt()
}

fn main() {
    let d = distancia_origem(Ponto2D { x: 3.0, y: 4.0 });
    println!("Distância ABI C: {}", d);
}`,
    diagramNote: 'Host (C / Python / JS) -> ABI "C" (#[repr(C)]) -> Núcleo Rust compilado sem GC.',
    comparisonLeft: {
      label: 'Layout padrão Rust (#[repr(Rust)])',
      points: ['Compilador pode reordenar campos para economizar padding', 'Não garantido entre versões'],
    },
    comparisonRight: {
      label: 'Layout C (#[repr(C)])',
      points: ['Mantém ordem exata dos campos', 'Compatível com structs C/C++ e bibliotecas nativas'],
    },
    exercise: 'Explique por que `String` de Rust não pode ser passada diretamente como `char*` em FFI sem `CString`.',
    classQuestion: 'O que acontece se um `panic!` cruzar uma fronteira `extern "C"` sem ser capturado?',
    trivia: 'Ferramentas como `cbindgen` geram headers `.h` a partir de Rust, enquanto `bindgen` gera bindings Rust a partir de headers C.',
    officialUrl: 'https://doc.rust-lang.org/nomicon/ffi.html',
    officialLabel: 'Rustonomicon — FFI',
  },
  {
    id: 'mod-25',
    number: '25',
    title: 'Otimização e performance',
    level: 'Especialista',
    summary: 'Localidade de cache, redução de alocações, Cow<\'a, str>, perfilamento e Criterion.',
    explanation:
      'Performance real vem de evitar alocações na Heap em hot paths, manter dados contíguos para a cache L1/L2 da CPU, evitar bounds-checking redundante com iteradores/slices e medir rigorosamente com benchmarks estatísticos antes de otimizar.',
    objectives: [
      'Usar `Cow<\'a, str>` para adiar alocações até quando houver mutação.',
      'Pré-alocar coleções com `Vec::with_capacity` e reutilizar buffers.',
      'Medir latência e dispersão evitando otimizações prematuras.',
    ],
    codeTitle: 'Zero-allocation condicional com Cow',
    code: `use std::borrow::Cow;

fn sanitizar_espacos(entrada: &str) -> Cow<'_, str> {
    if entrada.contains(' ') {
        Cow::Owned(entrada.replace(' ', "_"))
    } else {
        Cow::Borrowed(entrada) // Zero alocação!
    }
}

fn main() {
    let a = sanitizar_espacos("modulo_rust");
    let b = sanitizar_espacos("modulo rust");
    println!("{:?} | {:?}", a, b);
}`,
    diagramNote: 'Sem espaços -> Cow::Borrowed(&str) [0 bytes alocados] | Com espaços -> Cow::Owned(String).',
    comparisonLeft: {
      label: 'Sempre retornar String',
      points: ['Aloca na Heap em 100% das chamadas', 'Pressão desnecessária no alocador'],
    },
    comparisonRight: {
      label: 'Retornar Cow<\'_, str>',
      points: ['Empresta no caso comum (zero-copy)', 'Aloca apenas quando transformação é necessária'],
    },
    exercise: 'Substitua `Vec::new()` por `Vec::with_capacity(n)` em um loop de inserção e compare o número de realocações.',
    classQuestion: 'Por que compilar em modo `--release` altera drasticamente resultados de benchmark em Rust?',
    trivia: 'A estrutura `SmallVec` e `CompactString` do ecossistema armazenam dados pequenos inline na Stack e só vão para a Heap se ultrapassarem um limiar.',
    officialUrl: 'https://nnethercote.github.io/perf-book/',
    officialLabel: 'The Rust Performance Book',
  },
  {
    id: 'mod-26',
    number: '26',
    title: 'Rust avançado',
    level: 'Especialista',
    summary: 'GATs, Const Generics, Type-State Pattern, PhantomData e invariantes em tempo de compilação.',
    explanation:
      'No nível mais avançado, o sistema de tipos de Rust funciona como provador de teoremas para regras de negócio. O Type-State Pattern codifica estados válidos como tipos genéricos distintos, enquanto Const Generics parametrizam valores constantes em compilação.',
    objectives: [
      'Implementar máquinas de estado com Type-State Pattern (transições consumindo `self`).',
      'Usar `const N: usize` em estruturas parametrizadas por tamanho.',
      'Compreender `PhantomData<T>` para marcadores de variância e posse.',
    ],
    codeTitle: 'Type-State Pattern garantindo fluxo válido em compilação',
    code: `use std::marker::PhantomData;

struct Rascunho;
struct Publicado;

struct Documento<Estado> {
    titulo: String,
    _estado: PhantomData<Estado>,
}

impl Documento<Rascunho> {
    fn novo(titulo: &str) -> Self {
        Self { titulo: titulo.to_string(), _estado: PhantomData }
    }
    fn publicar(self) -> Documento<Publicado> {
        Documento { titulo: self.titulo, _estado: PhantomData }
    }
}

impl Documento<Publicado> {
    fn url(&self) -> String {
        format!("/artigos/{}", self.titulo.to_lowercase().replace(' ', "-"))
    }
}

fn main() {
    let doc = Documento::novo("Rust Avancado").publicar();
    println!("URL disponível apenas após publicar: {}", doc.url());
}`,
    diagramNote: 'Documento<Rascunho> --publicar(self)--> consome rascunho -> retorna Documento<Publicado>.',
    comparisonLeft: {
      label: 'Estado booleano em runtime',
      points: ['Erros detectados apenas ao rodar', 'Exige checagens `if !publicado` em todo método'],
    },
    comparisonRight: {
      label: 'Type-State Pattern',
      points: ['Chamar .url() em Rascunho não compila', 'PhantomData ocupa 0 bytes em memória'],
    },
    exercise: 'Adicione um estado `Arquivado` que só possa ser alcançado a partir de `Documento<Publicado>`.',
    classQuestion: 'Qual é o tamanho em bytes de `PhantomData<T>` após a compilação?',
    trivia: '`PhantomData` é um Zero-Sized Type (ZST): existe apenas para o verificador de tipos e desaparece completamente no código de máquina gerado.',
    officialUrl: 'https://doc.rust-lang.org/reference/',
    officialLabel: 'The Rust Reference',
  },
];
