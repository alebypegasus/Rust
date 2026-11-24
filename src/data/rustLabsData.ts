export interface PlaygroundExample {
  id: string;
  title: string;
  category: string;
  code: string;
}

export interface BattleChallenge {
  id: string;
  number: string;
  name: string;
  category: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado' | 'Especialista';
  prompt: string;
  starterCode: string;
  testHarness: string;
  referenceSolution: string;
  evaluationHints: string[];
}

export interface BenchmarkSuite {
  id: string;
  name: string;
  category: string;
  description: string;
  operationsPerSample: number;
  rustHarnessCode: string;
}

export interface EcosystemItem {
  name: string;
  kind: 'Framework' | 'Biblioteca';
  architecture: string;
  purpose: string;
  performanceProfile: string;
  maturity: string;
  community: string;
  easeOfUse: string;
  learningCurve: 'Suave' | 'Moderada' | 'Ingreme';
  strengths: string[];
  limitations: string[];
  useCases: string;
  metrics: {
    performance: number;
    maturidade: number;
    comunidade: number;
    facilidade: number;
    arquitetura: number;
  };
}

export interface EcosystemCategory {
  id: string;
  label: string;
  summary: string;
  items: EcosystemItem[];
}

export interface VisualDemo {
  id: string;
  title: string;
  concept: string;
  code: string;
  output: string;
  explanation: string;
  steps: { label: string; detail: string; highlight: string }[];
}

