export type KeynoteVisualType =
  | 'opening-dilemma'
  | 'history-adoption'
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
  }[];
  analogyTitle: string;
  analogyText: string;
  codeTitle: string;
  code: string;
  narrationScript: string;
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
          'Historicamente, você escolhia entre performance extrema (C/C++, sujeito a falhas críticas de memória) ou segurança com Garbage Collector (Java, Python, Go, com pausas e maior consumo de RAM).',
      },
      {
        label: 'A virada de chave do Rust',
        detail:
          'Rust prova a segurança da memória em tempo de compilação através do Borrow Checker — gerando binários nativos ultrarrápidos sem precisar de Garbage Collector.',
      },
      {
        label: 'Aprovada pela indústria',
        detail:
          'Eleita a linguagem mais admirada pelos desenvolvedores há anos consecutivos e adotada em componentes críticos de sistemas operacionais, nuvem e navegadores.',
      },
    ],
    analogyTitle: 'Analogia para a turma',
    analogyText:
      'Imagine um engenheiro estrutural revisando a planta de uma ponte antes de construir: dá um pouco mais de rigor no projeto, mas garante que ela não desabe quando os carros passarem.',
    codeTitle: 'Olá, turma — binário nativo e seguro',
    code: `fn main() {
    let linguagem = "Rust";
    let pilares = ["Performance", "Segurança", "Controle"];
    println!("Bem-vindos à apresentação de {}!", linguagem);
    println!("Pilares: {:?}", pilares);
}`,
    narrationScript:
      'Olá professor e turma! Sejam muito bem-vindos à nossa apresentação sobre Rust. Durante décadas, a engenharia de software viveu um grande dilema: linguagens como C e C++ entregavam velocidade máxima, mas deixavam brechas graves de memória; já linguagens com Garbage Collector traziam segurança, mas custavam mais memória RAM e pausas inesperadas. Rust nasceu para quebrar essa escolha impossível, entregando performance nativa de baixo nível com segurança verificada ainda na compilação.',
    presenterNote:
      'Dê boas-vindas ao professor e à turma. Destaque os 3 pilares no diagrama interativo ao lado.',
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
      },
      {
        label: '70% das falhas de segurança',
        detail:
          'Estudos da Microsoft e do Google mostraram que cerca de 70% das vulnerabilidades críticas de segurança em grandes bases C/C++ vinham de erros de memória — exatamente o que Rust bloqueia.',
      },
      {
        label: 'Presente no mundo real',
        detail:
          'Hoje Rust está no Kernel Linux, no Windows, no Android, nos servidores da AWS, Discord, Cloudflare, Dropbox e em ferramentas modernas de IA e Web.',
      },
    ],
    analogyTitle: 'Por que empresas gigantes migram?',
    analogyText:
      'O Discord trocou um serviço crítico de Go para Rust e eliminou picos periódicos de latência causados pelo coletor de lixo, reduzindo também o uso de CPU.',
    codeTitle: 'Cargo: gerenciador unificado de projetos',
    code: `# Com um único ecossistema integrado:
cargo new meu_projeto   # cria o projeto
cargo test              # executa testes unitários
cargo build --release   # gera binário otimizado via LLVM`,
    narrationScript:
      'Rust começou em 2006 como um projeto pessoal de Graydon Hoare e ganhou força dentro da Mozilla até chegar à versão 1.0 em 2015. Por que empresas como Google, Microsoft, Amazon e até o próprio Kernel do Linux adotaram Rust? Porque cerca de setenta por cento das vulnerabilidades graves de sistemas vêm de erros de gerenciamento de memória. Rust resolve isso na raiz e ainda oferece o Cargo, uma das melhores ferramentas de build e pacotes do mercado.',
    presenterNote:
      'Clique nos marcos da linha do tempo ao lado para mostrar a evolução de 2006 até hoje.',
  },
  {
    id: 'stack-heap',
    number: '03',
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
      },
      {
        label: 'Heap (Monte — flexível)',
        detail:
          'Usada para textos que crescem (String) e listas dinâmicas (Vec). O sistema reserva um bloco sob medida e devolve um endereço de memória (ponteiro).',
      },
      {
        label: 'Ponteiro Inteligente na Stack',
        detail:
          'Uma String guarda na Stack apenas 3 informações fixas: ptr (endereço na Heap), len (tamanho usado) e capacity (espaço reservado).',
      },
    ],
    analogyTitle: 'Analogia do restaurante',
    analogyText:
      'A Stack é uma pilha de pratos: pegar e devolver do topo é instantâneo. A Heap é pedir uma mesa para um grupo: o garçom procura um espaço compatível e anota o número da mesa para você.',
    codeTitle: 'Stack e Heap trabalhando juntos',
    code: `fn main() {
    let nota: i32 = 10;                 // 100% na Stack (4 bytes)
    let mut curso = String::from("Rust"); // ptr+len+cap na Stack; texto na Heap
    curso.push_str(" na Prática");        // cresce dinamicamente na Heap
    println!("{} — nota {}", curso, nota);
}`,
    narrationScript:
      'Antes de falar de Ownership, precisamos visualizar como a memória do computador funciona. Na Stack, que é uma pilha super rápida, ficam dados de tamanho fixo como números inteiros e booleanos. Já na Heap ficam dados que podem crescer durante a execução, como uma String ou um vetor. Em Rust, uma String mantém um pequeno cabeçalho na Stack com ponteiro, tamanho e capacidade, apontando para os caracteres guardados lá na Heap.',
    presenterNote:
      'Use o botão "Alocar / Crescer String" na animação ao lado para mostrar a Heap reagindo.',
  },
  {
    id: 'ownership',
    number: '04',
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
      },
      {
        label: 'Regra 2: Só existe UM dono por vez (Move)',
        detail:
          'Ao fazer `let b = a;` com uma String, a posse é transferida (Move) para `b`. A variável `a` é desativada na hora pelo compilador.',
      },
      {
        label: 'Regra 3: Saiu do escopo, liberou (Drop)',
        detail:
          'Assim que a variável dona chega ao fechamento `}` do bloco, Rust insere automaticamente o `drop()`, limpando a Heap de forma determinística.',
      },
    ],
    analogyTitle: 'Por que o Move salva o programa?',
    analogyText:
      'Se duas variáveis achassem que são donas do mesmo texto na Heap, ambas tentariam apagar o mesmo endereço no fim da função — causando o temido erro de Double Free.',
    codeTitle: 'Semântica Move na prática',
    code: `fn main() {
    let a = String::from("Seminário Rust");
    let b = a; // Move! Agora 'b' é o único dono

    // println!("{}", a); // <- Erro de compilação E0382!
    println!("Dono ativo: {}", b);
} // fim do escopo -> drop(b) libera a Heap automaticamente`,
    narrationScript:
      'Aqui está o coração de Rust: o sistema de Ownership, ou posse. Ele segue três regras muito claras: primeiro, todo valor tem um dono; segundo, só pode existir um único dono por vez; terceiro, quando o dono sai do bloco de código, Rust libera a memória automaticamente com o drop. Quando fazemos let b igual a, com uma String, a posse é movida para b e a deixa de ser válida. Assim, é matematicamente impossível liberar a mesma memória duas vezes.',
    presenterNote:
      'Clique em "Simular Move -> Drop" no painel interativo para a turma ver a posse mudando de mão!',
  },
  {
    id: 'borrowing',
    number: '05',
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
      },
      {
        label: 'Empréstimo Mutável (`&mut T`)',
        detail:
          'Permite modificar o dado original, mas exige exclusividade: apenas UM escritor pode estar ativo por vez.',
      },
      {
        label: 'Lifetimes garantem referências válidas',
        detail:
          'O Borrow Checker prova que nenhuma referência vive mais tempo do que o dado original — eliminando ponteiros pendentes (Dangling Pointers).',
      },
    ],
    analogyTitle: 'A regra do quadro branco na sala',
    analogyText:
      'Toda a turma pode ler o quadro branco ao mesmo tempo (`&T`). Mas na hora de apagar e escrever algo novo (`&mut T`), só uma pessoa segura o pincel por vez para ninguém ler metade apagada!',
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
    presenterNote:
      'Alterne entre "Modo Leitores (&T)", "Modo Escritor (&mut T)" e "Conflito Bloqueado" no simulador.',
  },
  {
    id: 'option-result',
    number: '06',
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
      },
      {
        label: 'Erros tratados sem exceções ocultas',
        detail:
          'Operações que podem falhar (abrir arquivo, rede, parse) retornam `Result<T, E>` (`Ok` ou `Err`), propagados com elegância usando o operador `?`.',
      },
      {
        label: 'Pattern Matching exaustivo',
        detail:
          'A expressão `match` obriga você a cobrir todos os cenários possíveis — se esquecer um caso, o compilador avisa imediatamente.',
      },
    ],
    analogyTitle: 'Por que isso reduz bugs em produção?',
    analogyText:
      'Em vez de descobrir uma tela branca quando um dado vem vazio no computador do usuário, o compilador pede que você decida o plano B antes mesmo de publicar.',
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
    presenterNote:
      'Clique nos cenários "Some(10)", "None" e "Err" no painel interativo para ver o match em ação.',
  },
  {
    id: 'concorrencia',
    number: '07',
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
      },
      {
        label: 'Fearless Concurrency',
        detail:
          'As mesmas regras de Ownership impedem duas threads de modificarem a mesma memória sem sincronização (Data Races não compilam!).',
      },
      {
        label: 'Traits `Send` e `Sync` + `Arc<Mutex<T>>`',
        detail:
          'O sistema de tipos sabe exatamente o que pode cruzar threads com segurança — permitindo explorar todos os núcleos da CPU com tranquilidade.',
      },
    ],
    analogyTitle: 'O compilador como copiloto multi-core',
    analogyText:
      'Em muitas linguagens, bugs de concorrência só aparecem uma vez por mês em produção. Em Rust, o compilador detecta a condição de corrida na sua mesa, em milissegundos.',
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
    presenterNote:
      'Dispare a simulação paralela ao lado para mostrar as 4 threads sincronizando sem colisões.',
  },
  {
    id: 'encerramento',
    number: '08',
    chapter: 'Ecossistema & Hora da Prática',
    title: 'Onde Rust brilha — e agora, vamos explorar o RustLab!',
    subtitle:
      'Da teoria à prática: o sistema completo de estudo, jogos, memória e compilador real está pronto.',
    visualType: 'ecosystem-launch',
    keyPoints: [
      {
        label: 'Web, Desktop, Banco e IA/CLI',
        detail:
          'Frameworks modernos como Axum e Actix (Web), Tauri e egui (Desktop leve), SQLx (SQL checado na compilação), Tokio/Rayon (Async e Paralelismo).',
      },
      {
        label: 'Tudo pronto no RustLab',
        detail:
          'Ao encerrar esta apresentação, vocês entram no portal completo RustLab com guia técnico, jogos interativos, visualizador de memória, benchmarks reais e Playground sincronizado.',
      },
      {
        label: 'Vamos testar juntos agora!',
        detail:
          'Clique no botão abaixo para abrir o RustLab completo e convidar a turma para brincar nos jogos, inspecionar a Heap e rodar código Rust real ao vivo.',
      },
    ],
    analogyTitle: 'Obrigado, professor e turma!',
    analogyText:
      'A melhor forma de aprender Rust não é só ler slides — é enfrentar o Borrow Checker se divertindo. Vamos abrir o RustLab agora!',
    codeTitle: 'Próximo passo: colocar a mão no código!',
    code: `fn main() {
    let turma_pronta = true;
    if turma_pronta {
        println!("Iniciando RustLab completo: guia, jogos e compilador real!");
    }
}`,
    narrationScript:
      'Para fechar, Rust hoje brilha em todas as frentes: servidores web altíssima performance com Axum, aplicativos desktop super leves com Tauri, bancos de dados seguros com SQLx e ferramentas de terminal ultrarrápidas. Muito obrigado professor e turma pela atenção! Agora clique no botão Abrir Sistema RustLab Completo para explorar toda a documentação interativa, jogar na nossa arena de desafios, visualizar a memória passo a passo e executar código Rust de verdade!',
    presenterNote:
      'Agradeça ao professor e à turma e clique em "Abrir Sistema RustLab Completo" para iniciar a parte interativa!',
  },
];
