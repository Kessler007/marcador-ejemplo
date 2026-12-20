import React, { useState } from 'react';
import { X, Check, Clock, Briefcase, PlusCircle } from 'lucide-react';
import { ShiftConfig } from '../types/attendance';
import { useAttendance } from '../context/AttendanceContext';
import { formatTime12 } from '../utils/timeUtils';

interface ShiftSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShiftSelectorModal: React.FC<ShiftSelectorModalProps> = ({ isOpen, onClose }) => {
  const { currentShift, availableShifts, setShiftById, updateShiftConfig } = useAttendance();

  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customHours, setCustomHours] = useState(8);
  const [customGroup, setCustomGroup] = useState('Mi Grupo Personalizado');
  const [customName, setCustomName] = useState('Turno Flexible');
  const [customStart, setCustomStart] = useState('09:00');
  const [customEnd, setCustomEnd] = useState('18:00');
  const [customLunch, setCustomLunch] = useState(60);

  if (!isOpen) return null;

  const handleSelectShift = (id: string) => {
    setShiftById(id);
    onClose();
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const newShift: ShiftConfig = {
      id: `custom_${Date.now()}`,
      name: customName.trim() || 'Turno Personalizado',
      groupName: customGroup.trim() || 'Grupo Especial',
      workHours: Number(customHours) || 8,
      defaultStartTime: customStart,
      defaultEndTime: customEnd,
      lunchBreakMinutes: Number(customLunch) || 0,
      description: `Jornada personalizada de ${customHours} horas.`,
    };
    updateShiftConfig(newShift);
    setShiftById(newShift.id);
    setIsCustomMode(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Mobile handle */}
        <div className="sm:hidden w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto my-2" />

        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Grupos y Turnos de Trabajo
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cada grupo de trabajo tiene diferente duración y horario
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {!isCustomMode ? (
            <>
              <div className="space-y-2.5">
                {availableShifts.map((shift) => {
                  const isSelected = currentShift.id === shift.id;
                  return (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => handleSelectShift(shift.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-900 dark:text-white font-medium shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            {shift.name}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                            {shift.workHours} Horas
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {shift.groupName}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-2 pt-0.5">
                          <span>
                            Horario habitual: {formatTime12(shift.defaultStartTime)} a{' '}
                            {formatTime12(shift.defaultEndTime)}
                          </span>
                          {shift.lunchBreakMinutes > 0 && (
                            <>
                              <span>·</span>
                              <span>{shift.lunchBreakMinutes} min almuerzo</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomMode(true)}
                  className="w-full py-2.5 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Configurar nuevo turno u horario a medida</span>
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSaveCustom} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nombre del Turno:
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Ej: Turno Especial Vespertino"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Grupo o Área de Trabajo:
                </label>
                <input
                  type="text"
                  value={customGroup}
                  onChange={(e) => setCustomGroup(e.target.value)}
                  placeholder="Ej: Ventas / IT / Mantenimiento"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Duración efectiva (horas):
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={customHours}
                    onChange={(e) => setCustomHours(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Almuerzo (minutos):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    step="15"
                    value={customLunch}
                    onChange={(e) => setCustomLunch(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Hora Habitual Entrada:
                  </label>
                  <input
                    type="time"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Hora Habitual Salida:
                  </label>
                  <input
                    type="time"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomMode(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm"
                >
                  Guardar y Asignar Turno
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
