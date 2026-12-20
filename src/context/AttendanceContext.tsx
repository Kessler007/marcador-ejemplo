import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  AttendanceRecord,
  DEFAULT_WORKER,
  EarlyExitJustification,
  PRESET_SHIFTS,
  ShiftConfig,
  WorkerProfile,
} from '../types/attendance';
import {
  checkIfEarlyDeparture,
  computeShiftProgress,
  formatTimeShort,
  generateInitialRecords,
  getTodayDateString,
  timeStringToMinutes,
} from '../utils/timeUtils';

interface AttendanceContextType {
  worker: WorkerProfile;
  currentTime: Date;
  currentShift: ShiftConfig;
  availableShifts: ShiftConfig[];
  records: AttendanceRecord[];
  todayRecord: AttendanceRecord | null;
  progress: {
    percent: number;
    elapsedMinutes: number;
    remainingMinutes: number;
    isCompleted: boolean;
    isOvertime: boolean;
    expectedEndTime: string;
  };
  clockIn: (customTime?: string) => void;
  clockOut: (customTime?: string, justification?: EarlyExitJustification) => void;
  isEarlyDepartureNow: (timeStr?: string) => {
    isEarly: boolean;
    minutesShort: number;
    expectedEndTime: string;
  };
  setShiftById: (shiftId: string) => void;
  updateShiftConfig: (shift: ShiftConfig) => void;
  deleteRecord: (id: string) => void;
  resetDemoData: () => void;
  simulateQuickEntry: (checkIn: string, checkOut?: string, status?: 'cumplido' | 'justificado') => void;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

const STORAGE_KEY_RECORDS = 'asistencia_records_v1';
const STORAGE_KEY_SHIFT = 'asistencia_selected_shift_v1';

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Live current time running every second
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Available shifts
  const [availableShifts, setAvailableShifts] = useState<ShiftConfig[]>(PRESET_SHIFTS);

  // Selected shift
  const [currentShift, setCurrentShift] = useState<ShiftConfig>(() => {
    try {
      const savedShiftId = localStorage.getItem(STORAGE_KEY_SHIFT);
      if (savedShiftId) {
        const found = PRESET_SHIFTS.find((s) => s.id === savedShiftId);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    return PRESET_SHIFTS[0];
  });

  // Records
  const [records, setRecords] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECORDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    // Default initial mock history
    const initial = generateInitialRecords(new Date());
    return initial;
  });

