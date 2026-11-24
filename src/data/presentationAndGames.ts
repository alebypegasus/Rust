export interface PresentationSlide {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  bullets: string[];
  analogyTitle: string;
  analogyText: string;
  flowSteps: string[];
  codeTitle: string;
  code: string;
  playgroundTitle: string;
  jumpToMemory?: boolean;
}

export interface CompileGameRound {
  id: string;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  title: string;
  code: string;
  compiles: boolean;
  explanation: string;
  tip: string;
}

export interface TokenPuzzleRound {
  id: string;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  title: string;
  goal: string;
  codeBefore: string;
  codeAfter: string;
  options: string[];
  correctOption: string;
  explanation: string;
  fullCode: string;
}

export interface OutputQuizRound {
  id: string;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  title: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EcosystemHighlight {
  area: string;
  crates: string;
  summary: string;
  example: string;
}

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    id: 'intro',
    number: '01',
    title: 'Por que Rust existe?',
    subtitle: 'Velocidade de C/C++ com a segurança que linguagens modernas prometem.',
    bullets: [
      'Linguagens como C/C++ dão controle total, mas um descuido gera falhas graves de memória.',
      'Linguagens com Garbage Collector (Java, Python, Go) evitam esses erros, mas têm pausas e uso extra de RAM.',
      'Rust resolve esse dilema: o compilador (rustc) checa a memória antes do programa rodar — sem GC e sem lentidão.',
    ],
    analogyTitle: 'Ideia central para a turma',
    analogyText:
      'Pense no compilador Rust como um revisor rigoroso antes da estreia: dá mais trabalho no ensaio, mas impede o show de cair na frente do público.',
    flowSteps: ['Código .rs', 'Borrow Checker', 'LLVM Nativamente', 'Binário Rápido'],
    codeTitle: 'Primeiro programa em Rust',
    code: `fn main() {
    let linguagem = "Rust";
    let ano_1_0 = 2015;
    println!("Olá, turma! {} nasceu estável em {}.", linguagem, ano_1_0);
}`,
    playgroundTitle: 'Slide 01 — Primeiro Programa',
  },
  {
    id: 'stack-heap',
    number: '02',
    title: 'Stack vs Heap (Onde vivem os dados)',
    subtitle: 'Entender a memória fica simples quando separamos tamanho fixo de tamanho dinâmico.',
    bullets: [
      'Stack (Pilha): super rápida e organizada (LIFO). Guarda números, bools e ponteiros de tamanho fixo.',
      'Heap (Monte): área flexível para textos (String) e listas (Vec) que podem crescer durante a execução.',
      'Em Rust, cada dado na Heap tem um "cabeçalho" pequeno na Stack apontando para onde os bytes estão.',
    ],
    analogyTitle: 'Analogia rápida',
    analogyText:
      'A Stack é como uma pilha de bandejas no refeitório (você só pega e devolve do topo). A Heap é um depósito onde você reserva uma prateleira do tamanho que precisar.',
    flowSteps: ['i32 -> direto na Stack', 'String -> cabeçalho na Stack', 'Texto -> bytes na Heap'],
    codeTitle: 'Stack e Heap lado a lado',
    code: `fn main() {
    let idade: i32 = 21; // vive 100% na Stack
    let mut nome = String::from("Turma Rust"); // texto na Heap
    nome.push_str(" 2026");
    println!("{} tem {} chars", nome, idade);
}`,
    playgroundTitle: 'Slide 02 — Stack vs Heap',
    jumpToMemory: true,
  },
  {
    id: 'ownership',
    number: '03',
    title: 'Ownership: Um Dono por Vez',
    subtitle: 'A regra de ouro que elimina Garbage Collector e vazamentos de memória.',
    bullets: [
      'Todo valor na memória tem exatamente UM dono (variável responsável).',
      'Quando você faz `let b = a;` com uma String, a posse é transferida (Move) e `a` não pode mais ser usada.',
      'Quando o dono sai do bloco `{ }`, Rust chama `drop()` automaticamente e libera a memória na hora.',
    ],
    analogyTitle: 'Por que isso evita bugs?',
    analogyText:
      'Se duas variáveis achassem que são donas da mesma memória, ambas tentariam apagá-la ao final da função (Double Free). Com dono único, isso é impossível.',
    flowSteps: ['let a = String', 'let b = a (Move)', 'a fica inativa', 'fim do bloco -> drop(b)'],
    codeTitle: 'Transferência de posse (Move)',
    code: `fn main() {
    let original = String::from("Chave Mestra");
    let novo_dono = original; // Move!
    // println!("{}", original); // <- ERRO: original já foi movida!
    println!("Dono atual: {}", novo_dono);
}`,
    playgroundTitle: 'Slide 03 — Ownership e Move',
    jumpToMemory: true,
  },
  {
    id: 'borrowing',
    number: '04',
    title: 'Borrowing: Emprestar sem Doar',
    subtitle: 'Use referências (&T e &mut T) para ler ou editar dados sem perder a posse.',
    bullets: [
      'Passar `&texto` empresta leitura: várias partes do código podem ler ao mesmo tempo.',
      'Passar `&mut texto` empresta escrita exclusiva: apenas UMA referência mutável pode existir por vez.',
      'Regra de segurança: muitos leitores (&T) OU um único escritor (&mut T) — nunca os dois juntos!',
    ],
    analogyTitle: 'Regra do quadro branco',
    analogyText:
      'Vários alunos podem olhar e ler o quadro branco juntos (&T). Mas na hora de apagar e escrever (&mut T), só uma pessoa segura o pincel por vez.',
    flowSteps: ['Dono (mut s)', 'Empréstimo &s (leitura)', 'ou &mut s (1 escritor)', 'Devolução automática'],
    codeTitle: 'Referências seguras em ação',
    code: `fn adicionar_nota(texto: &mut String) {
    texto.push_str(" — aprovado!");
}

fn main() {
    let mut projeto = String::from("Lab Rust");
    adicionar_nota(&mut projeto); // empresta para editar
    println!("Resultado: {}", &projeto); // empresta para ler
}`,
    playgroundTitle: 'Slide 04 — Borrowing',
    jumpToMemory: true,
  },
  {
    id: 'match-option',
    number: '05',
    title: 'Adeus Null: Option, Result e Match',
    subtitle: 'Erros e valores ausentes são tratados de forma explícita e segura.',
    bullets: [
      'Rust não tem `null` nem `undefined` soltos que quebram seu programa em produção.',
      'Se algo pode não existir, usa-se `Option<T>` (`Some(valor)` ou `None`).',
      'Se algo pode falhar, usa-se `Result<T, E>` (`Ok(valor)` ou `Err(erro)`), e o `match` obriga a tratar todos os casos.',
    ],
    analogyTitle: 'Zero surpresas em produção',
    analogyText:
      'Em vez de descobrir um NullPointerException quando o usuário clica no botão, o compilador exige que você decida o que fazer quando o dado não vier.',
    flowSteps: ['Operação', 'Option / Result', 'match exaustivo', 'Programa resiliente'],
    codeTitle: 'Pattern Matching com Option',
    code: `fn buscar_aluno(id: u32) -> Option<&'static str> {
    match id {
        1 => Some("Ana"),
        2 => Some("Lucas"),
        _ => None,
    }
}

fn main() {
    let nome = buscar_aluno(3).unwrap_or("Visitante");
    println!("Boas-vindas, {}!", nome);
}`,
    playgroundTitle: 'Slide 05 — Option e Match',
  },
  {
    id: 'concurrency',
    number: '06',
    title: 'Concorrência sem Medo',
    subtitle: 'O mesmo Borrow Checker que protege sua memória impede brigas entre threads.',
    bullets: [
      'Em muitas linguagens, compartilhar dados entre threads gera bugs difíceis de reproduzir (Data Races).',
      'Em Rust, tipos marcados como `Send` e `Sync` garantem em compilação quem pode cruzar threads.',
      'Para compartilhar e alterar com segurança entre threads, combinamos `Arc` (contagem atômica) + `Mutex`.',
    ],
    analogyTitle: 'Fearless Concurrency',
    analogyText:
      'Se duas threads tentarem alterar a mesma variável sem proteção, o código nem sequer compila. Você ganha performance multi-core sem perder o sono.',
    flowSteps: ['Arc::new(Mutex)', 'Clonar ponteiro', 'thread::spawn', 'Lock seguro'],
    codeTitle: 'Contador seguro entre threads',
    code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let placar = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..4 {
        let p = Arc::clone(&placar);
        handles.push(thread::spawn(move || { *p.lock().unwrap() += 1; }));
    }
    for h in handles { h.join().unwrap(); }
    println!("Total final: {}", *placar.lock().unwrap());
}`,
    playgroundTitle: 'Slide 06 — Concorrência Segura',
  },
];

export const COMPILE_GAME_ROUNDS: CompileGameRound[] = [
  {
    id: 'cg-1',
    difficulty: 'Fácil',
    title: 'Números inteiros fazem cópia ou move?',
    code: `fn main() {
    let x = 42;
    let y = x;
    println!("x = {}, y = {}", x, y);
}`,
    compiles: true,
    explanation: 'Compila liso! Tipos primitivos como i32 implementam o trait Copy: atribuir `y = x` apenas copia o número na Stack.',
    tip: 'Tipos simples de tamanho fixo (i32, f64, bool, char) têm cópia automática barata.',
  },
  {
    id: 'cg-2',
    difficulty: 'Fácil',
    title: 'E com String após atribuição?',
    code: `fn main() {
    let a = String::from("Rust");
    let b = a;
    println!("{} e {}", a, b);
}`,
    compiles: false,
    explanation: 'Erro E0382 (Borrow of moved value)! `String` não é Copy: `let b = a` moveu a posse para `b`, invalidando `a`.',
    tip: 'Use `&a` para emprestar ou `a.clone()` se realmente precisar duplicar o texto.',
  },
  {
    id: 'cg-3',
    difficulty: 'Fácil',
    title: 'Alterando variável sem `mut`',
    code: `fn main() {
    let pontos = 10;
    pontos += 5;
    println!("{}", pontos);
}`,
    compiles: false,
    explanation: 'Erro E0384! Em Rust, variáveis são imutáveis por padrão. Faltou escrever `let mut pontos = 10;`.',
    tip: 'Imutabilidade por padrão evita alterações acidentais no estado do programa.',
  },
  {
    id: 'cg-4',
    difficulty: 'Fácil',
    title: 'Vários leitores ao mesmo tempo',
    code: `fn main() {
    let livro = String::from("The Rust Book");
    let r1 = &livro;
    let r2 = &livro;
    println!("{} | {}", r1, r2);
}`,
    compiles: true,
    explanation: 'Compila! Você pode criar quantas referências imutáveis (`&T`) quiser ao mesmo tempo, pois ninguém está alterando o dado.',
    tip: 'Múltiplas leituras simultâneas são 100% seguras.',
  },
  {
    id: 'cg-5',
    difficulty: 'Médio',
    title: 'Leitor + Escritor simultâneos',
    code: `fn main() {
    let mut frase = String::from("Olá");
    let leitor = &frase;
    let escritor = &mut frase;
    escritor.push_str("!");
    println!("{}", leitor);
}`,
    compiles: false,
    explanation: 'Erro E0502! `leitor` (&frase) ainda será usado no println!, então não pode existir um `&mut frase` ativo ao mesmo tempo.',
    tip: 'Regra de ouro: vários `&T` OU um único `&mut T` ativos no mesmo trecho.',
  },
  {
    id: 'cg-6',
    difficulty: 'Médio',
    title: 'Shadowing trocando o tipo',
    code: `fn main() {
    let entrada = "123";
    let entrada = entrada.len();
    println!("Tamanho: {}", entrada);
}`,
    compiles: true,
    explanation: 'Compila perfeitamente! Shadowing com `let` cria uma nova variável com o mesmo nome, permitindo até mudar o tipo de `&str` para `usize`.',
    tip: 'Diferente de `mut`, `let` cria uma nova ligação sem precisar inventar `entrada_str` e `entrada_len`.',
  },
  {
    id: 'cg-7',
    difficulty: 'Médio',
    title: 'Retornando referência para variável local',
    code: `fn criar_texto() -> &String {
    let s = String::from("Temporário");
    &s
}`,
    compiles: false,
    explanation: 'Erro de Lifetime (E0106)! `s` morre ao fim de `criar_texto()`, então `&s` apontaria para memória liberada (dangling pointer).',
    tip: 'Nesse caso, retorne a `String` inteira (movendo a posse para fora da função).',
  },
  {
    id: 'cg-8',
    difficulty: 'Difícil',
    title: 'NLL — Leitor termina antes da escrita',
    code: `fn main() {
    let mut nome = String::from("Rust");
    let r = &nome;
    println!("Antes: {}", r); // último uso de r
    nome.push_str("Lab");
    println!("Depois: {}", nome);
}`,
    compiles: true,
    explanation: 'Compila! Graças ao Non-Lexical Lifetimes (NLL), o empréstimo `r` termina logo após o primeiro `println!`, liberando `nome` para mutação.',
    tip: 'O compilador analisa até onde a referência é realmente usada, não só o fim das chaves.',
  },
  {
    id: 'cg-9',
    difficulty: 'Difícil',
    title: 'Match incompleto sem todos os casos',
    code: `fn descrever(n: Option<i32>) -> &'static str {
    match n {
        Some(x) if x > 0 => "Positivo",
        None => "Vazio",
    }
}`,
    compiles: false,
    explanation: 'Erro E0004 (pattern not covered)! E se `n` for `Some(0)` ou `Some(-5)`? O `match` em Rust exige cobrir 100% dos casos possíveis.',
    tip: 'Adicione um braço `Some(_) => "Zero ou negativo"` para fechar a exaustividade.',
  },
];

export const TOKEN_PUZZLE_ROUNDS: TokenPuzzleRound[] = [
  {
    id: 'tp-1',
    difficulty: 'Fácil',
    title: 'Liberar edição na variável',
    goal: 'Faça o placar aumentar sem erro de imutabilidade.',
    codeBefore: 'let ',
    codeAfter: ` placar = 10;
