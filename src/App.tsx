import React, { useState, useEffect } from 'react';
import { AttendanceProvider, useAttendance } from './context/AttendanceContext';
import { Header } from './components/Header';
import { LiveClockWidget } from './components/LiveClockWidget';
import { ShiftProgressWidget } from './components/ShiftProgressWidget';
import { AttendanceViewToggle, ViewMode, FilterStatus } from './components/AttendanceViewToggle';
import { AttendanceListView } from './components/AttendanceListView';
import { AttendanceCalendarView } from './components/AttendanceCalendarView';
import { EarlyExitModal } from './components/EarlyExitModal';
import { ShiftSelectorModal } from './components/ShiftSelectorModal';
import { SimulatorModal } from './components/SimulatorModal';

const AttendanceAppContent: React.FC = () => {
  const { records } = useAttendance();

  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      );
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Views state
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  // Modals state
  const [isEarlyExitModalOpen, setIsEarlyExitModalOpen] = useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // Filtered records for list view
  const filteredRecords = records.filter((rec) => {
    if (filterStatus === 'cumplido') return rec.status === 'cumplido';
    if (filterStatus === 'justificado') return rec.status === 'justificado';
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Header */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenShiftModal={() => setIsShiftModalOpen(true)}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Top Control Block: Clock & Main Action */}
        <LiveClockWidget onOpenEarlyExitModal={() => setIsEarlyExitModalOpen(true)} />

        {/* Progress block: Cuánto falta para terminar el horario y duración del turno */}
        <ShiftProgressWidget onOpenShiftModal={() => setIsShiftModalOpen(true)} />

        {/* Section: Historial con toggle Lista / Calendario en el extremo */}
        <section className="space-y-4 pt-2">
          <AttendanceViewToggle
            viewMode={viewMode}
            setViewMode={setViewMode}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            records={records}
          />

          {viewMode === 'list' ? (
            <AttendanceListView records={filteredRecords} />
          ) : (
            <AttendanceCalendarView records={records} />
          )}
        </section>
      </main>

      {/* Clean quiet footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800/80 py-4 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Sistema de Control de Asistencia y Jornada Laboral</span>
          <div className="flex items-center gap-3">
            <span>Sincronizado</span>
            <span aria-hidden="true">·</span>
            <span>Seguridad y Privacidad</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <EarlyExitModal
        isOpen={isEarlyExitModalOpen}
        onClose={() => setIsEarlyExitModalOpen(false)}
      />

      <ShiftSelectorModal
        isOpen={isShiftModalOpen}
        onClose={() => setIsShiftModalOpen(false)}
      />

      <SimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onOpenEarlyExitModal={() => setIsEarlyExitModalOpen(true)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AttendanceProvider>
      <AttendanceAppContent />
    </AttendanceProvider>
  );
}
