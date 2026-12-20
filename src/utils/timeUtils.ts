import { AttendanceRecord, PRESET_SHIFTS, ShiftConfig } from '../types/attendance';

export function padZero(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

export function formatTime24(date: Date): string {
  const h = padZero(date.getHours());
  const m = padZero(date.getMinutes());
  const s = padZero(date.getSeconds());
  return `${h}:${m}:${s}`;
}

export function formatTimeShort(date: Date): string {
  const h = padZero(date.getHours());
  const m = padZero(date.getMinutes());
  return `${h}:${m}`;
}

export function formatTime12(timeStr: string): string {
  if (!timeStr) return '--:--';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  let h = parseInt(parts[0], 10);
  const m = parts[1];
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return `${padZero(h)}:${m} ${ampm}`;
}

export function formatDateSpanish(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  };
  const str = date.toLocaleDateString('es-ES', options);
  // Capitalize first letter
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatDateShortSpanish(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'short' });
  const monthName = date.toLocaleDateString('es-ES', { month: 'short' });
  return `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${day} ${monthName}`;
}

export function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTimeString(minutes: number): string {
  const normalized = Math.max(0, minutes);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${padZero(h)}:${padZero(m)}`;
}

export function formatDurationHoursMinutes(minutes: number): string {
  const isNegative = minutes < 0;
  const absMin = Math.abs(minutes);
  const h = Math.floor(absMin / 60);
  const m = absMin % 60;
  if (h === 0) {
    return `${isNegative ? '-' : ''}${m}m`;
  }
  return `${isNegative ? '-' : ''}${h}h ${m > 0 ? `${m}m` : ''}`.trim();
}

export function computeShiftProgress(
  checkInTimeStr: string | null,
  shift: ShiftConfig,
  currentTime: Date
) {
  if (!checkInTimeStr) {
    return {
      percent: 0,
      elapsedMinutes: 0,
      remainingMinutes: shift.workHours * 60,
      isCompleted: false,
      isOvertime: false,
      expectedEndTime: shift.defaultEndTime,
    };
  }

  const checkInMin = timeStringToMinutes(checkInTimeStr);
  const currentMin = currentTime.getHours() * 60 + currentTime.getMinutes();

  // Total shift duration in work minutes + lunch break if applicable
  const totalShiftSpanMinutes = shift.workHours * 60 + (shift.lunchBreakMinutes || 0);
  const expectedEndMin = checkInMin + totalShiftSpanMinutes;

  const elapsedRaw = currentMin - checkInMin;
  const elapsedMinutes = Math.max(0, elapsedRaw);
  const remainingMinutes = Math.max(0, expectedEndMin - currentMin);

  const percent = Math.min(100, Math.max(0, Math.round((elapsedMinutes / totalShiftSpanMinutes) * 100)));
  const isCompleted = elapsedMinutes >= totalShiftSpanMinutes;
  const isOvertime = currentMin > expectedEndMin;

  return {
    percent,
    elapsedMinutes,
    remainingMinutes,
    isCompleted,
    isOvertime,
    expectedEndTime: minutesToTimeString(expectedEndMin % (24 * 60)),
  };
}

export function checkIfEarlyDeparture(
  checkInTimeStr: string,
  checkOutTimeStr: string,
  shift: ShiftConfig
): { isEarly: boolean; minutesShort: number; expectedEndTime: string } {
  const checkInMin = timeStringToMinutes(checkInTimeStr);
  const checkOutMin = timeStringToMinutes(checkOutTimeStr);
  const totalShiftSpanMinutes = shift.workHours * 60 + (shift.lunchBreakMinutes || 0);
  const expectedEndMin = checkInMin + totalShiftSpanMinutes;

  const minutesShort = expectedEndMin - checkOutMin;
  const isEarly = minutesShort > 10; // Grace buffer of 10 min

  return {
    isEarly,
    minutesShort: Math.max(0, minutesShort),
    expectedEndTime: minutesToTimeString(expectedEndMin % (24 * 60)),
  };
}

export function getTodayDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  const d = padZero(date.getDate());
  return `${y}-${m}-${d}`;
}

// Generate realistic mock history for the current month so that the calendar
// and list showcase fulfilled days (green) and justified early departures (yellow).
export function generateInitialRecords(baseDate: Date = new Date()): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth(); // 0-indexed
  const currentDay = baseDate.getDate();

  const adminShift = PRESET_SHIFTS[0];

  // Populate days up to yesterday (or today earlier)
  for (let day = 1; day < currentDay; day++) {
    const dayDate = new Date(year, month, day);
    const dayOfWeek = dayDate.getDay(); // 0: Sunday, 6: Saturday

    // Skip weekends for regular work records
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    const dateStr = `${year}-${padZero(month + 1)}-${padZero(day)}`;

    // Some specific days as justified early departures (yellow)
    if (day === 4) {
      records.push({
        id: `rec-${dateStr}`,
        date: dateStr,
        checkInTime: '08:05',
        checkOutTime: '14:20',
        status: 'justificado',
        shiftId: adminShift.id,
        shiftName: adminShift.name,
        shiftHours: 8,
        workedMinutes: 375, // ~6h 15m
        expectedMinutes: 480,
        justification: {
          reasonCategory: 'Cita médica / Consulta de salud',
          comment: 'Consulta odontológica con cirugía menor programada a las 15:00 hrs.',
          submittedAt: `${dateStr} 14:18`,
        },
        notes: 'Constancia médica adjuntada por empleado y validada.',
      });
    } else if (day === 7) {
      records.push({
        id: `rec-${dateStr}`,
        date: dateStr,
        checkInTime: '08:00',
        checkOutTime: '15:45',
        status: 'justificado',
        shiftId: adminShift.id,
        shiftName: adminShift.name,
        shiftHours: 8,
        workedMinutes: 465, // ~7h 45m
        expectedMinutes: 480,
        justification: {
          reasonCategory: 'Permiso laboral previo concedido',
          comment: 'Permiso por trámite de renovación de licencia de conducir en delegación de tránsito.',
          submittedAt: `${dateStr} 15:40`,
        },
        notes: 'Autorizado previamente por Jefatura de Área.',
      });
    } else {
      // Normal fulfilled day (green)
      const inMinute = 0 + Math.floor(Math.random() * 8); // 08:00 to 08:07
      const outMinute = 2 + Math.floor(Math.random() * 15); // 17:02 to 17:15
      records.push({
        id: `rec-${dateStr}`,
        date: dateStr,
        checkInTime: `08:${padZero(inMinute)}`,
        checkOutTime: `17:${padZero(outMinute)}`,
        status: 'cumplido',
        shiftId: adminShift.id,
        shiftName: adminShift.name,
        shiftHours: 8,
        workedMinutes: 480 + outMinute - inMinute,
        expectedMinutes: 480,
      });
    }
  }

  return records;
}
