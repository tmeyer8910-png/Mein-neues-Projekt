
import React, { useCallback } from 'react';
import { Upload, FileType as FileIcon, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  error: string | null;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, isLoading, error }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <label 
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-all
          ${error ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white hover:bg-slate-50 hover:border-blue-400'}
        `}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {isLoading ? (
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          ) : error ? (
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          ) : (
            <Upload className="w-12 h-12 text-slate-400 mb-4" />
          )}
          
          <p className="mb-2 text-sm text-slate-700 font-semibold">
            {isLoading ? "Verarbeite Datei..." : error ? "Fehler beim Laden" : "Klicken oder Datei hierher ziehen"}
          </p>
          <p className="text-xs text-slate-500">CSV oder Excel Dateien (.xlsx, .xls, .csv)</p>
          
          {error && (
            <p className="mt-4 px-4 py-2 text-xs text-red-600 bg-red-100 rounded-lg text-center font-medium">
              {error}
            </p>
          )}
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept=".csv, .xlsx, .xls"
          onChange={handleFileChange}
          disabled={isLoading}
        />
      </label>
    </div>
  );
};

export default FileUploader;
