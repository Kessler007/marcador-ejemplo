import React from 'react';
import { Clock, Hourglass, CheckCircle2, ChevronRight, Briefcase } from 'lucide-react';
import { useAttendance } from '../context/AttendanceContext';
import { formatDurationHoursMinutes, formatTime12 } from '../utils/timeUtils';

interface ShiftProgressWidgetProps {
  onOpenShiftModal: () => void;
}

export const ShiftProgressWidget: React.FC<ShiftProgressWidgetProps> = ({ onOpenShiftModal }) => {
  const { currentShift, todayRecord, progress } = useAttendance();

  const isCheckedIn = Boolean(todayRecord && todayRecord.status === 'en_curso');
  const isCompleted = Boolean(todayRecord && todayRecord.checkOutTime && todayRecord.status !== 'en_curso');

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm transition-all space-y-4">
      {/* Top Header: Shift Duration & Group info */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Progreso del Horario
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                Turno de {currentShift.workHours} Horas
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentShift.groupName} · {currentShift.name}
            </p>
          </div>
        </div>

        {/* Change Shift / Group trigger */}
        <button
          onClick={onOpenShiftModal}
          className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors py-1 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <span>Cambiar turno de trabajo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress Bar & Percentage */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-medium">
            {!todayRecord ? (
              <span className="text-slate-500 dark:text-slate-400">
                Pendiente de iniciar jornada
              </span>
            ) : isCheckedIn ? (
              progress.isCompleted ? (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> ¡Jornada cumplida! Puedes marcar tu salida
                </span>
              ) : (
                <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1">
                  <Hourglass className="w-4 h-4 text-emerald-600 animate-spin-slow" />
                  <span>
                    Faltan{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {formatDurationHoursMinutes(progress.remainingMinutes)}
                    </strong>{' '}
                    para terminar tu horario
                  </span>
                </span>
              )
            ) : (
              <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Jornada finalizada: {formatDurationHoursMinutes(todayRecord.workedMinutes)} trabajadas
              </span>
            )}
          </div>
          <span className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {progress.percent}%
          </span>
        </div>

        {/* The visual progress bar */}
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              progress.isCompleted
                ? 'bg-emerald-500'
                : progress.percent > 70
                ? 'bg-emerald-500'
                : progress.percent > 30
                ? 'bg-emerald-600'
                : 'bg-emerald-600/90'
            }`}
            style={{ width: `${Math.max(todayRecord ? 3 : 0, progress.percent)}%` }}
          />
        </div>
      </div>

      {/* Breakdown Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Tiempo en turno</span>
          <span className="font-semibold text-slate-900 dark:text-white text-sm font-mono tabular-nums">
            {isCheckedIn
              ? formatDurationHoursMinutes(progress.elapsedMinutes)
              : isCompleted
              ? formatDurationHoursMinutes(todayRecord?.workedMinutes || 0)
              : '0h 0m'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Tiempo restante</span>
          <span className="font-semibold text-slate-900 dark:text-white text-sm font-mono tabular-nums">
            {isCheckedIn
              ? progress.isCompleted
                ? '0m (Cumplido)'
                : formatDurationHoursMinutes(progress.remainingMinutes)
              : isCompleted
              ? '0m'
              : `${currentShift.workHours}h 0m`}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Hora fin estimada</span>
          <span className="font-semibold text-slate-900 dark:text-white text-sm font-mono tabular-nums">
            {isCheckedIn
              ? formatTime12(progress.expectedEndTime)
              : formatTime12(currentShift.defaultEndTime)}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Almuerzo / Pausa</span>
          <span className="font-semibold text-slate-900 dark:text-white text-sm font-mono tabular-nums">
            {currentShift.lunchBreakMinutes > 0
              ? `${currentShift.lunchBreakMinutes} min`
              : 'Sin pausa'}
          </span>
        </div>
      </div>
    </div>
  );
};
