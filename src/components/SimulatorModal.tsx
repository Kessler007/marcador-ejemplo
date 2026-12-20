import React from 'react';
import { X, Sparkles, CheckCircle2, AlertTriangle, RotateCcw, Clock } from 'lucide-react';
import { useAttendance } from '../context/AttendanceContext';

interface SimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEarlyExitModal: () => void;
}

export const SimulatorModal: React.FC<SimulatorModalProps> = ({
  isOpen,
  onClose,
  onOpenEarlyExitModal,
}) => {
  const { clockIn, clockOut, resetDemoData, simulateQuickEntry, currentShift } = useAttendance();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Simulador de Pruebas Rápidas
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Prueba los estados y modales sin esperar horas reales
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body actions */}
        <div className="p-5 space-y-3 text-xs">
          {/* Action 1: Clock In as of 08:00 */}
          <button
            onClick={() => {
              clockIn('08:00');
              onClose();
            }}
            className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 transition-all flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">
                1. Marcar Entrada a las 08:00 AM
              </span>
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                Inicia la jornada hoy y activa la barra de progreso
              </span>
            </div>
            <Clock className="w-4 h-4 text-emerald-600" />
          </button>

          {/* Action 2: Trigger early exit modal */}
          <button
            onClick={() => {
              clockIn('08:00');
              onClose();
              setTimeout(() => {
                onOpenEarlyExitModal();
              }, 200);
            }}
            className="w-full text-left p-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-all flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-amber-900 dark:text-amber-200 block">
                2. Probar Modal de Salida Anticipada
              </span>
              <span className="text-amber-700 dark:text-amber-300 text-[11px]">
                Simula salida antes del fin del turno y abre el modal con motivos justificados
              </span>
            </div>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </button>

          {/* Action 3: Complete full day fulfilled (green) */}
          <button
            onClick={() => {
              simulateQuickEntry('08:00', '17:05', 'cumplido');
              onClose();
            }}
            className="w-full text-left p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-emerald-900 dark:text-emerald-200 block">
                3. Completar Turno Completo (Verde - Cumplido)
              </span>
              <span className="text-emerald-700 dark:text-emerald-300 text-[11px]">
                Registra jornada cumplida (08:00 a 17:05) de {currentShift.workHours}h
              </span>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </button>

          {/* Action 4: Register justified early departure today (yellow) */}
          <button
            onClick={() => {
              simulateQuickEntry('08:00', '14:30', 'justificado');
              onClose();
            }}
            className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-500 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition-all flex items-center justify-between"
          >
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">
                4. Registrar Salida Anticipada Hoy (Amarillo - Justificado)
              </span>
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                Guarda hoy como día amarillo con motivo médico para verlo en el calendario
              </span>
            </div>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </button>

          {/* Action 5: Reset all data to initial sample */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                resetDemoData();
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer Historial a Datos de Demostración</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
