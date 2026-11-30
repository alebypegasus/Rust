/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { ClassroomProvider } from './context/ClassroomContext';
import { KeynotePresentation } from './components/KeynotePresentation';
import { RustHistoryPage } from './components/RustHistoryPage';
import { NavbarAndHero } from './components/NavbarAndHero';
import { RealWorldAppsShowcase } from './components/RealWorldAppsShowcase';
import { LanguageCodeComparison } from './components/LanguageCodeComparison';
import { MultiLangSpeedLab } from './components/MultiLangSpeedLab';
import { UniverseAndTrack } from './components/UniverseAndTrack';
import { RustGamesArena } from './components/RustGamesArena';
import { MemoryVisualizer } from './components/MemoryVisualizer';
import { ClassroomPlayground } from './components/ClassroomPlayground';
import { BenchmarkArena } from './components/BenchmarkArena';
import { EcosystemDemosChallenges } from './components/EcosystemDemosChallenges';
import { ProfessorDrawer } from './components/ProfessorDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { ScrollProgressBar, MotionReveal, RUST_EASE } from './components/MotionReveal';

type AppViewMode = 'presentation' | 'history' | 'rustlab';

function getInitialViewMode(): AppViewMode {
  if (typeof window === 'undefined') return 'presentation';
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  if (mode === 'history' || mode === 'historia') {
    return 'history';
  }
  if (params.get('autostart') === '1' || mode === 'rustlab') {
    return 'rustlab';
  }
  return 'presentation';
}

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>(getInitialViewMode);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [viewMode]);

  const enterRustLab = () => setViewMode('rustlab');
  const openPresentation = () => setViewMode('presentation');
  const openHistory = () => setViewMode('history');

  return (
    <MotionConfig reducedMotion="user">
      <ClassroomProvider>
        <AnimatePresence mode="wait">
          {viewMode === 'presentation' ? (
            <motion.div
              key="presentation-stage"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.36, ease: RUST_EASE }}
            >
              <KeynotePresentation
                onCompletePresentation={enterRustLab}
                onOpenHistory={openHistory}
              />
            </motion.div>
          ) : viewMode === 'history' ? (
            <motion.div
              key="history-page"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: RUST_EASE }}
            >
              <RustHistoryPage
                onOpenPresentation={openPresentation}
                onOpenPortal={enterRustLab}
              />
            </motion.div>
          ) : (
            <motion.div
              key="rustlab-system"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: RUST_EASE }}
              data-testid="rustlab-portal"
              className="min-h-screen overflow-x-clip bg-[#F6F6F7] text-[#111318] dark:bg-[#0A0B0D] dark:text-[#F4F4F5] transition-colors duration-200"
            >
              <ScrollProgressBar />
              <NavbarAndHero
                onOpenPresentation={openPresentation}
                onOpenHistory={openHistory}
              />
              <main className="min-w-0">
                <MotionReveal>
                  <RealWorldAppsShowcase />
                </MotionReveal>
                <MotionReveal>
                  <LanguageCodeComparison />
                </MotionReveal>
                <MotionReveal>
                  <MultiLangSpeedLab />
                </MotionReveal>
                <MotionReveal>
                  <UniverseAndTrack />
                </MotionReveal>
                <MotionReveal>
                  <RustGamesArena />
                </MotionReveal>
                <MotionReveal>
                  <MemoryVisualizer />
                </MotionReveal>
                <MotionReveal>
                  <ClassroomPlayground />
                </MotionReveal>
                <MotionReveal>
                  <BenchmarkArena />
                </MotionReveal>
                <MotionReveal>
                  <EcosystemDemosChallenges />
                </MotionReveal>
              </main>
              <ProfessorDrawer />
            </motion.div>
          )}
        </AnimatePresence>
        {/* Global Interactive Glossary Drawer (accessible in Slides, History & Portal!) */}
        <GlossaryDrawer />
      </ClassroomProvider>
    </MotionConfig>
  );
}
