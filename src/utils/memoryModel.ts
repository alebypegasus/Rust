export type OwnershipStatus =
  | 'owned'
  | 'moved'
  | 'borrowed_shared'
  | 'borrowed_mut'
  | 'dropped'
  | 'error';

export interface StackVariable {
  id: string;
  name: string;
  typeName: string;
  mutable: boolean;
  valueSummary: string;
  heapId?: string;
  borrowTargetId?: string;
  borrowKind?: 'shared' | 'mut';
  status: OwnershipStatus;
  scopeDepth: number;
  declaredLine: number;
  lifetimeLabel?: string;
}

export interface HeapAllocation {
  id: string;
  ownerName: string;
  typeName: string;
  content: string;
  capacity: number;
  length: number;
  address: string;
  alive: boolean;
}

export interface BorrowRelation {
  id: string;
  fromVar: string;
  toVar: string;
  kind: 'shared' | 'mut' | 'move';
  active: boolean;
  conflict?: boolean;
  label: string;
}

export interface MemoryStep {
  stepNumber: number;
  line: number;
  codeLine: string;
  title: string;
  explanation: string;
  ruleTag: string;
  isError?: boolean;
  errorTitle?: string;
  errorRule?: string;
  stack: StackVariable[];
  heap: HeapAllocation[];
  relations: BorrowRelation[];
  activeLifetime?: string;
}

export interface MemoryPreset {
  id: 'ownership' | 'borrowing' | 'mutability' | 'borrow-valid' | 'borrow-invalid';
  label: string;
  subtitle: string;
  badgeText: string;
  code: string;
  steps: MemoryStep[];
}

