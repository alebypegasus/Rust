export interface RustHistoryChapter {
  id: string;
  era: string;
  yearTag: string;
  title: string;
  subtitle: string;
  badge: string;
  beginnerStory: string;
  advancedStory: string;
  milestoneHighlight: string;
  keyPeopleOrProjects: string[];
  image?: string;
  imageAlt?: string;
}

export interface CodeEvolutionEra {
  id: '2012' | '2015' | 'modern';
  eraLabel: string;
  title: string;
  badge: string;
  code: string;
  beginnerNote: string;
  advancedNote: string;
}

export interface RustOriginTrivia {
  id: string;
  eyebrow: string;
  title: string;
  beginnerText: string;
  advancedText: string;
}

export const RUST_HISTORY_HERO_STATS = [
  { value: 2006, suffix: '', label: 'Ano de criação por Graydon Hoare' },
  { value: 2015, suffix: '', label: 'Lançamento oficial do Rust 1.0' },
  { value: 70, suffix: '%', label: 'Falhas críticas de memória evitadas' },
  { value: 2022, suffix: '', label: 'Entrada oficial no Kernel Linux 6.1' },
];

export const RUST_HISTORY_CHAPTERS: RustHistoryChapter[] = [
  {
    id: '2006-elevador',
    era: 'Capítulo 01',
    yearTag: '2006',
    title: 'O Elevador Quebrado de 21 Andares',
    subtitle: 'Como um problema frustrante no prédio de Graydon Hoare acendeu a faísca do Rust.',
    badge: 'A Origem',
    beginnerStory:
      'Em 2006, o programador canadense Graydon Hoare morava no 21º andar em Vancouver. O elevador do prédio vivia quebrando porque o software dele travava com erros de memória. Cansado de subir 21 andares a pé, Graydon começou no tempo livre a projetar uma linguagem que fosse tão rápida quanto C++, mas que tornasse esses travamentos de memória praticamente impossíveis.',
    advancedStory:
      'Iniciado como projeto pessoal em 2006, Rust buscou sintetizar décadas de pesquisa em linguagens de programação que a indústria ainda ignorava: regiões e segurança de memória de Cyclone, tipos algébricos e pattern matching da família ML/OCaml, isolamento de processos de Erlang e controle determinístico de C++.',
    milestoneHighlight: 'Nasce a visão central: velocidade de baixo nível + segurança estrutural.',
    keyPeopleOrProjects: ['Graydon Hoare', 'Influências: Cyclone, OCaml, Erlang, C++'],
  },
  {
    id: '2009-mozilla-servo',
    era: 'Capítulo 02',
    yearTag: '2009–2010',
    title: 'Mozilla Entra em Cena e Nasce o Motor Servo',
    subtitle: 'Um navegador web inteiro precisava de paralelismo sem abrir brechas de segurança.',
    badge: 'Patrocínio',
    beginnerStory:
      'A Mozilla — criadora do navegador Firefox — enfrentava um desafio gigante: os navegadores eram escritos em C++ e qualquer erro minúsculo de memória virava brecha para vírus. Em 2009 a Mozilla passou a patrocinar o projeto de Graydon, e em 2010 apresentou Rust ao mundo para construir um novo motor de navegador super rápido chamado Servo.',
    advancedStory:
      'Com o patrocínio oficial da Mozilla Research (2009) e o anúncio público em julho de 2010, Rust ganhou equipe dedicada e um caso de uso real brutal: o motor de renderização paralelo Servo, onde múltiplas threads precisavam estilizar e compor o DOM simultaneamente sem data races.',
    milestoneHighlight: 'Primeiro anúncio público em 2010 e foco em navegadores multi-core.',
    keyPeopleOrProjects: ['Mozilla Research', 'Projeto Servo', 'Firefox'],
    image: '/src/assets/images/app_devtools_tauri.jpg',
    imageAlt: 'Ilustração de motor de renderização moderno e ferramentas de compilação de alta velocidade',
  },
  {
    id: '2011-2014-sem-gc',
    era: 'Capítulo 03',
    yearTag: '2011–2014',
    title: 'A Grande Virada: O Dia em que Rust Abandonou o Garbage Collector',
    subtitle: 'Auto-compilação em 2011 e a decisão ousada que definiu a identidade do Rust moderno.',
    badge: 'Revolução Técnica',
    beginnerStory:
      'Muita gente não sabe, mas nas primeiras versões de teste o Rust ainda tinha um "coletor de lixo" (Garbage Collector) parecido com Java! Entre 2011 e 2014, o compilador passou a ser escrito no próprio Rust e os criadores tomaram uma decisão corajosa: remover o coletor de lixo e apostar 100% no sistema de Ownership e Borrow Checker — ficando rápido de verdade.',
    advancedStory:
      'Em 2011, `rustc` abandonou o protótipo em OCaml e tornou-se self-hosted (compilando a si mesmo via LLVM). Entre 2013 e 2014, caixas gerenciadas (`@T`), green threads obrigatórias (`libgreen`) e o runtime pesado foram removidos em favor de posse afim, lifetimes explícitos e zero-cost abstractions — consolidando Rust como sucessor legítimo de C/C++.',
    milestoneHighlight: 'Remoção do GC (`@T`) e consolidação de Ownership + Borrow Checker.',
    keyPeopleOrProjects: ['rustc Self-Hosting (2011)', 'LLVM Backend', 'Fim do GC pré-1.0'],
  },
  {
    id: '2015-rust-1-0',
    era: 'Capítulo 04',
    yearTag: '2015',
    title: 'Rust 1.0 Estável & O Gerenciador Cargo',
    subtitle: '15 de maio de 2015: nasce a promessa de "Estabilidade sem Estagnação".',
    badge: 'Marco 1.0',
    beginnerStory:
      'Em maio de 2015 saiu a versão oficial Rust 1.0! Junto veio o Cargo, uma ferramenta oficial que faz tudo com comandos simples (criar projeto, baixar bibliotecas e testar), eliminando a famosa dor de cabeça de configurar projetos em C e C++.',
    advancedStory:
      'Rust 1.0 estabeleceu o contrato de retrocompatibilidade estrita e o modelo de release trains a cada 6 semanas (Nightly → Beta → Stable). O Cargo + Crates.io (idealizados por Yehuda Katz e Carl Lerche) elevaram o padrão de ergonomia e reprodutibilidade de builds em linguagens de sistemas.',
    milestoneHighlight: 'Releases previsíveis a cada 6 semanas e código de 2015 compilando hoje.',
    keyPeopleOrProjects: ['Rust 1.0 (15/05/2015)', 'Cargo & Crates.io', 'Release Trains'],
  },
  {
    id: '2016-2017-quantum',
    era: 'Capítulo 05',
    yearTag: '2016–2017',
    title: 'Firefox Quantum (Stylo) e o Fenômeno na Comunidade',
    subtitle: 'Rust prova seu valor em centenas de milhões de computadores reais.',
    badge: 'Prova em Escala',
    beginnerStory:
      'Em 2017, a Mozilla lançou o Firefox Quantum com o novo motor de estilos (Stylo) escrito em Rust. As páginas passaram a abrir muito mais rápido usando vários núcleos do processador ao mesmo tempo. Nessa mesma época, Rust começou uma sequência histórica sendo votada todos os anos como a linguagem mais admirada pelos programadores.',
    advancedStory:
      'O projeto Quantum embarcou o motor paralelo Stylo (cerca de 160 mil linhas de Rust vindas do Servo) em produção para centenas de milhões de usuários, validando FFI C++↔Rust em larga escala e eliminando classes inteiras de bugs de concorrência no layout CSS.',
    milestoneHighlight: 'Stylo entrega paralelismo real no Firefox e conquista o mercado.',
    keyPeopleOrProjects: ['Firefox Quantum', 'Stylo CSS Engine', 'Stack Overflow #1 Admirada'],
  },
  {
    id: '2018-2019-async-nll',
    era: 'Capítulo 06',
    yearTag: '2018–2019',
    title: 'Edição 2018, Borrow Checker Mais Inteligente e Async/Await',
    subtitle: 'Rust fica mais produtivo para servidores web, nuvem e sistemas assíncronos.',
    badge: 'Ergonomia & Web',
    beginnerStory:
      'No começo, muita gente achava o compilador Rust "chato demais". Em 2018, o Borrow Checker ficou muito mais esperto e fácil de usar (NLL), e em 2019 chegou o recurso `async/await`, permitindo criar servidores web capazes de atender centenas de milhares de pessoas simultaneamente.',
    advancedStory:
      'A Edição 2018 inaugurou a evolução sem quebra de ecossistema (crates de edições distintas compilam juntas) e ativou Non-Lexical Lifetimes (NLL) no MIR. Em 2019 (Rust 1.39), `async`/`await` com máquinas de estado zero-allocation abriu caminho para Tokio, Hyper, Actix e Axum.',
    milestoneHighlight: 'NLL reduz atrito do Borrow Checker e `async/await` destrava backends.',
    keyPeopleOrProjects: ['Edição 2018', 'Non-Lexical Lifetimes (NLL)', 'async/await & Tokio'],
    image: '/src/assets/images/app_discord_realtime.jpg',
    imageAlt: 'Ilustração de infraestrutura assíncrona de chat e voz em tempo real com baixa latência',
  },
  {
    id: '2020-2021-foundation',
    era: 'Capítulo 07',
    yearTag: '2020–2021',
    title: 'Nasce a Rust Foundation Independente',
    subtitle: 'AWS, Google, Huawei, Microsoft e Mozilla unem forças pelo futuro da linguagem.',
    badge: 'Governança Global',
    beginnerStory:
      'Quando a Mozilla passou por cortes em 2020, muitos temeram pelo futuro do Rust. A resposta foi histórica: em fevereiro de 2021, gigantes rivais — Amazon (AWS), Google, Microsoft, Huawei e Mozilla — criaram juntas a Rust Foundation independente para garantir que Rust nunca dependa de uma única empresa.',
    advancedStory:
      'A criação da Rust Foundation (fev/2021) institucionalizou infraestrutura crítica (Crates.io, docs.rs, CI global, segurança da cadeia de suprimentos) e consolidou investimentos pesados de provedores de nuvem e fabricantes de sistemas operacionais.',
    milestoneHighlight: 'Governança neutra sustentada pelos maiores players de tecnologia.',
    keyPeopleOrProjects: ['Rust Foundation', 'AWS · Google · Microsoft · Huawei · Mozilla'],
    image: '/src/assets/images/app_cloud_firecracker.jpg',
    imageAlt: 'Ilustração de micro-servidores isolados na nuvem iniciando em milissegundos',
  },
  {
    id: '2022-2023-linux-os',
    era: 'Capítulo 08',
    yearTag: '2022–2023',
    title: 'Rust Entra Oficialmente no Kernel do Linux, Android e Windows',
    subtitle: 'A primeira nova linguagem no Kernel Linux em mais de três décadas.',
    badge: 'Marco Histórico',
    beginnerStory:
      'Em dezembro de 2022 aconteceu algo que pouquíssimas pessoas achavam possível: Linus Torvalds aceitou Rust oficialmente dentro do coração do Linux! Logo em seguida, Google mostrou que o Android teve uma queda gigante de invasões por erro de memória usando Rust, e a Microsoft começou a colocar Rust dentro do próprio Windows.',
    advancedStory:
      'O merge inicial do projeto Rust-for-Linux no Kernel 6.1 (dez/2022) rompeu mais de 30 anos de monopólio do C no kernel. No mesmo ciclo, Google reportou queda de vulnerabilidades de memória no Android de 76% para <25%, e Microsoft levou Rust ao Win32k/GDI do Windows 11.',
    milestoneHighlight: 'Linux Kernel 6.1+, Android (<25% bugs de memória) e Windows Kernel.',
    keyPeopleOrProjects: ['Linus Torvalds & Rust-for-Linux', 'Google Android', 'Microsoft Windows'],
    image: '/src/assets/images/app_os_linux_android.jpg',
    imageAlt: 'Ilustração de núcleo de sistema operacional protegendo smartphone e estação desktop',
  },
  {
    id: '2024-2026-presente',
    era: 'Capítulo 09',
    yearTag: '2024–2026+',
    title: 'Edição 2024 & O Motor Invisível da Web, Nuvem e IA',
    subtitle: 'Hoje Rust acelera até quem programa em Python, JavaScript e TypeScript.',
    badge: 'Presente & Futuro',
    beginnerStory:
      'Hoje Rust não é mais "a linguagem do futuro" — é o motor do presente. Ela acelera a rede global da Cloudflare, os servidores multiplayer do Figma, os micro-servidores da AWS, aplicativos leves em Tauri e até as ferramentas mais rápidas de Python e Inteligência Artificial.',
    advancedStory:
      'Com a Edição 2024, aprimoramentos contínuos em async traits, compilação incremental e verificação formal, Rust domina o "camada-base" da engenharia moderna: Cloudflare Pingora, Polars, Ruff, uv, Pydantic v2, SWC, Turbopack, Oxc, Biome, Hugging Face Tokenizers e WebAssembly sem GC.',
    milestoneHighlight: 'Padrão ouro para infraestrutura crítica, Dev Tools e aceleração de IA.',
    keyPeopleOrProjects: ['Edição 2024', 'Cloudflare Pingora', 'Ruff / uv / Polars / Turbopack'],
    image: '/src/assets/images/app_cloudflare_network.jpg',
    imageAlt: 'Ilustração de rede global de borda operando em altíssima escala com Rust',
  },
];

