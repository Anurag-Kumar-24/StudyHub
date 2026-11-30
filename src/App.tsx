import React, { lazy, Suspense, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { DashboardShell } from './components/DashboardShell';
import { useWorkspace, WorkspaceProvider } from './context/WorkspaceContext';
import type { NavModule } from './types';

const AnalyticsView = lazy(() => import('./components/AnalyticsView').then((module) => ({ default: module.AnalyticsView })));
const AiStudyCoachView = lazy(() => import('./components/AiStudyCoachView').then((module) => ({ default: module.AiStudyCoachView })));
const AttendanceTrackerView = lazy(() => import('./components/AttendanceTrackerView').then((module) => ({ default: module.AttendanceTrackerView })));
const CodingPracticeView = lazy(() => import('./components/CodingPracticeView').then((module) => ({ default: module.CodingPracticeView })));
const ExamPrepView = lazy(() => import('./components/ExamPrepView').then((module) => ({ default: module.ExamPrepView })));
const MealTrackerView = lazy(() => import('./components/MealTrackerView').then((module) => ({ default: module.MealTrackerView })));
const OverviewView = lazy(() => import('./components/OverviewView').then((module) => ({ default: module.OverviewView })));
const SettingsView = lazy(() => import('./components/SettingsView').then((module) => ({ default: module.SettingsView })));
const StudyPlannerView = lazy(() => import('./components/StudyPlannerView').then((module) => ({ default: module.StudyPlannerView })));

function StudyHubRouter() {
  const { loading, workspace } = useWorkspace();
  const [activeModule, setActiveModule] = useState<NavModule>('overview');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090B] flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500 dark:text-zinc-400">
          Loading STUDYHUB workspace...
        </div>
      </div>
    );
  }

  if (!workspace) {
    return <AuthScreen />;
  }

  return (
    <DashboardShell activeModule={activeModule} onNavigate={setActiveModule}>
      <Suspense
        fallback={(
          <div className="flex min-h-64 items-center justify-center text-sm text-slate-500 dark:text-zinc-400" role="status">
            Loading this section…
          </div>
        )}
      >
        {activeModule === 'overview' && <OverviewView onNavigate={setActiveModule} />}
        {activeModule === 'ai-coach' && <AiStudyCoachView />}
        {activeModule === 'planner' && <StudyPlannerView />}
        {activeModule === 'exams' && <ExamPrepView />}
        {activeModule === 'attendance' && <AttendanceTrackerView />}
        {activeModule === 'meals' && <MealTrackerView />}
        {activeModule === 'coding' && <CodingPracticeView />}
        {activeModule === 'analytics' && <AnalyticsView />}
        {activeModule === 'settings' && <SettingsView />}
      </Suspense>
    </DashboardShell>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <StudyHubRouter />
    </WorkspaceProvider>
  );
}
