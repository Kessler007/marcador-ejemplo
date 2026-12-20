import React from 'react';
import { Clock, Users, Sun, Moon, Sparkles } from 'lucide-react';
import { useAttendance } from '../context/AttendanceContext';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onOpenShiftModal: () => void;
  onOpenSimulator: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  onOpenShiftModal,
  onOpenSimulator,
}) => {
  const { currentShift } = useAttendance();

  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white flex items-center justify-center shadow-sm">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight tracking-tight whitespace-nowrap">
              Control de Asistencia
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block whitespace-nowrap">
              Registro Inteligente de Entradas y Salidas
            </p>
          </div>
        </div>

        {/* Action Zone: Shift button & quick tools */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Shift group button */}
          <button
            onClick={onOpenShiftModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200/60 dark:border-slate-700/60"
            title="Cambiar grupo o turno de trabajo"
          >
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="hidden md:inline text-slate-500 dark:text-slate-400">Grupo:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 max-w-[130px] sm:max-w-none truncate">
              {currentShift.name} ({currentShift.workHours}h)
            </span>
          </button>

          {/* Quick simulator trigger for rapid testing */}
          <button
            onClick={onOpenSimulator}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 transition-colors border border-emerald-200/60 dark:border-emerald-800/60"
            title="Simulador de prueba rápida"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="hidden sm:inline">Simulador</span>
          </button>

          {/* Dark mode switch */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
            aria-label="Alternar tema claro y oscuro"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
