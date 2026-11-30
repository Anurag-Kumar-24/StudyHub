import React, { useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { AttendanceTrackerView } from './components/AttendanceTrackerView';
import { AuthScreen } from './components/AuthScreen';
import { CodingPracticeView } from './components/CodingPracticeView';
import { DashboardShell } from './components/DashboardShell';
import { ExamPrepView } from './components/ExamPrepView';
import { MealTrackerView } from './components/MealTrackerView';
import { OverviewView } from './components/OverviewView';
import { SettingsView } from './components/SettingsView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { useWorkspace, WorkspaceProvider } from './context/WorkspaceContext';
import type { NavModule } from './types';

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
      {activeModule === 'overview' && <OverviewView onNavigate={setActiveModule} />}
      {activeModule === 'planner' && <StudyPlannerView />}
      {activeModule === 'exams' && <ExamPrepView />}
      {activeModule === 'attendance' && <AttendanceTrackerView />}
      {activeModule === 'meals' && <MealTrackerView />}
      {activeModule === 'coding' && <CodingPracticeView />}
      {activeModule === 'analytics' && <AnalyticsView />}
      {activeModule === 'settings' && <SettingsView />}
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
