import React from 'react';
import { List, Calendar as CalendarIcon, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';
import { AttendanceRecord } from '../types/attendance';

export type ViewMode = 'list' | 'calendar';
export type FilterStatus = 'all' | 'cumplido' | 'justificado';

interface AttendanceViewToggleProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  filterStatus: FilterStatus;
  setFilterStatus: (filter: FilterStatus) => void;
  records: AttendanceRecord[];
}

export const AttendanceViewToggle: React.FC<AttendanceViewToggleProps> = ({
  viewMode,
  setViewMode,
  filterStatus,
  setFilterStatus,
  records,
}) => {
  const cumplidosCount = records.filter((r) => r.status === 'cumplido').length;
  const justificadosCount = records.filter((r) => r.status === 'justificado').length;

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
      {/* Left: Section Title & Quick Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mr-1 sm:mr-3">
          Historial de Registros
        </h3>

        {/* Filter buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              filterStatus === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Todos ({records.length})
          </button>
          <button
            onClick={() => setFilterStatus('cumplido')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
              filterStatus === 'cumplido'
                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Cumplidos ({cumplidosCount})</span>
          </button>
          <button
            onClick={() => setFilterStatus('justificado')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
              filterStatus === 'justificado'
                ? 'bg-white dark:bg-slate-700 text-amber-700 dark:text-amber-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Justificados ({justificadosCount})</span>
          </button>
        </div>
      </div>

      {/* Right: The View Switcher (Lista vs Calendario) */}
      <div className="flex items-center self-end sm:self-auto gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
        <button
          onClick={() => setViewMode('list')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'list'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
          aria-label="Vista de Lista"
        >
          <List className="w-4 h-4" />
          <span>Vista Lista</span>
        </button>

        <button
          onClick={() => setViewMode('calendar')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'calendar'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
          aria-label="Vista Calendario"
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Vista Calendario</span>
        </button>
      </div>
    </div>
  );
};