export const CODE_EVOLUTION_ERAS: CodeEvolutionEra[] = [
  {
    id: '2012',
    eraLabel: '2012 (Rust 0.4 pré-1.0)',
    title: 'A Era Experimental com Coletor de Lixo (`@`) e `~`',
    badge: 'Pré-1.0 · Com GC',
    code: `// Rust antigo (2012) — sintaxe descartada antes da 1.0!
fn main() {
    let caixa_gc: @int = @42;       // '@' usava Garbage Collector!
    let texto: ~str = ~"Rust 0.4";  // '~' era ponteiro único na Heap
    io::println(fmt!("%s -> %d", texto, *caixa_gc));
}`,
    beginnerNote:
      'No começo, Rust tinha símbolos estranhos como `@` e `~` e ainda dependia de um coletor de lixo. A comunidade percebeu que precisava simplificar e focar em velocidade pura.',
    advancedNote:
      'Sigils `@T` (managed GC box) e `~T` (owned box) foram removidos antes da 1.0 e substituídos por tipos de biblioteca (`Box<T>`, `Rc<T>`, `Arc<T>`) mantendo a linguagem ortogonal e sem GC.',
  },
  {
    id: '2015',
    eraLabel: '2015 (Rust 1.0 Estável)',
    title: 'Sem GC, Ownership Maduro e Tratamento com `try!`',
    badge: '1.0 · Estável',
    code: `// Rust 1.0 (2015) — já sem GC, mas antes do operador '?'
use std::fs::File;
use std::io::Read;

fn ler_config() -> Result<String, std::io::Error> {
    let mut arq = try!(File::open("app.toml"));
    let mut texto = String::new();
    try!(arq.read_to_string(&mut texto));
    Ok(texto)
}`,
    beginnerNote:
      'Em 2015 o Rust já tinha conquistado segurança total e velocidade máxima sem Garbage Collector, mas ainda usava a macro `try!(...)` para repassar erros.',
    advancedNote:
      'A 1.0 solidificou `Box<T>`, `String`, `Result` e o Borrow Checker léxico original (antes do NLL). O código acima ainda compila perfeitamente em toolchains modernos graças às garantias de compatibilidade!',
  },
  {
    id: 'modern',
    eraLabel: 'Hoje (Edição 2021 / 2024)',
    title: 'Limpo, Expressivo, NLL Inteligente e Operador `?`',
    badge: 'Moderno · Zero-Cost',
    code: `// Rust moderno — enxuto, seguro e compilado via LLVM
use std::fs;

fn ler_config() -> std::io::Result<String> {
    let texto = fs::read_to_string("app.toml")?;
    Ok(texto.trim().to_uppercase())
}`,
    beginnerNote:
      'O Rust atual eliminou burocracia: com poucas linhas claras e o operador `?`, você lê o arquivo, trata qualquer erro com segurança e roda na velocidade máxima do computador.',
    advancedNote:
      'Operador `?`, inferência aprimorada, Non-Lexical Lifetimes (NLL), `async`/`await` e edições retrocompatíveis tornam Rust moderno expressivo sem sacrificar nenhum byte de controle.',
  },
];