placar += 5;
println!("Placar: {}", placar);`,
    options: ['mut', 'var', 'ref', '&mut'],
    correctOption: 'mut',
    explanation: 'Em Rust, `let mut` declara que aquela variável pode ter seu valor modificado depois.',
    fullCode: `fn main() {\n    let mut placar = 10;\n    placar += 5;\n    println!("Placar: {}", placar);\n}`,
  },
  {
    id: 'tp-2',
    difficulty: 'Fácil',
    title: 'Emprestar sem perder a String',
    goal: 'Imprima o tamanho do texto sem mover a posse da função main.',
    codeBefore: `fn contar(t: `,
    codeAfter: `String) -> usize { t.len() }

fn main() {
    let msg = String::from("Rust");
    println!("{} chars de {}", contar(&msg), msg);
}`,
    options: ['&', 'mut', '*', 'Box<'],
    correctOption: '&',
    explanation: 'Receber `&String` faz um empréstimo somente leitura: `msg` continua válida na linha seguinte!',
    fullCode: `fn contar(t: &String) -> usize { t.len() }\n\nfn main() {\n    let msg = String::from("Rust");\n    println!("{} chars de {}", contar(&msg), msg);\n}`,
  },
  {
    id: 'tp-3',
    difficulty: 'Médio',
    title: 'Duplicar explicitamente na Heap',
    goal: 'Crie uma cópia independente da String para manter ambas as variáveis válidas.',
    codeBefore: `let a = String::from("Turma");