  // Persist records
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    } catch (e) {
      console.error('Failed to save records in localStorage', e);
    }
  }, [records]);

  // Persist shift selection
  const setShiftById = (shiftId: string) => {
    const found = availableShifts.find((s) => s.id === shiftId);
    if (found) {
      setCurrentShift(found);
      try {
        localStorage.setItem(STORAGE_KEY_SHIFT, found.id);
      } catch {
        // ignore
      }
    }
  };

  const updateShiftConfig = (updated: ShiftConfig) => {
    setAvailableShifts((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    if (currentShift.id === updated.id) {
      setCurrentShift(updated);
    }
  };

  // Find today's record
  const todayStr = useMemo(() => getTodayDateString(currentTime), [currentTime]);

  const todayRecord = useMemo(() => {
    return records.find((r) => r.date === todayStr) || null;
  }, [records, todayStr]);

  // Compute shift progress for today
  const progress = useMemo(() => {
    if (!todayRecord) {
      return computeShiftProgress(null, currentShift, currentTime);
    }
    if (todayRecord.status !== 'en_curso' && todayRecord.checkOutTime) {
      // Already completed for today
      return {
        percent: 100,
        elapsedMinutes: todayRecord.workedMinutes,
        remainingMinutes: 0,
        isCompleted: true,
        isOvertime: false,
        expectedEndTime: todayRecord.checkOutTime,
      };
    }
    return computeShiftProgress(todayRecord.checkInTime, currentShift, currentTime);
  }, [todayRecord, currentShift, currentTime]);

  // Check early departure
  const isEarlyDepartureNow = (timeStr?: string) => {
    const checkOut = timeStr || formatTimeShort(currentTime);
    const checkIn = todayRecord ? todayRecord.checkInTime : currentShift.defaultStartTime;
    return checkIfEarlyDeparture(checkIn, checkOut, currentShift);
  };

  // Clock In
  const clockIn = (customTime?: string) => {
    const inTime = customTime || formatTimeShort(currentTime);
    const dateStr = getTodayDateString(currentTime);

    const existingIndex = records.findIndex((r) => r.date === dateStr);

    const newRecord: AttendanceRecord = {
      id: `rec-${dateStr}-${Date.now()}`,
      date: dateStr,
      checkInTime: inTime,
      status: 'en_curso',
      shiftId: currentShift.id,
      shiftName: currentShift.name,
      shiftHours: currentShift.workHours,
      workedMinutes: 0,
      expectedMinutes: currentShift.workHours * 60,
    };

    if (existingIndex >= 0) {
      setRecords((prev) => {
        const copy = [...prev];
        copy[existingIndex] = {
          ...copy[existingIndex],
          checkInTime: inTime,
          checkOutTime: undefined,
          status: 'en_curso',
          justification: undefined,
        };
        return copy;
      });
    } else {
      setRecords((prev) => [newRecord, ...prev]);
    }
  };

  // Clock Out
  const clockOut = (customTime?: string, justification?: EarlyExitJustification) => {
    const outTime = customTime || formatTimeShort(currentTime);
    const dateStr = getTodayDateString(currentTime);

    setRecords((prev) => {
      const existing = prev.find((r) => r.date === dateStr);
      const inTime = existing ? existing.checkInTime : currentShift.defaultStartTime;
      const inMin = timeStringToMinutes(inTime);
      const outMin = timeStringToMinutes(outTime);
      const totalSpan = Math.max(0, outMin - inMin);
      const lunchDeduction = currentShift.lunchBreakMinutes || 0;
      const workedMinutes = Math.max(0, totalSpan - (totalSpan > 240 ? lunchDeduction : 0));

      const earlyCheck = checkIfEarlyDeparture(inTime, outTime, currentShift);

      const status = earlyCheck.isEarly ? 'justificado' : 'cumplido';

      const updatedRecord: AttendanceRecord = {
        id: existing ? existing.id : `rec-${dateStr}-${Date.now()}`,
        date: dateStr,
        checkInTime: inTime,
        checkOutTime: outTime,
        status,
        shiftId: currentShift.id,
        shiftName: currentShift.name,
        shiftHours: currentShift.workHours,
        workedMinutes,
        expectedMinutes: currentShift.workHours * 60,
        justification: earlyCheck.isEarly ? justification : undefined,
      };

      if (existing) {
        return prev.map((r) => (r.id === existing.id ? updatedRecord : r));
      } else {
        return [updatedRecord, ...prev];
      }
    });
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const resetDemoData = () => {
    const fresh = generateInitialRecords(new Date());
    setRecords(fresh);
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  // Helper for evaluation / quick testing
  const simulateQuickEntry = (checkIn: string, checkOut?: string, status?: 'cumplido' | 'justificado') => {
    const dateStr = getTodayDateString(currentTime);
    const inMin = timeStringToMinutes(checkIn);
    const outMin = checkOut ? timeStringToMinutes(checkOut) : 0;
    const worked = checkOut ? Math.max(0, outMin - inMin) : 0;

    const newRecord: AttendanceRecord = {
      id: `rec-${dateStr}-${Date.now()}`,
      date: dateStr,
      checkInTime: checkIn,
      checkOutTime: checkOut,
      status: status || (checkOut ? 'cumplido' : 'en_curso'),
      shiftId: currentShift.id,
      shiftName: currentShift.name,
      shiftHours: currentShift.workHours,
      workedMinutes: worked,
      expectedMinutes: currentShift.workHours * 60,
      justification:
        status === 'justificado'
          ? {
              reasonCategory: 'Cita médica / Consulta de salud',
              comment: 'Salida autorizada por consulta médica vespertina.',
              submittedAt: `${dateStr} ${checkOut || '15:00'}`,
            }
          : undefined,
    };

    setRecords((prev) => {
      const filtered = prev.filter((r) => r.date !== dateStr);
      return [newRecord, ...filtered];
    });
  };

  const worker: WorkerProfile = useMemo(
    () => ({
      ...DEFAULT_WORKER,
      assignedShiftId: currentShift.id,
    }),
    [currentShift.id]
  );

  return (
    <AttendanceContext.Provider
      value={{
        worker,
        currentTime,
        currentShift,
        availableShifts,
        records,
        todayRecord,
        progress,
        clockIn,
        clockOut,
        isEarlyDepartureNow,
        setShiftById,
        updateShiftConfig,
        deleteRecord,
        resetDemoData,
        simulateQuickEntry,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};
