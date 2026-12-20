import React, { useState } from 'react';
import { LogIn, LogOut, CheckCircle2, CalendarDays } from 'lucide-react';
import { useAttendance } from '../context/AttendanceContext';
import { formatDateSpanish, formatTime12, formatTimeShort } from '../utils/timeUtils';

interface LiveClockWidgetProps {
  onOpenEarlyExitModal: () => void;
}

export const LiveClockWidget: React.FC<LiveClockWidgetProps> = ({ onOpenEarlyExitModal }) => {
  const {
    worker,
    currentTime,
    todayRecord,
    currentShift,
    clockIn,
    clockOut,
    isEarlyDepartureNow,
  } = useAttendance();

  const workerInitials = worker.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

  const [use12Hour, setUse12Hour] = useState(false);
  const [justClocked, setJustClocked] = useState<string | null>(null);

  // Time display
  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();

  const formattedHours = (use12Hour ? (hours % 12 || 12) : hours).toString().padStart(2, '0');
  const formattedMinutes = minutes.toString().padStart(2, '0');
  const formattedSeconds = seconds.toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';

  const dateFormatted = formatDateSpanish(currentTime);

  const isCheckedIn = Boolean(todayRecord && todayRecord.status === 'en_curso');
  const isCompletedToday = Boolean(todayRecord && todayRecord.checkOutTime && todayRecord.status !== 'en_curso');

  const handleActionClick = () => {
    if (!todayRecord || (!isCheckedIn && !isCompletedToday)) {
      // Clock In
      clockIn();
      setJustClocked('¡Entrada registrada con éxito!');
      setTimeout(() => setJustClocked(null), 3000);
    } else if (isCheckedIn) {
      // Clock Out: check if early
      const earlyCheck = isEarlyDepartureNow();
      if (earlyCheck.isEarly) {
        onOpenEarlyExitModal();
      } else {
        clockOut();
        setJustClocked('¡Salida registrada con éxito!');
        setTimeout(() => setJustClocked(null), 3000);
      }
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm transition-all">
      {/* Worker Identity & Assigned Group (above the clock) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-emerald-500/20 text-white dark:text-emerald-300 font-bold text-sm flex items-center justify-center shrink-0">
            {workerInitials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {worker.fullName}
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {worker.employeeCode}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
              <span>
                <span className="text-slate-500 dark:text-slate-400">Grupo:</span>{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {currentShift.groupName}
                </span>
              </span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {currentShift.name} ({currentShift.workHours}h)
              </span>
            </p>
          </div>
        </div>

        {/* Assigned Schedule Range */}
        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500 dark:text-slate-400 sm:text-right shrink-0">
          <div>
            <span className="block text-[11px] text-slate-400 dark:text-slate-500">
              Horario asignado
            </span>
            <span className="font-semibold font-mono tabular-nums text-slate-700 dark:text-slate-200">
              {formatTime12(currentShift.defaultStartTime)} – {formatTime12(currentShift.defaultEndTime)}
            </span>
          </div>
        </div>
      </div>

      {/* Live date and format toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3.5">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
          <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">{dateFormatted}</span>
        </div>
        <button
          onClick={() => setUse12Hour(!use12Hour)}
          className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Cambiar formato 12h / 24h"
        >
          Formato: <span className="font-semibold text-slate-800 dark:text-slate-200">{use12Hour ? '12 Horas' : '24 Horas'}</span>
        </button>
      </div>

      {/* Main Clock & Action Section */}
      <div className="pt-5 pb-2 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        {/* Clock & Status */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-mono text-slate-900 dark:text-white tabular-nums">
              {formattedHours}:{formattedMinutes}
              <span className="text-2xl sm:text-3xl text-emerald-600 dark:text-emerald-400 font-mono ml-1 font-semibold">
                :{formattedSeconds}
              </span>
            </span>
            {use12Hour && (
              <span className="text-sm sm:text-base font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                {ampm}
              </span>
            )}
          </div>

          {/* Current Status Badge */}
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            {!todayRecord ? (
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                <span>Sin registro de entrada hoy</span>
              </div>
            ) : isCheckedIn ? (
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>En turno laboral activo</span>
                <span className="text-slate-400 dark:text-slate-500">·</span>
                <span className="text-slate-600 dark:text-slate-300">
                  Entrada: {formatTime12(todayRecord.checkInTime)}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Jornada finalizada hoy</span>
                <span className="text-slate-400 dark:text-slate-500">·</span>
                <span>
                  {todayRecord.checkInTime} → {todayRecord.checkOutTime || '--:--'}
                </span>
                {todayRecord.status === 'justificado' && (
                  <span className="text-amber-600 dark:text-amber-400 text-xs font-semibold">
                    (Salida Justificada)
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2.5">
          {!todayRecord ? (
            <button
              onClick={handleActionClick}
              className="w-full sm:w-auto min-w-[200px] h-13 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-base shadow-sm hover:shadow transition-all flex items-center justify-center gap-2.5 cursor-pointer touch-manipulation active:scale-[0.99]"
            >
              <LogIn className="w-5 h-5 shrink-0" />
              <span>Marcar Entrada</span>
            </button>
          ) : isCheckedIn ? (
            <button
              onClick={handleActionClick}
              className="w-full sm:w-auto min-w-[200px] h-13 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-semibold text-base shadow-sm hover:shadow transition-all flex items-center justify-center gap-2.5 cursor-pointer touch-manipulation active:scale-[0.99]"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Marcar Salida</span>
            </button>
          ) : (
            <button
              disabled
              className="w-full sm:w-auto min-w-[200px] h-12 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium text-sm flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Salida Registrada</span>
            </button>
          )}

          {/* Feedback message */}
          {justClocked && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-fade-in text-center md:text-right">
              {justClocked}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
