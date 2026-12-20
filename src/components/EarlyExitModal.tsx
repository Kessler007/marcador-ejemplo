import React, { useState } from 'react';
import { AlertTriangle, Clock, X, Check, ShieldAlert } from 'lucide-react';
import { JUSTIFICATION_REASONS } from '../types/attendance';
import { useAttendance } from '../context/AttendanceContext';
import { formatDurationHoursMinutes, formatTime12, formatTimeShort } from '../utils/timeUtils';

interface EarlyExitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSuccess?: () => void;
}

export const EarlyExitModal: React.FC<EarlyExitModalProps> = ({
  isOpen,
  onClose,
  onConfirmSuccess,
}) => {
  const { currentTime, currentShift, todayRecord, isEarlyDepartureNow, clockOut } =
    useAttendance();

  const [selectedReasonId, setSelectedReasonId] = useState<string>(JUSTIFICATION_REASONS[0].id);
  const [customComment, setCustomComment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const checkOutTimeStr = formatTimeShort(currentTime);
  const earlyCheck = isEarlyDepartureNow(checkOutTimeStr);

  const handleConfirm = () => {
    const selectedObj = JUSTIFICATION_REASONS.find((r) => r.id === selectedReasonId);
    if (!selectedObj) {
      setErrorMsg('Por favor selecciona un motivo de salida anticipada.');
      return;
    }

    const justification = {
      reasonCategory: selectedObj.label,
      comment: customComment.trim() || selectedObj.description,
      submittedAt: `${checkOutTimeStr} - ${currentShift.name}`,
    };

    clockOut(checkOutTimeStr, justification);
    if (onConfirmSuccess) onConfirmSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Mobile drag handle affordance */}
        <div className="sm:hidden w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto my-2" />

        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Registro de Salida Anticipada
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tu horario regular aún no ha finalizado
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">
          {/* Shift Difference Notice */}
          <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" />
                Faltan {formatDurationHoursMinutes(earlyCheck.minutesShort)} para tu horario
              </span>
              <span className="text-amber-700 dark:text-amber-300 font-mono font-medium">
                Turno de {currentShift.workHours}h
              </span>
            </div>
            <div className="text-xs text-amber-800/90 dark:text-amber-300/90 flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Hora actual: <strong>{formatTime12(checkOutTimeStr)}</strong>
              </span>
              <span>
                Hora fin prevista: <strong>{formatTime12(earlyCheck.expectedEndTime)}</strong>
              </span>
            </div>
            <p className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
              Para registrar la salida antes de cumplir tu jornada, indica el motivo justificado. Este día quedará registrado en tu calendario en color amarillo.
            </p>
          </div>

          {/* Reason selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              1. Selecciona el motivo de salida antes de tiempo:
            </label>
            <div className="grid grid-cols-1 gap-2">
              {JUSTIFICATION_REASONS.map((reason) => {
                const isSelected = selectedReasonId === reason.id;
                return (
                  <button
                    key={reason.id}
                    type="button"
                    onClick={() => {
                      setSelectedReasonId(reason.id);
                      setErrorMsg('');
                    }}
                    className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-start justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 dark:border-amber-500 text-slate-900 dark:text-white font-medium shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {reason.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-normal">
                        {reason.description}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail Comment */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              2. Detalle o Justificación adicional (Opcional):
            </label>
            <textarea
              rows={2}
              value={customComment}
              onChange={(e) => setCustomComment(e.target.value)}
              placeholder="Ej: Autorizado por supervisor Juan Pérez / Número de cita médica #1042..."
              className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {errorMsg}
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto h-11 px-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            Continuar en Turno (Cancelar)
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full sm:w-auto h-11 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Check className="w-4 h-4" />
            <span>Confirmar Salida Justificada</span>
          </button>
        </div>
      </div>
    </div>
  );
};
