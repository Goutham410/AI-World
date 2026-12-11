import React, { useState, useEffect, useCallback } from 'react';
import {
  COURSE_MODULES,
  type AppSectionView,
  type CourseModule,
} from './data/courseData';
import { Header } from './components/Header';
import { CourseOverview } from './components/CourseOverview';
import { CurriculumWorkspace } from './components/CurriculumWorkspace';
import { FeasibilitySection } from './components/FeasibilitySection';
import { Footer } from './components/Footer';
import { CopilotDrawer } from './components/CopilotDrawer';
import { SuiteRunnerModal } from './components/SuiteRunnerModal';
import { SecondaryViews } from './components/SecondaryViews';

const STORAGE_KEY = 'tracemind_completed_lessons_v1';

export default function App() {
  const [activeView, setActiveView] = useState<AppSectionView>('course');
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [completedIds, setCompletedIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to default completed lessons
    }
    return COURSE_MODULES.filter((m) => m.defaultDone).map((m) => m.id);
  });

  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotPrefill, setCopilotPrefill] = useState('');
  const [suiteModalOpen, setSuiteModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage write failures
    }
  }, [completedIds]);

  const handleToggleComplete = (id: number) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenCopilot = useCallback((prefill?: string) => {
    if (prefill) {
      setCopilotPrefill(prefill);
    }
    setCopilotOpen(true);
  }, []);

  const handleAskTutorForModule = (mod: CourseModule) => {
    handleOpenCopilot(`Explain "${mod.title}" in Playwright TypeScript`);
  };

  const handleClearPrefill = useCallback(() => {
    setCopilotPrefill('');
  }, []);

  const activeModule =
    COURSE_MODULES.find((m) => m.id === activeLessonId) || COURSE_MODULES[0];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenCopilot={() => handleOpenCopilot()}
        onRunSuite={() => setSuiteModalOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'course' ? (
          <>
            <CourseOverview
              completedCount={completedIds.length}
              totalCount={COURSE_MODULES.length}
            />
            <CurriculumWorkspace
              modules={COURSE_MODULES}
              completedIds={completedIds}
              activeLessonId={activeLessonId}
              onSelectLesson={setActiveLessonId}
              onToggleComplete={handleToggleComplete}
              onAskTutor={handleAskTutorForModule}
            />
            <FeasibilitySection />
          </>
        ) : (
          <SecondaryViews
            activeView={activeView}
            onReturnToCourse={() => setActiveView('course')}
            onOpenCopilot={handleOpenCopilot}
          />
        )}
      </main>

      <Footer activeView={activeView} onSelectView={setActiveView} />

      <CopilotDrawer
        isOpen={copilotOpen}
        onOpen={() => handleOpenCopilot()}
        onClose={() => setCopilotOpen(false)}
        activeModule={activeModule}
        prefillText={copilotPrefill}
        onClearPrefill={handleClearPrefill}
      />

      <SuiteRunnerModal
        isOpen={suiteModalOpen}
        onClose={() => setSuiteModalOpen(false)}
        modules={COURSE_MODULES}
        onSelectModule={(id) => {
          setActiveView('course');
          setActiveLessonId(id);
        }}
      />
    </div>
  );
}