export const RUST_ORIGINS_TRIVIA: RustOriginTrivia[] = [
  {
    id: 'por-que-rust',
    eyebrow: 'A Origem do Nome',
    title: 'Por que a linguagem se chama "Rust" (Ferrugem)?',
    beginnerText:
      'Graydon Hoare gostava tanto da ideia de algo "robusto" (*robust*) e próximo do metal quanto dos fungos conhecidos em inglês como *rust fungi* — organismos surpreendentemente resistentes, distribuídos e que sobrevivem a quase tudo.',
    advancedText:
      'Mais do que uma alusão a "perto do metal", o nome homenageia a família biológica *Pucciniales* (rust fungi): sistemas descentralizados, hiper-resilientes e evolutivamente adaptados à sobrevivência — metáfora perfeita para software tolerante a falhas.',
  },
  {
    id: 'quem-e-ferris',
    eyebrow: 'Cultura da Comunidade',
    title: 'Quem é Ferris, o caranguejo laranja?',
    beginnerText:
      'Quem programa em Rust é chamado carinhosamente de *Rustacean* (trocadilho com crustáceo!). Em 2015, Karen Rustad Tölva desenhou o simpático caranguejo laranja **Ferris** (de *ferrous* = ferroso), que virou mascote mundial da comunidade.',
    advancedText:
      'Criado originalmente como arte livre (CC0) para a comunidade em 2015, Ferris simboliza a cultura acolhedora de aprendizado do ecossistema — refletida também nas mensagens didáticas de erro do `rustc` que explicam *por que* algo falhou e sugerem a correção.',
  },
  {
    id: 'sistema-edicoes',
    eyebrow: 'Segredo da Longevidade',
    title: 'Como Rust evolui sem quebrar projetos antigos?',
    beginnerText:
      'A cada 3 anos sai uma nova "Edição" (2015, 2018, 2021, 2024). Projetos antigos continuam funcionando perfeitamente sem precisar reescrever tudo, e podem até conversar com bibliotecas feitas na edição mais nova!',
    advancedText:
      'Edições atuam exclusivamente na camada sintática/idiomática do frontend do compilador (antes do HIR/MIR), permitindo que um projeto na Edição 2024 dependa sem fricção de crates escritos em 2015, evitando cisões traumáticas como Python 2 vs Python 3.',
  },
];
