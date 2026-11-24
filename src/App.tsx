/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ClassroomProvider } from './context/ClassroomContext';
import { NavbarAndHero } from './components/NavbarAndHero';
import { PresentationDeck } from './components/PresentationDeck';
import { RustGamesArena } from './components/RustGamesArena';
import { MemoryVisualizer } from './components/MemoryVisualizer';
import { ClassroomPlayground } from './components/ClassroomPlayground';
import { CompactEcosystemFooter } from './components/CompactEcosystemFooter';
import { ProfessorDrawer } from './components/ProfessorDrawer';

export default function App() {
  return (
    <ClassroomProvider>
      <div className="min-h-screen overflow-x-clip bg-[#F6F6F7] text-[#111318] dark:bg-[#0A0B0D] dark:text-[#F4F4F5] transition-colors duration-200">
        <NavbarAndHero />
        <main className="min-w-0">
          <PresentationDeck />
          <RustGamesArena />
          <MemoryVisualizer />
          <ClassroomPlayground />
          <CompactEcosystemFooter />
        </main>
        <ProfessorDrawer />
      </div>
    </ClassroomProvider>
  );
}
