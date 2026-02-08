
export interface BatteryDataPoint {
  voltage: number;    // Spalte H (Index 7) - Spannung [mV]
  capacity: number;   // Spalte M (Index 12) - Kapazität [mAh]
  raw: any[];         // Original row data
}

export interface AnalysisSummary {
  maxVoltage: number;
  minVoltage: number;
  maxCapacity: number;
  totalPoints: number;
  fileName: string;
}

export enum FileType {
  CSV = 'csv',
  EXCEL = 'xlsx'
}
