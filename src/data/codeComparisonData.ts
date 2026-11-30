export type ComparedLangId = 'python' | 'javascript' | 'cpp' | 'java' | 'go';

export interface ComparedLangMeta {
  id: ComparedLangId;
  label: string;
  runtime: string;
  accent: string;
}

export const COMPARED_LANGUAGES: ComparedLangMeta[] = [
  { id: 'python', label: 'Python', runtime: 'Interpretado (CPython + GC)', accent: '#3B82F6' },
  { id: 'javascript', label: 'JavaScript', runtime: 'JIT V8 (Node / Browser + GC)', accent: '#EAB308' },
  { id: 'cpp', label: 'C++', runtime: 'Nativo (Sem GC, memória manual)', accent: '#6366F1' },
  { id: 'java', label: 'Java', runtime: 'JVM + JIT + Garbage Collector', accent: '#EF4444' },
  { id: 'go', label: 'Go', runtime: 'Nativo + Garbage Collector', accent: '#06B6D4' },
];

export interface CodeVariant {
  fileName: string;
  code: string;
  highlightLines: number[];
  behaviorBadge: string;
  behaviorTone: 'safe' | 'warn' | 'danger';
  beginnerNote: string;
  advancedNote: string;
  safetyLabel: string;
  speedLabel: string;
  memoryLabel: string;
}

export interface CodeComparisonScenario {
  id: string;
  shortLabel: string;
  title: string;
  beginnerGoal: string;
  advancedGoal: string;
  rust: CodeVariant;
  comparisons: Record<ComparedLangId, CodeVariant>;
  playgroundTitle: string;
  playgroundCode: string;
}