export interface QuickChallenge {
  id: string;
  type:
    | 'Múltipla escolha'
    | 'Verdadeiro ou falso'
    | 'Identificação de erros'
    | 'Previsão de saída'
    | 'Completar código'
    | 'Corrigir código'
    | 'Explicar conceitos'
    | 'Desafio prático';
  level: 'Iniciante' | 'Intermediário' | 'Avançado' | 'Especialista';
  title: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PLAYGROUND_EXAMPLES: PlaygroundExample[] = [
  {
    id: 'hello-world',
    title: 'Hello World',
    category: 'Fundamentos',
    code: `fn main() {
    println!("Olá, turma de Rust! Compilação segura e nativa.");
}`,
  },
  {
    id: 'variaveis',
    title: 'Variáveis e Mutabilidade',
    category: 'Fundamentos',
    code: `fn main() {
    let curso = "Engenharia com Rust";
    let mut aula = 1;
    aula += 1;
    let aula = format!("Aula #{}", aula); // shadowing
    println!("{} — {}", curso, aula);
}`,
  },
  {
    id: 'tipos-dados',
    title: 'Tipos de dados',
    category: 'Fundamentos',
    code: `fn main() {
    let inteiro: i64 = 1_000_000;
    let flutuante: f64 = 3.14159;
    let ativo: bool = true;
    let simbolo: char = '🦀';
    let tupla: (&str, u16) = ("Rust", 2021);
    println!("{} | {:.2} | {} | {} | {:?}", inteiro, flutuante, ativo, simbolo, tupla);
}`,
  },
  {
    id: 'funcoes',
    title: 'Funções e Expressões',
    category: 'Fundamentos',
    code: `fn calcular_imc(peso_kg: f64, altura_m: f64) -> f64 {
    peso_kg / (altura_m * altura_m)
}

fn main() {
    let imc = calcular_imc(72.0, 1.75);
    println!("IMC calculado: {:.2}", imc);
}`,
  },
  {
    id: 'loops',
    title: 'Loops e Ranges',
    category: 'Fundamentos',
    code: `fn main() {
    let mut soma = 0;
    for n in 1..=10 {
        soma += n;
    }
    let primeiro_multiplo = (1..).find(|&x| x % 7 == 0 && x % 5 == 0);
    println!("Soma 1..=10 = {} | Primeiro múltiplo de 5 e 7 = {:?}", soma, primeiro_multiplo);
}`,
  },
  {
    id: 'ownership',
    title: 'Ownership e Move',
    category: 'Memória',
    code: `fn receber_posse(nome: String) {
    println!("Posse recebida: {}", nome);
}

fn main() {
    let projeto = String::from("RustLab");
    let copia = projeto.clone();
    receber_posse(projeto);
    // 'projeto' foi movido; 'copia' permanece válida!
    println!("Cópia preservada: {}", copia);
}`,
  },
  {
    id: 'borrowing',
    title: 'Borrowing (&T e &mut T)',
    category: 'Memória',
    code: `fn anexar_versao(s: &mut String) {
    s.push_str(" 2024");
}

fn main() {
    let mut titulo = String::from("Edition");
    anexar_versao(&mut titulo);
    let leitura = &titulo;
    println!("Resultado: {}", leitura);
}`,
  },
  {
    id: 'structs',
    title: 'Structs e Métodos',
    category: 'Modelagem',
    code: `#[derive(Debug)]
struct Retangulo {
    largura: u32,
    altura: u32,
}

impl Retangulo {
    fn area(&self) -> u32 {
        self.largura * self.altura
    }
    fn cabe_em(&self, outro: &Retangulo) -> bool {
        self.largura <= outro.largura && self.altura <= outro.altura
    }
}

fn main() {
    let a = Retangulo { largura: 30, altura: 50 };
    let b = Retangulo { largura: 20, altura: 40 };
    println!("Área de a: {} | b cabe em a? {}", a.area(), b.cabe_em(&a));
}`,
  },
  {
    id: 'enums',
    title: 'Enums e Pattern Matching',
    category: 'Modelagem',
    code: `enum Comando {
    Iniciar,
    Mover { x: i32, y: i32 },
    Mensagem(String),
}

fn executar(cmd: Comando) {
    match cmd {
        Comando::Iniciar => println!("Sistema iniciado"),
        Comando::Mover { x, y } => println!("Movendo para ({}, {})", x, y),
        Comando::Mensagem(txt) => println!("Aviso: {}", txt),
    }
}

fn main() {
    executar(Comando::Iniciar);
    executar(Comando::Mover { x: 10, y: 24 });
    executar(Comando::Mensagem(String::from("Pipeline OK")));
}`,
  },
  {
    id: 'traits',
    title: 'Traits e Polimorfismo',
    category: 'Abstração',
    code: `trait Descritivel {
    fn descrever(&self) -> String;
}

struct Crate { nome: &'static str, versao: &'static str }

impl Descritivel for Crate {
    fn descrever(&self) -> String {
        format!("{} v{}", self.nome, self.versao)
    }
}

fn exibir(item: &impl Descritivel) {
    println!("{}", item.descrever());
}

fn main() {
    let serde = Crate { nome: "serde", versao: "1.0" };
    exibir(&serde);
}`,
  },
  {
    id: 'generics',
    title: 'Generics com Trait Bounds',
    category: 'Abstração',
    code: `fn maior_elemento<T: PartialOrd>(lista: &[T]) -> Option<&T> {
    let mut maior = lista.first()?;
    for item in lista.iter().skip(1) {
        if item > maior {
            maior = item;
        }
    }
    Some(maior)
}

fn main() {
    let nums = [14, 92, 37, 58];
    let palavras = ["alfa", "zeta", "beta"];
    println!("Maior num: {:?} | Maior palavra: {:?}", maior_elemento(&nums), maior_elemento(&palavras));
}`,
  },
  {
    id: 'result',
    title: 'Tratamento com Result',
    category: 'Segurança',
    code: `fn parse_porta(texto: &str) -> Result<u16, String> {
    let porta: u16 = texto.parse().map_err(|_| format!("'{}' não é u16", texto))?;
    if porta < 1024 {
        return Err(format!("Porta {} reservada ao sistema", porta));
    }
    Ok(porta)
}

fn main() {
    for entrada in ["3000", "80", "abc"] {
        println!("{:?} -> {:?}", entrada, parse_porta(entrada));
    }
}`,
  },
  {
    id: 'option',
    title: 'Ausência segura com Option',
    category: 'Segurança',
    code: `fn buscar_usuario(id: u32) -> Option<&'static str> {
    match id {
        1 => Some("Ada Lovelace"),
        2 => Some("Graydon Hoare"),
        _ => None,
    }
}

fn main() {
    let nome = buscar_usuario(2).unwrap_or("Visitante");
    let desconhecido = buscar_usuario(99).map(|n| n.to_uppercase());
    println!("Encontrado: {} | Outro: {:?}", nome, desconhecido);
}`,
  },
  {
    id: 'iterators',
    title: 'Iterators Zero-Cost',
    category: 'Performance',
    code: `fn main() {
    let notas = [8.5, 6.0, 9.2, 7.8, 5.4];
    let aprovadas: Vec<f64> = notas.iter().copied().filter(|&n| n >= 7.0).collect();
    let media = aprovadas.iter().sum::<f64>() / aprovadas.len() as f64;
    println!("Aprovadas: {:?} | Média: {:.2}", aprovadas, media);
}`,
  },
  {
    id: 'threads',
    title: 'Threads e Canais MPSC',
    category: 'Concorrência',
    code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    for id in 1..=3 {
        let tx_clone = tx.clone();
        thread::spawn(move || {
            tx_clone.send(format!("Worker #{} concluiu tarefa", id)).unwrap();
        });
    }
    drop(tx);
    for msg in rx {
        println!("{}", msg);
    }
}`,
  },
  {
    id: 'async-rust',
    title: 'Async Rust (Future na std)',
    category: 'Concorrência',
    code: `use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, RawWaker, RawWakerVTable, Waker};

async fn calcular_assincrono(x: i32) -> i32 {
    x * 2 + 10
}

fn bloquear_em<F: Future>(mut fut: F) -> F::Output {
    fn noop(_: *const ()) {}
    fn clone_waker(p: *const ()) -> RawWaker { RawWaker::new(p, &VTABLE) }
    static VTABLE: RawWakerVTable = RawWakerVTable::new(clone_waker, noop, noop, noop);
    let waker = unsafe { Waker::from_raw(RawWaker::new(std::ptr::null(), &VTABLE)) };
    let mut cx = Context::from_waker(&waker);
    let mut pinned = unsafe { Pin::new_unchecked(&mut fut) };
    loop {
        if let Poll::Ready(val) = pinned.as_mut().poll(&mut cx) {
            return val;
        }
    }
}

fn main() {
    let res = bloquear_em(calcular_assincrono(16));
    println!("Resultado da máquina de estados Future: {}", res);
}`,
  },
];

export const BATTLE_CHALLENGES: BattleChallenge[] = [
  {
    id: 'battle-01',
    number: 'Battle 01',
    name: 'Bug Hunter',
    category: 'Correção de Bugs',
    difficulty: 'Iniciante',
    prompt:
      'Corrija a função `soma_pares(nums: &[i32]) -> i32` para retornar corretamente a soma de todos os números pares positivos ou negativos sem causar erro de índice ou lógica.',
    starterCode: `pub fn soma_pares(nums: &[i32]) -> i32 {
    let mut total = 0;
    // BUG: índice errado e condição incorreta!
    for i in 1..=nums.len() {
        if nums[i] % 2 == 1 {
            total += nums[i];
        }
    }
    total
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_pares_basicos() {
        assert_eq!(soma_pares(&[1, 2, 3, 4, 5, 6]), 12);
    }
    #[test]
    fn test_vazio_e_negativos() {
        assert_eq!(soma_pares(&[]), 0);
        assert_eq!(soma_pares(&[-4, -3, 2]), -2);
    }
}`,
    referenceSolution: `pub fn soma_pares(nums: &[i32]) -> i32 {
    nums.iter().filter(|&&n| n % 2 == 0).sum()
}`,
    evaluationHints: ['Evite indexação manual `1..=len()`', 'Use iteradores com `n % 2 == 0`'],
  },
  {
    id: 'battle-02',
    number: 'Battle 02',
    name: 'Ownership Master',
    category: 'Ownership & Move',
    difficulty: 'Iniciante',
    prompt:
      'Implemente `juntar_nomes(primeiro: String, segundo: &str) -> String` aproveitando o ownership recebido em `primeiro` sem clonar desnecessariamente.',
    starterCode: `pub fn juntar_nomes(primeiro: String, segundo: &str) -> String {
    // Corrija o código abaixo para retornar "primeiro segundo" sem erros de ownership
    let resultado = primeiro;
    // Falta anexar espaço e 'segundo' em 'resultado'!
    resultado
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_juncao() {
        assert_eq!(juntar_nomes(String::from("Rust"), "Lang"), "Rust Lang");
        assert_eq!(juntar_nomes(String::from("Cargo"), "Build"), "Cargo Build");
    }
}`,
    referenceSolution: `pub fn juntar_nomes(mut primeiro: String, segundo: &str) -> String {
    primeiro.push(' ');
    primeiro.push_str(segundo);
    primeiro
}`,
    evaluationHints: ['Torne `mut primeiro` ou `let mut resultado`', 'Use `push` e `push_str` in-place'],
  },
  {
    id: 'battle-03',
    number: 'Battle 03',
    name: 'Borrow Checker Challenge',
    category: 'Borrowing & Lifetimes',
    difficulty: 'Intermediário',
    prompt:
      'Corrija os conflitos de empréstimo e lifetime na função `maior_prefixo` para que compile e retorne a maior entre duas fatias `&str`.',
    starterCode: `pub fn maior_prefixo(a: &str, b: &str) -> &str {
    // ERRO de lifetime elidido: o compilador precisa saber como os lifetimes se relacionam
    if a.len() >= b.len() {
        a
    } else {
        b
    }
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_lifetimes() {
        let s1 = String::from("ferrugem");
        let s2 = String::from("rust");
        assert_eq!(maior_prefixo(&s1, &s2), "ferrugem");
        assert_eq!(maior_prefixo("ab", "xyz"), "xyz");
    }
}`,
    referenceSolution: `pub fn maior_prefixo<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}`,
    evaluationHints: ['Declare o parâmetro genérico de lifetime `<\'a>`', 'Conecte `a`, `b` e o retorno com `\'a`'],
  },
  {
    id: 'battle-04',
    number: 'Battle 04',
    name: 'Code Completion',
    category: 'Tratamento de Erros',
    difficulty: 'Intermediário',
    prompt:
      'Complete a função `dividir_seguro(a: i32, b: i32) -> Result<i32, &\'static str>` retornando `Err("divisão por zero")` quando `b == 0` e `Ok(a / b)` caso contrário.',
    starterCode: `pub fn dividir_seguro(a: i32, b: i32) -> Result<i32, &'static str> {
    // Complete a implementação usando Result
    todo!()
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_divisao_ok() {
        assert_eq!(dividir_seguro(20, 4), Ok(5));
    }
    #[test]
    fn test_divisao_zero() {
        assert_eq!(dividir_seguro(10, 0), Err("divisão por zero"));
    }
}`,
    referenceSolution: `pub fn dividir_seguro(a: i32, b: i32) -> Result<i32, &'static str> {
    if b == 0 {
        Err("divisão por zero")
    } else {
        Ok(a / b)
    }
}`,
    evaluationHints: ['Substitua `todo!()` por retorno `Result` explícito'],
  },
  {
    id: 'battle-05',
    number: 'Battle 05',
    name: 'Output Prediction',
    category: 'Semântica & Execução',
    difficulty: 'Intermediário',
    prompt:
      'Analise mentalmente a execução do código com shadowing e mutabilidade e faça a função `previsao_saida() -> (i32, i32)` retornar o par exato `(x, y)` impresso ao final.',
    starterCode: `// Código analisado:
// let x = 5;
// let x = x + 2;
// let mut y = x;
// {
//     let x = x * 3;
//     y += x;
// }
// O que vale (x, y) ao final do bloco?

pub fn previsao_saida() -> (i32, i32) {
    (0, 0) // Substitua pelos valores corretos!
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_previsao() {
        assert_eq!(previsao_saida(), (7, 28));
    }
}`,
    referenceSolution: `pub fn previsao_saida() -> (i32, i32) {
    (7, 28)
}`,
    evaluationHints: ['O shadowing dentro de `{ ... }` morre ao sair do bloco', 'y acumula 7 + 21 = 28'],
  },
  {
    id: 'battle-06',
    number: 'Battle 06',
    name: 'Algorithm Challenge',
    category: 'Algoritmos & Collections',
    difficulty: 'Avançado',
    prompt:
      'Implemente `dois_numeros(nums: &[i32], alvo: i32) -> Option<(usize, usize)>` encontrando os índices `(i, j)` com `i < j` tais que `nums[i] + nums[j] == alvo` em complexidade O(n) usando HashMap.',
    starterCode: `use std::collections::HashMap;

pub fn dois_numeros(nums: &[i32], alvo: i32) -> Option<(usize, usize)> {
    let mut vistos: HashMap<i32, usize> = HashMap::new();
    // Implemente a busca em passagem única
    None
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_encontra_par() {
        assert_eq!(dois_numeros(&[2, 7, 11, 15], 9), Some((0, 1)));
        assert_eq!(dois_numeros(&[3, 2, 4], 6), Some((1, 2)));
    }
    #[test]
    fn test_sem_solucao() {
        assert_eq!(dois_numeros(&[1, 2, 3], 10), None);
    }
}`,
    referenceSolution: `use std::collections::HashMap;

pub fn dois_numeros(nums: &[i32], alvo: i32) -> Option<(usize, usize)> {
    let mut vistos: HashMap<i32, usize> = HashMap::new();
    for (j, &val) in nums.iter().enumerate() {
        let complemento = alvo - val;
        if let Some(&i) = vistos.get(&complemento) {
            return Some((i, j));
        }
        vistos.insert(val, j);
    }
    None
}`,
    evaluationHints: ['Use `enumerate()` para obter índice e valor', 'Busque `alvo - val` antes de inserir no mapa'],
  },
  {
    id: 'battle-07',
    number: 'Battle 07',
    name: 'Performance Challenge',
    category: 'Zero-Allocation',
    difficulty: 'Avançado',
    prompt:
      'Otimize `contar_palavras_unicas(texto: &str) -> usize` utilizando referências `&str` (slices sem alocar `String` por palavra) em um `HashSet<&str>`.',
    starterCode: `use std::collections::HashSet;

pub fn contar_palavras_unicas(texto: &str) -> usize {
    // Evite .to_string() ou .clone() dentro do loop!
    let mut unicas: HashSet<String> = HashSet::new();
    for p in texto.split_whitespace() {
        unicas.insert(p.to_string());
    }
    unicas.len()
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_unicidade() {
        assert_eq!(contar_palavras_unicas("rust cargo rust trait cargo"), 3);
        assert_eq!(contar_palavras_unicas("   "), 0);
    }
}`,
    referenceSolution: `use std::collections::HashSet;

pub fn contar_palavras_unicas(texto: &str) -> usize {
    texto.split_whitespace().collect::<HashSet<&str>>().len()
}`,
    evaluationHints: ['Substitua `HashSet<String>` por `HashSet<&str>`', 'Evite `.to_string()` no hot loop'],
  },
  {
    id: 'battle-08',
    number: 'Battle 08',
    name: 'Rust Master',
    category: 'Generics, Traits & Iterators',
    difficulty: 'Especialista',
    prompt:
      'Implemente `agrupar_por_chave<T, K, F>(itens: Vec<T>, extrair: F) -> HashMap<K, Vec<T>>` combinando generics, traits `Eq + Hash` e closures `Fn(&T) -> K`.',
    starterCode: `use std::collections::HashMap;
use std::hash::Hash;

pub fn agrupar_por_chave<T, K, F>(itens: Vec<T>, extrair: F) -> HashMap<K, Vec<T>>
where
    K: Eq + Hash,
    F: Fn(&T) -> K,
{
    let mut mapa: HashMap<K, Vec<T>> = HashMap::new();
    // Agrupe movendo cada 'item' para sua chave correspondente
    mapa
}`,
    testHarness: `
#[cfg(test)]
mod battle_tests {
    use super::*;
    #[test]
    fn test_agrupamento() {
        let dados = vec!["rust", "go", "ruby", "c", "cpp"];
        let g = agrupar_por_chave(dados, |s| s.len());
        assert_eq!(g.get(&4).map(|v| v.len()), Some(2));
        assert_eq!(g.get(&1).map(|v| v.len()), Some(1));
    }
}`,
    referenceSolution: `use std::collections::HashMap;
use std::hash::Hash;

pub fn agrupar_por_chave<T, K, F>(itens: Vec<T>, extrair: F) -> HashMap<K, Vec<T>>
where
    K: Eq + Hash,
    F: Fn(&T) -> K,
{
    let mut mapa: HashMap<K, Vec<T>> = HashMap::new();
    for item in itens {
        let chave = extrair(&item);
        mapa.entry(chave).or_default().push(item);
    }
    mapa
}`,
    evaluationHints: ['Extraia a chave emprestando `&item` antes de mover `item` para o `Vec`', 'Use `entry(chave).or_default().push(item)`'],
  },
];

