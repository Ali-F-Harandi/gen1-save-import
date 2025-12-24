import React, { useCallback } from 'react';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  onFileLoaded: (buffer: ArrayBuffer) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileLoaded }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onFileLoaded(event.target.result as ArrayBuffer);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8 border-4 border-dashed border-gray-700 rounded-xl bg-gray-800/50 hover:bg-gray-800/80 transition-colors text-center">
      <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center gap-4">
        <div className="p-4 bg-red-600 rounded-full shadow-lg shadow-red-900/50">
          <Upload className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white mb-2 font-retro tracking-widest">INSERT CARTRIDGE</h2>
          <p className="text-gray-400">Upload your .sav or .srm file</p>
          <p className="text-xs text-gray-500 mt-2">Supports raw battery saves (Red/Blue/Yellow)</p>
        </div>
        <input 
          id="file-upload" 
          type="file" 
          accept=".sav,.srm" 
          className="hidden" 
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
};