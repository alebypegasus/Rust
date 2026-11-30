export type GlossaryCategory =
  | 'Computação Básica'
  | 'Memória'
  | 'Compilação & Velocidade'
  | 'Segurança & Tipos'
  | 'Concorrência'
  | 'Ecossistema';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortLabel: string;
  category: GlossaryCategory;
  beginnerText: string;
  everydayAnalogy: string;
  advancedText: string;
  miniExample: string;
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  'Computação Básica',
  'Memória',
  'Compilação & Velocidade',
  'Segurança & Tipos',
  'Concorrência',
  'Ecossistema',
];

export const RUST_GLOSSARY: GlossaryTerm[] = [
  {
    id: 'cpu',
    term: 'CPU (Processador)',
    shortLabel: 'CPU',
    category: 'Computação Básica',
    beginnerText:
      'É o cérebro do computador ou celular que executa bilhões de contas por segundo. Quanto menos trabalho extra uma linguagem exige da CPU, mais rápido o app abre e menos bateria ele gasta.',
    everydayAnalogy: 'Um chef de cozinha executando cada passo da receita em alta velocidade.',
    advancedText:
      'Unidade de execução com múltiplos núcleos, pipelines superescalares, branch predictors e hierarquia de cache L1/L2/L3. Código Rust compilado via LLVM explora registradores, inlining e SIMD (auto-vetorização) com excelente localidade de cache.',
    miniExample: 'soma_nativa(dados) -> instruções x86_64 / ARM64 diretas',
  },
  {
    id: 'ram',
    term: 'Memória RAM',
    shortLabel: 'Memória RAM',
    category: 'Computação Básica',
    beginnerText:
      'É a mesa de trabalho temporária onde o computador guarda os dados dos aplicativos abertos. Se um app usa RAM demais, o celular fecha outros apps ou começa a travar.',
    everydayAnalogy: 'A bancada da cozinha onde você coloca apenas os ingredientes do prato que está fazendo agora.',
    advancedText:
      'Memória volátil endereçável em bytes dividida pelo sistema operacional em segmentos (texto, dados estáticos, Stack por thread e Heap). Rust evita overhead de cabeçalhos de objeto e heap inflada típica de runtimes com GC.',
    miniExample: 'API em Rust: ~15 MB RAM vs JVM típica: ~250–350 MB RAM',
  },
  {
    id: 'compilador-vs-interpretador',
    term: 'Compilador vs Interpretador',
    shortLabel: 'Compilador',
    category: 'Compilação & Velocidade',
    beginnerText:
      'Um interpretador (como Python) traduz o código linha por linha enquanto o app roda — prático, mas mais lento. Um compilador (como Rust e C++) traduz tudo antes, gerando um aplicativo pronto e ultrarrápido.',
    everydayAnalogy:
      'Interpretador é traduzir um livro ao vivo durante a leitura; compilador é traduzir o livro inteiro antes para ler sem pausas.',
    advancedText:
      'Rust usa compilação Ahead-of-Time (AOT): código fonte -> HIR -> THIR -> MIR (onde roda o Borrow Checker e otimizações de alto nível) -> LLVM IR -> código de máquina nativo, eliminando warm-up de JIT e overhead de bytecode.',
    miniExample: 'cargo build --release -> binário nativo autossuficiente',
  },
  {
    id: 'binario-nativo',
    term: 'Binário Nativo',
    shortLabel: 'Binário Nativo',
    category: 'Compilação & Velocidade',
    beginnerText:
      'É um arquivo executável que o computador entende diretamente, sem precisar instalar máquinas virtuais gigantes (como JVM ou Node.js) para funcionar.',
    everydayAnalogy: 'Um manual escrito já no idioma nativo da máquina, sem precisar de tradutor por perto.',
    advancedText:
      'Executável ELF (Linux), Mach-O (macOS) ou PE (Windows) contendo instruções nativas da ISA alvo. Permite cold starts na casa de milissegundos e imagens de contêiner Docker de poucos megabytes (ex.: distroless/scratch).',
    miniExample: './meu_servidor  # inicia em ~5ms, sem runtime externo',
  },
  {
    id: 'garbage-collector',
    term: 'Garbage Collector (GC)',
    shortLabel: 'Garbage Collector',
    category: 'Memória',
    beginnerText:
      'É uma equipe automática de faxina que roda em linguagens como Java, Go, Python e JavaScript para apagar dados que não são mais usados. Facilita a programação, mas consome mais RAM e pode causar micro-travadinhas.',
    everydayAnalogy: 'Pausar uma linha de produção de tempos em tempos para a faxina varrer o galpão.',
    advancedText:
      'Coletor de lixo de tracing/geracional (G1, ZGC, V8 Orinoco, Go tri-color mark-and-sweep). Exige metadados de alocação, ciclos extras de CPU (read/write barriers) e gera tail-latency (p99/p99.9) durante ciclos de marcação e compactação.',
    miniExample: 'Rust: sem GC -> memória liberada no fim exato do escopo (RAII)',
  },
  {
    id: 'latencia-p99',
    term: 'Latência & p99 (Tail Latency)',
    shortLabel: 'Latência p99',
    category: 'Compilação & Velocidade',
    beginnerText:
      'Latência é o tempo entre você clicar e receber resposta. Já o p99 mede o tempo dos 1% piores casos: é o número que revela se o app dá aquelas "engasgadas" chatas de vez em quando.',
    everydayAnalogy:
      'Um restaurante que entrega 99 pratos em 5 minutos, mas faz 1 cliente esperar 40 minutos — o p99 mostra essa espera.',
    advancedText:
      'Percentil 99 da distribuição de tempo de resposta. Em sistemas distribuídos com fan-out, um único pico de GC em um microsserviço degrada a latência composta de toda a requisição. Rust mantém p99 quase colado à mediana (p50).',
    miniExample: 'Rust p50: 1.4ms / p99: 2.1ms vs GC spike p99: 95ms',
  },
  {
    id: 'bug-de-memoria',
    term: 'Bug de Memória (Use-After-Free / Buffer Overflow)',
    shortLabel: 'Bug de Memória',
    category: 'Segurança & Tipos',
    beginnerText:
      'Acontece quando um programa lê ou escreve num pedaço de memória que já foi apagado ou pertence a outra coisa. Isso causa travamentos súbitos e abre portas para hackers invadirem o sistema.',
    everydayAnalogy: 'Entrar num quarto de hotel com a chave antiga depois que outro hóspede já fez check-in.',
    advancedText:
      'Inclui Use-After-Free, Double Free, Buffer Overflow/Over-read e Dangling Pointers. Relatórios da Microsoft (MSRC) e Google (Chromium/Android) apontam ~70% das CVEs críticas em C/C++ originadas dessa classe de bugs.',
    miniExample: 'C++: delete p; *p = 5; // UB! | Rust: bloqueado na compilação',
  },
  {
    id: 'stack-vs-heap',
    term: 'Stack vs Heap',
    shortLabel: 'Stack vs Heap',
    category: 'Memória',
    beginnerText:
      'A Stack (pilha) guarda coisas pequenas de tamanho fixo de forma instantânea. A Heap (monte) guarda textos e listas que podem crescer, exigindo reservar espaço e devolver depois.',
    everydayAnalogy:
      'Stack é uma pilha de pratos ao alcance da mão; Heap é reservar uma mesa no salão para um grupo que pode aumentar.',
    advancedText:
      'Stack aloca/desaloca movendo apenas o stack pointer (O(1), altíssima localidade L1). Heap usa um alocador dinâmico (jemalloc/system allocator) com ponteiro indireto. Em Rust, `String` tem cabeçalho de 24 bytes na Stack (`ptr`, `len`, `cap`) apontando para o buffer UTF-8 na Heap.',
    miniExample: 'let n: i32 = 42; // Stack | let s = String::from("Rust"); // Heap',
  },
  {
    id: 'ownership',
    term: 'Ownership (Posse)',
    shortLabel: 'Ownership',
    category: 'Memória',
    beginnerText:
      'É a regra principal do Rust: cada dado na memória tem exatamente UM dono por vez. Quando esse dono termina seu trabalho, o Rust limpa o dado na hora — sem esquecer e sem apagar duas vezes.',
    everydayAnalogy: 'Um cofre com uma única chave física: quem segura a chave é o único responsável por trancá-lo.',
    advancedText:
      'Sistema de tipos afim (affine type system) verificado estaticamente. Garante posse única (single ownership) e gerenciamento determinístico de recursos (memória, arquivos, sockets, locks) em tempo de compilação sem custo em runtime.',
    miniExample: 'let a = String::from("ok"); let b = a; // posse movida para b',
  },
  {
    id: 'move-semantics',
    term: 'Move Semantics (Transferência de Posse)',
    shortLabel: 'Move (E0382)',
    category: 'Memória',
    beginnerText:
      'Em vez de copiar um texto gigante na memória por acidente, o Rust entrega a posse dele para a nova variável e desativa a antiga para ninguém usar o endereço velho.',
    everydayAnalogy: 'Transferir a escritura de um carro: depois da venda, o dono anterior não pode mais vendê-lo.',
    advancedText:
      'Tipos que não implementam o trait `Copy` realizam cópia rasa do cabeçalho da Stack + invalidação estática da variável de origem (sem cópia profunda da Heap). Tentar usar o valor movido dispara o erro `E0382`.',
    miniExample: 'let b = a; // Move! Usar `a` aqui -> erro E0382',
  },
  {
    id: 'borrow-checker',
    term: 'Borrow Checker (Verificador de Empréstimos)',
    shortLabel: 'Borrow Checker',
    category: 'Memória',
    beginnerText:
      'É o "revisor rigoroso" dentro do compilador Rust que checa antes de rodar se ninguém está alterando um dado ao mesmo tempo em que outra parte do programa o lê.',
    everydayAnalogy: 'Um engenheiro revisando a planta de uma ponte antes de começar a construção.',
    advancedText:
      'Passagem de análise sobre o MIR com Non-Lexical Lifetimes (NLL) que aplica o princípio Aliasing XOR Mutability: permite N referências compartilhadas (`&T`) OU exatamente 1 referência exclusiva mutável (`&mut T`), nunca ambos sobrepostos.',
    miniExample: 'fn ler(s: &String) | fn editar(s: &mut String)',
  },
  {
    id: 'lifetimes',
    term: 'Lifetimes (`\'a` e NLL)',
    shortLabel: 'Lifetimes',
    category: 'Memória',
    beginnerText:
      'É o prazo de validade de um empréstimo: garante que você nunca vai tentar ler uma informação que já foi jogada fora.',
    everydayAnalogy: 'Um cartão de acesso de visitante que expira antes do prédio fechar as portas.',
    advancedText:
      'Regiões léxicas ou de fluxo de controle (Non-Lexical Lifetimes) inferidas pelo compilador ou anotadas com `\'a` em assinaturas genéricas. Provam que toda referência `&\'a T` permanece válida por todo o tempo de uso, impedindo dangling pointers.',
    miniExample: "fn maior<'a>(x: &'a str, y: &'a str) -> &'a str",
  },
  {
    id: 'raii-drop',
    term: 'RAII & Drop Determinístico',
    shortLabel: 'Drop / RAII',
    category: 'Memória',
    beginnerText:
      'Assim que um bloco de código termina na chave `}`, o Rust fecha arquivos, desconecta redes e libera memória automaticamente no instante exato.',
    everydayAnalogy: 'Sair de uma sala e a luz apagar sozinha no segundo em que a porta fecha.',
    advancedText:
      'Resource Acquisition Is Initialization: o compilador insere chamadas ao trait `Drop::drop(&mut self)` em ordem LIFO ao final do escopo (inclusive durante unwinding de panic), garantindo liberação previsível sem finalizadores não-determinísticos.',
    miniExample: '{ let arq = File::open("a.txt")?; } // fechado aqui automaticamente',
  },
  {
    id: 'zero-cost-abstractions',
    term: 'Abstrações de Custo Zero (Zero-Cost)',
    shortLabel: 'Zero-Cost',
    category: 'Compilação & Velocidade',
    beginnerText:
      'Você pode escrever código bonito, limpo e fácil de ler sem perder velocidade: na hora de compilar, o Rust transforma tudo no código mais rápido possível.',
    everydayAnalogy: 'Dirigir um carro com câmbio automático confortável, mas com aceleração de carro de corrida.',
    advancedText:
      'Princípio herdado de Bjarne Stroustrup: o que você não usa, não paga; e o que usa, não conseguiria escrever à mão mais rápido. Iteradores, closures e generics são fundidos via monomorfização e inlining no LLVM sem alocações intermediárias.',
    miniExample: 'nums.iter().filter(|&&x| x > 0).map(|&x| x * 2).sum::<i32>()',
  },
  {
    id: 'monomorphization',
    term: 'Monomorfização (Generics sem Overhead)',
    shortLabel: 'Monomorfização',
    category: 'Compilação & Velocidade',
    beginnerText:
      'Quando você cria uma função flexível que aceita vários tipos de dados, o Rust gera uma versão sob medida super rápida para cada tipo usado — sem gastar tempo decidindo durante a execução.',
    everydayAnalogy: 'Em vez de um uniforme tamanho único largo, o alfaiate faz uma peça sob medida para cada atleta.',
    advancedText:
      'Despacho estático: `fn soma<T: Add>` é especializado pelo compilador em versões concretas (`soma_i32`, `soma_f64`), eliminando boxing e vtable indirection (ao contrário de generics apagados/boxed ou `dyn Trait`).',
    miniExample: 'fn duplicar<T>(x: T) -> (T, T) // vira código concreto por tipo',
  },
  {
    id: 'llvm',
    term: 'LLVM (Otimizador de Código de Máquina)',
    shortLabel: 'LLVM',
    category: 'Compilação & Velocidade',
    beginnerText:
      'É o motor de otimização de nível mundial usado por Rust, C++ (Clang) e Swift para transformar código humano nas instruções mais velozes que o processador aceita.',
    everydayAnalogy: 'Um preparador de motores profissional que afina cada peça antes do carro ir para a pista.',
    advancedText:
      'Backend de compilação que recebe LLVM IR enriquecido com metadados `noalias` derivados do Borrow Checker do Rust — permitindo otimizações agressivas de vetorização SIMD e eliminação de cargas redundantes que C/C++ frequentemente não conseguem provar.',
    miniExample: 'rustc (MIR + noalias) -> LLVM IR -> x86_64 / ARM64 / WASM',
  },
  {
    id: 'option-null',
    term: 'Option<T> (Fim do NullPointerException)',
    shortLabel: 'Option<T>',
    category: 'Segurança & Tipos',
    beginnerText:
      'Em muitas linguagens, um dado vazio (`null`) aparece de surpresa e trava o aplicativo. Em Rust não existe `null` solto: quando algo pode estar vazio, o código avisa claramente e obriga a tratar os dois casos.',
    everydayAnalogy: 'Uma caixa com etiqueta transparente: você vê se tem presente (`Some`) ou está vazia (`None`) antes de usar.',
    advancedText:
      'Tipo soma (tagged union) `enum Option<T> { Some(T), None }`. Com Null Pointer Optimization (niche optimization), `Option<&T>` ou `Option<Box<T>>` ocupa exatamente o mesmo tamanho de um ponteiro puro (8 bytes em 64-bit), com zero bytes extras de tag.',
    miniExample: 'match buscar_usuario(id) { Some(u) => ..., None => ... }',
  },
  {
    id: 'result-erro',
    term: 'Result<T, E> & Operador `?`',
    shortLabel: 'Result<T, E>',
    category: 'Segurança & Tipos',
    beginnerText:
      'Se uma operação pode falhar (ex.: internet caiu ou arquivo não existe), o Rust devolve um resultado que diz claramente "Deu certo (`Ok`)" ou "Deu erro (`Err`)", impedindo falhas silenciosas.',
    everydayAnalogy: 'Um comprovante de entrega que nunca some: ou volta assinado (`Ok`), ou volta explicando o motivo (`Err`).',
    advancedText:
      'Tratamento de erros como valores de primeira classe sem custo de stack unwinding de exceções. O operador `?` propaga `Err` convertendo tipos de erro via trait `From`, marcado com `#[must_use]` para evitar erros ignorados.',
    miniExample: 'let texto = std::fs::read_to_string("cfg.toml")?;',
  },
  {
    id: 'pattern-matching',
    term: 'Enums com Dados & `match` Exaustivo',
    shortLabel: 'match Exaustivo',
    category: 'Segurança & Tipos',
    beginnerText:
      'O comando `match` funciona como um checklist obrigatório: se um pedido pode estar "Pago", "Pendente" ou "Cancelado", o compilador não deixa você esquecer nenhum deles.',
    everydayAnalogy: 'Um semáforo onde o código é obrigado a dizer o que fazer no verde, amarelo e vermelho.',
    advancedText:
      'Tipos algébricos de dados (ADTs) com verificação de exaustividade em tempo de compilação. Permite "tornar estados inválidos irrepresentáveis" modelando payloads específicos por variante sem campos opcionais soltos.',
    miniExample: 'enum Pedido { Pago { id: u64 }, Cancelado(String) }',
  },
  {
    id: 'traits',
    term: 'Traits (Contratos de Comportamento)',
    shortLabel: 'Traits',
    category: 'Segurança & Tipos',
    beginnerText:
      'São como etiquetas de habilidade que dizem o que um dado sabe fazer — por exemplo, saber se transformar em texto, se comparar com outro ou viajar com segurança entre núcleos do processador.',
    everydayAnalogy: 'Uma tomada padrão: qualquer aparelho que segue o padrão encaixa e funciona.',
    advancedText:
      'Inspirados em type classes de Haskell. Suportam despacho estático (`impl Trait` / bounds genéricos) e despacho dinâmico explícito (`&dyn Trait` / `Box<dyn Trait>`), composição sem herança frágil e coerência (orphan rule).',
    miniExample: 'impl Display for Usuario { fn fmt(...) -> fmt::Result { ... } }',
  },
  {
    id: 'thread-concorrencia',
    term: 'Thread & Multi-Core',
    shortLabel: 'Threads',
    category: 'Concorrência',
    beginnerText:
      'Processadores modernos têm vários "cérebros" (núcleos). Threads permitem dividir tarefas pesadas para rodar várias coisas ao mesmo tempo sem congelar a tela.',
    everydayAnalogy: 'Abrir 4 caixas no supermercado em vez de fazer todo mundo esperar numa fila única.',
    advancedText:
      'Threads nativas do SO (`std::thread`) para paralelismo CPU-bound (ex.: `rayon`) e tarefas assíncronas cooperativas M:N (`async/await` com `tokio`) para dezenas de milhares de conexões I/O-bound simultâneas.',
    miniExample: 'thread::spawn(move || processar_lote(dados));',
  },
  {
    id: 'data-race',
    term: 'Data Race (Condição de Corrida)',
    shortLabel: 'Data Race',
    category: 'Concorrência',
    beginnerText:
      'É quando duas tarefas tentam alterar o mesmo número ao mesmo tempo sem combinar a vez — gerando contas erradas ou travamentos misteriosos que quase nunca se repetem nos testes.',
    everydayAnalogy: 'Duas pessoas escrevendo números diferentes no mesmo papel ao mesmo tempo e borrando tudo.',
    advancedText:
      'Acesso concorrente não sincronizado à mesma posição de memória onde ao menos um acesso é escrita (Undefined Behavior em C/C++). Em Rust seguro, os marker traits `Send` e `Sync` tornam Data Races impossíveis em tempo de compilação.',
    miniExample: 'Rust exige Arc<Mutex<T>> ou AtomicU64 antes de compilar!',
  },
  {
    id: 'arc-mutex',
    term: 'Arc<Mutex<T>> (Compartilhar com Cadeado)',
    shortLabel: 'Arc & Mutex',
    category: 'Concorrência',
    beginnerText:
      '`Arc` permite que várias tarefas compartilhem um dado juntas com segurança, e `Mutex` coloca um cadeado automático para que só uma tarefa mexa no dado por vez.',
    everydayAnalogy: 'Um diário compartilhado com um único cadeado: quem pega a chave escreve e devolve ao terminar.',
    advancedText:
      '`Arc<T>` realiza contagem de referências atômica thread-safe; `Mutex<T>` encapsula o próprio dado (ao contrário de C++/Java onde o lock fica solto), liberando o `MutexGuard` automaticamente via `Drop` ao sair do escopo.',
    miniExample: 'let contador = Arc::new(Mutex::new(0));',
  },
  {
    id: 'cold-start',
    term: 'Cold Start (Tempo de Arranque)',
    shortLabel: 'Cold Start',
    category: 'Compilação & Velocidade',
    beginnerText:
      'É o tempo que um programa ou função na nuvem leva para "acordar do zero" e responder ao primeiro usuário. Binários Rust acordam em poucos milissegundos.',
    everydayAnalogy: 'Um carro elétrico que arranca no instante em que você pisa no pedal vs um motor que precisa aquecer.',
    advancedText:
      'Crítico em AWS Lambda, Cloudflare Workers, CLIs e auto-scaling. Sem carregamento de VM, classloader ou compilação JIT inicial, executáveis Rust iniciam em ~3–15ms vs centenas de milissegundos em Node/Python/JVM.',
    miniExample: 'AWS Firecracker (Rust): boot de microVM em ~125ms',
  },
  {
    id: 'cargo-crates',
    term: 'Cargo & Crates.io',
    shortLabel: 'Cargo & Crates',
    category: 'Ecossistema',
    beginnerText:
      'Cargo é a ferramenta oficial "tudo-em-um" do Rust que cria o projeto, baixa bibliotecas prontas (`crates`), roda testes e gera o programa final sem dor de cabeça.',
    everydayAnalogy: 'Uma oficina organizada onde todas as chaves, peças e manuais já vêm no mesmo estojo.',
    advancedText:
      'Gerenciador de pacotes, build system, runner de testes/benchmarks e gerador de docs (`cargo doc`) com `Cargo.lock` determinístico. Complementado por `clippy` (linter) e `rustfmt` (formatador padrão).',
    miniExample: 'cargo new · cargo check · cargo test · cargo clippy',
  },
  {
    id: 'wasm',
    term: 'WebAssembly (WASM)',
    shortLabel: 'WebAssembly',
    category: 'Ecossistema',
    beginnerText:
      'Permite rodar código Rust super rápido diretamente dentro do navegador (Chrome, Firefox, Safari) — usado em editores gráficos, jogos e processamento de vídeo online.',
    everydayAnalogy: 'Colocar um motor turbo nativo para rodar com segurança dentro de uma aba do navegador.',
    advancedText:
      'Formato binário portátil com sandbox linear de memória. Como Rust não embarca Garbage Collector, produz módulos `.wasm` minúsculos e previsíveis (usado por Figma, Cloudflare Workers e ferramentas web de alto desempenho).',
    miniExample: 'wasm-pack build --target web -> roda direto no browser',
  },
  {
    id: 'tauri-vs-electron',
    term: 'Tauri (Apps Desktop Ultraleves)',
    shortLabel: 'Tauri vs Electron',
    category: 'Ecossistema',
    beginnerText:
      'Muitos aplicativos de computador (Electron) instalam quase um navegador Chrome inteiro só para abrir uma janela, gastando muita RAM. Com Tauri + Rust, o app pesa poucos megabytes.',
    everydayAnalogy: 'Usar a cozinha que já existe na sua casa em vez de construir uma cozinha nova para cada receita.',
    advancedText:
      'Tauri usa o backend em Rust nativo e a WebView nativa do sistema operacional (WebView2/WKWebView/WebKitGTK), reduzindo instaladores de ~120–160 MB para ~4–10 MB e o consumo ocioso de RAM em até 5×–8×.',
    miniExample: 'Instalador Tauri: ~6 MB vs Electron típico: ~140 MB',
  },
  {
    id: 'unsafe-rust',
    term: 'Unsafe Rust (Escotilha Controlada)',
    shortLabel: 'unsafe',
    category: 'Segurança & Tipos',
    beginnerText:
      'Quando um programador precisa conversar direto com placas de hardware ou código C antigo, Rust permite abrir uma "área sinalizada" chamada `unsafe` — deixando claro onde redobrar a atenção.',
    everydayAnalogy: 'Uma sala técnica com aviso de "alta tensão": 99% do prédio é 100% protegido, e o risco fica isolado ali.',
    advancedText:
      'Blocos `unsafe { ... }` liberam apenas 5 superpoderes (desreferenciar raw pointers, chamar funções FFI/unsafe, acessar static mut, implementar unsafe traits e ler campos de `union`). O Borrow Checker continua ativo, e abstrações seguras encapsulam invariantes auditáveis.',
    miniExample: 'unsafe { /* FFI com C ou driver de hardware auditado */ }',
  },
];

export function normalizeGlossaryText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterGlossaryTerms(
  query: string,
  category: GlossaryCategory | 'Todos'
): GlossaryTerm[] {
  const normQuery = normalizeGlossaryText(query);
  return RUST_GLOSSARY.filter((item) => {
    if (category !== 'Todos' && item.category !== category) return false;
    if (!normQuery) return true;
    const haystack = normalizeGlossaryText(
      `${item.term} ${item.shortLabel} ${item.category} ${item.beginnerText} ${item.everydayAnalogy} ${item.advancedText}`
    );
    return haystack.includes(normQuery);
  });
}
