import { useState, useRef } from "react";
import { useUploadFile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { UploadCloud, X, FileText } from "lucide-react";

interface UploadedFile {
  id: number;
  name: string;
  url: string;
}

interface FileUploadProps {
  onFilesChange: (fileIds: number[]) => void;
  files?: UploadedFile[];
}

export function FileUpload({ onFilesChange, files = [] }: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(files);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadFile = useUploadFile();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;

    const file = e.target.files[0];

    try {
      const result = await uploadFile.mutateAsync({ data: { file } as any });
      if (result) {
        const newFiles = [...uploadedFiles, result];
        setUploadedFiles(newFiles);
        onFilesChange(newFiles.map(f => f.id));
      }
    } catch (error) {
      console.error("Upload failed", error);
    }
    
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const removeFile = (idToRemove: number) => {
    const newFiles = uploadedFiles.filter(f => f.id !== idToRemove);
    setUploadedFiles(newFiles);
    onFilesChange(newFiles.map(f => f.id));
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors">
        <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
        <p className="text-sm font-medium text-gray-700">ลากไฟล์มาวาง หรือ คลิกเพื่ออัพโหลด</p>
        <p className="text-xs text-gray-500 mt-1">รองรับไฟล์ PDF</p>
        <input
          type="file"
          ref={inputRef}
          onChange={handleFileChange}
          accept=".pdf,application/pdf"
          className="hidden"
        />
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          className="mt-4"
          onClick={() => inputRef.current?.click()}
          disabled={uploadFile.isPending}
        >
          {uploadFile.isPending ? "กำลังอัพโหลด..." : "เลือกไฟล์ (Select File)"}
        </Button>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">ไฟล์ที่อัพโหลดแล้ว ({uploadedFiles.length})</p>
          <ul className="space-y-2">
            {uploadedFiles.map(file => (
              <li key={file.id} className="flex items-center justify-between py-2 px-3 bg-white border border-gray-200 rounded-md">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="w-4 h-4 text-[#800020] shrink-0" />
                  <span className="text-sm text-gray-700 truncate">{file.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(file.id)}
                  className="p-1 hover:bg-gray-100 rounded text-gray-500 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
