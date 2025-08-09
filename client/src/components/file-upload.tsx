import { useState, useRef } from "react";
import { Upload, QrCode } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  onFilesUploaded: (files: File[]) => void;
}

export default function FileUpload({ onFilesUploaded }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      return validTypes.includes(file.type) && file.size <= 50 * 1024 * 1024; // 50MB limit
    });
    
    onFilesUploaded(validFiles);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* File Browser Upload */}
      <div
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
          isDragging 
            ? "border-soft-blue bg-blue-100" 
            : "border-soft-blue bg-blue-50 hover:bg-blue-100"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <Upload className="w-8 h-8 text-soft-blue mx-auto mb-3" />
        <p className="text-soft-blue font-medium">Browse Files</p>
        <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
        <p className="text-xs text-gray-400 mt-1">Drag & drop or click</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files)}
        />
      </div>
      
      {/* QR Upload */}
      <Link href="/qr-upload">
        <Button
          variant="outline"
          className="border-2 border-dashed border-gentle-green bg-green-50 hover:bg-green-100 rounded-xl p-6 h-full w-full"
        >
          <div className="text-center">
            <QrCode className="w-8 h-8 text-gentle-green mx-auto mb-3" />
            <p className="text-gentle-green font-medium">QR Upload</p>
            <p className="text-xs text-gray-500 mt-1">From your phone</p>
          </div>
        </Button>
      </Link>
    </div>
  );
}
