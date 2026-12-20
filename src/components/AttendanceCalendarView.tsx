import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Calendar as CalendarIcon,
  X,
  FileText,
  Briefcase,
  HelpCircle,
} from 'lucide-react';
import { AttendanceRecord } from '../types/attendance';
import {
  formatDateShortSpanish,
  formatDateSpanish,
  formatDurationHoursMinutes,
  formatTime12,
  getTodayDateString,
  padZero,
} from '../utils/timeUtils';

interface AttendanceCalendarViewProps {
  records: AttendanceRecord[];
}

export const AttendanceCalendarView: React.FC<AttendanceCalendarViewProps> = ({ records }) => {
  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => getTodayDateString(today), [today]);

  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth()); // 0-indexed

  // Active selected day for tooltip / card summary (both hover & mobile tap support)
  const [activeDateStr, setActiveDateStr] = useState<string | null>(null);
  const [hoveredDateStr, setHoveredDateStr] = useState<string | null>(null);

  // Month navigation
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setActiveDateStr(todayStr);
  };

  // Month Name in Spanish
  const monthName = useMemo(() => {
    const d = new Date(currentYear, currentMonth, 1);
    const name = d.toLocaleDateString('es-ES', { month: 'long' });
    return name.charAt(0).toUpperCase() + name.slice(1);
  }, [currentYear, currentMonth]);

  // Calendar Grid Calculations
  // Monday as first day of week (0: Mon ... 6: Sun)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    const totalDays = lastDayOfMonth.getDate();

    // Sunday is 0 in JS, make Monday 0
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const days: Array<{
      dayNumber: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isWeekend: boolean;
      isToday: boolean;
      record?: AttendanceRecord;
    }> = [];

    // Leading empty days from previous month
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const prevM = currentMonth === 0 ? 12 : currentMonth;
      const prevY = currentMonth === 0 ? currentYear - 1 : currentYear;
      const dStr = `${prevY}-${padZero(prevM)}-${padZero(dayNum)}`;
      days.push({
        dayNumber: dayNum,
        dateStr: dStr,
        isCurrentMonth: false,
        isWeekend: false,
        isToday: dStr === todayStr,
      });
    }

    // Days of current month
    for (let d = 1; d <= totalDays; d++) {
      const dStr = `${currentYear}-${padZero(currentMonth + 1)}-${padZero(d)}`;
      const dayObj = new Date(currentYear, currentMonth, d);
      const dayOfWeek = dayObj.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const record = records.find((r) => r.date === dStr);

      days.push({
        dayNumber: d,
        dateStr: dStr,
        isCurrentMonth: true,
        isWeekend,
        isToday: dStr === todayStr,
        record,
      });
    }

    // Trailing days to fill 35 or 42 grid cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextM = currentMonth === 11 ? 1 : currentMonth + 2;
      const nextY = currentMonth === 11 ? currentYear + 1 : currentYear;
      const dStr = `${nextY}-${padZero(nextM)}-${padZero(i)}`;
      days.push({
        dayNumber: i,
        dateStr: dStr,
        isCurrentMonth: false,
        isWeekend: false,
        isToday: dStr === todayStr,
      });
    }

    return days;
  }, [currentYear, currentMonth, records, todayStr]);

  // Selected or hovered record for summary box
  const targetDateStr = hoveredDateStr || activeDateStr;
  const activeRecord = useMemo(() => {
    if (!targetDateStr) return null;
    return records.find((r) => r.date === targetDateStr) || null;
  }, [targetDateStr, records]);

  const activeDateParsed = useMemo(() => {
    if (!targetDateStr) return null;
    const [y, m, d] = targetDateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [targetDateStr]);

  const weekHeaders = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <div className="w-full space-y-4">
      {/* Calendar Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white capitalize">
            {monthName} {currentYear}
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
          >
            Hoy
          </button>
          <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
            <button
              onClick={prevMonth}
              className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Mes anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Mes siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Color Legend (Clear indicators for Verde / Amarillo) */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200/70 dark:border-slate-800 text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">Leyenda:</span>

        <div className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
          <span className="w-3 h-3 rounded-md bg-emerald-500" />
          <span>Día Cumplido (Horario completo)</span>
        </div>

        <div className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
          <span className="w-3 h-3 rounded-md bg-amber-500" />
          <span>Día Justificado (Salida antes)</span>
        </div>

        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <span className="w-3 h-3 rounded-md border-2 border-emerald-500 bg-white dark:bg-slate-900" />
          <span>Día de Hoy</span>
        </div>

        <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
          <span className="w-3 h-3 rounded-md bg-slate-200 dark:bg-slate-800" />
          <span>Fin de Semana</span>
        </div>
      </div>

      {/* Main Calendar Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {/* Day of Week Headers */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-center text-xs font-bold text-slate-600 dark:text-slate-300 py-2.5">
          {weekHeaders.map((dayName, idx) => (
            <div key={dayName} className={idx >= 5 ? 'text-slate-400 dark:text-slate-500' : ''}>
              {dayName}
            </div>
          ))}
        </div>

        {/* Days cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80 border-b border-slate-100 dark:border-slate-800">
          {calendarDays.map((day, idx) => {
            const hasRecord = Boolean(day.record);
            const isCumplido = day.record?.status === 'cumplido';
            const isJustificado = day.record?.status === 'justificado';
            const isEnCurso = day.record?.status === 'en_curso';

            const isSelected = activeDateStr === day.dateStr;
            const isHovered = hoveredDateStr === day.dateStr;

            return (
              <div
                key={`${day.dateStr}-${idx}`}
                onMouseEnter={() => {
                  if (day.isCurrentMonth && hasRecord) {
                    setHoveredDateStr(day.dateStr);
                  }
                }}
                onMouseLeave={() => setHoveredDateStr(null)}
                onClick={() => {
                  if (day.isCurrentMonth) {
                    setActiveDateStr(day.dateStr === activeDateStr ? null : day.dateStr);
                  }
                }}
                className={`relative min-h-[72px] sm:min-h-[96px] p-1.5 sm:p-2.5 transition-all cursor-pointer flex flex-col justify-between select-none ${
                  !day.isCurrentMonth
                    ? 'bg-slate-50/40 dark:bg-slate-900/30 opacity-40 cursor-default'
                    : day.isWeekend
                    ? 'bg-slate-50/50 dark:bg-slate-800/20'
                    : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                } ${
                  isCumplido
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50/70'
                    : isJustificado
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 hover:bg-amber-50/70'
                    : ''
                } ${
                  day.isToday
                    ? 'ring-2 ring-inset ring-emerald-500 font-bold'
                    : ''
                } ${
                  isSelected || isHovered
                    ? 'ring-2 ring-slate-800 dark:ring-white z-10'
                    : ''
                }`}
              >
                {/* Day Number and status pill */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs sm:text-sm font-semibold rounded-full w-6 h-6 flex items-center justify-center ${
                      day.isToday
                        ? 'bg-emerald-600 text-white font-bold'
                        : !day.isCurrentMonth
                        ? 'text-slate-400'
                        : day.isWeekend
                        ? 'text-slate-400 dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {day.dayNumber}
                  </span>

                  {/* Marker Dot for quick scanning */}
                  {isCumplido && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs"
                      title="Turno Cumplido"
                    />
                  )}
                  {isJustificado && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-xs"
                      title="Salida Justificada"
                    />
                  )}
                  {isEnCurso && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"
                      title="En curso"
                    />
                  )}
                </div>

                {/* Event info inside cell for desktop */}
                <div className="mt-1">
                  {hasRecord && (
                    <div className="hidden sm:block space-y-0.5">
                      {isCumplido && (
                        <div className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/80 px-1.5 py-0.5 rounded truncate flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-600" />
                          <span>Cumplido</span>
                        </div>
                      )}
                      {isJustificado && (
                        <div className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-950/80 px-1.5 py-0.5 rounded truncate flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 shrink-0 text-amber-600" />
                          <span>Salida Antes</span>
                        </div>
                      )}
                      {isEnCurso && (
                        <div className="text-[10px] font-semibold text-blue-800 dark:text-blue-300 bg-blue-100/70 dark:bg-blue-950/80 px-1.5 py-0.5 rounded truncate">
                          En curso...
                        </div>
                      )}

                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate pl-0.5">
                        {day.record?.checkInTime} - {day.record?.checkOutTime || '...'}
                      </div>
                    </div>
                  )}

                  {/* Mobile mini indicator */}
                  {hasRecord && (
                    <div className="sm:hidden text-center mt-1">
                      <span
                        className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                          isCumplido
                            ? 'text-emerald-700 bg-emerald-100/80 dark:bg-emerald-950/80'
                            : isJustificado
                            ? 'text-amber-700 bg-amber-100/80 dark:bg-amber-950/80'
                            : 'text-blue-700 bg-blue-100/80 dark:bg-blue-950/80'
                        }`}
                      >
                        {isCumplido ? 'OK' : isJustificado ? 'JUST' : 'ACT'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* "Cuadrito de resumen de la asistencia de ese día" (Tooltip / Floating Card / Popover) */}
      {targetDateStr && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 shadow-md animate-fade-in transition-all">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  activeRecord?.status === 'cumplido'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : activeRecord?.status === 'justificado'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {activeRecord?.status === 'cumplido' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : activeRecord?.status === 'justificado' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CalendarIcon className="w-4 h-4" />
                )}
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                  Resumen de Asistencia ·{' '}
                  {activeDateParsed ? formatDateSpanish(activeDateParsed) : targetDateStr}
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeRecord
                    ? `Grupo: ${activeRecord.shiftName} (${activeRecord.shiftHours} Horas)`
                    : 'Sin registro laboral para esta fecha'}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveDateStr(null);
                setHoveredDateStr(null);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Cerrar resumen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {activeRecord ? (
            <div className="pt-3 space-y-3">
              {/* Status and timing grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-slate-400 block text-[10px]">Estado</span>
                  <span
                    className={`font-bold ${
                      activeRecord.status === 'cumplido'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : activeRecord.status === 'justificado'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {activeRecord.status === 'cumplido'
                      ? 'Jornada Cumplida'
                      : activeRecord.status === 'justificado'
                      ? 'Salida Justificada'
                      : 'En curso'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-slate-400 block text-[10px]">Hora Entrada</span>
                  <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                    {formatTime12(activeRecord.checkInTime)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-slate-400 block text-[10px]">Hora Salida</span>
                  <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                    {activeRecord.checkOutTime ? formatTime12(activeRecord.checkOutTime) : 'En curso'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-slate-400 block text-[10px]">Tiempo Laborado</span>
                  <span className="font-bold font-mono text-slate-900 dark:text-white">
                    {activeRecord.workedMinutes > 0
                      ? formatDurationHoursMinutes(activeRecord.workedMinutes)
                      : '0m'}
                  </span>
                </div>
              </div>

              {/* Justification details if yellow / justified */}
              {activeRecord.justification && (
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Motivo Justificado: {activeRecord.justification.reasonCategory}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 pl-5">
                    "{activeRecord.justification.comment}"
                  </p>
                  {activeRecord.notes && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5 pt-1 border-t border-amber-200/40 dark:border-amber-900/40">
                      <strong>Validación:</strong> {activeRecord.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="pt-3 text-xs text-slate-500 dark:text-slate-400">
              No se registraron marcas de entrada ni salida en este día (puede ser fin de semana o día no laborable).
            </div>
          )}
        </div>
      )}
    </div>
  );
};
