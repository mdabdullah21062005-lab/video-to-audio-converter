import React, { useRef } from 'react';
import Button from './Button';

interface FileUploadProps {
  onFileChange: (file: File | null) => void;
  accept?: string;
  label: string;
  currentFileName?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, accept = 'video/*', label, currentFileName }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onFileChange(event.target.files[0]);
    } else {
      onFileChange(null);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center p-4 border-2 border-dashed border-indigo-400 rounded-lg bg-gray-800/50">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={accept}
        className="hidden"
      />
      <Button onClick={handleClick} className="mb-2">
        {label}
      </Button>
      {currentFileName && (
        <p className="text-sm text-gray-300">Selected: <span className="font-semibold text-indigo-300">{currentFileName}</span></p>
      )}
    </div>
  );
};

export default FileUpload;
