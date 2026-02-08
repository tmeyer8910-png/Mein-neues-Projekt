
import * as XLSX from 'xlsx';
import { BatteryDataPoint, AnalysisSummary } from '../types';

/**
 * Reads an uploaded file and returns structured battery data.
 * Adheres to requirements: Column H (7) is Voltage, Column M (12) is Capacity.
 */
export const readData = async (file: File): Promise<{ data: BatteryDataPoint[], summary: AnalysisSummary }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to array of arrays to handle indices strictly
        const rows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (rows.length < 1) {
          throw new Error("Die Datei scheint leer zu sein.");
        }

        const processedData: BatteryDataPoint[] = [];
        let maxV = -Infinity;
        let minV = Infinity;
        let maxC = 0;

        // Skip headers if they exist, or attempt to parse all rows.
        // We look for numeric values in column indices 7 and 12.
        rows.forEach((row, idx) => {
          const v = parseFloat(row[7]);
          const c = parseFloat(row[12]);

          if (!isNaN(v) && !isNaN(c)) {
            processedData.push({
              voltage: v,
              capacity: c,
              raw: row
            });

            if (v > maxV) maxV = v;
            if (v < minV) minV = v;
            if (c > maxC) maxC = c;
          }
        });

        if (processedData.length === 0) {
          throw new Error("Keine validen Daten in Spalte H (Index 7) und M (Index 12) gefunden.");
        }

        const summary: AnalysisSummary = {
          maxVoltage: maxV,
          minVoltage: minV,
          maxCapacity: maxC,
          totalPoints: processedData.length,
          fileName: file.name
        };

        resolve({ data: processedData, summary });
      } catch (err) {
        reject(err instanceof Error ? err : new Error("Fehler beim Verarbeiten der Datei"));
      }
    };

    reader.onerror = () => reject(new Error("Fehler beim Lesen der Datei"));
    reader.readAsBinaryString(file);
  });
};

/**
 * Exports data back to an Excel file.
 */
export const exportToExcel = (data: BatteryDataPoint[], fileName: string) => {
  const exportData = data.map(point => point.raw);
  const worksheet = XLSX.utils.aoa_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Batterie Test Ergebnisse");
  
  XLSX.writeFile(workbook, `Export_${fileName.split('.')[0]}.xlsx`);
};