export const CODE_COMPARISON_SCENARIOS: CodeComparisonScenario[] = [
  {
    id: 'null-safety',
    shortLabel: 'Sem Null',
    title: 'Valor Ausente: Option<T> vs null / None / undefined',
    beginnerGoal:
      'O que acontece quando buscamos um usuário que NÃO existe no cadastro? Veja como outras linguagens travam na tela do cliente enquanto Rust exige o plano B antes.',
    advancedGoal:
      'Comparação entre ponteiros/referências nulas implícitas (runtime crash / UB) vs tipo soma `Option<T>` com niche optimization (zero bytes extras em ponteiros).',
    rust: {
      fileName: 'buscar_usuario.rs',
      code: `fn buscar_nome(id: u32) -> Option<&'static str> {
    if id == 1 { Some("Ana") } else { None }
}

fn main() {
    match buscar_nome(99) {
        Some(nome) => println!("{}", nome.to_uppercase()),
        None => println!("Usuário não encontrado"),
    }
}`,
      highlightLines: [1, 6, 7, 8],
      behaviorBadge: '100% verificado na compilação',
      behaviorTone: 'safe',
      beginnerNote:
        'Rust não permite usar `nome` direto sem antes perguntar se veio preenchido (`Some`) ou vazio (`None`). O app nunca trava de surpresa no celular do usuário.',
      advancedNote:
        '`Option<&str>` força exaustividade no `match` em tempo de compilação. O compilador aplica Null Pointer Optimization: o bit nulo do ponteiro representa `None`, sem overhead de tag na memória.',
      safetyLabel: 'Zero crash de nulo',
      speedLabel: 'Nativo (zero tag)',
      memoryLabel: 'Stack / estático',
    },
    comparisons: {
      python: {
        fileName: 'buscar_usuario.py',
        code: `def buscar_nome(user_id):
    return "Ana" if user_id == 1 else None

nome = buscar_nome(99)
# Só descobre o erro QUANDO esta linha rodar!
print(nome.upper())
# AttributeError: 'NoneType' object has no attribute 'upper'`,
        highlightLines: [2, 6],
        behaviorBadge: 'Quebra em produção (AttributeError)',
        behaviorTone: 'danger',
        beginnerNote:
          'O código parece funcionar e só explode quando algum usuário real buscar um ID inexistente.',
        advancedNote:
          'Tipagem dinâmica em CPython só valida atributos em runtime. Mesmo com `mypy`, a checagem é opcional e não impede execução com `None`.',
        safetyLabel: 'Falha em runtime',
        speedLabel: 'Interpretado',
        memoryLabel: 'Objetos PyObject + GC',
      },
      javascript: {
        fileName: 'buscar_usuario.js',
        code: `function buscarNome(id) {
  return id === 1 ? "Ana" : null;
}

const nome = buscarNome(99);
// Tela branca em produção!
console.log(nome.toUpperCase());
// TypeError: Cannot read properties of null`,
        highlightLines: [2, 7],
        behaviorBadge: 'Quebra em produção (TypeError)',
        behaviorTone: 'danger',
        beginnerNote:
          'Um dos erros mais famosos da web: tentar ler algo de `null` ou `undefined` derruba a página na hora.',
        advancedNote:
          'Em JavaScript puro não há verificação estática de nulidade. Mesmo em TypeScript, asserções ou payloads JSON não validados reintroduzem `null`/`undefined` em runtime.',
        safetyLabel: 'Null / Undefined',
        speedLabel: 'JIT (V8)',
        memoryLabel: 'Heap V8 + GC',
      },
      cpp: {
        fileName: 'buscar_usuario.cpp',
        code: `const char* buscar_nome(int id) {
    return id == 1 ? "Ana" : nullptr;
}

int main() {
    const char* nome = buscar_nome(99);
    // Compila sem reclamar -> Segmentation Fault!
    return std::strlen(nome);
}`,
        highlightLines: [2, 8],
        behaviorBadge: 'Segmentation Fault (UB)',
        behaviorTone: 'danger',
        beginnerNote:
          'C++ gera o programa normalmente, mas ao rodar o sistema operacional fecha tudo abruptamente.',
        advancedNote:
          'Desreferenciar `nullptr` é Undefined Behavior (UB) em C++. Mesmo `std::optional` possui `.value()` / `*opt` não verificados estaticamente pelo compilador.',
        safetyLabel: 'Undefined Behavior',
        speedLabel: 'Nativo máximo',
        memoryLabel: 'Manual / perigoso',
      },
      java: {
        fileName: 'BuscarUsuario.java',
        code: `static String buscarNome(int id) {
    return id == 1 ? "Ana" : null;
}

public static void main(String[] args) {
    String nome = buscarNome(99);
    // O clássico NullPointerException em produção!
    System.out.println(nome.toUpperCase());
}`,
        highlightLines: [2, 8],
        behaviorBadge: 'NullPointerException (NPE)',
        behaviorTone: 'danger',
        beginnerNote:
          'Em Java, qualquer objeto pode virar `null` silenciosamente e explodir com NullPointerException durante o uso.',
        advancedNote:
          'Toda referência de objeto na JVM é anulável por padrão. `Optional<T>` existe desde Java 8, mas envolve alocação de objeto wrapper e ainda pode ser `null` em si mesmo.',
        safetyLabel: 'NPE em runtime',
        speedLabel: 'JIT após warm-up',
        memoryLabel: 'JVM + Heap + GC',
      },
      go: {
        fileName: 'buscar_usuario.go',
        code: `func buscarNome(id int) *string {
    if id == 1 { s := "Ana"; return &s }
    return nil
}

func main() {
    nome := buscarNome(99)
    // Panic em runtime: nil pointer dereference!
    fmt.Println(strings.ToUpper(*nome))
}`,
        highlightLines: [3, 9],
        behaviorBadge: 'Panic (nil pointer dereference)',
        behaviorTone: 'danger',
        beginnerNote:
          'Se o programador esquecer de checar `if nome != nil`, o servidor Go dá panic ao tentar ler o ponteiro vazio.',
        advancedNote:
          'Go utiliza `nil` para ponteiros, slices, maps e interfaces sem um tipo soma checado por exaustividade, permitindo `nil pointer dereference` em runtime.',
        safetyLabel: 'Nil panic possível',
        speedLabel: 'Nativo + GC',
        memoryLabel: 'Escape analysis + GC',
      },
    },
    playgroundTitle: 'Comparativo: Option<T> sem Null',
    playgroundCode: `fn buscar_nome(id: u32) -> Option<&'static str> {
    if id == 1 { Some("Ana") } else { None }
}

fn main() {
    for id in [1, 99] {
        match buscar_nome(id) {
            Some(nome) => println!("ID {} -> Olá, {}!", id, nome.to_uppercase()),
            None => println!("ID {} -> Usuário não encontrado (sem crash!)", id),
        }
    }
}`,
  },
  {
    id: 'memory-safety',
    shortLabel: 'Memória Segura',
    title: 'Ownership vs Use-After-Free & Garbage Collector',
    beginnerGoal:
      'Quem limpa a memória quando um dado termina de ser usado? Compare apagar manual (perigoso), faxina automática lenta (GC) e o sistema de dono único do Rust.',
    advancedGoal:
      'Contraste direto entre Use-After-Free (CVE crítica em C++), pausas de tracing GC (Python/JS/Java/Go) e semântica Move (`E0382`) + RAII determinístico em Rust.',
    rust: {
      fileName: 'ownership.rs',
      code: `fn main() {
    let pedido = String::from("Notebook");
    let entregue = pedido; // Move: posse transferida!

    // println!("{}", pedido); // <- BLOQUEADO (E0382)!
    println!("Item ativo: {}", entregue);
} // drop(entregue) libera a memória 1 única vez aqui`,
      highlightLines: [3, 5, 7],
      behaviorBadge: 'Bloqueado na compilação (E0382)',
      behaviorTone: 'safe',
      beginnerNote:
        'Quando `pedido` muda de dono para `entregue`, Rust impede na hora que alguém tente usar a variável antiga — e limpa a memória sozinho no fim da chave `}`.',
      advancedNote:
        'Move invalida estaticamente o binding original na análise de fluxo do MIR. Sem cópia profunda, sem reference counting em runtime e sem Garbage Collector; `drop` é inserido deterministicamente.',
      safetyLabel: 'Zero Use-After-Free',
      speedLabel: 'Zero overhead de GC',
      memoryLabel: 'Liberação exata (RAII)',
    },
    comparisons: {
      cpp: {
        fileName: 'memory_bug.cpp',
        code: `int main() {
    auto* pedido = new std::string("Notebook");
    delete pedido; // Memória liberada aqui

    // BUG GRAVE (Use-After-Free): compila normalmente!
    std::cout << *pedido << std::endl;
    return 0;
}`,
        highlightLines: [3, 6],
        behaviorBadge: 'Compila com CVE crítica (Use-After-Free)',
        behaviorTone: 'danger',
        beginnerNote:
          'O programa apagou o dado, mas tentou lê-lo de novo — em C++, isso pode travar o computador ou permitir invasões.',
        advancedNote:
          'Use-After-Free é uma das principais classes de CVEs críticas em navegadores e sistemas operacionais. Embora `std::unique_ptr` ajude, C++ ainda permite raw pointers e referências pendentes sem Borrow Checker.',
        safetyLabel: 'Brecha de segurança',
        speedLabel: 'Nativo máximo',
        memoryLabel: 'Manual / arriscado',
      },
      python: {
        fileName: 'memory_gc.py',
        code: `def processar():
    pedido = "Notebook"
    entregue = pedido  # Ambos apontam para o mesmo objeto
    print(pedido, entregue)
    # Contagem de referências + coletor cíclico limpam depois
    # Cada objeto carrega metadados extras na RAM`,
        highlightLines: [3, 5],
        behaviorBadge: 'Seguro, mas usa mais RAM e CPU',
        behaviorTone: 'warn',
        beginnerNote:
          'Python não deixa você apagar memória errada, mas para isso cria uma camada pesada que gasta bastante memória e deixa o código dezenas de vezes mais lento.',
        advancedNote:
          'CPython atualiza contadores de referência (`ob_refcnt`) em quase toda operação e executa um GC cíclico geracional. Objetos simples ocupam múltiplos bytes de cabeçalho e ponteiros na Heap.',
        safetyLabel: 'Seguro em memória',
        speedLabel: 'Overhead de refcount',
        memoryLabel: 'Alta RAM por objeto',
      },
      javascript: {
        fileName: 'memory_gc.js',
        code: `function processar() {
  const pedido = { item: "Notebook" };
  const entregue = pedido; // Mesma referência mutável!
  entregue.item = "Alterado sem querer!";
  console.log(pedido.item); // "Alterado sem querer!"
} // V8 Garbage Collector decide quando pausar e limpar`,
        highlightLines: [3, 4, 6],
        behaviorBadge: 'Aliasing mutável + pausas de GC',
        behaviorTone: 'warn',
        beginnerNote:
          'Mudar `entregue` alterou `pedido` sem avisar, e a limpeza da memória depende do coletor de lixo do navegador/Node pausar para varrer tudo.',
        advancedNote:
          'Compartilhamento de referências mutáveis por padrão facilita bugs de mutação colateral. A desalocação é adiada para ciclos do GC geracional (Scavenger / Mark-Sweep-Compact) do V8.',
        safetyLabel: 'Mutação compartilhada',
        speedLabel: 'Pausas de GC',
        memoryLabel: 'Heap gerenciada',
      },
      java: {
        fileName: 'MemoryGc.java',
        code: `void processar() {
    StringBuilder pedido = new StringBuilder("Notebook");
    StringBuilder entregue = pedido; // Aliasing mutável
    entregue.append(" alterado");
    // Memória só é recuperada quando o Garbage Collector rodar
}`,
        highlightLines: [3, 5],
        behaviorBadge: 'Seguro, mas JVM exige muita RAM + GC',
        behaviorTone: 'warn',
        beginnerNote:
          'Java evita invasões de memória, mas precisa da Máquina Virtual (JVM) rodando o coletor de lixo o tempo todo, consumindo centenas de MB de RAM.',
        advancedNote:
          'A JVM aloca objetos na Heap com object headers e exige headroom de memória (frequentemente 2×–4× o live set) para manter pausas do G1/ZGC sob controle.',
        safetyLabel: 'Memory-safe (GC)',
        speedLabel: 'Warm-up + barreiras GC',
        memoryLabel: 'Alto footprint JVM',
      },
      go: {
        fileName: 'memory_gc.go',
        code: `func processar() {
    pedido := []byte("Notebook")
    entregue := pedido // Compartilham o mesmo array interno!
    entregue[0] = 'X'  // Altera 'pedido' também!
    // Coletor de lixo (GC) varre o heap periodicamente
}`,
        highlightLines: [3, 4, 5],
        behaviorBadge: 'Aliasing de slice + ciclos de GC',
        behaviorTone: 'warn',
        beginnerNote:
          'Go é bem rápido e prático, mas ainda usa coletor de lixo — exatamente o motivo pelo qual o Discord migrou um serviço crítico de Go para Rust.',
        advancedNote:
          'Slices em Go compartilham o backing array sem proteção contra aliasing mutável. Em caches gigantes em RAM, o GC concorrente tri-color impõe ciclos periódicos de marcação e pressão de CPU.',
        safetyLabel: 'Memory-safe (GC)',
        speedLabel: 'Rápido com picos GC',
        memoryLabel: 'Heap + GC tri-color',
      },
    },
    playgroundTitle: 'Comparativo: Ownership e Drop Determinístico',
    playgroundCode: `fn main() {
    let pedido = String::from("Notebook Gamer");
    let entregue = pedido; // Move transfere a posse sem copiar bytes da Heap!

    // Se descomentar a linha abaixo, o compilador bloqueia com E0382:
    // println!("{}", pedido);

    println!("Dono atual da memória: {}", entregue);
} // drop(entregue) libera a memória exatamente aqui`,
  },
  {
    id: 'error-handling',
    shortLabel: 'Erros Explícitos',
    title: 'Tratamento de Erros: Result<T, E> + `?` vs Exceções',
    beginnerGoal:
      'Como o programa avisa quando um arquivo não existe ou um número foi digitado errado? Veja a diferença entre erros invisíveis e erros explícitos.',
    advancedGoal:
      'Valores de erro tipados (`Result<T, E>` + `#[must_use]` + `?`) sem overhead de stack unwinding vs exceções não checadas e `if err != nil`.',
    rust: {
      fileName: 'ler_idade.rs',
      code: `fn dobrar_idade(texto: &str) -> Result<u32, std::num::ParseIntError> {
    let idade: u32 = texto.trim().parse()?; // propaga erro se falhar
    Ok(idade * 2)
}

fn main() {
    match dobrar_idade("abc") {
        Ok(v) => println!("Dobro: {}", v),
        Err(e) => println!("Entrada inválida tratada: {}", e),
    }
}`,
      highlightLines: [1, 2, 7, 9],
      behaviorBadge: 'Impossível ignorar erro em silêncio',
      behaviorTone: 'safe',
      beginnerNote:
        'A assinatura da função já avisa que ela pode falhar (`Result`), e o símbolo `?` repassa o problema de forma limpa até ser tratado sem derrubar o app.',
      advancedNote:
        'Erros fazem parte do sistema de tipos (`#[must_use]`). Zero custo no caminho feliz (sem tabelas de unwinding de exceções), e `?` converte erros automaticamente via trait `From`.',
      safetyLabel: 'Erros no tipo',
      speedLabel: 'Sem custo de exceção',
      memoryLabel: 'Retorno na Stack',
    },
    comparisons: {
      python: {
        fileName: 'ler_idade.py',
        code: `def dobrar_idade(texto):
    # Quem chama NÃO vê na assinatura que pode dar ValueError!
    return int(texto.strip()) * 2

# Se esquecer try/except -> programa encerra com Traceback!
print(dobrar_idade("abc"))`,
        highlightLines: [2, 6],
        behaviorBadge: 'Exceção oculta derruba execução',
        behaviorTone: 'warn',
        beginnerNote:
          'Olhando apenas para o nome da função, você não sabe se ela pode dar erro até o programa quebrar no meio do uso.',
        advancedNote:
          'Exceções não checadas ocultam o fluxo de controle real; esquecer um `try/except` propaga a falha até encerrar o processo ou responder HTTP 500.',
        safetyLabel: 'Exceção implícita',
        speedLabel: 'Interpretado',
        memoryLabel: 'Objeto Exception',
      },
      javascript: {
        fileName: 'ler_idade.js',
        code: `function dobrarIdade(texto) {
  const idade = Number(texto.trim());
  // Silenciosamente retorna NaN sem lançar erro!
  return idade * 2;
}

console.log(dobrarIdade("abc")); // NaN propaga no sistema!`,
        highlightLines: [2, 4, 7],
        behaviorBadge: 'Falha silenciosa (NaN)',
        behaviorTone: 'danger',
        beginnerNote:
          'Em vez de avisar que `"abc"` não é número, JavaScript devolve `NaN` ("Não é um Número"), que pode contaminar preços e relatórios sem ninguém notar.',
        advancedNote:
          'Conversões permissivas (`NaN`) e exceções não tipadas (`catch (err: unknown)`) dificultam garantir cobertura exaustiva de falhas em pipelines críticos.',
        safetyLabel: 'NaN silencioso',
        speedLabel: 'JIT (V8)',
        memoryLabel: 'Heap V8',
      },
      cpp: {
        fileName: 'ler_idade.cpp',
        code: `int dobrar_idade(const std::string& texto) {
    // std::stoi lança std::invalid_argument sem avisar no tipo!
    return std::stoi(texto) * 2;
}

int main() {
    // Sem try/catch -> std::terminate() aborta tudo!
    std::cout << dobrar_idade("abc");
}`,
        highlightLines: [3, 8],
        behaviorBadge: 'Exceção não tratada aborta (terminate)',
        behaviorTone: 'warn',
        beginnerNote:
          'A função não obriga quem chama a tratar texto inválido; se escapar, o programa fecha na hora.',
        advancedNote:
          'Exceções em C++ não constam na assinatura da função e adicionam tabelas de unwinding (por isso muitos projetos C++ de sistemas/games compilam com `-fno-exceptions`).',
        safetyLabel: 'Exceção não checada',
        speedLabel: 'Nativo (unwinding)',
        memoryLabel: 'Stack + RTTI',
      },
      java: {
        fileName: 'LerIdade.java',
        code: `static int dobrarIdade(String texto) {
    // NumberFormatException é unchecked: compilador não cobra!
    return Integer.parseInt(texto.trim()) * 2;
}

public static void main(String[] args) {
    System.out.println(dobrarIdade("abc")); // Crash em runtime
}`,
        highlightLines: [3, 7],
        behaviorBadge: 'RuntimeException não verificada',
        behaviorTone: 'warn',
        beginnerNote:
          'O compilador Java aceita o código sem cobrar tratamento, mas na hora de rodar com `"abc"` o programa trava.',
        advancedNote:
          'Exceções `RuntimeException` fogem da checagem estática e construir stack traces de exceções na JVM é caro em CPU e alocação de memória.',
        safetyLabel: 'Unchecked exception',
        speedLabel: 'Stack trace caro',
        memoryLabel: 'Heap JVM',
      },
      go: {
        fileName: 'ler_idade.go',
        code: `func dobrarIdade(texto string) (int, error) {
    idade, err := strconv.Atoi(strings.TrimSpace(texto))
    if err != nil { return 0, err }
    return idade * 2, nil
}
// É possível ignorar o erro com '_' e usar 0 por engano:
v, _ := dobrarIdade("abc")`,
        highlightLines: [3, 7],
        behaviorBadge: 'Explícito, mas verboso e ignorável',
        behaviorTone: 'warn',
        beginnerNote:
          'Go adotou erros explícitos como Rust, mas exige repetir `if err != nil` várias vezes e ainda permite ler um valor `0` mesmo quando deu erro.',
        advancedNote:
          'Retorno por tupla `(T, error)` permite estados híbridos inválidos (ambos preenchidos ou erro descartado com `_`), enquanto `Result<T, E>` em Rust é uma união disjunta exclusiva.',
        safetyLabel: 'Tupla (não exclusiva)',
        speedLabel: 'Nativo + GC',
        memoryLabel: 'Interface error',
      },
    },
    playgroundTitle: 'Comparativo: Result<T, E> com operador ?',
    playgroundCode: `fn dobrar_idade(texto: &str) -> Result<u32, std::num::ParseIntError> {
    let idade: u32 = texto.trim().parse()?;
    Ok(idade * 2)
}

fn main() {
    for entrada in ["21", "abc"] {
        match dobrar_idade(entrada) {
            Ok(v) => println!("'{}' -> sucesso: {}", entrada, v),
            Err(e) => println!("'{}' -> erro tratado com elegância: {}", entrada, e),
        }
    }
}`,
  },
  {
    id: 'concurrency',
    shortLabel: 'Concorrência',
    title: 'Multi-Core: Concorrência sem Medo vs Data Race & GIL',
    beginnerGoal:
      'Como usar todos os núcleos do processador ao mesmo tempo sem corromper dados? Veja por que isso dá dor de cabeça em outras linguagens.',
    advancedGoal:
      'Garantia estática contra Data Races via marker traits `Send`/`Sync` e `Mutex<T>` acoplado ao dado vs corrupção silenciosa em C++/Java e GIL em Python.',
    rust: {
      fileName: 'threads_seguras.rs',
      code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..4 {
        let t = Arc::clone(&total);
        handles.push(thread::spawn(move || { *t.lock().unwrap() += 250; }));
    }
    for h in handles { h.join().unwrap(); }
    println!("Sempre exato: {}", *total.lock().unwrap()); // 1000
}`,
      highlightLines: [5, 8, 9],
      behaviorBadge: 'Data Race impossível de compilar',
      behaviorTone: 'safe',
      beginnerNote:
        'Em Rust, o cadeado (`Mutex`) abraça o próprio dado: nenhuma tarefa consegue somar no contador sem trancar e destrancar na vez certa. O resultado é sempre 1000.',
      advancedNote:
        'Tentar compartilhar `&mut i32` ou `Rc<T>` entre threads falha em compilação porque `Rc` não implementa `Send`. O `MutexGuard` libera o lock automaticamente via `Drop`.',
      safetyLabel: 'Zero Data Race',
      speedLabel: '100% multi-core real',
      memoryLabel: 'Sem GC / lock leve',
    },
    comparisons: {
      cpp: {
        fileName: 'data_race.cpp',
        code: `int total = 0; // Sem proteção!
void somar() {
    for (int i = 0; i < 10000; ++i) total++; // DATA RACE!
}
int main() {
    std::thread t1(somar), t2(somar);
    t1.join(); t2.join();
    // Resultado imprevisível (ex.: 14.328 em vez de 20.000!)
    std::cout << total;
}`,
        highlightLines: [1, 3, 8],
        behaviorBadge: 'Corrupção silenciosa (Data Race)',
        behaviorTone: 'danger',
        beginnerNote:
          'Duas tarefas somam ao mesmo tempo e atropelam o trabalho uma da outra — cada vez que você roda, o total sai um número errado diferente!',
        advancedNote:
          'Data race em C++ é Undefined Behavior. Além disso, `std::mutex` é separado do dado protegido, permitindo que qualquer trecho acesse `total` esquecendo o lock.',
        safetyLabel: 'Data Race silencioso',
        speedLabel: 'Nativo multi-core',
        memoryLabel: 'Manual',
      },
      python: {
        fileName: 'gil_threads.py',
        code: `import threading
total = 0
def somar():
    global total
    for _ in range(100_000):
        total += 1 # GIL impede paralelismo real em CPU!

threads = [threading.Thread(target=somar) for _ in range(4)]
# 4 threads disputam a mesma trava global (GIL) -> 1 núcleo por vez`,
        highlightLines: [6, 9],
        behaviorBadge: 'Trava global (GIL) limita CPU',
        behaviorTone: 'warn',
        beginnerNote:
          'No Python tradicional, uma trava gigante (GIL) só deixa 1 núcleo trabalhar por vez no código Python — desperdiçando o resto do processador.',
        advancedNote:
          'O Global Interpreter Lock (GIL) do CPython serializa a execução de bytecode Python, exigindo `multiprocessing` (alto custo de RAM/IPC) ou extensões nativas em Rust/C para paralelismo real.',
        safetyLabel: 'Ainda sujeito a race',
        speedLabel: 'Limitado pelo GIL',
        memoryLabel: 'Processos custosos',
      },
      javascript: {
        fileName: 'single_thread.js',
        code: `// JavaScript roda em 1 única thread principal (Event Loop)
function tarefaPesada() {
  let soma = 0;
  for (let i = 0; i < 500_000_000; i++) soma += i;
  return soma;
}
// Enquanto calcula, congela cliques e respostas HTTP!`,
        highlightLines: [1, 4, 7],
        behaviorBadge: 'Single-thread trava sob CPU pesada',
        behaviorTone: 'warn',
        beginnerNote:
          'O JavaScript faz muito bem várias esperas de rede, mas se rodar um cálculo pesado congela a tela inteira ou trava todos os outros usuários do servidor.',
        advancedNote:
          'O modelo single-thread do Event Loop exige `Worker Threads` com clonagem/serialização ou `SharedArrayBuffer` + `Atomics` manuais para trabalho CPU-bound paralelo.',
        safetyLabel: 'Sem threads diretas',
        speedLabel: '1 núcleo no Event Loop',
        memoryLabel: 'Isolate por Worker',
      },
      java: {
        fileName: 'DataRace.java',
        code: `static int total = 0; // Compartilhado sem synchronized/Atomic!

Runnable tarefa = () -> {
    for (int i = 0; i < 10_000; i++) total++; // DATA RACE!
};
// Compila sem nenhum aviso -> perde incrementos em produção!`,
        highlightLines: [1, 4, 6],
        behaviorBadge: 'Compila com Data Race silencioso',
        behaviorTone: 'danger',
        beginnerNote:
          'O compilador Java não avisa que várias tarefas estão alterando o mesmo número ao mesmo tempo, gerando bugs intermitentes difíceis de achar.',
        advancedNote:
          'O compilador não valida se campos compartilhados usam `AtomicInteger`, `volatile` ou locks corretos; falhas aparecem apenas sob alta contenção em produção.',
        safetyLabel: 'Race não bloqueado',
        speedLabel: 'Multi-core + JIT',
        memoryLabel: 'JVM + GC',
      },
      go: {
        fileName: 'data_race.go',
        code: `total := 0
var wg sync.WaitGroup
for i := 0; i < 4; i++ {
    wg.Add(1)
    go func() {
        defer wg.Done()
        total += 250 // Compila mesmo com DATA RACE!
    }()
}`,
        highlightLines: [1, 7],
        behaviorBadge: 'Compila com Data Race (só detecta em teste)',
        behaviorTone: 'warn',
        beginnerNote:
          'Goroutines tornam fácil lançar tarefas paralelas, mas o compilador não impede duas delas de mexerem na mesma variável ao mesmo tempo.',
        advancedNote:
          'Go possui um ótimo race detector em runtime (`go test -race`), mas ele só detecta caminhos efetivamente executados durante os testes — não prova ausência estaticamente como Rust.',
        safetyLabel: 'Detecção só em runtime',
        speedLabel: 'Goroutines M:N + GC',
        memoryLabel: 'Heap + GC',
      },
    },
    playgroundTitle: 'Comparativo: 4 Threads Seguras com Arc<Mutex<T>>',
    playgroundCode: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for id in 1..=4 {
        let t = Arc::clone(&total);
        handles.push(thread::spawn(move || {
            let mut guard = t.lock().unwrap();
            *guard += 250;
            println!("Thread {} somou +250 com segurança", id);
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
    println!("Total final determinístico: {}", *total.lock().unwrap());
}`,
  },
  {
    id: 'zero-cost',
    shortLabel: 'Zero-Cost',
    title: 'Processamento de Listas: Iteradores Zero-Cost vs Alocações Extras',
    beginnerGoal:
      'Queremos filtrar e dobrar milhões de números. Veja como Rust escreve de forma bonita igual Python/JS, mas roda na velocidade de um carro de corrida.',
    advancedGoal:
      'Fusão de iteradores lazy (`Iterator` + LLVM loop fusion/SIMD) com zero alocações na Heap vs listas intermediárias e overhead de closures interpretadas/GC.',
    rust: {
      fileName: 'zero_cost.rs',
      code: `fn soma_pares_dobrados(nums: &[i64]) -> i64 {
    nums.iter()
        .filter(|&&n| n % 2 == 0)
        .map(|&n| n * 2)
        .sum()
}
// Compila para 1 único loop nativo (SIMD), ZERO arrays extras!`,
      highlightLines: [2, 3, 4, 5],
      behaviorBadge: '1 loop nativo · 0 alocações na Heap',
      behaviorTone: 'safe',
      beginnerNote:
        'Você lê o código como uma frase clara ("filtre os pares, dobre e some"), e o Rust transforma tudo na versão mais rápida que o processador consegue rodar.',
      advancedNote:
        'Iteradores em Rust são lazy e monomorfizados: o LLVM funde `filter + map + sum` em um único loop em registradores, frequentemente vetorizado com instruções AVX2/NEON sem alocar um único byte na Heap.',
      safetyLabel: 'Tipado e sem bounds bug',
      speedLabel: '1.0× (nível Assembly)',
      memoryLabel: '0 bytes extras',
    },
    comparisons: {
      python: {
        fileName: 'lista_python.py',
        code: `def soma_pares_dobrados(nums):
    # Código super legível, porém cada número é um PyObject
    # e o loop roda interpretado no bytecode Python
    return sum(n * 2 for n in nums if n % 2 == 0)

# Em 10 milhões de itens: ~40× mais lento que Rust nativo`,
        highlightLines: [4, 6],
        behaviorBadge: 'Legível, mas ~40× mais lento em CPU',
        behaviorTone: 'warn',
        beginnerNote:
          'Python é fantástico pela simplicidade de leitura, mas quando o volume de dados cresce muito, o interpretador leva segundos onde Rust leva milésimos.',
        advancedNote:
          'Cada iteração realiza dispatch de bytecode, boxing/unboxing de `PyLongObject` e alocação dinâmica — motivo pelo qual bibliotecas Python rápidas (Polars, Ruff, Pydantic v2) escrevem esse núcleo em Rust.',
        safetyLabel: 'Seguro',
        speedLabel: '~40× mais lento',
        memoryLabel: 'PyObjects na Heap',
      },
      javascript: {
        fileName: 'lista_js.js',
        code: `function somaParesDobrados(nums) {
  return nums
    .filter((n) => n % 2 === 0) // Aloca NOVO array na Heap!
    .map((n) => n * 2)          // Aloca OUTRO array na Heap!
    .reduce((acc, n) => acc + n, 0);
}`,
        highlightLines: [3, 4],
        behaviorBadge: 'Cria 2 arrays extras na RAM',
        behaviorTone: 'warn',
        beginnerNote:
          'Cada `.filter` e `.map` em JavaScript cria uma cópia inteira nova da lista na memória — gastando RAM e trabalho extra do coletor de lixo.',
        advancedNote:
          'Encadeamentos eager de `Array.prototype` alocam dois arrays intermediários de milhões de elementos, pressionando o GC do V8 e degradando a localidade de cache L1/L2.',
        safetyLabel: 'Float64 (precisão 2^53)',
        speedLabel: '~6×–10× mais lento',
        memoryLabel: '2 arrays extras na Heap',
      },
      cpp: {
        fileName: 'lista_cpp.cpp',
        code: `long long soma_pares_dobrados(const std::vector<long long>& nums) {
    long long acc = 0;
    for (size_t i = 0; i < nums.size(); ++i) {
        if (nums[i] % 2 == 0) acc += nums[i] * 2;
    }
    return acc; // Muito rápido, mas exige cuidado com índices/iteradores
}`,
        highlightLines: [3, 4],
        behaviorBadge: 'Mesma velocidade, porém sem guardas de segurança',
        behaviorTone: 'warn',
        beginnerNote:
          'C++ alcança a mesma velocidade brutal do Rust, mas é muito mais fácil cometer um erro de índice fora do limite que lê memória inválida.',
        advancedNote:
          'Desempenho equivalente ao Rust (ambos usam LLVM/GCC), mas acesso `nums[i]` não faz bounds checking e iteradores invalidados em mutação causam Undefined Behavior.',
        safetyLabel: 'Sem bounds check em []',
        speedLabel: '~1.0× (equivalente)',
        memoryLabel: '0 bytes extras',
      },
      java: {
        fileName: 'ListaJava.java',
        code: `static long somaParesDobrados(List<Long> nums) {
    return nums.stream()
        .filter(n -> n % 2 == 0) // Boxing/unboxing de Long!
        .mapToLong(n -> n * 2)
        .sum();
}`,
        highlightLines: [2, 3],
        behaviorBadge: 'Overhead de boxing + JVM warm-up',
        behaviorTone: 'warn',
        beginnerNote:
          'Streams em Java ficam bonitos de ler, mas têm custo extra para empacotar objetos na memória e aquecer a máquina virtual.',
        advancedNote:
          '`List<Long>` armazena ponteiros para objetos `Long` (16–24 bytes cada + pointer chasing), quebrando localidade de cache comparada a um slice contíguo `&[i64]` em Rust.',
        safetyLabel: 'Seguro (salvo null)',
        speedLabel: '~2.5×–5× mais lento',
        memoryLabel: 'Boxing de objetos',
      },
      go: {
        fileName: 'lista_go.go',
        code: `func somaParesDobrados(nums []int64) int64 {
    var acc int64
    for _, n := range nums {
        if n%2 == 0 { acc += n * 2 }
    }
    return acc
}`,
        highlightLines: [3, 4],
        behaviorBadge: 'Simples e bom, porém menos otimizado que LLVM',
        behaviorTone: 'warn',
        beginnerNote:
          'Go prefere loops manuais simples e roda muito bem, mas o compilador do Rust otimiza mais fundo (SIMD) para cálculos pesados.',
        advancedNote:
          'O compilador Go prioriza compilação ultrarrápida sobre otimizações agressivas como auto-vetorização SIMD e inlining profundo que o LLVM realiza em Rust.',
        safetyLabel: 'Bounds checked',
        speedLabel: '~2×–3× mais lento',
        memoryLabel: '0 bytes extras',
      },
    },
    playgroundTitle: 'Comparativo: Iterador Zero-Cost em Rust',
    playgroundCode: `fn soma_pares_dobrados(nums: &[i64]) -> i64 {
    nums.iter()
        .filter(|&&n| n % 2 == 0)
        .map(|&n| n * 2)
        .sum()
}

fn main() {
    let dados: Vec<i64> = (1..=100_000).collect();
    let resultado = soma_pares_dobrados(&dados);
    println!("Soma zero-cost de 100.000 itens: {}", resultado);
}`,
  },
  {
    id: 'state-modeling',
    shortLabel: 'Estados Seguros',
    title: 'Estados Impossíveis: Enum com Dados + match Exaustivo',
    beginnerGoal:
      'Um pagamento pode estar "Aguardando", "Aprovado (com recibo)" ou "Recusado (com motivo)". Veja como Rust impede estados absurdos como "Aprovado e Recusado ao mesmo tempo".',
    advancedGoal:
      'Algebraic Data Types (ADTs / tagged unions) tornando estados inválidos irrepresentáveis vs objetos com flags booleanas soltas e `if/else` frágeis.',
    rust: {
      fileName: 'pagamento.rs',
      code: `enum Pagamento {
    Aguardando,
    Aprovado { recibo: String },
    Recusado { motivo: String },
}

fn descrever(p: &Pagamento) -> String {
    match p {
        Pagamento::Aguardando => "Processando...".into(),
        Pagamento::Aprovado { recibo } => format!("Pago #{}", recibo),
        Pagamento::Recusado { motivo } => format!("Erro: {}", motivo),
    }
}`,
      highlightLines: [1, 3, 4, 8],
      behaviorBadge: 'Estados inválidos são impossíveis',
      behaviorTone: 'safe',
      beginnerNote:
        'Cada estado carrega exatamente os dados que pertencem a ele. Se amanhã você criar um novo estado `"Estornado"`, o compilador te avisa todos os lugares que precisam ser atualizados!',
      advancedNote:
        'ADTs + `match` exaustivo eliminam combinações inconsistentes (`aprovado=true` com `motivoErro!=null`) e garantem segurança em refatorações por checagem estrutural no compilador.',
      safetyLabel: 'Exaustividade garantida',
      speedLabel: 'Jump table nativa',
      memoryLabel: 'Layout compacto (tagged union)',
    },
    comparisons: {
      python: {
        fileName: 'pagamento.py',
        code: `# Estado modelado com dicionário/flags soltas:
pagamento = {
    "aprovado": True,
    "recusado": True,  # Estado absurdo aceito sem reclamar!
    "recibo": None,
}
# Se adicionar novo status "estornado", nenhum if te avisa!`,
        highlightLines: [3, 4, 5],
        behaviorBadge: 'Permite combinações contraditórias',
        behaviorTone: 'warn',
        beginnerNote:
          'Sem querer, o sistema pode marcar um pedido como aprovado e recusado ao mesmo tempo, ou esquecer o recibo vazio.',
        advancedNote:
          'Sem ADTs nativos obrigatórios, flags booleanas independentes crescem exponencialmente ($2^n$ estados), criando combinações inconsistentes em produção.',
        safetyLabel: 'Estados contraditórios',
        speedLabel: 'Lookup de dict',
        memoryLabel: 'Hash table por objeto',
      },
      javascript: {
        fileName: 'pagamento.js',
        code: `const pagamento = {
  status: "aprovado",
  recibo: undefined, // Esqueceu o recibo, mas roda igual!
};

if (pagamento.status === "aprovado") {
  console.log("Pago #" + pagamento.recibo); // "Pago #undefined"
}`,
        highlightLines: [2, 3, 7],
        behaviorBadge: 'Imprime "Pago #undefined" sem aviso',
        behaviorTone: 'warn',
        beginnerNote:
          'O cliente acaba vendo na tela um recibo escrito `"Pago #undefined"` porque o sistema não garantiu que o recibo existisse.',
        advancedNote:
          'Em JS puro não há discriminated unions verificadas. TypeScript melhora isso com union types, mas continua apagado em runtime sem garantia zero-cost nativa.',
        safetyLabel: 'Campos opcionais soltos',
        speedLabel: 'JIT (V8)',
        memoryLabel: 'Objetos dinâmicos',
      },
      cpp: {
        fileName: 'pagamento.cpp',
        code: `struct Pagamento {
    bool aprovado;
    bool recusado;
    std::string recibo;
    std::string motivo; // Ocupa espaço mesmo quando aprovado!
};
// Sem exaustividade automática em if/else`,
        highlightLines: [2, 3, 5],
        behaviorBadge: 'Aloca campos inúteis + flags soltas',
        behaviorTone: 'warn',
        beginnerNote:
          'Guarda campos que nem fazem sentido juntos e não obriga o programador a checar todos os casos.',
        advancedNote:
          '`std::variant` + `std::visit` existe em C++17, porém com sintaxe verbosa e mensagens de erro de template complexas comparadas ao `enum` + `match` nativo de Rust.',
        safetyLabel: 'Invariantes manuais',
        speedLabel: 'Nativo',
        memoryLabel: 'Soma todos os campos',
      },
      java: {
        fileName: 'Pagamento.java',
        code: `class Pagamento {
    String status;   // Qualquer string entra ("aprovadoo")!
    String recibo;   // Pode ficar null
    String motivo;   // Pode ficar null
}
// Se esquecer um case no switch de String, compila igual`,
        highlightLines: [2, 3, 6],
        behaviorBadge: 'Campos anuláveis + strings soltas',
        behaviorTone: 'warn',
        beginnerNote:
          'Um simples erro de digitação como `"aprovadoo"` ou esquecer um caso no `if` passa direto sem o compilador avisar.',
        advancedNote:
          'Java 21 introduziu `sealed interface` + pattern matching, aproximando-se do modelo que Rust trouxe de fábrica desde a versão 1.0, mas ainda sobre objetos na Heap.',
        safetyLabel: 'Verbosidade / nulls',
        speedLabel: 'JIT',
        memoryLabel: 'Alocação na Heap',
      },
      go: {
        fileName: 'pagamento.go',
        code: `type Pagamento struct {
    Status string // "aguardando", "aprovado", "recusado"
    Recibo string // Vazio nos outros estados
    Motivo string
}
// Go não possui sum types (enums com dados) nem match exaustivo`,
        highlightLines: [2, 3, 6],
        behaviorBadge: 'Sem enums com dados nem exaustividade',
        behaviorTone: 'warn',
        beginnerNote:
          'Go não tem o tipo `enum` com dados dentro; o programador precisa lembrar manualmente quais campos preencher em cada status.',
        advancedNote:
          'A ausência de Algebraic Data Types (sum types) com checagem exaustiva de `switch` é uma das diferenças mais citadas por engenheiros que comparam modelagem de domínio em Go vs Rust.',
        safetyLabel: 'Sem sum types',
        speedLabel: 'Nativo + GC',
        memoryLabel: 'Struct com campos vazios',
      },
    },
    playgroundTitle: 'Comparativo: Enum com Dados e match Exaustivo',
    playgroundCode: `enum Pagamento {
    Aguardando,
    Aprovado { recibo: String },
    Recusado { motivo: String },
}

fn descrever(p: &Pagamento) -> String {
    match p {
        Pagamento::Aguardando => "Processando pagamento...".into(),
        Pagamento::Aprovado { recibo } => format!("Pago com sucesso! Recibo #{}", recibo),
        Pagamento::Recusado { motivo } => format!("Pagamento recusado: {}", motivo),
    }
}

fn main() {
    let exemplos = [
        Pagamento::Aguardando,
        Pagamento::Aprovado { recibo: "RS-2026".into() },
        Pagamento::Recusado { motivo: "Saldo insuficiente".into() },
    ];
    for p in &exemplos {
        println!("{}", descrever(p));
    }
}`,
  },
];