export const BENCHMARK_SUITES: BenchmarkSuite[] = [
  {
    id: 'math',
    name: 'Operações matemáticas',
    category: 'CPU Escalar',
    description: 'Acumulação aritmética inteira e ponto flutuante com prevenção de dead-code elimination (black_box).',
    operationsPerSample: 500_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> u64 {
    let mut acc: u64 = 1;
    for i in 1..=500_000u64 {
        acc = acc.wrapping_mul(3).wrapping_add(i ^ 0x9e37);
    }
    black_box(acc)
}

fn main() {
    for _ in 0..2 { let _ = run_bench(); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'strings',
    name: 'Strings',
    category: 'Texto UTF-8',
    description: 'Construção com String::with_capacity e contagem de substrings UTF-8.',
    operationsPerSample: 20_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> usize {
    let mut s = String::with_capacity(120_000);
    for i in 0..20_000 {
        s.push_str("rust-");
        if i % 10 == 0 { s.push('x'); }
    }
    black_box(s.matches("rust").count())
}

fn main() {
    for _ in 0..2 { let _ = run_bench(); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'allocation',
    name: 'Alocação de memória',
    category: 'Heap & Drop',
    description: 'Ciclos repetidos de alocação Box<[u64; 32]> e liberação determinística RAII.',
    operationsPerSample: 25_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> u64 {
    let mut sum = 0u64;
    for i in 0..25_000u64 {
        let b = Box::new([i; 16]);
        sum = sum.wrapping_add(b[0]);
    }
    black_box(sum)
}

fn main() {
    for _ in 0..2 { let _ = run_bench(); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'vectors',
    name: 'Vetores',
    category: 'Memória Contígua',
    description: 'Preenchimento e transformação de Vec<i64> com acesso sequencial cache-friendly.',
    operationsPerSample: 100_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> i64 {
    let mut v = Vec::with_capacity(100_000);
    for i in 0..100_000i64 {
        v.push(i.wrapping_mul(7));
    }
    black_box(v.iter().sum())
}

fn main() {
    for _ in 0..2 { let _ = run_bench(); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'sorting',
    name: 'Ordenação',
    category: 'Algoritmos',
    description: 'Ordenação unstable (driftsort/pdqsort) sobre 25.000 inteiros pseudoaleatórios.',
    operationsPerSample: 25_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> u64 {
    let mut seed = 123456789u64;
    let mut v: Vec<u64> = (0..25_000).map(|_| {
        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1);
        seed
    }).collect();
    v.sort_unstable();
    black_box(v[0])
}

fn main() {
    for _ in 0..2 { let _ = run_bench(); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'search',
    name: 'Busca',
    category: 'Algoritmos',
    description: 'Busca binária (binary_search) em slice ordenado de 100.000 elementos.',
    operationsPerSample: 10_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench(data: &[i32]) -> usize {
    let mut hits = 0usize;
    for k in 0..10_000 {
        if data.binary_search(&((k * 9) % 100_000)).is_ok() {
            hits += 1;
        }
    }
    black_box(hits)
}

fn main() {
    let data: Vec<i32> = (0..100_000).collect();
    for _ in 0..2 { let _ = run_bench(&data); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench(&data);
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'iterators',
    name: 'Iteradores',
    category: 'Zero-Cost Abstractions',
    description: 'Pipeline filter + map + sum sem criação de vetores intermediários.',
    operationsPerSample: 300_000,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> u64 {
    let s: u64 = (1u64..=300_000)
        .filter(|x| x % 3 != 0)
        .map(|x| x.wrapping_mul(x))
        .sum();
    black_box(s)
}

fn main() {
    for _ in 0..2 { let _ = run_bench(); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'recursion',
    name: 'Recursividade',
    category: 'Chamadas de Stack',
    description: 'Cálculo recursivo de Fibonacci(28) medindo sobrecarga de frames de stack.',
    operationsPerSample: 1,
    rustHarnessCode: `use std::hint::black_box;
use std::time::Instant;

fn fib(n: u32) -> u64 {
    if n <= 1 { return n as u64; }
    fib(n - 1) + fib(n - 2)
}

fn main() {
    for _ in 0..2 { let _ = black_box(fib(25)); }
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = black_box(fib(27));
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'concurrency',
    name: 'Concorrência',
    category: 'Threads & Canais',
    description: 'Troca de mensagens entre threads usando std::sync::mpsc com ownership transferido.',
    operationsPerSample: 4_000,
    rustHarnessCode: `use std::hint::black_box;
use std::sync::mpsc;
use std::thread;
use std::time::Instant;

fn run_bench() -> usize {
    let (tx, rx) = mpsc::channel();
    let h = thread::spawn(move || {
        for i in 0..4_000usize { let _ = tx.send(i); }
    });
    let sum: usize = rx.iter().sum();
    let _ = h.join();
    black_box(sum)
}

fn main() {
    let _ = run_bench();
    let mut samples = Vec::with_capacity(5);
    for _ in 0..5 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'parallel',
    name: 'Processamento paralelo',
    category: 'Multi-thread Scope',
    description: 'Divisão de fatias em 4 threads via std::thread::scope sem alocação de Arc.',
    operationsPerSample: 200_000,
    rustHarnessCode: `use std::hint::black_box;
use std::thread;
use std::time::Instant;

fn run_bench(data: &[u64]) -> u64 {
    let chunk = data.len() / 4;
    let total = thread::scope(|s| {
        let handles: Vec<_> = data.chunks(chunk)
            .map(|c| s.spawn(move || c.iter().map(|&x| x.wrapping_mul(3)).sum::<u64>()))
            .collect();
        handles.into_iter().map(|h| h.join().unwrap_or(0)).sum::<u64>()
    });
    black_box(total)
}

fn main() {
    let data: Vec<u64> = (0..200_000).collect();
    let _ = run_bench(&data);
    let mut samples = Vec::with_capacity(5);
    for _ in 0..5 {
        let t0 = Instant::now();
        let _ = run_bench(&data);
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'serialization',
    name: 'Serialização',
    category: 'Formatação JSON manual',
    description: 'Serialização estruturada de registros em buffer String pré-alocado.',
    operationsPerSample: 10_000,
    rustHarnessCode: `use std::fmt::Write;
use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> usize {
    let mut out = String::with_capacity(512_000);
    out.push('[');
    for i in 0..10_000 {
        if i > 0 { out.push(','); }
        let _ = write!(out, "{{\"id\":{},\"ok\":true}}", i);
    }
    out.push(']');
    black_box(out.len())
}

fn main() {
    let _ = run_bench();
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
  {
    id: 'data-manipulation',
    name: 'Manipulação de dados',
    category: 'HashMap & Agregação',
    description: 'Agregação de chaves por agrupamento usando std::collections::HashMap.',
    operationsPerSample: 30_000,
    rustHarnessCode: `use std::collections::HashMap;
use std::hint::black_box;
use std::time::Instant;

fn run_bench() -> usize {
    let mut map: HashMap<u32, u64> = HashMap::with_capacity(1024);
    for i in 0..30_000u32 {
        *map.entry(i % 512).or_insert(0) += i as u64;
    }
    black_box(map.len())
}

fn main() {
    let _ = run_bench();
    let mut samples = Vec::with_capacity(7);
    for _ in 0..7 {
        let t0 = Instant::now();
        let _ = run_bench();
        samples.push(t0.elapsed().as_nanos() as u64);
    }
    println!("BENCH_META:os={};arch={}", std::env::consts::OS, std::env::consts::ARCH);
    println!("BENCH_SAMPLES:{:?}", samples);
}`,
  },
];

export const ECOSYSTEM_CATEGORIES: EcosystemCategory[] = [
  {
    id: 'web',
    label: 'Web & APIs',
    summary:
      'Frameworks HTTP e toolkits sobre Hyper/Tokio. Compare Axum, Actix Web, Rocket, Poem e Warp considerando modelo de concorrência, uso de macros, maturidade e ergonomia.',
    items: [
      {
        name: 'Axum',
        kind: 'Framework',
        architecture: 'Camadas Tower + Hyper + Tokio',
        purpose: 'APIs REST, gRPC/WebSocket e microserviços ergonômicos sem macros pesadas.',
        performanceProfile: 'Overhead mínimo sobre Hyper/Tokio; roteamento radix-tree sem alocação por requisição.',
        maturity: 'Estável e amplamente mantido pela equipe Tokio',
        community: 'Adoção massiva em novos serviços Rust; integração direta com o ecossistema Tower.',
        easeOfUse: 'Extratores tipados intuitivos e mensagens de erro claras para handlers assíncronos.',
        learningCurve: 'Suave',
        strengths: ['Extratores tipados sem proc-macros obrigatórias', 'Integração nativa com middleware Tower', 'Mensagens de erro claras'],
        limitations: ['Erros de traits Tower podem exigir prática em middlewares customizados'],
        useCases: 'Backends corporativos, APIs BFF, serviços gRPC/HTTP2',
        metrics: { performance: 93, maturidade: 90, comunidade: 96, facilidade: 92, arquitetura: 91 },
      },
      {
        name: 'Actix Web',
        kind: 'Framework',
        architecture: 'Worker threads por núcleo (thread-per-core) + Tokio',
        purpose: 'Serviços web de alta vazão com roteamento declarativo.',
        performanceProfile: 'Vazão altíssima com workers locais por núcleo minimizando contenção entre threads.',
        maturity: 'Maduro (v4), histórico longo em produção',
        community: 'Comunidade veterana muito ativa e ampla coleção de exemplos em produção.',
        easeOfUse: 'Macros de rota diretas (`#[get]`), porém modelo próprio de extratores e middlewares.',
        learningCurve: 'Moderada',
        strengths: ['Roteamento flexível com atributos e guards', 'Suporte completo a HTTP/1, HTTP/2 e WebSockets'],
        limitations: ['Ecossistema próprio de middlewares separado do padrão Tower'],
        useCases: 'Gateways HTTP, serviços com alto throughput por instância',
        metrics: { performance: 96, maturidade: 95, comunidade: 92, facilidade: 82, arquitetura: 88 },
      },
      {
        name: 'Rocket',
        kind: 'Framework',
        architecture: 'Roteamento por macros de atributo + Tokio (v0.5)',
        purpose: 'Desenvolvimento rápido focado em convenção e segurança de tipos.',
        performanceProfile: 'Execução assíncrona sólida sobre Tokio; foca produtividade e validação automática.',
        maturity: 'Estável em Rust stable desde v0.5',
        community: 'Base consolidada voltada a aplicações web tradicionais e ensino.',
        easeOfUse: 'Sintaxe muito acessível com configuração guiada e guards declarativos.',
        learningCurve: 'Suave',
        strengths: ['Sintaxe declarativa bastante legível para iniciantes', 'Validação automática de formulários e JSON'],
        limitations: ['Menos flexível para composição avançada de serviços Tower'],
        useCases: 'Aplicações web tradicionais, painéis internos, protótipos robustos',
        metrics: { performance: 84, maturidade: 86, comunidade: 82, facilidade: 94, arquitetura: 78 },
      },
      {
        name: 'Poem',
        kind: 'Framework',
        architecture: 'Endpoint traits + OpenAPI integrado',
        purpose: 'Serviços web com geração OpenAPI/Swagger fortemente tipada.',
        performanceProfile: 'Baseado em Hyper/Tokio com despacho leve por traits estáticos.',
        maturity: 'Consolidado em sistemas OpenAPI-first',
        community: 'Comunidade focada em APIs orientadas a contrato e microserviços.',
        easeOfUse: 'Excelente quando o objetivo é gerar contratos OpenAPI sem duplicar código.',
        learningCurve: 'Moderada',
        strengths: ['poem-openapi gera esquemas direto dos tipos Rust', 'Design modular leve'],
        limitations: ['Comunidade menor frente a Axum e Actix Web'],
        useCases: 'APIs documentadas automaticamente por contrato OpenAPI',
        metrics: { performance: 90, maturidade: 80, comunidade: 72, facilidade: 85, arquitetura: 86 },
      },
      {
        name: 'Warp',
        kind: 'Biblioteca',
        architecture: 'Composição funcional de filtros sobre Hyper',
        purpose: 'Construção de rotas por combinadores de filtros tipados.',
        performanceProfile: 'Zero abstrações extras sobre Hyper, com filtros resolvidos estaticamente.',
        maturity: 'Estável, foco minimalista',
        community: 'Menor ritmo de novos recursos após ascensão do Axum.',
        easeOfUse: 'Combinadores funcionais geram tipos aninhados difíceis de depurar.',
        learningCurve: 'Ingreme',
        strengths: ['Filtros compostos garantem extração estática', 'Leve e direto sobre Hyper'],
        limitations: ['Tipos de filtro combinados tornam mensagens de erro longas'],
        useCases: 'Servidores embarcados e rotas funcionais enxutas',
        metrics: { performance: 92, maturidade: 84, comunidade: 68, facilidade: 66, arquitetura: 84 },
      },
    ],
  },
  {
    id: 'desktop-gui',
    label: 'Desktop & GUI',
    summary:
      'Soluções que vão desde UI web embarcada com WebView nativa do SO (Tauri) até renderização GPU imediata (egui) ou reativa pura em Rust (Iced, Dioxus).',
    items: [
      {
        name: 'Tauri',
        kind: 'Framework',
        architecture: 'Backend Rust + WebView nativa do SO via IPC tipado',
        purpose: 'Aplicações desktop leves usando tecnologias web na UI e Rust no núcleo.',
        performanceProfile: 'Baixo consumo de RAM e binários enxutos por reutilizar a WebView do sistema operacional.',
        maturity: 'Estável (v2 com suporte desktop e mobile)',
        community: 'Maior ecossistema desktop Rust, com plugins oficiais mantidos.',
        easeOfUse: 'Curva suave para times que já dominam HTML/CSS/TypeScript na camada visual.',
        learningCurve: 'Suave',
        strengths: ['Instaladores muito menores que Electron', 'Acesso seguro a sistema de arquivos e IPC'],
        limitations: ['Diferenças sutis entre WebViews (WebKitGTK, Edge WebView2, WKWebView)'],
        useCases: 'Ferramentas desktop multiplataforma com interfaces ricas',
        metrics: { performance: 85, maturidade: 93, comunidade: 96, facilidade: 91, arquitetura: 88 },
      },
      {
        name: 'egui',
        kind: 'Biblioteca',
        architecture: 'Immediate Mode GUI puro em Rust (glow / wgpu)',
        purpose: 'Interfaces rápidas de ferramentas de engenharia, debuggers e overlays.',
        performanceProfile: 'Renderização direta por frame em GPU com footprint mínimo e resposta imediata.',
        maturity: 'Madura para ferramentas técnicas e jogos',
        community: 'Muito adotado em engenharia, CAD, ciência e gamedev (Bevy).',
        easeOfUse: 'Elimina sincronização complexa de estado; escreva widgets direto no loop de UI.',
        learningCurve: 'Suave',
        strengths: ['Zero estado duplicado entre lógica e UI', 'Roda nativamente e em WebAssembly'],
        limitations: ['Customização visual avançada de estilo editorial é mais trabalhosa'],
        useCases: 'Inspectors, simuladores científicos, editores de jogos',
        metrics: { performance: 95, maturidade: 88, comunidade: 89, facilidade: 90, arquitetura: 87 },
      },
      {
        name: 'Iced',
        kind: 'Biblioteca',
        architecture: 'Arquitetura Elm (Model-Message-Update-View) com renderização wgpu',
        purpose: 'Apps desktop nativos reativos e desacoplados sem WebView.',
        performanceProfile: 'Renderização retida acelerada por GPU (wgpu) sem engine de browser.',
        maturity: 'Em evolução ativa, adotado pelo ambiente Cosmic',
        community: 'Comunidade crescente impulsionada pelo desktop System76 Cosmic.',
        easeOfUse: 'Modelo Elm previsível, embora mudanças entre versões exijam acompanhamento.',
        learningCurve: 'Moderada',
        strengths: ['Fluxo unidirecional previsível estilo Elm', 'Renderização por GPU (wgpu) ou software'],
        limitations: ['APIs ainda passam por refinos entre versões menores'],
        useCases: 'Aplicações desktop nativas e utilitários gráficos modernos',
        metrics: { performance: 92, maturidade: 79, comunidade: 84, facilidade: 80, arquitetura: 91 },
      },
      {
        name: 'Dioxus',
        kind: 'Framework',
        architecture: 'Virtual DOM declarativo inspirado em React com RSX',
        purpose: 'UIs multiplataforma (Web/WASM, Desktop, Mobile) em Rust puro.',
        performanceProfile: 'Diffing otimizado de Virtual DOM em Rust com compilação nativa ou WASM.',
        maturity: 'Crescimento rápido (v0.5/v0.6)',
        community: 'Comunidade muito ativa e documentação didática moderna.',
        easeOfUse: 'Sintaxe RSX familiar para desenvolvedores React sem abrir mão da tipagem Rust.',
        learningCurve: 'Suave',
        strengths: ['Sintaxe RSX familiar para quem vem de React', 'Mesma base de código para Web e Desktop'],
        limitations: ['Macro RSX aumenta tempo de análise da IDE em projetos grandes'],
        useCases: 'Aplicações full-Rust web e desktop reativas',
        metrics: { performance: 86, maturidade: 76, comunidade: 85, facilidade: 88, arquitetura: 84 },
      },
    ],
  },
  {
    id: 'database',
    label: 'Banco de Dados',
    summary:
      'Escolha entre SQL verificado em compilação (SQLx), query builder fortemente tipado (Diesel), ORM assíncrono (SeaORM) ou driver embarcado direto (rusqlite).',
    items: [
      {
        name: 'SQLx',
        kind: 'Biblioteca',
        architecture: 'Driver async puro Rust + verificação SQL via macro `query!`',
        purpose: 'Executar SQL real com checagem de colunas e tipos contra o banco na compilação.',
        performanceProfile: 'Zero camada ORM; protocolo de rede assíncrono direto com pooling eficiente.',
        maturity: 'Amplamente adotado em Postgres, MySQL e SQLite',
        community: 'Escolha dominante em APIs Tokio/Axum que preferem SQL explícito.',
        easeOfUse: 'Escreva SQL padrão com segurança estática sem aprender uma DSL complexa.',
        learningCurve: 'Suave',
        strengths: ['Você escreve SQL puro sem abstrações opacas', 'Detecta typos de tabela antes do deploy'],
        limitations: ['Exige banco disponível ou arquivo `.sqlx` offline para compilar macros'],
        useCases: 'Serviços assíncronos que valorizam SQL explícito e previsível',
        metrics: { performance: 94, maturidade: 92, comunidade: 95, facilidade: 89, arquitetura: 92 },
      },
      {
        name: 'Diesel',
        kind: 'Framework',
        architecture: 'ORM e Query Builder síncrono com DSL em tempo de compilação',
        purpose: 'Garantir consultas SQL válidas exclusivamente pelo sistema de tipos.',
        performanceProfile: 'Gera consultas otimizadas sem alocações extras em runtime; benchmark referência síncrono.',
        maturity: 'Muito maduro',
        community: 'Longa trajetória no ecossistema Rust corporativo e ferramentas CLI.',
        easeOfUse: 'Curva inicial íngreme devido à complexidade dos tipos genéricos da DSL.',
        learningCurve: 'Ingreme',
        strengths: ['Impossibilita erros de sintaxe na construção da query', 'Alto desempenho síncrono'],
        limitations: ['Erros de tipo da DSL podem ser verbosos; async requer `diesel-async`'],
        useCases: 'Sistemas com regras de consulta complexas e esquema rígido',
        metrics: { performance: 95, maturidade: 96, comunidade: 88, facilidade: 70, arquitetura: 93 },
      },
      {
        name: 'SeaORM',
        kind: 'Framework',
        architecture: 'ORM assíncrono construído sobre SQLx e SeaQuery',
        purpose: 'Modelagem ActiveRecord/Entity com suporte a migrações e paginação.',
        performanceProfile: 'Bom desempenho async sobre SQLx, com pequeno custo de mapeamento de entidades.',
        maturity: 'Estável',
        community: 'Popular em backends orientados a domínio e GraphQL (async-graphql).',
        easeOfUse: 'Produtivo para CRUDs e geração automática de entidades via `sea-orm-cli`.',
        learningCurve: 'Suave',
        strengths: ['Integração simples com Axum/Poem/GraphQL', 'Geração automática de entidades a partir do schema'],
        limitations: ['Camada adicional de abstração sobre SQL direto'],
        useCases: 'Backends orientados a entidades e CRUDs corporativos',
        metrics: { performance: 84, maturidade: 86, comunidade: 83, facilidade: 88, arquitetura: 82 },
      },
      {
        name: 'rusqlite',
        kind: 'Biblioteca',
        architecture: 'Bindings seguros idiomáticos sobre libsqlite3',
        purpose: 'Persistência SQLite embarcada leve e síncrona sem overhead de rede.',
        performanceProfile: 'Latência na casa de microssegundos por operar em processo sem serialização de rede.',
        maturity: 'Referência consolidada para SQLite em Rust',
        community: 'Ubíquo em aplicativos desktop, CLIs e caches locais.',
        easeOfUse: 'API simples e direta com suporte a `bundled` para build zero-dependências.',
        learningCurve: 'Suave',
        strengths: ['Latência mínima local', 'Opção `bundled` compila SQLite estaticamente'],
        limitations: ['Modelo síncrono exige `spawn_blocking` em runtimes async'],
        useCases: 'CLIs, apps desktop Tauri, caches locais e testes integrados',
        metrics: { performance: 97, maturidade: 95, comunidade: 90, facilidade: 91, arquitetura: 89 },
      },
    ],
  },
  {
    id: 'concurrency',
    label: 'Concorrência',
    summary:
      'Distinção essencial em Rust: Tokio gerencia concorrência assíncrona de I/O, Rayon paraleliza dados em CPU e Crossbeam fornece primitivas lock-free.',
    items: [
      {
        name: 'Tokio',
        kind: 'Framework',
        architecture: 'Runtime async work-stealing + I/O event loop (epoll/kqueue/IOCP)',
        purpose: 'Executar milhares de tarefas concorrentes orientadas a rede e disco.',
        performanceProfile: 'Escalabilidade para dezenas de milhares de conexões I/O simultâneas em poucas threads.',
        maturity: 'Padrão de facto do ecossistema async',
        community: 'Maior projeto de infraestrutura async em Rust (Hyper, Tonic, Axum dependem dele).',
        easeOfUse: 'Macros `#[tokio::main]` facilitam entrada, mas `Send` + lifetimes async exigem prática.',
        learningCurve: 'Moderada',
        strengths: ['Timers, canais async, TCP/UDP e macros prontos para produção', 'Ecossistema extenso'],
        limitations: ['Não adequado para CPU-bound pesado sem `spawn_blocking`'],
        useCases: 'Servidores HTTP, proxies, clientes de banco de dados e mensageria',
        metrics: { performance: 95, maturidade: 97, comunidade: 98, facilidade: 82, arquitetura: 94 },
      },
      {
        name: 'Rayon',
        kind: 'Biblioteca',
        architecture: 'Data-parallelism com work-stealing sobre iteradores',
        purpose: 'Transformar `.iter()` sequenciais em `.par_iter()` paralelos com segurança.',
        performanceProfile: 'Aproveitamento próximo de linear dos núcleos de CPU com balanceamento dinâmico de carga.',
        maturity: 'Extremamente maduro e estável',
        community: 'Padrão absoluto para paralelismo de CPU em ciência de dados, compiladores e jogos.',
        easeOfUse: 'Substituição quase instantânea de iteradores mantendo garantias do Borrow Checker.',
        learningCurve: 'Suave',
        strengths: ['Adoção imediata em código existente', 'Garantia de ausência de data races em compilação'],
        limitations: ['Focado em CPU-bound; não substitui I/O assíncrono'],
        useCases: 'Processamento de imagens, simulações numéricas, ordenação paralela',
        metrics: { performance: 97, maturidade: 96, comunidade: 94, facilidade: 96, arquitetura: 91 },
      },
      {
        name: 'Crossbeam',
        kind: 'Biblioteca',
        architecture: 'Canais multi-produtor/multi-consumidor (MPMC) e estruturas lock-free',
        purpose: 'Blocos fundamentais para programação concorrente de baixo nível.',
        performanceProfile: 'Latência mínima entre threads com canais lock-free e epoch-based reclamation.',
        maturity: 'Base utilizada internamente pelo próprio Rayon e Tokio',
        community: 'Infraestrutura de confiança mantida por especialistas em concorrência Rust.',
        easeOfUse: 'API limpa (`scope`, `channel`), porém requer domínio de modelos concorrentes.',
        learningCurve: 'Moderada',
        strengths: ['Canais `select!` e `bounded` de baixa latência', 'Epoch-based memory reclamation'],
        limitations: ['Exige entendimento sólido de concorrência em threads'],
        useCases: 'Motores de filas, pipelines entre threads, bibliotecas de infraestrutura',
        metrics: { performance: 98, maturidade: 95, comunidade: 89, facilidade: 80, arquitetura: 96 },
      },
    ],
  },
  {
    id: 'cli-tui',
    label: 'Linha de Comando',
    summary:
      'Rust consolidou-se como referência para ferramentas de terminal graças a binários únicos instantâneos e bibliotecas maduras de parsing e TUI.',
    items: [
      {
        name: 'Clap',
        kind: 'Biblioteca',
        architecture: 'Parser declarativo (derive) ou builder imperativo',
        purpose: 'Definir subcomandos, flags, validações e geração de `--help` e autocomplete.',
        performanceProfile: 'Parsing instantâneo em microssegundos com zero runtime externo.',
        maturity: 'Padrão da indústria em CLIs Rust (v4)',
        community: 'Presente na grande maioria das ferramentas CLI modernas em Rust.',
        easeOfUse: 'Anotações `#[derive(Parser)]` geram CLI completa diretamente de structs.',
        learningCurve: 'Suave',
        strengths: ['Conversão direta de argumentos para structs tipadas', 'Suporte a variáveis de ambiente'],
        limitations: ['Feature `derive` adiciona algumas dependências de proc-macro'],
        useCases: 'Qualquer CLI profissional ou utilitário de linha de comando',
        metrics: { performance: 94, maturidade: 97, comunidade: 97, facilidade: 94, arquitetura: 91 },
      },
      {
        name: 'Ratatui',
        kind: 'Biblioteca',
        architecture: 'Renderização imediata em grade de células de terminal',
        purpose: 'Construir interfaces ricas no terminal (TUIs) com tabelas, gráficos e layouts.',
        performanceProfile: 'Diffing eficiente de células de terminal evitando flickering em 60 FPS.',
        maturity: 'Mantido ativamente pela comunidade (sucessor do tui-rs)',
        community: 'Ecossistema vibrante com templates, widgets e casos reais de destaque.',
        easeOfUse: 'Modelo imediato claro, exigindo apenas estruturar o loop de eventos do teclado.',
        learningCurve: 'Moderada',
        strengths: ['Altamente customizável com widgets compostos', 'Independente do backend (crossterm/termion)'],
        limitations: ['Loop de eventos e entrada de teclado precisam ser orquestrados pelo app'],
        useCases: 'Monitores de sistema, clientes Git/SQL no terminal, dashboards CLI',
        metrics: { performance: 93, maturidade: 89, comunidade: 91, facilidade: 83, arquitetura: 90 },
      },
      {
        name: 'Indicatif',
        kind: 'Biblioteca',
        architecture: 'Gerenciador thread-safe de barras de progresso e spinners',
        purpose: 'Exibir feedback visual em operações longas de terminal.',
        performanceProfile: 'Atualizações com throttling automático para não gargalar loops de I/O.',
        maturity: 'Estável e leve',
        community: 'Amplamente adotado em instaladores, downloads e ferramentas de build.',
        easeOfUse: 'Bastam poucas linhas para barras múltiplas, spinners e estimativa de ETA.',
        learningCurve: 'Suave',
        strengths: ['Múltiplas barras simultâneas com `MultiProgress`', 'Estimativa automática de ETA'],
        limitations: ['Focado exclusivamente em progresso e status linear'],
        useCases: 'Installers, pipelines de build, downloads e migrações',
        metrics: { performance: 92, maturidade: 91, comunidade: 87, facilidade: 96, arquitetura: 82 },
      },
    ],
  },
  {
    id: 'serialization-obs',
    label: 'Serialização & Observabilidade',
    summary:
      'Padrões transversais do ecossistema: transformação zero-copy de dados estruturados e telemetria estruturada ciente de spans assíncronos.',
    items: [
      {
        name: 'Serde',
        kind: 'Framework',
        architecture: 'Traits Serialize/Deserialize desacoplados dos formatos (JSON, TOML, Bincode)',
        purpose: 'Serializar e desserializar estruturas Rust com geração estática de código.',
        performanceProfile: 'Sem reflexão em runtime; zero-copy deserialization iguala parsers manuais em C.',
        maturity: 'Pilar fundamental do ecossistema Rust',
        community: 'Uma das crates mais baixadas de todo o registro crates.io.',
        easeOfUse: '`#[derive(Serialize, Deserialize)]` resolve 95% dos cenários em uma linha.',
        learningCurve: 'Suave',
        strengths: ['Sem reflexão em runtime; tão rápido quanto parsers manuais', 'Suporta dezenas de formatos'],
        limitations: ['Dependência de proc-macros (`serde_derive`) aumenta tempo de primeira compilação'],
        useCases: 'APIs JSON, leitura de configurações TOML/YAML, protocolos binários',
        metrics: { performance: 98, maturidade: 99, comunidade: 99, facilidade: 95, arquitetura: 96 },
      },
      {
        name: 'Tracing',
        kind: 'Framework',
        architecture: 'Instrumentação estruturada baseada em Spans e Eventos temporais',
        purpose: 'Observabilidade distribuída capaz de rastrear fluxos assíncronos entre tasks.',
        performanceProfile: 'Filtragem estática de níveis com overhead quase nulo quando spans estão desabilitados.',
        maturity: 'Padrão moderno de observabilidade em Rust',
        community: 'Mantido pela equipe Tokio e integrado com OpenTelemetry e Prometheus.',
        easeOfUse: 'Atributo `#[instrument]` facilita uso, embora Subscribers exijam leitura inicial.',
        learningCurve: 'Moderada',
        strengths: ['Preserva contexto em `.await` onde logs lineares falham', 'Compatível com OpenTelemetry'],
        limitations: ['Configuração de Subscribers/Layers exige leitura inicial'],
        useCases: 'Serviços web assíncronos, sistemas distribuídos, diagnóstico de latência',
        metrics: { performance: 94, maturidade: 92, comunidade: 94, facilidade: 84, arquitetura: 95 },
      },
      {
        name: 'Log',
        kind: 'Biblioteca',
        architecture: 'Facade leve com macros `info!`, `warn!`, `error!`',
        purpose: 'Interface mínima de logging para bibliotecas escolherem sem impor backend.',
        performanceProfile: 'Custo mínimo de despacho global; ideal para bibliotecas de baixo nível.',
        maturity: 'Estável e ubíquo',
        community: 'Padrão histórico amplamente compatível inclusive com bridges para `tracing`.',
        easeOfUse: 'Macros simples e imediatas sem configuração complexa.',
        learningCurve: 'Suave',
        strengths: ['Overhead mínimo em bibliotecas', 'Compatível com múltiplos backends (env_logger, tracing)'],
        limitations: ['Sem suporte nativo a spans hierárquicos de tarefas async'],
        useCases: 'Bibliotecas genéricas e ferramentas CLI simples',
        metrics: { performance: 95, maturidade: 98, comunidade: 95, facilidade: 96, arquitetura: 82 },
      },
    ],
  },
];

export const VISUAL_DEMOS: VisualDemo[] = [
  {
    id: 'compilacao',
    title: 'Compilação (AST -> MIR -> LLVM)',
    concept: 'Fases do compilador rustc transformando código seguro de alto nível em instruções nativas.',
    code: `pub fn dobro(x: i32) -> i32 {\n    x * 2\n}`,
    output: 'Código de máquina otimizado sem runtime ou GC.',
    explanation: 'O Borrow Checker atua no MIR (Mid-level IR), antes de entregar o IR limpo ao LLVM para otimizações finais.',
    steps: [
      { label: '1. Parsing -> AST', detail: 'Tokenização e construção da árvore sintática.', highlight: 'fn dobro(x: i32)' },
      { label: '2. HIR & Type Check', detail: 'Inferência de tipos e resolução de traits.', highlight: 'i32 * i32 -> i32' },
      { label: '3. MIR & Borrow Check', detail: 'Análise de fluxo de controle, moves e lifetimes.', highlight: 'Sem conflitos de posse' },
      { label: '4. LLVM -> Binário', detail: 'Otimização e geração de instruções x86_64/ARM64.', highlight: 'lea eax, [rdi+rdi]' },
    ],
  },
  {
    id: 'ownership',
    title: 'Ownership',
    concept: 'Um único proprietário responsável por liberar recursos na Heap.',
    code: `let a = String::from("Rust");\nlet b = a; // posse movida`,
    output: 'a invalidado; b libera a memória ao fim do escopo.',
    explanation: 'A transferência de posse impede que dois ponteiros chamem drop() sobre o mesmo endereço de Heap.',
    steps: [
      { label: '1. Alocação', detail: 'a recebe ptr/len/cap apontando para "Rust".', highlight: 'owner = a' },
      { label: '2. Move', detail: 'Cópia rasa do cabeçalho para b; a marcado como não-inicializado.', highlight: 'owner = b' },
      { label: '3. Drop único', detail: 'Ao sair do escopo, apenas b libera o bloco.', highlight: 'free(0x10A0)' },
    ],
  },
  {
    id: 'borrowing',
    title: 'Borrowing',
    concept: 'Acesso temporário via referências (&T e &mut T) mantendo o dono original.',
    code: `let s = String::from("Cargo");\nlet r = &s;\nprintln!("{}", r);`,
    output: 'Leitura sem clonar bytes na Heap.',
    explanation: 'Referências emprestam acesso sob contrato rígido: leitores ilimitados OU um único escritor.',
    steps: [
      { label: '1. Dono ativo', detail: 's detém posse integral da String.', highlight: 's: String' },
      { label: '2. Empréstimo &s', detail: 'r aponta para s sem mover nem duplicar dados.', highlight: 'r: &String' },
      { label: '3. Devolução implícita', detail: 'Após println!, r encerra seu lifetime.', highlight: 's livre novamente' },
    ],
  },
  {
    id: 'stack-heap',
    title: 'Stack e Heap',
    concept: 'Separação entre dados de tamanho fixo (Stack LIFO) e buffers dinâmicos (Heap).',
    code: `let idade: u8 = 25; // Stack\nlet lista = vec![1, 2, 3]; // ptr na Stack -> dados na Heap`,
    output: 'Acesso instantâneo na Stack; crescimento dinâmico na Heap.',
    explanation: 'Valores Copy vivem na Stack com alocação O(1). Estruturas dinâmicas guardam seu cabeçalho na Stack apontando para a Heap.',
    steps: [
      { label: 'Stack Frame', detail: 'idade (1 byte) + cabeçalho Vec (24 bytes em 64-bit).', highlight: 'ptr | len:3 | cap:3' },
      { label: 'Heap Segment', detail: 'Elementos [1, 2, 3] armazenados de forma contígua.', highlight: '[1, 2, 3]' },
      { label: 'Liberação LIFO', detail: 'Stack desempilha automaticamente; Vec libera Heap.', highlight: 'RAII automático' },
    ],
  },
  {
    id: 'lifetimes',
    title: 'Lifetimes',
    concept: 'Prova estática de que nenhuma referência sobrevive mais do que o dado apontado.',
    code: `fn primeiro<'a>(x: &'a str, _y: &str) -> &'a str { x }`,
    output: 'Impossibilidade de ponteiros pendentes (dangling pointers).',
    explanation: 'O parâmetro `\'a` conecta a saída ao lifetime específico de `x`, independendo do escopo de `_y`.',
    steps: [
      { label: 'Origem \'a', detail: 'Dado dono começa a existir na memória.', highlight: 'scope start' },
      { label: 'Referência ativa', detail: 'Borrow vive estritamente dentro de \'a.', highlight: "'r <= 'a" },
      { label: 'Encerramento seguro', detail: 'Referência expira antes de o dono ser descartado.', highlight: 'Zero dangling' },
    ],
  },
  {
    id: 'pattern-matching',
    title: 'Pattern Matching',
    concept: 'Desestruturação estrutural verificada por exaustividade em tempo de compilação.',
    code: `match status {\n  200 => "OK",\n  404 => "Não encontrado",\n  _ => "Outro",\n}`,
    output: 'Todos os ramos garantidos antes da execução.',
    explanation: 'O compilador analisa a matriz de padrões e recusa compilar se algum caso possível ficar sem tratamento.',
    steps: [
      { label: 'Inspeção do discriminante', detail: 'Verifica qual variante está ativa.', highlight: 'tag check' },
      { label: 'Extração (Binding)', detail: 'Desestrutura campos internos com segurança.', highlight: 'Some(val)' },
      { label: 'Cobertura total', detail: 'Prova de exaustividade concluída.', highlight: '100% coberto' },
    ],
  },
  {
    id: 'result-option',
    title: 'Result e Option',
    concept: 'Substituição de null e exceções implícitas por tipos soma explícitos.',
    code: `let porta: u16 = "3000".parse().unwrap_or(8080);`,
    output: '3000 (ou fallback seguro 8080 em erro).',
    explanation: 'Result<T, E> modela sucesso/erro; Option<T> modela presença/ausência. Você nunca acessa T sem tratar o caso alternativo.',
    steps: [
      { label: 'Option<T>', detail: 'Some(T) quando existe valor; None quando ausente.', highlight: 'Sem NullPointer' },
      { label: 'Result<T, E>', detail: 'Ok(T) ou Err(E) tratado via match ou ?.', highlight: 'Erro tipado' },
    ],
  },
  {
    id: 'threads',
    title: 'Threads',
    concept: 'Execução paralela real protegida pelos traits Send e Sync.',
    code: `std::thread::scope(|s| {\n  s.spawn(|| println!("Worker 1"));\n  s.spawn(|| println!("Worker 2"));\n});`,
    output: 'Execução simultânea em múltiplos núcleos sem data races.',
    explanation: 'Tipos não thread-safe como Rc<T> não implementam Send e são bloqueados pelo compilador antes de cruzar threads.',
    steps: [
      { label: 'Spawn paralelo', detail: 'SO agenda threads em núcleos distintos.', highlight: 'Send check OK' },
      { label: 'Join garantido', detail: 'Escopo aguarda todas as threads finalizarem.', highlight: 'Zero use-after-free' },
    ],
  },
  {
    id: 'async-await',
    title: 'Async/Await',
    concept: 'Futures preguiçosos compilados como máquinas de estados cooperativas.',
    code: `async fn buscar() -> u32 {\n  let dados = ler_socket().await;\n  dados + 1\n}`,
    output: 'Multiplexação de milhares de tarefas em poucas threads.',
    explanation: 'Cada `.await` torna-se um estado da enum gerada pelo compilador; quando pendente, o executor cede a thread a outra tarefa.',
    steps: [
      { label: 'Poll inicial', detail: 'Executor chama poll(); se I/O não pronto retorna Pending.', highlight: 'Poll::Pending' },
      { label: 'Waker notifica', detail: 'SO avisa que socket possui bytes disponíveis.', highlight: 'Waker::wake()' },
      { label: 'Poll final', detail: 'Máquina avança ao estado final e entrega o valor.', highlight: 'Poll::Ready(T)' },
    ],
  },
  {
    id: 'iterators',
    title: 'Iterators',
    concept: 'Transformações preguiçosas (lazy) otimizadas para loops nativos sem alocações extras.',
    code: `(1..=100).filter(|x| x % 2 == 0).take(5).sum::<i32>()`,
    output: '30 (calculado parando imediatamente no 5º elemento par).',
    explanation: 'Adaptadores não executam nada sozinhos; o consumidor `sum()` puxa elementos um a um até satisfazer `take(5)`.',
    steps: [
      { label: 'Producer (1..=100)', detail: 'Emite números sob demanda.', highlight: 'lazy stream' },
      { label: 'Filter -> Take(5)', detail: 'Interrompe a iteração no 10, sem percorrer até 100.', highlight: 'Short-circuit' },
    ],
  },
  {
    id: 'traits',
    title: 'Traits',
    concept: 'Composição de comportamento sem herança de classes.',
    code: `trait Area { fn area(&self) -> f64; }\nimpl Area for Circulo { ... }`,
    output: 'Polimorfismo estático (zero-cost) ou dinâmico (dyn Area).',
    explanation: 'Traits permitem adicionar capacidades a tipos existentes de forma modular e checada estaticamente.',
    steps: [
      { label: 'Contrato Trait', detail: 'Define assinaturas e métodos padrão.', highlight: 'trait Area' },
      { label: 'Monomorfização', detail: 'Gera versão especializada para cada tipo concreto.', highlight: 'Zero overhead' },
    ],
  },
];

export const QUICK_CHALLENGES: QuickChallenge[] = [
  {
    id: 'qc-1',
    type: 'Múltipla escolha',
    level: 'Iniciante',
    title: 'Semântica de Move vs Copy',
    prompt: 'Qual dos tipos abaixo NÃO implementa o trait Copy e sofre Move ao ser atribuído a outra variável?',
    code: `let a = ???;\nlet b = a;\nprintln!("{:?}", a);`,
    options: ['i32', 'bool', 'String', '(i32, f64)'],
    correctIndex: 2,
    explanation:
      'String gerencia um buffer dinâmico na Heap e implementa Drop, portanto não pode implementar Copy. i32, bool e tuplas compostas apenas por tipos Copy são copiados na Stack.',
  },
  {
    id: 'qc-2',
    type: 'Verdadeiro ou falso',
    level: 'Iniciante',
    title: 'Regras de Borrowing',
    prompt:
      'Verdadeiro ou Falso: Em Rust, é permitido possuir várias referências imutáveis (&T) e uma referência mutável (&mut T) ativas ao mesmo tempo para o mesmo dado.',
    options: ['Verdadeiro', 'Falso'],
    correctIndex: 1,
    explanation:
      'Falso. A regra fundamental de aliasing XOR mutabilidade proíbe combinar leitores (&T) com um escritor (&mut T) simultaneamente para evitar invalidação de memória e data races.',
  },
  {
    id: 'qc-3',
    type: 'Identificação de erros',
    level: 'Intermediário',
    title: 'Erro de Borrow Checker (E0596)',
    prompt: 'Por que o trecho abaixo falha ao compilar?',
    code: `fn main() {\n    let s = String::from("Cargo");\n    let r = &mut s;\n    r.push_str("!");\n}`,
    options: [
      'String não possui método push_str',
      'Falta declarar `let mut s` para poder criar &mut s',
      'Não é possível imprimir sem println!',
      'Falta anotação de lifetime na função main',
    ],
    correctIndex: 1,
    explanation:
      'Em Rust, só é possível obter uma referência mutável (&mut s) se o proprietário `s` tiver sido explicitamente declarado como mutável (`let mut s`).',
  },
  {
    id: 'qc-4',
    type: 'Previsão de saída',
    level: 'Intermediário',
    title: 'Previsão com Shadowing e Blocos',
    prompt: 'Qual será a saída exata impressa por este programa?',
    code: `fn main() {\n    let x = 10;\n    {\n        let x = x + 5;\n        print!("{}-", x);\n    }\n    println!("{}", x);\n}`,
    options: ['15-15', '15-10', '10-15', 'Erro de compilação por redeclaração'],
    correctIndex: 1,
    explanation:
      'O `let x = x + 5` dentro do bloco cria uma nova variável sombreada apenas naquele escopo interno (imprime 15). Ao fechar `}`, o `x` externo (10) permanece intacto.',
  },
  {
    id: 'qc-5',
    type: 'Completar código',
    level: 'Avançado',
    title: 'Lifetime em retorno de função',
    prompt: 'Qual assinatura completa corretamente a função para compilar sem erros de lifetime?',
    code: `fn escolher___(a: &___ str, b: &___ str, usar_a: bool) -> &___ str {\n    if usar_a { a } else { b }\n}`,
    options: [
      "fn escolher<'a>(a: &'a str, b: &'a str, usar_a: bool) -> &'a str",
      'fn escolher(a: &str, b: &str, usar_a: bool) -> &str',
      "fn escolher<'a, 'b>(a: &'a str, b: &'b str, usar_a: bool) -> &'a str",
      'fn escolher(a: str, b: str, usar_a: bool) -> str',
    ],
    correctIndex: 0,
    explanation:
      'Como o retorno pode vir tanto de `a` quanto de `b`, o compilador precisa que ambas compartilhem um lifetime comum `\'a` conectado à saída.',
  },
  {
    id: 'qc-6',
    type: 'Corrigir código',
    level: 'Avançado',
    title: 'Thread Safety com Rc vs Arc',
    prompt: 'Qual alteração corrige o erro de compilação ao compartilhar um contador entre threads?',
    code: `let contador = std::rc::Rc::new(0);\nstd::thread::spawn(move || println!("{}", contador));`,
    options: [
      'Adicionar .clone() antes do spawn',
      'Substituir Rc por std::sync::Arc',
      'Usar RefCell em volta do 0',
      'Remover a palavra-chave move',
    ],
    correctIndex: 1,
    explanation:
      'Rc<T> usa contagem de referências não-atômica e não implementa o trait Send. Arc<T> (Atomic Reference Counting) é thread-safe e implementa Send quando T é Send + Sync.',
  },
  {
    id: 'qc-7',
    type: 'Explicar conceitos',
    level: 'Especialista',
    title: 'Propósito real do bloco unsafe',
    prompt: 'Qual afirmação descreve com precisão técnica o papel de `unsafe` em Rust?',
    options: [
      'Desativa completamente o Borrow Checker e a checagem de tipos',
      'Permite executar 5 operações específicas mantendo o restante da checagem de tipos e empréstimos ativa',
      'Compila o código sem otimizações LLVM para depuração',
      'Converte automaticamente ponteiros brutos em referências seguras',
    ],
    correctIndex: 1,
    explanation:
      '`unsafe` não desliga o Borrow Checker. Ele apenas autoriza 5 operações (como desreferenciar `*const T`/`*mut T` e chamar funções `extern`), transferindo a responsabilidade de provar as invariantes de segurança para o programador.',
  },
  {
    id: 'qc-8',
    type: 'Desafio prático',
    level: 'Especialista',
    title: 'Otimização Zero-Copy com Cow',
    prompt: 'Quando `Cow<\'a, str>` supera retornar `String` diretamente?',
    options: [
      'Quando a maioria das entradas não precisa de modificação e pode apenas ser emprestada como &str',
      'Quando queremos mutar uma string compartilhada entre várias threads sem Mutex',
      'Quando queremos converter texto UTF-8 em bytes brutos sem checagem',
      'Apenas em programas #![no_std] sem alocador',
    ],
    correctIndex: 0,
    explanation:
      '`Cow` (Clone-on-Write) retorna `Cow::Borrowed(&str)` com zero alocação quando o dado original já atende ao critério, e só aloca `Cow::Owned(String)` nos casos que exigem transformação.',
  },
];

export const OFFICIAL_REFERENCES = [
  {
    title: 'Rust Programming Language',
    description: 'Portal oficial da linguagem, downloads, comunidade e casos de produção.',
    url: 'https://www.rust-lang.org/',
    category: 'Portal Oficial',
  },
  {
    title: 'The Rust Programming Language (Book)',
    description: 'Livro oficial completo cobrindo ownership, traits, concorrência e padrões.',
    url: 'https://doc.rust-lang.org/book/',
    category: 'Guia Principal',
  },
  {
    title: 'The Rust Reference',
    description: 'Especificação técnica detalhada da sintaxe, memória e semântica.',
    url: 'https://doc.rust-lang.org/reference/',
    category: 'Especificação',
  },
  {
    title: 'Rust by Example',
    description: 'Coleção executável de exemplos comentados cobrindo recursos da linguagem.',
    url: 'https://doc.rust-lang.org/rust-by-example/',
    category: 'Exemplos Práticos',
  },
  {
    title: 'Rust Standard Library (std)',
    description: 'Documentação da API padrão: coleções, threads, I/O, iteradores e smart pointers.',
    url: 'https://doc.rust-lang.org/std/',
    category: 'API Padrão',
  },
  {
    title: 'The Cargo Book',
    description: 'Referência oficial sobre workspaces, features, perfis de build e crates.',
    url: 'https://doc.rust-lang.org/cargo/',
    category: 'Build & Pacotes',
  },
  {
    title: 'Rust Playground',
    description: 'Ambiente oficial de compilação e inspeção (MIR, LLVM IR, ASM, Miri, Clippy).',
    url: 'https://play.rust-lang.org/',
    category: 'Compilador Online',
  },
  {
    title: 'Crates.io',
    description: 'Registro oficial de pacotes e bibliotecas da comunidade Rust.',
    url: 'https://crates.io/',
    category: 'Ecossistema',
  },
  {
    title: 'Asynchronous Programming in Rust',
    description: 'Guia oficial sobre Futures, async/await, Pin e executores.',
    url: 'https://rust-lang.github.io/async-book/',
    category: 'Async Rust',
  },
  {
    title: 'The Rustonomicon',
    description: 'Guia avançado sobre Unsafe Rust, invariantes, FFI e layout de memória.',
    url: 'https://doc.rust-lang.org/nomicon/',
    category: 'Avançado / Unsafe',
  },
  {
    title: 'Rust Compiler Repository',
    description: 'Código-fonte oficial do rustc, RFCs e rastreamento de evolução.',
    url: 'https://github.com/rust-lang/rust',
    category: 'Código-Fonte',
  },
  {
    title: 'Iconsax Icons',
    description: 'Biblioteca de ícones vetoriais utilizada em toda a interface desta página.',
    url: 'https://iconsax.io/',
    category: 'Design System',
  },
];
