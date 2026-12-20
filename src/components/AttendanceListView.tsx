import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  FileText,
  Calendar,
  Trash2,
} from 'lucide-react';
import { AttendanceRecord } from '../types/attendance';
import {
  formatDateShortSpanish,
  formatDurationHoursMinutes,
  formatTime12,
} from '../utils/timeUtils';
import { useAttendance } from '../context/AttendanceContext';

interface AttendanceListViewProps {
  records: AttendanceRecord[];
}

export const AttendanceListView: React.FC<AttendanceListViewProps> = ({ records }) => {
  const { deleteRecord } = useAttendance();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (records.length === 0) {
    return (
      <div className="w-full py-12 px-4 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        <Calendar className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          No hay registros en este filtro
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
          Marca tu entrada o selecciona "Todos" para visualizar el historial completo de asistencias.
        </p>
      </div>
    );
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="w-full space-y-3">
      {/* Desktop & Tablet Table */}
      <div className="hidden md:block overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <th className="py-3.5 px-5">Fecha</th>
              <th className="py-3.5 px-4">Turno Asignado</th>
              <th className="py-3.5 px-4">Hora Entrada</th>
              <th className="py-3.5 px-4">Hora Salida</th>
              <th className="py-3.5 px-4">Tiempo Laborado</th>
              <th className="py-3.5 px-4">Estado</th>
              <th className="py-3.5 px-5 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
            {records.map((rec) => {
              const isExpanded = expandedId === rec.id;
              const isCumplido = rec.status === 'cumplido';
              const isJustificado = rec.status === 'justificado';
              const isEnCurso = rec.status === 'en_curso';

              return (
                <React.Fragment key={rec.id}>
                  <tr className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    {/* Fecha */}
                    <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {formatDateShortSpanish(rec.date)}
                    </td>

                    {/* Turno */}
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span>{rec.shiftName || 'Turno Regular'}</span>
                      <span className="text-slate-400 dark:text-slate-500 text-xs ml-1">
                        ({rec.shiftHours}h)
                      </span>
                    </td>

                    {/* Entrada */}
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatTime12(rec.checkInTime)}
                    </td>

                    {/* Salida */}
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {rec.checkOutTime ? formatTime12(rec.checkOutTime) : '--:--'}
                    </td>

                    {/* Horas laboradas */}
                    <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {rec.workedMinutes > 0
                        ? formatDurationHoursMinutes(rec.workedMinutes)
                        : isEnCurso
                        ? 'En curso...'
                        : '0m'}
                    </td>

                    {/* Estado */}
                    <td className="py-3.5 px-4">
                      {isCumplido && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Cumplido
                        </span>
                      )}
                      {isJustificado && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Salida Justificada
                        </span>
                      )}
                      {isEnCurso && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60">
                          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                          En Curso
                        </span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {rec.justification && (
                          <button
                            onClick={() => toggleExpand(rec.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors"
                            title="Ver justificación"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{isExpanded ? 'Ocultar' : 'Ver Motivo'}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => deleteRecord(rec.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Eliminar registro"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expandable Justification Detail Row */}
                  {isExpanded && rec.justification && (
                    <tr className="bg-amber-50/40 dark:bg-amber-950/20">
                      <td colSpan={7} className="px-6 py-3.5">
                        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-amber-800/50 text-xs space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                              Motivo: {rec.justification.reasonCategory}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500">
                              Registrado a las {rec.checkOutTime}
                            </span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 pl-5">
                            "{rec.justification.comment}"
                          </p>
                          {rec.notes && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5 border-t border-slate-100 dark:border-slate-800 pt-1 mt-1">
                              <strong>Nota de validación:</strong> {rec.notes}
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout (Ultra-responsive for phones) */}
      <div className="md:hidden space-y-2.5">
        {records.map((rec) => {
          const isExpanded = expandedId === rec.id;
          const isCumplido = rec.status === 'cumplido';
          const isJustificado = rec.status === 'justificado';
          const isEnCurso = rec.status === 'en_curso';

          return (
            <div
              key={rec.id}
              className={`p-4 rounded-xl bg-white dark:bg-slate-900 border transition-all ${
                isCumplido
                  ? 'border-slate-200 dark:border-slate-800'
                  : isJustificado
                  ? 'border-amber-200 dark:border-amber-900/60'
                  : 'border-blue-200 dark:border-blue-900/60'
              }`}
            >
              {/* Card Header: Date & Status Badge */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatDateShortSpanish(rec.date)}
                </span>
                <div>
                  {isCumplido && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/50">
                      <CheckCircle2 className="w-3 h-3" /> Cumplido
                    </span>
                  )}
                  {isJustificado && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/50">
                      <AlertTriangle className="w-3 h-3" /> Justificado
                    </span>
                  )}
                  {isEnCurso && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" /> En
                      Curso
                    </span>
                  )}
                </div>
              </div>

              {/* Timestamps & Hours */}
              <div className="grid grid-cols-3 gap-2 py-2.5 text-xs">
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px]">
                    Entrada
                  </span>
                  <span className="font-semibold font-mono text-slate-800 dark:text-slate-200">
                    {formatTime12(rec.checkInTime)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px]">
                    Salida
                  </span>
                  <span className="font-semibold font-mono text-slate-800 dark:text-slate-200">
                    {rec.checkOutTime ? formatTime12(rec.checkOutTime) : '--:--'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px]">
                    Laborado
                  </span>
                  <span className="font-bold font-mono text-slate-900 dark:text-white">
                    {rec.workedMinutes > 0
                      ? formatDurationHoursMinutes(rec.workedMinutes)
                      : isEnCurso
                      ? 'En curso'
                      : '0m'}
                  </span>
                </div>
              </div>

              {/* Justification toggle or notes */}
              {rec.justification && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => toggleExpand(rec.id)}
                    className="w-full text-left flex items-center justify-between text-xs text-amber-700 dark:text-amber-400 font-medium py-1"
                  >
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      Motivo: {rec.justification.reasonCategory}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="p-2.5 mt-1 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                      <p>"{rec.justification.comment}"</p>
                      {rec.notes && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {rec.notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