let b = a.`,
    codeAfter: `();
println!("{} e {}", a, b);`,
    options: ['clone', 'copy', 'borrow', 'move'],
    correctOption: 'clone',
    explanation: '`.clone()` cria explicitamente uma cópia profunda na Heap, deixando `a` e `b` com donos independentes.',
    fullCode: `fn main() {\n    let a = String::from("Turma");\n    let b = a.clone();\n    println!("{} e {}", a, b);\n}`,
  },
  {
    id: 'tp-4',
    difficulty: 'Médio',
    title: 'Empréstimo para modificar lista',
    goal: 'Permita que a função `adicionar_item` insira um número no Vec.',
    codeBefore: `fn adicionar(v: &mut Vec<i32>) { v.push(99); }

fn main() {
    let mut lista = vec![1, 2];
    adicionar(`,
    codeAfter: `lista);
    println!("{:?}", lista);
}`,
    options: ['&mut ', '&', 'mut ', '*'],
    correctOption: '&mut ',
    explanation: 'Para satisfazer o parâmetro `&mut Vec<i32>`, passamos uma referência mutável explícita com `&mut lista`.',
    fullCode: `fn adicionar(v: &mut Vec<i32>) { v.push(99); }\n\nfn main() {\n    let mut lista = vec![1, 2];\n    adicionar(&mut lista);\n    println!("{:?}", lista);\n}`,
  },
  {
    id: 'tp-5',
    difficulty: 'Médio',
    title: 'Valor padrão seguro para Option',
    goal: 'Evite pânico quando `nota` for `None`, retornando 0.',
    codeBefore: `let nota: Option<i32> = None;
