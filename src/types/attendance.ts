export interface ShiftConfig {
  id: string;
  name: string;
  groupName: string;
  workHours: number; // e.g. 8, 9, 6, 4, 12
  defaultStartTime: string; // "08:00"
  defaultEndTime: string; // "17:00"
  lunchBreakMinutes: number; // e.g. 60
  description: string;
}

export interface WorkerProfile {
  id: string;
  fullName: string;
  role: string;
  employeeCode: string;
  assignedShiftId: string;
}

export const DEFAULT_WORKER: WorkerProfile = {
  id: 'worker-001',
  fullName: 'Carlos Mendoza',
  role: 'Analista Administrativo',
  employeeCode: 'EMP-0142',
  assignedShiftId: 'admin_8h',
};

export type AttendanceStatus = 'cumplido' | 'justificado' | 'en_curso' | 'incompleto';

export interface EarlyExitJustification {
  reasonCategory: string; // "Cita médica", "Emergencia familiar", etc.
  comment: string;
  submittedAt: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // "YYYY-MM-DD"
  checkInTime: string; // "HH:mm"
  checkOutTime?: string; // "HH:mm"
  status: AttendanceStatus;
  shiftId: string;
  shiftName: string;
  shiftHours: number;
  workedMinutes: number;
  expectedMinutes: number;
  justification?: EarlyExitJustification;
  notes?: string;
}

export const PRESET_SHIFTS: ShiftConfig[] = [
  {
    id: 'admin_8h',
    name: 'Turno Administrativo',
    groupName: 'Oficina Central / Administración',
    workHours: 8,
    defaultStartTime: '08:00',
    defaultEndTime: '17:00',
    lunchBreakMinutes: 60,
    description: 'Jornada continua de 8 horas con 1 hora de descanso/almuerzo.',
  },
  {
    id: 'operaciones_9h',
    name: 'Turno Operativo',
    groupName: 'Operaciones & Logística',
    workHours: 9,
    defaultStartTime: '07:30',
    defaultEndTime: '17:30',
    lunchBreakMinutes: 60,
    description: 'Jornada extendida en planta y almacén con 1 hora de descanso.',
  },
  {
    id: 'medio_tiempo_4h',
    name: 'Medio Turno',
    groupName: 'Atención al Cliente & Soporte',
    workHours: 4,
    defaultStartTime: '09:00',
    defaultEndTime: '13:00',
    lunchBreakMinutes: 0,
    description: 'Turno intensivo de 4 horas sin descanso intermedio.',
  },
  {
    id: 'matutino_6h',
    name: 'Turno Intensivo',
    groupName: 'Desarrollo & Diseño',
    workHours: 6,
    defaultStartTime: '08:00',
    defaultEndTime: '14:30',
    lunchBreakMinutes: 30,
    description: 'Jornada flexible de 6 horas con 30 minutos de refrigerio.',
  },
  {
    id: 'guardia_12h',
    name: 'Turno Guardia Especial',
    groupName: 'Seguridad & Monitoreo',
    workHours: 12,
    defaultStartTime: '07:00',
    defaultEndTime: '19:00',
    lunchBreakMinutes: 60,
    description: 'Turno rotativo de 12 horas con descansos programados.',
  },
];

export const JUSTIFICATION_REASONS = [
  {
    id: 'cita_medica',
    label: 'Cita médica / Consulta de salud',
    description: 'Atención con especialista, chequeo programado o urgencia médica.',
  },
  {
    id: 'emergencia_familiar',
    label: 'Emergencia familiar',
    description: 'Situación imprevista de salud o cuidado de dependientes.',
  },
  {
    id: 'permiso_autorizado',
    label: 'Permiso laboral previo concedido',
    description: 'Autorización formal concedida por Recursos Humanos o Jefatura.',
  },
  {
    id: 'comision_exterior',
    label: 'Comisión o trabajo en terreno',
    description: 'Salida para visita a clientes, inspección o trámite corporativo.',
  },
  {
    id: 'tramite_oficial',
    label: 'Trámite oficial / Bancario / Legal',
    description: 'Gestión pública o bancaria con horario de atención limitado.',
  },
  {
    id: 'motivo_personal',
    label: 'Fuerza mayor / Asunto personal justificado',
    description: 'Motivo particular justificado informado a su supervisor.',
  },
];