export const MEMORY_PRESETS: MemoryPreset[] = [
  {
    id: 'ownership',
    label: 'Exemplo A — Ownership e Move',
    subtitle: 'Transferência de propriedade de String alocada na Heap',
    badgeText: 'Semântica Move',
    code: `fn main() {
    let first = String::from("Rust");
    let second = first;

    println!("{}", second);
}`,
    steps: [
      {
        stepNumber: 1,
        line: 1,
        codeLine: 'fn main() {',
        title: 'Abertura do frame de stack de main()',
        explanation:
          'A função main inicia um novo escopo léxico na Stack. Nenhuma variável foi alocada ainda.',
        ruleTag: 'Escopo & Stack Frame',
        stack: [],
        heap: [],
        relations: [],
        activeLifetime: "'main",
      },
      {
        stepNumber: 2,
        line: 2,
        codeLine: '    let first = String::from("Rust");',
        title: 'Alocação da String e posse em first',
        explanation:
          'first armazena na Stack o ponteiro (ptr), comprimento (len = 4) e capacidade (cap = 4). Os bytes "Rust" são alocados na Heap, e first é o único proprietário.',
        ruleTag: 'Regra 1: Todo valor possui um dono',
        stack: [
          {
            id: 'v-first',
            name: 'first',
            typeName: 'String',
            mutable: false,
            valueSummary: 'ptr -> 0x10A0 · len: 4 · cap: 4',
            heapId: 'h-rust',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
            lifetimeLabel: "'a",
          },
        ],
        heap: [
          {
            id: 'h-rust',
            ownerName: 'first',
            typeName: '[u8; 4]',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x10A0',
            alive: true,
          },
        ],
        relations: [],
        activeLifetime: "'a",
      },
      {
        stepNumber: 3,
        line: 3,
        codeLine: '    let second = first;',
        title: 'Move: ownership transferido para second',
        explanation:
          'String não implementa Copy. A atribuição copia apenas os metadados da Stack (ptr, len, cap) para second e invalida first em tempo de compilação para evitar double free.',
        ruleTag: 'Regra 2: Apenas um dono por vez (Move)',
        stack: [
          {
            id: 'v-first',
            name: 'first',
            typeName: 'String',
            mutable: false,
            valueSummary: 'invalidado após move',
            status: 'moved',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-second',
            name: 'second',
            typeName: 'String',
            mutable: false,
            valueSummary: 'ptr -> 0x10A0 · len: 4 · cap: 4',
            heapId: 'h-rust',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 3,
            lifetimeLabel: "'b",
          },
        ],
        heap: [
          {
            id: 'h-rust',
            ownerName: 'second',
            typeName: '[u8; 4]',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x10A0',
            alive: true,
          },
        ],
        relations: [
          {
            id: 'rel-move',
            fromVar: 'first',
            toVar: 'second',
            kind: 'move',
            active: true,
            label: 'move de ownership',
          },
        ],
        activeLifetime: "'b",
      },
      {
        stepNumber: 4,
        line: 5,
        codeLine: '    println!("{}", second);',
        title: 'Leitura segura através do novo proprietário',
        explanation:
          'second possui acesso exclusivo e válido aos dados na Heap. println! empresta second temporariamente via referência imutável e imprime "Rust".',
        ruleTag: 'Acesso válido',
        stack: [
          {
            id: 'v-first',
            name: 'first',
            typeName: 'String',
            mutable: false,
            valueSummary: 'movido (inacessível)',
            status: 'moved',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-second',
            name: 'second',
            typeName: 'String',
            mutable: false,
            valueSummary: 'ptr -> 0x10A0 · len: 4 · cap: 4',
            heapId: 'h-rust',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 3,
            lifetimeLabel: "'b",
          },
        ],
        heap: [
          {
            id: 'h-rust',
            ownerName: 'second',
            typeName: '[u8; 4]',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x10A0',
            alive: true,
          },
        ],
        relations: [],
        activeLifetime: "'b",
      },
      {
        stepNumber: 5,
        line: 6,
        codeLine: '}',
        title: 'Fim do escopo e execução determinística de drop()',
        explanation:
          'Ao encerrar main(), apenas second é proprietário vivo, então Rust insere a chamada de drop(second) e libera o bloco 0x10A0 uma única vez. first não é liberado novamente.',
        ruleTag: 'Regra 3: Valor liberado ao sair de escopo',
        stack: [
          {
            id: 'v-first',
            name: 'first',
            typeName: 'String',
            mutable: false,
            valueSummary: 'já movido (no-op)',
            status: 'moved',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-second',
            name: 'second',
            typeName: 'String',
            mutable: false,
            valueSummary: 'drop() executado',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 3,
          },
        ],
        heap: [
          {
            id: 'h-rust',
            ownerName: 'liberado',
            typeName: '[u8; 4]',
            content: '"Rust" (desalocado)',
            capacity: 4,
            length: 4,
            address: '0x10A0',
            alive: false,
          },
        ],
        relations: [],
      },
    ],
  },
  {
    id: 'borrowing',
    label: 'Exemplo B — Borrowing Imutável',
    subtitle: 'Empréstimo de referência compartilhada &T sem transferir posse',
    badgeText: 'Referência &String',
    code: `fn main() {
    let name = String::from("Rust");

    let reference = &name;

    println!("{}", reference);
}`,
    steps: [
      {
        stepNumber: 1,
        line: 2,
        codeLine: '    let name = String::from("Rust");',
        title: 'name assume a propriedade da String',
        explanation:
          'name é criado na Stack apontando para os bytes "Rust" na Heap. Nenhum empréstimo existe ainda.',
        ruleTag: 'Propriedade inicial',
        stack: [
          {
            id: 'v-name',
            name: 'name',
            typeName: 'String',
            mutable: false,
            valueSummary: 'ptr -> 0x20B0 · len: 4 · cap: 4',
            heapId: 'h-name',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
            lifetimeLabel: "'owner",
          },
        ],
        heap: [
          {
            id: 'h-name',
            ownerName: 'name',
            typeName: '[u8; 4]',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x20B0',
            alive: true,
          },
        ],
        relations: [],
        activeLifetime: "'owner",
      },
      {
        stepNumber: 2,
        line: 4,
        codeLine: '    let reference = &name;',
        title: 'Empréstimo imutável (&name) criado sem cópia',
        explanation:
          'reference armazena apenas um ponteiro para o slot Stack de name (tipo &String). O conteúdo na Heap NÃO é duplicado e name continua sendo o proprietário.',
        ruleTag: 'Borrowing Compartilhado (&T)',
        stack: [
          {
            id: 'v-name',
            name: 'name',
            typeName: 'String',
            mutable: false,
            valueSummary: 'ptr -> 0x20B0 · emprestado (&)',
            heapId: 'h-name',
            status: 'borrowed_shared',
            scopeDepth: 1,
            declaredLine: 2,
            lifetimeLabel: "'owner",
          },
          {
            id: 'v-ref',
            name: 'reference',
            typeName: '&String',
            mutable: false,
            valueSummary: 'ref -> &name (somente leitura)',
            borrowTargetId: 'v-name',
            borrowKind: 'shared',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 4,
            lifetimeLabel: "'r",
          },
        ],
        heap: [
          {
            id: 'h-name',
            ownerName: 'name (preservado)',
            typeName: '[u8; 4]',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x20B0',
            alive: true,
          },
        ],
        relations: [
          {
            id: 'rel-borrow',
            fromVar: 'reference',
            toVar: 'name',
            kind: 'shared',
            active: true,
            label: 'empréstimo &T (somente leitura)',
          },
        ],
        activeLifetime: "'r <= 'owner",
      },
      {
        stepNumber: 3,
        line: 6,
        codeLine: '    println!("{}", reference);',
        title: 'Leitura via referência e encerramento de lifetime (NLL)',
        explanation:
          'println! lê "Rust" seguindo reference -> name -> Heap. Após o último uso de reference, o empréstimo termina (Non-Lexical Lifetimes), devolvendo liberdade total a name.',
        ruleTag: 'NLL — Fim do empréstimo no último uso',
        stack: [
          {
            id: 'v-name',
            name: 'name',
            typeName: 'String',
            mutable: false,
            valueSummary: 'ptr -> 0x20B0 · len: 4 · cap: 4',
            heapId: 'h-name',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-ref',
            name: 'reference',
            typeName: '&String',
            mutable: false,
            valueSummary: 'referência encerrada após uso',
            borrowTargetId: 'v-name',
            borrowKind: 'shared',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [
          {
            id: 'h-name',
            ownerName: 'name',
            typeName: '[u8; 4]',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x20B0',
            alive: true,
          },
        ],
        relations: [],
      },
      {
        stepNumber: 4,
        line: 7,
        codeLine: '}',
        title: 'name é descartado ao final do escopo',
        explanation:
          'reference é apenas um ponteiro não-proprietário (não roda Drop). Somente name libera a memória na Heap ao fim de main().',
        ruleTag: 'Drop único do proprietário',
        stack: [
          {
            id: 'v-name',
            name: 'name',
            typeName: 'String',
            mutable: false,
            valueSummary: 'drop() executado',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-ref',
            name: 'reference',
            typeName: '&String',
            mutable: false,
            valueSummary: 'fora de escopo',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [
          {
            id: 'h-name',
            ownerName: 'liberado',
            typeName: '[u8; 4]',
            content: '"Rust" (desalocado)',
            capacity: 4,
            length: 4,
            address: '0x20B0',
            alive: false,
          },
        ],
        relations: [],
      },
    ],
  },
  {
    id: 'mutability',
    label: 'Exemplo C — Mutabilidade e &mut',
    subtitle: 'Referência mutável exclusiva (&mut T) e desreferenciação',
    badgeText: 'Exclusividade &mut',
    code: `fn main() {
    let mut number = 10;

    let reference = &mut number;

    *reference += 5;

    println!("{}", number);
}`,
    steps: [
      {
        stepNumber: 1,
        line: 2,
        codeLine: '    let mut number = 10;',
        title: 'Variável mutável alocada diretamente na Stack',
        explanation:
          'number é do tipo i32 (Copy, tamanho fixo de 4 bytes) e reside inteiramente na Stack com valor inicial 10 e permissão mut.',
        ruleTag: 'Alocação na Stack (i32)',
        stack: [
          {
            id: 'v-num',
            name: 'number',
            typeName: 'i32',
            mutable: true,
            valueSummary: '10',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
          },
        ],
        heap: [],
        relations: [],
      },
      {
        stepNumber: 2,
        line: 4,
        codeLine: '    let reference = &mut number;',
        title: 'Empréstimo mutável exclusivo (&mut number)',
        explanation:
          'Enquanto reference (&mut i32) estiver ativa, o Borrow Checker impede qualquer outra referência (imutável ou mutável) e impede acesso direto a number.',
        ruleTag: 'Acesso Exclusivo (&mut T)',
        stack: [
          {
            id: 'v-num',
            name: 'number',
            typeName: 'i32',
            mutable: true,
            valueSummary: '10 (bloqueado durante &mut)',
            status: 'borrowed_mut',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-ref',
            name: 'reference',
            typeName: '&mut i32',
            mutable: false,
            valueSummary: 'mut ref -> &mut number',
            borrowTargetId: 'v-num',
            borrowKind: 'mut',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 4,
            lifetimeLabel: "'mut_r",
          },
        ],
        heap: [],
        relations: [
          {
            id: 'rel-mut',
            fromVar: 'reference',
            toVar: 'number',
            kind: 'mut',
            active: true,
            label: 'empréstimo exclusivo &mut',
          },
        ],
        activeLifetime: "'mut_r",
      },
      {
        stepNumber: 3,
        line: 6,
        codeLine: '    *reference += 5;',
        title: 'Desreferenciação e mutação in-place na Stack',
        explanation:
          'O operador * segue o ponteiro reference até o endereço de number e soma 5 ao valor armazenado, atualizando-o para 15 sem alocação extra.',
        ruleTag: 'Mutação segura via *reference',
        stack: [
          {
            id: 'v-num',
            name: 'number',
            typeName: 'i32',
            mutable: true,
            valueSummary: '15 (atualizado)',
            status: 'borrowed_mut',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-ref',
            name: 'reference',
            typeName: '&mut i32',
            mutable: false,
            valueSummary: 'mut ref -> 15',
            borrowTargetId: 'v-num',
            borrowKind: 'mut',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [],
        relations: [
          {
            id: 'rel-mut',
            fromVar: 'reference',
            toVar: 'number',
            kind: 'mut',
            active: true,
            label: '*reference = 15',
          },
        ],
      },
      {
        stepNumber: 4,
        line: 8,
        codeLine: '    println!("{}", number);',
        title: 'Fim do empréstimo mutável e impressão de 15',
        explanation:
          'Como reference não é mais usada após a linha 6, NLL encerra o empréstimo exclusivo. number volta a ficar disponível e println! imprime 15.',
        ruleTag: 'Reaquisição após NLL',
        stack: [
          {
            id: 'v-num',
            name: 'number',
            typeName: 'i32',
            mutable: true,
            valueSummary: '15',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-ref',
            name: 'reference',
            typeName: '&mut i32',
            mutable: false,
            valueSummary: 'empréstimo encerrado',
            borrowTargetId: 'v-num',
            borrowKind: 'mut',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [],
        relations: [],
      },
    ],
  },
  {
    id: 'borrow-valid',
    label: 'Exemplo D1 — Borrow Checker (Válido)',
    subtitle: 'Múltiplas leituras simultâneas antes de uma mutação exclusiva (NLL)',
    badgeText: 'Compila com sucesso',
    code: `fn main() {
    let mut text = String::from("Cargo");
    let r1 = &text;
    let r2 = &text;
    println!("{} & {}", r1, r2);

    let r3 = &mut text;
    r3.push_str(" Build");
    println!("{}", r3);
}`,
    steps: [
      {
        stepNumber: 1,
        line: 2,
        codeLine: '    let mut text = String::from("Cargo");',
        title: 'text criado como String mutável',
        explanation: 'text é proprietário do buffer "Cargo" na Heap e possui permissão mut.',
        ruleTag: 'Propriedade mutável',
        stack: [
          {
            id: 'v-text',
            name: 'text',
            typeName: 'String',
            mutable: true,
            valueSummary: 'ptr -> 0x30C0 · "Cargo"',
            heapId: 'h-text',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
          },
        ],
        heap: [
          {
            id: 'h-text',
            ownerName: 'text',
            typeName: 'String buf',
            content: '"Cargo"',
            capacity: 5,
            length: 5,
            address: '0x30C0',
            alive: true,
          },
        ],
        relations: [],
      },
      {
        stepNumber: 2,
        line: 4,
        codeLine: '    let r2 = &text;',
        title: 'Múltiplas referências imutáveis (&T) coexistindo',
        explanation:
          'Rust permite quantas referências compartilhadas (&T) forem necessárias simultaneamente, pois nenhuma altera os dados.',
        ruleTag: 'Regra: N leitores simultâneos permitidos',
        stack: [
          {
            id: 'v-text',
            name: 'text',
            typeName: 'String',
            mutable: true,
            valueSummary: 'emprestado (2x &)',
            heapId: 'h-text',
            status: 'borrowed_shared',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-r1',
            name: 'r1',
            typeName: '&String',
            mutable: false,
            valueSummary: '&text',
            borrowTargetId: 'v-text',
            borrowKind: 'shared',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 3,
          },
          {
            id: 'v-r2',
            name: 'r2',
            typeName: '&String',
            mutable: false,
            valueSummary: '&text',
            borrowTargetId: 'v-text',
            borrowKind: 'shared',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [
          {
            id: 'h-text',
            ownerName: 'text',
            typeName: 'String buf',
            content: '"Cargo"',
            capacity: 5,
            length: 5,
            address: '0x30C0',
            alive: true,
          },
        ],
        relations: [
          { id: 'r1', fromVar: 'r1', toVar: 'text', kind: 'shared', active: true, label: '&text' },
          { id: 'r2', fromVar: 'r2', toVar: 'text', kind: 'shared', active: true, label: '&text' },
        ],
      },
      {
        stepNumber: 3,
        line: 5,
        codeLine: '    println!("{} & {}", r1, r2);',
        title: 'Último uso de r1 e r2 libera os empréstimos compartilhados',
        explanation:
          'Com Non-Lexical Lifetimes (NLL), o lifetime de r1 e r2 termina exatamente nesta linha, antes do &mut na linha 7.',
        ruleTag: 'Non-Lexical Lifetimes',
        stack: [
          {
            id: 'v-text',
            name: 'text',
            typeName: 'String',
            mutable: true,
            valueSummary: 'livre de empréstimos',
            heapId: 'h-text',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-r1',
            name: 'r1',
            typeName: '&String',
            mutable: false,
            valueSummary: 'encerrado',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 3,
          },
          {
            id: 'v-r2',
            name: 'r2',
            typeName: '&String',
            mutable: false,
            valueSummary: 'encerrado',
            status: 'dropped',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [
          {
            id: 'h-text',
            ownerName: 'text',
            typeName: 'String buf',
            content: '"Cargo"',
            capacity: 5,
            length: 5,
            address: '0x30C0',
            alive: true,
          },
        ],
        relations: [],
      },
      {
        stepNumber: 4,
        line: 8,
        codeLine: '    r3.push_str(" Build");',
        title: 'Mutação exclusiva segura via r3 (&mut text)',
        explanation:
          'Sem leitores ativos, r3 obtém acesso exclusivo e expande o buffer na Heap para "Cargo Build" sem risco de invalidar ponteiros de r1 ou r2.',
        ruleTag: 'Acesso exclusivo garantido',
        stack: [
          {
            id: 'v-text',
            name: 'text',
            typeName: 'String',
            mutable: true,
            valueSummary: 'emprestado (&mut)',
            heapId: 'h-text',
            status: 'borrowed_mut',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-r3',
            name: 'r3',
            typeName: '&mut String',
            mutable: false,
            valueSummary: '&mut text',
            borrowTargetId: 'v-text',
            borrowKind: 'mut',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 7,
          },
        ],
        heap: [
          {
            id: 'h-text',
            ownerName: 'text',
            typeName: 'String buf',
            content: '"Cargo Build"',
            capacity: 11,
            length: 11,
            address: '0x30C0',
            alive: true,
          },
        ],
        relations: [
          { id: 'r3', fromVar: 'r3', toVar: 'text', kind: 'mut', active: true, label: '&mut text' },
        ],
      },
    ],
  },
  {
    id: 'borrow-invalid',
    label: 'Exemplo D2 — Borrow Checker (Erro E0502)',
    subtitle: 'Violação de exclusividade: &mut enquanto & ainda está ativo',
    badgeText: 'Rejeitado na compilação',
    code: `fn main() {
    let mut data = String::from("Rust");
    let reader = &data;
    let writer = &mut data;

    println!("{}", reader);
}`,
    steps: [
      {
        stepNumber: 1,
        line: 2,
        codeLine: '    let mut data = String::from("Rust");',
        title: 'data alocado na Heap com permissão mut',
        explanation: 'data possui o buffer "Rust" na Heap.',
        ruleTag: 'Propriedade inicial',
        stack: [
          {
            id: 'v-data',
            name: 'data',
            typeName: 'String',
            mutable: true,
            valueSummary: 'ptr -> 0x40D0 · "Rust"',
            heapId: 'h-data',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 2,
          },
        ],
        heap: [
          {
            id: 'h-data',
            ownerName: 'data',
            typeName: 'String buf',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x40D0',
            alive: true,
          },
        ],
        relations: [],
      },
      {
        stepNumber: 2,
        line: 3,
        codeLine: '    let reader = &data;',
        title: 'reader inicia um empréstimo imutável',
        explanation:
          'reader (&String) exige que os dados apontados por data não sejam modificados ou realocados enquanto reader ainda precisar ser lido na linha 6.',
        ruleTag: 'Empréstimo compartilhado ativo',
        stack: [
          {
            id: 'v-data',
            name: 'data',
            typeName: 'String',
            mutable: true,
            valueSummary: 'emprestado (&)',
            heapId: 'h-data',
            status: 'borrowed_shared',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-reader',
            name: 'reader',
            typeName: '&String',
            mutable: false,
            valueSummary: '&data (ativo até linha 6)',
            borrowTargetId: 'v-data',
            borrowKind: 'shared',
            status: 'owned',
            scopeDepth: 1,
            declaredLine: 3,
          },
        ],
        heap: [
          {
            id: 'h-data',
            ownerName: 'data',
            typeName: 'String buf',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x40D0',
            alive: true,
          },
        ],
        relations: [
          { id: 'r-read', fromVar: 'reader', toVar: 'data', kind: 'shared', active: true, label: '&data' },
        ],
      },
      {
        stepNumber: 3,
        line: 4,
        codeLine: '    let writer = &mut data;',
        title: 'CONFLITO E0502: não é possível emprestar como mutável e imutável ao mesmo tempo',
        explanation:
          'O compilador rejeita este código! Como reader será usada na linha 6, a criação de writer (&mut data) poderia realocar o buffer da Heap e deixar reader apontando para memória inválida (dangling pointer / data race).',
        ruleTag: 'Violação de Aliasing XOR Mutabilidade',
        isError: true,
        errorTitle: 'error[E0502]: cannot borrow `data` as mutable because it is also borrowed as immutable',
        errorRule:
          'Regra violada: Em Rust, uma referência mutável (&mut T) exige exclusividade absoluta; ela nunca pode sobrepor-se ao lifetime de uma referência imutável (&T) ainda em uso.',
        stack: [
          {
            id: 'v-data',
            name: 'data',
            typeName: 'String',
            mutable: true,
            valueSummary: 'CONFLITO: & e &mut simultâneos',
            heapId: 'h-data',
            status: 'error',
            scopeDepth: 1,
            declaredLine: 2,
          },
          {
            id: 'v-reader',
            name: 'reader',
            typeName: '&String',
            mutable: false,
            valueSummary: '&data (ainda vivo até L6)',
            borrowTargetId: 'v-data',
            borrowKind: 'shared',
            status: 'borrowed_shared',
            scopeDepth: 1,
            declaredLine: 3,
          },
          {
            id: 'v-writer',
            name: 'writer',
            typeName: '&mut String',
            mutable: false,
            valueSummary: 'ERRO E0502: bloqueado pelo Borrow Checker',
            borrowTargetId: 'v-data',
            borrowKind: 'mut',
            status: 'error',
            scopeDepth: 1,
            declaredLine: 4,
          },
        ],
        heap: [
          {
            id: 'h-data',
            ownerName: 'data',
            typeName: 'String buf',
            content: '"Rust"',
            capacity: 4,
            length: 4,
            address: '0x40D0',
            alive: true,
          },
        ],
        relations: [
          { id: 'r-read', fromVar: 'reader', toVar: 'data', kind: 'shared', active: true, label: '&data' },
          {
            id: 'r-write',
            fromVar: 'writer',
            toVar: 'data',
            kind: 'mut',
            active: true,
            conflict: true,
            label: 'CONFLITO &mut data',
          },
        ],
      },
    ],
  },
];

/**
 * Pure deterministic conceptual analyzer for custom Rust snippets typed by the professor or student.
 * Handles common patterns: String::from, vec!, integers (Copy), .clone(), move (`let b = a`),
 * shared borrow (`&a`), mutable borrow (`&mut a`), use-after-move, and simultaneous & / &mut conflicts.
 */
export function analyzeCustomRustCode(code: string): MemoryStep[] {
  const matchedPreset = MEMORY_PRESETS.find((p) => p.code.trim() === code.trim());
  if (matchedPreset) {
    return matchedPreset.steps;
  }

  const lines = code.split('\n');
  const steps: MemoryStep[] = [];
  const vars = new Map<string, StackVariable>();
  const heaps = new Map<string, HeapAllocation>();
  const relations: BorrowRelation[] = [];
  let heapCounter = 0;

  const snapshot = (
    lineNum: number,
    codeLine: string,
    title: string,
    explanation: string,
    ruleTag: string,
    extra?: { isError?: boolean; errorTitle?: string; errorRule?: string }
  ) => {
    steps.push({
      stepNumber: steps.length + 1,
      line: lineNum,
      codeLine,
      title,
      explanation,
      ruleTag,
      isError: extra?.isError,
      errorTitle: extra?.errorTitle,
      errorRule: extra?.errorRule,
      stack: Array.from(vars.values()).map((v) => ({ ...v })),
      heap: Array.from(heaps.values()).map((h) => ({ ...h })),
      relations: relations.map((r) => ({ ...r })),
    });
  };

  const isVarUsedLater = (varName: string, fromIndex: number): boolean => {
    const wordRe = new RegExp(`\\b${varName}\\b`);
    for (let j = fromIndex + 1; j < lines.length; j++) {
      const stripped = lines[j].replace(/\/\/.*$/, '');
      if (wordRe.test(stripped)) return true;
    }
    return false;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.replace(/\/\/.*$/, '').trim();
    if (!trimmed || trimmed === 'fn main() {' || trimmed === '{') continue;

    // Scope closing
    if (trimmed === '}') {
      for (const v of vars.values()) {
        if (v.status !== 'moved') {
          v.status = 'dropped';
        }
        if (v.heapId && heaps.has(v.heapId)) {
          const h = heaps.get(v.heapId)!;
          if (h.ownerName === v.name) {
            h.alive = false;
            h.ownerName = 'liberado';
          }
        }
      }
      relations.length = 0;
      snapshot(
        i + 1,
        raw,
        'Fim de escopo e Drop determinístico',
        'Variáveis válidas saem de escopo e liberam suas alocações na Heap em ordem inversa à criação.',
        'Escopo & Drop'
      );
      continue;
    }

    // let [mut] name = expr;
    const letMatch = trimmed.match(/^let\s+(mut\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+?);$/);
    if (letMatch) {
      const mutable = Boolean(letMatch[1]);
      const name = letMatch[2];
      const expr = letMatch[3].trim();

      // String::from("...") or "...".to_string()
      const strLitMatch =
        expr.match(/^String::from\(\s*"([^"]*)"\s*\)$/) ||
        expr.match(/^"([^"]*)"\.to_string\(\)$/);
      if (strLitMatch) {
        const textVal = strLitMatch[1];
        heapCounter += 1;
        const heapId = `h-${heapCounter}`;
        const addr = `0x${(0x1000 + heapCounter * 0x10).toString(16).toUpperCase()}`;
        heaps.set(heapId, {
          id: heapId,
          ownerName: name,
          typeName: '[u8]',
          content: `"${textVal}"`,
          capacity: Math.max(textVal.length, 4),
          length: textVal.length,
          address: addr,
          alive: true,
        });
        vars.set(name, {
          id: `v-${name}`,
          name,
          typeName: 'String',
          mutable,
          valueSummary: `ptr -> ${addr} · len: ${textVal.length}`,
          heapId,
          status: 'owned',
          scopeDepth: 1,
          declaredLine: i + 1,
        });
        snapshot(
          i + 1,
          raw,
          `${name} aloca String na Heap`,
          `${name} armazena ponteiro, comprimento e capacidade na Stack e possui "${textVal}" na Heap.`,
          'Alocação Heap'
        );
        continue;
      }

      // vec![...]
      const vecMatch = expr.match(/^vec!\[(.*)\]$/);
      if (vecMatch) {
        heapCounter += 1;
        const heapId = `h-${heapCounter}`;
        const addr = `0x${(0x1000 + heapCounter * 0x10).toString(16).toUpperCase()}`;
        const items = vecMatch[1].trim() ? vecMatch[1].split(',').length : 0;
        heaps.set(heapId, {
          id: heapId,
          ownerName: name,
          typeName: 'Vec<T>',
          content: `[${vecMatch[1]}]`,
          capacity: Math.max(items, 1),
          length: items,
          address: addr,
          alive: true,
        });
        vars.set(name, {
          id: `v-${name}`,
          name,
          typeName: 'Vec<_>',
          mutable,
          valueSummary: `ptr -> ${addr} · len: ${items}`,
          heapId,
          status: 'owned',
          scopeDepth: 1,
          declaredLine: i + 1,
        });
        snapshot(
          i + 1,
          raw,
          `${name} cria Vec na Heap`,
          `Vetor dinâmico alocado na Heap com ${items} elemento(s) sob posse de ${name}.`,
          'Alocação Heap'
        );
        continue;
      }

      // &mut target
      const mutBorrowMatch = expr.match(/^&mut\s+([a-zA-Z_][a-zA-Z0-9_]*)$/);
      if (mutBorrowMatch) {
        const targetName = mutBorrowMatch[1];
        const target = vars.get(targetName);
        if (!target) {
          snapshot(i + 1, raw, `Identificador ${targetName} não encontrado`, `A variável ${targetName} não foi declarada neste escopo.`, 'Erro de escopo', {
            isError: true,
            errorTitle: `error[E0425]: cannot find value \`${targetName}\` in this scope`,
            errorRule: 'Declare a variável antes de emprestá-la.',
          });
          continue;
        }
        if (target.status === 'moved') {
          snapshot(i + 1, raw, `Erro: uso após move de ${targetName}`, `${targetName} já transferiu ownership.`, 'Use After Move', {
            isError: true,
            errorTitle: `error[E0382]: borrow of moved value: \`${targetName}\``,
            errorRule: 'Não é possível emprestar um valor cujo ownership já foi movido.',
          });
          continue;
        }
        const activeConflicts = relations.filter(
          (r) => r.toVar === targetName && r.active && isVarUsedLater(r.fromVar, i - 1)
        );
        if (!target.mutable) {
          vars.set(name, {
            id: `v-${name}`,
            name,
            typeName: `&mut ${target.typeName}`,
            mutable: false,
            valueSummary: `ERRO E0596`,
            borrowTargetId: target.id,
            borrowKind: 'mut',
            status: 'error',
            scopeDepth: 1,
            declaredLine: i + 1,
          });
          snapshot(i + 1, raw, `Erro E0596: ${targetName} não é mutável`, `Para criar &mut ${targetName}, declare let mut ${targetName}.`, 'Mutabilidade obrigatória', {
            isError: true,
            errorTitle: `error[E0596]: cannot borrow \`${targetName}\` as mutable, as it is not declared as mutable`,
            errorRule: 'Em Rust, mutabilidade precisa ser explícita na declaração do dono.',
          });
          continue;
        }
        if (activeConflicts.length > 0) {
          vars.set(name, {
            id: `v-${name}`,
            name,
            typeName: `&mut ${target.typeName}`,
            mutable: false,
            valueSummary: `CONFLITO E0502/E0499`,
            borrowTargetId: target.id,
            borrowKind: 'mut',
            status: 'error',
            scopeDepth: 1,
            declaredLine: i + 1,
          });
          relations.push({
            id: `rel-${name}`,
            fromVar: name,
            toVar: targetName,
            kind: 'mut',
            active: true,
            conflict: true,
            label: `CONFLITO &mut ${targetName}`,
          });
          snapshot(i + 1, raw, `Conflito de Borrow Checker ao emprestar &mut ${targetName}`, `Já existe outra referência ativa para ${targetName} que ainda será usada adiante.`, 'Aliasing XOR Mutabilidade', {
            isError: true,
            errorTitle: `error[E0502]: cannot borrow \`${targetName}\` as mutable while other borrows remain active`,
            errorRule: 'Referências mutáveis (&mut T) exigem acesso exclusivo durante todo o seu lifetime.',
          });
          continue;
        }

        target.status = 'borrowed_mut';
        vars.set(name, {
          id: `v-${name}`,
          name,
          typeName: `&mut ${target.typeName}`,
          mutable: false,
          valueSummary: `mut ref -> &mut ${targetName}`,
          borrowTargetId: target.id,
          borrowKind: 'mut',
          status: 'owned',
          scopeDepth: 1,
          declaredLine: i + 1,
        });
        relations.push({
          id: `rel-${name}`,
          fromVar: name,
          toVar: targetName,
          kind: 'mut',
          active: true,
          label: `&mut ${targetName}`,
        });
        snapshot(
          i + 1,
          raw,
          `${name} obtém referência mutável exclusiva`,
          `${name} empresta ${targetName} com exclusividade (&mut). Nenhuma outra referência pode coexistir.`,
          'Borrowing Mutável (&mut T)'
        );
        continue;
      }

      // &target
      const sharedBorrowMatch = expr.match(/^&([a-zA-Z_][a-zA-Z0-9_]*)$/);
      if (sharedBorrowMatch) {
        const targetName = sharedBorrowMatch[1];
        const target = vars.get(targetName);
        if (!target) continue;
        if (target.status === 'moved') {
          snapshot(i + 1, raw, `Erro E0382: ${targetName} foi movido`, `Não é possível criar referência para valor já movido.`, 'Use After Move', {
            isError: true,
            errorTitle: `error[E0382]: borrow of moved value: \`${targetName}\``,
            errorRule: 'Valor movido não tem mais dono válido neste identificador.',
          });
          continue;
        }
        const activeMutConflict = relations.find(
          (r) => r.toVar === targetName && r.kind === 'mut' && r.active && isVarUsedLater(r.fromVar, i - 1)
        );
        if (activeMutConflict) {
          vars.set(name, {
            id: `v-${name}`,
            name,
            typeName: `&${target.typeName}`,
            mutable: false,
            valueSummary: `CONFLITO E0502`,
            borrowTargetId: target.id,
            borrowKind: 'shared',
            status: 'error',
            scopeDepth: 1,
            declaredLine: i + 1,
          });
          relations.push({
            id: `rel-${name}`,
            fromVar: name,
            toVar: targetName,
            kind: 'shared',
            active: true,
            conflict: true,
            label: `CONFLITO &${targetName}`,
          });
          snapshot(i + 1, raw, `Conflito E0502: &mut ${targetName} ainda está ativo`, `Não é possível emprestar como imutável enquanto existir uma referência &mut ativa.`, 'Aliasing XOR Mutabilidade', {
            isError: true,
            errorTitle: `error[E0502]: cannot borrow \`${targetName}\` as immutable because it is also borrowed as mutable`,
            errorRule: 'Leitores (&T) não podem coexistir com um escritor exclusivo (&mut T).',
          });
          continue;
        }
        target.status = 'borrowed_shared';
        vars.set(name, {
          id: `v-${name}`,
          name,
          typeName: `&${target.typeName}`,
          mutable: false,
          valueSummary: `ref -> &${targetName}`,
          borrowTargetId: target.id,
          borrowKind: 'shared',
          status: 'owned',
          scopeDepth: 1,
          declaredLine: i + 1,
        });
        relations.push({
          id: `rel-${name}`,
          fromVar: name,
          toVar: targetName,
          kind: 'shared',
          active: true,
          label: `&${targetName}`,
        });
        snapshot(
          i + 1,
          raw,
          `${name} empresta ${targetName} (somente leitura)`,
          `Referência compartilhada criada sem duplicar memória. O dono original continua sendo ${targetName}.`,
          'Borrowing Compartilhado (&T)'
        );
        continue;
      }

      // var.clone()
      const cloneMatch = expr.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\.clone\(\)$/);
      if (cloneMatch) {
        const srcName = cloneMatch[1];
        const src = vars.get(srcName);
        if (src && src.status === 'moved') {
          snapshot(i + 1, raw, `Erro E0382: ${srcName} já foi movido`, `Não é possível clonar valor movido.`, 'Use After Move', {
            isError: true,
            errorTitle: `error[E0382]: borrow of moved value: \`${srcName}\``,
            errorRule: 'Clone exige que o valor ainda esteja válido.',
          });
          continue;
        }
        heapCounter += 1;
        const heapId = `h-${heapCounter}`;
        const addr = `0x${(0x1000 + heapCounter * 0x10).toString(16).toUpperCase()}`;
        const srcHeap = src?.heapId ? heaps.get(src.heapId) : undefined;
        heaps.set(heapId, {
          id: heapId,
          ownerName: name,
          typeName: srcHeap?.typeName ?? 'Clone',
          content: srcHeap?.content ?? 'cópia profunda',
          capacity: srcHeap?.capacity ?? 4,
          length: srcHeap?.length ?? 4,
          address: addr,
          alive: true,
        });
        vars.set(name, {
          id: `v-${name}`,
          name,
          typeName: src?.typeName ?? 'String',
          mutable,
          valueSummary: `ptr -> ${addr} (clone independente)`,
          heapId,
          status: 'owned',
          scopeDepth: 1,
          declaredLine: i + 1,
        });
        snapshot(
          i + 1,
          raw,
          `${name} realiza Clone profundo na Heap`,
          `Novo bloco ${addr} alocado na Heap. Tanto ${srcName} quanto ${name} permanecem proprietários independentes.`,
          'Clone explícito'
        );
        continue;
      }

      // Move or Copy from existing variable: let b = a;
      const identMatch = expr.match(/^([a-zA-Z_][a-zA-Z0-9_]*)$/);
      if (identMatch && vars.has(identMatch[1])) {
        const srcName = identMatch[1];
        const src = vars.get(srcName)!;
        if (src.status === 'moved') {
          snapshot(i + 1, raw, `Erro E0382: uso de valor movido (${srcName})`, `${srcName} já perdeu ownership em linha anterior.`, 'Use After Move', {
            isError: true,
            errorTitle: `error[E0382]: use of moved value: \`${srcName}\``,
            errorRule: 'Em Rust, valores sem trait Copy só podem ser movidos uma vez.',
          });
          continue;
        }
        const isCopyType = src.typeName === 'i32' || src.typeName === 'bool' || src.typeName.startsWith('&');
        if (isCopyType) {
          vars.set(name, {
            id: `v-${name}`,
            name,
            typeName: src.typeName,
            mutable,
            valueSummary: `${src.valueSummary} (Copy)`,
            status: 'owned',
            scopeDepth: 1,
            declaredLine: i + 1,
          });
          snapshot(
            i + 1,
            raw,
            `${name} recebe cópia bit-a-bit (Trait Copy)`,
            `${src.typeName} implementa Copy na Stack; portanto ${srcName} permanece válido.`,
            'Semântica Copy (Stack)'
          );
        } else {
          src.status = 'moved';
          const srcHeapId = src.heapId;
          src.heapId = undefined;
          src.valueSummary = 'invalidado após move';
          if (srcHeapId && heaps.has(srcHeapId)) {
            heaps.get(srcHeapId)!.ownerName = name;
          }
          vars.set(name, {
            id: `v-${name}`,
            name,
            typeName: src.typeName,
            mutable,
            valueSummary: srcHeapId ? `ptr -> ${heaps.get(srcHeapId)?.address}` : 'movido',
            heapId: srcHeapId,
            status: 'owned',
            scopeDepth: 1,
            declaredLine: i + 1,
          });
          relations.push({
            id: `rel-move-${srcName}-${name}`,
            fromVar: srcName,
            toVar: name,
            kind: 'move',
            active: true,
            label: 'move de ownership',
          });
          snapshot(
            i + 1,
            raw,
            `Move de ${srcName} para ${name}`,
            `Ownership transferido para ${name}. ${srcName} não pode mais ser utilizado.`,
            'Semântica Move'
          );
        }
        continue;
      }

      // Numeric or boolean literal (Copy)
      const isBool = expr === 'true' || expr === 'false';
      const isNum = /^-?\d+(\.\d+)?$/.test(expr);
      vars.set(name, {
        id: `v-${name}`,
        name,
        typeName: isBool ? 'bool' : isNum ? (expr.includes('.') ? 'f64' : 'i32') : 'Valor',
        mutable,
        valueSummary: expr,
        status: 'owned',
        scopeDepth: 1,
        declaredLine: i + 1,
      });
      snapshot(
        i + 1,
        raw,
        `${name} alocado na Stack`,
        `Valor ${expr} armazenado diretamente no frame de Stack de main().`,
        'Alocação Stack'
      );
      continue;
    }

    // Usage check in println! or deref mutation
    const derefMut = trimmed.match(/^\*([a-zA-Z_][a-zA-Z0-9_]*)\s*\+=\s*(\d+);$/);
    if (derefMut) {
      const refVar = vars.get(derefMut[1]);
      if (refVar && refVar.borrowTargetId) {
        const target = Array.from(vars.values()).find((v) => v.id === refVar.borrowTargetId);
        if (target && /^\d+$/.test(target.valueSummary.split(' ')[0])) {
          const updated = Number(target.valueSummary.split(' ')[0]) + Number(derefMut[2]);
          target.valueSummary = `${updated} (atualizado)`;
        }
      }
      snapshot(
        i + 1,
        raw,
        `Mutação via desreferência *${derefMut[1]}`,
        `O valor apontado pela referência mutável foi atualizado com segurança na memória.`,
        'Mutação in-place'
      );
      continue;
    }

    // Check use-after-move in println!
    const printMatch = trimmed.match(/println!\(.*,\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\)/);
    if (printMatch) {
      const targetName = printMatch[1];
      const target = vars.get(targetName);
      if (target && target.status === 'moved') {
        snapshot(
          i + 1,
          raw,
          `Erro E0382: leitura de ${targetName} após move`,
          `Você tentou usar ${targetName} após sua propriedade ter sido movida.`,
          'Use After Move',
          {
            isError: true,
            errorTitle: `error[E0382]: borrow of moved value: \`${targetName}\``,
            errorRule: 'Use o novo proprietário ou realize .clone() / borrowing (&) antes de mover.',
          }
        );
      } else {
        snapshot(
          i + 1,
          raw,
          `Impressão segura de ${targetName}`,
          `println! lê o valor de ${targetName} sem consumir ou invalidar sua posse.`,
          'Leitura segura'
        );
      }
    }
  }

  if (steps.length === 0) {
    snapshot(
      1,
      code,
      'Programa pronto para análise conceitual',
      'Edite variáveis, referências (&, &mut) ou atribuições para acompanhar Stack, Heap e regras do Borrow Checker.',
      'Modelo conceitual'
    );
  }

  return steps;
}
