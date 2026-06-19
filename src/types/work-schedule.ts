export interface WorkScheduleRow {
  phase: string;
  tasks: string[];
  estimatedDuration: string;
  dependencies: string;
}

export interface WorkSchedule {
  rows: WorkScheduleRow[];
  totalDuration: string;
}