let final_nota = nota.`,
    codeAfter: `(0);
println!("Nota: {}", final_nota);`,
    options: ['unwrap_or', 'unwrap', 'expect', 'clone'],
    correctOption: 'unwrap_or',
    explanation: '`.unwrap_or(0)` substitui `None` por `0` sem risco de panic em tempo de execução.',
    fullCode: `fn main() {\n    let nota: Option<i32> = None;\n    let final_nota = nota.unwrap_or(0);\n    println!("Nota: {}", final_nota);\n}`,
  },
  {
    id: 'tp-6',
    difficulty: 'Difícil',
    title: 'Compartilhar contador entre threads',
    goal: 'Escolha o ponteiro inteligente thread-safe para enviar entre threads.',
    codeBefore: `use std::sync::`,
    codeAfter: `;
let dado = Arc::new(10);`,
    options: ['Arc', 'Rc', 'Cell', 'RefCell'],
    correctOption: 'Arc',
    explanation: '`Arc` (Atomic Reference Counted) implementa `Send` + `Sync`, enquanto `Rc` não é seguro entre threads.',
    fullCode: `use std::sync::Arc;\nuse std::thread;\n\nfn main() {\n    let dado = Arc::new(10);\n    let d2 = Arc::clone(&dado);\n    thread::spawn(move || println!("Na thread: {}", d2)).join().unwrap();\n}`,
  },
];

export const OUTPUT_QUIZ_ROUNDS: OutputQuizRound[] = [
  {
    id: 'oq-1',
    difficulty: 'Fácil',
    title: 'Shadowing dentro e fora do bloco',
    code: `fn main() {
    let x = 10;
    {
        let x = x + 5;
        print!("{}-", x);
    }
    println!("{}", x);
}`,
    options: ['15-15', '15-10', '10-15', 'Erro de compilação'],
    correctIndex: 1,
    explanation: 'O `let x` interno vale apenas dentro das chaves `{ }`. Ao sair do bloco, o `x` externo (10) continua intacto!',
  },
  {
    id: 'oq-2',
    difficulty: 'Fácil',
    title: 'Range exclusivo vs inclusivo',
    code: `fn main() {
    let soma: i32 = (1..=4).sum();
    println!("{}", soma);
}`,
    options: ['6', '10', '4', '14'],
    correctIndex: 1,
    explanation: '`1..=4` inclui o 4 (`1 + 2 + 3 + 4 = 10`). Se fosse `1..4`, somaria apenas até 3 (resultado 6).',
  },
  {
    id: 'oq-3',
    difficulty: 'Médio',
    title: 'Iterador com filter e map',
    code: `fn main() {
    let res: Vec<i32> = [1, 2, 3, 4]
        .iter()
        .filter(|&&n| n % 2 == 0)
        .map(|&n| n * 10)
        .collect();
    println!("{:?}", res);
}`,
    options: ['[10, 20, 30, 40]', '[20, 40]', '[2, 4]', '[10, 30]'],
    correctIndex: 1,
    explanation: '`filter` mantém apenas os pares (2 e 4), e `map` multiplica cada um por 10 -> `[20, 40]`.',
  },
  {
    id: 'oq-4',
    difficulty: 'Médio',
    title: 'Bloco if como expressão',
    code: `fn main() {
    let modo_turbo = true;
    let pontos = if modo_turbo { 100 } else { 50 };
    println!("{} pts", pontos * 2);
}`,
    options: ['100 pts', '200 pts', '50 pts', 'Erro de sintaxe'],
    correctIndex: 1,
    explanation: 'Em Rust, `if` retorna um valor! Como `modo_turbo` é true, `pontos` vale 100, e `100 * 2 = 200 pts`.',
  },
  {
    id: 'oq-5',
    difficulty: 'Difícil',
    title: 'Option::map encadeado',
    code: `fn main() {
    let valor = Some(7)
        .map(|n| n + 3)
        .filter(|&n| n > 20)
        .unwrap_or(99);
    println!("{}", valor);
}`,
    options: ['10', '20', '99', 'None'],
    correctIndex: 2,
    explanation: '`Some(7)` vira `Some(10)`. O `filter` checa `10 > 20` (falso) e transforma em `None`. Por fim, `unwrap_or(99)` retorna `99`!',
  },
];

export const ECOSYSTEM_HIGHLIGHTS: EcosystemHighlight[] = [
  {
    area: 'Web & APIs',
    crates: 'Axum · Actix Web · Serde',
    summary: 'Servidores HTTP de altíssima vazão com tipagem forte em rotas e JSON automático.',
    example: 'APIs REST, WebSockets e microsserviços em produção',
  },
  {
    area: 'Desktop & Interfaces',
    crates: 'Tauri · egui · Iced',
    summary: 'Aplicativos leves que usam poucos megabytes de RAM sem empacotar um navegador inteiro.',
    example: 'Apps multiplataforma, editores e ferramentas técnicas',
  },
  {
    area: 'Banco de Dados',
    crates: 'SQLx · Diesel · rusqlite',
    summary: 'Consultas SQL validadas durante a compilação antes mesmo do sistema ir ao ar.',
    example: 'Postgres, MySQL e SQLite embarcado com segurança',
  },
  {
    area: 'Concorrência & Terminal',
    crates: 'Tokio · Rayon · Clap',
    summary: 'Async I/O escalável, paralelismo automático de CPU com `.par_iter()` e CLIs instantâneas.',
    example: 'Ripgrep, ferramentas DevOps e processamento paralelo',
  },
];
