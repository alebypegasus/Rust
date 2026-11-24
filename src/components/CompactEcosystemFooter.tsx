import React from 'react';
import { Book1, ExportSquare, ArrowUp2, Cpu } from 'iconsax-react';
import { ECOSYSTEM_HIGHLIGHTS } from '../data/presentationAndGames';
import { InlineCodeText } from './InlineCodeText';

const QUICK_LINKS = [
  {
    title: 'The Rust Book',
    description: 'Livro oficial completo e gratuito para aprofundar após a aula.',
    url: 'https://doc.rust-lang.org/book/',
  },
  {
    title: 'Rust by Example',
    description: 'Exemplos práticos curtos e executáveis de todos os recursos.',
    url: 'https://doc.rust-lang.org/rust-by-example/',
  },
  {
    title: 'Rust Playground',
    description: 'Compilador oficial na nuvem usado pelo laboratório desta página.',
    url: 'https://play.rust-lang.org/',
  },
  {
    title: 'Crates.io',
    description: 'Registro oficial de bibliotecas mantido pela comunidade Rust.',
    url: 'https://crates.io/',
  },
];

export function CompactEcosystemFooter() {
  return (
    <>
      <section
        id="ecossistema"
        className="py-16 lg:py-20 border-t border-zinc-200/80 dark:border-zinc-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] dark:text-[#FB923C] mb-1.5">
              Do Estudo ao Mundo Real
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
              Onde Rust Brilha na Prática
            </h2>
            <p className="mt-2 text-base text-zinc-600 dark:text-zinc-300 max-w-2xl">
              Um resumo direto das principais ferramentas que você encontra em projetos reais com Rust.
            </p>
          </div>

          {/* 4 Clean Domain Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ECOSYSTEM_HIGHLIGHTS.map((item) => (
              <div key={item.area} className="liquid-glass rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FB923C]">
                    <Cpu size={14} variant="Bold" />
                    <span>{item.crates}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white mt-1.5">
                    {item.area}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
                    <InlineCodeText text={item.summary} />
                  </p>
                </div>
                <div className="pt-2 border-t border-zinc-200/70 dark:border-white/10 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Uso comum: {item.example}
                </div>
              </div>
            ))}
          </div>

          {/* 4 Essential Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_LINKS.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-surface rounded-2xl p-4 hover:border-[#EA580C]/55 transition-colors flex flex-col justify-between gap-2 group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-zinc-950 dark:text-white group-hover:text-[#C2410C] dark:group-hover:text-[#FB923C] transition-colors">
                    {link.title}
                  </span>
                  <ExportSquare size={14} className="text-zinc-400 group-hover:text-[#EA580C]" />
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {link.description}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-2.5">
            <Book1 size={16} className="text-[#EA580C]" />
            <span>
              RustLab — Apresentação interativa e jogos para ensinar e aprender Rust em sala.
            </span>
          </div>

          <a
            href="#inicio"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl liquid-surface text-zinc-800 dark:text-zinc-200 font-semibold hover:border-[#EA580C]/50 whitespace-nowrap shrink-0"
          >
            <ArrowUp2 size={14} />
            <span>Voltar ao topo</span>
          </a>
        </div>
      </footer>
    </>
  );
}
