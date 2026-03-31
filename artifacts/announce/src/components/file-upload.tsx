import { useState, useRef } from "react";
import { useUploadFile } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { UploadCloud, X, FileText, Link2 } from "lucide-react";

interface UploadedFile {
  id: number;
  name: string;
  url: string;
}

export interface LinkItem {
  name: string;
  url: string;
}

interface FileUploadProps {
  onAttachmentsChange: (fileIds: number[], links: LinkItem[]) => void;
  files?: UploadedFile[];
  links?: LinkItem[];
}

export function FileUpload({ onAttachmentsChange, files = [], links: initialLinks = [] }: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(files);
  const [linkItems, setLinkItems] = useState<LinkItem[]>(initialLinks);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadFile = useUploadFile();

  const notify = (files: UploadedFile[], links: LinkItem[]) => {
    onAttachmentsChange(files.map(f => f.id), links);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;

    setIsUploading(true);
    const filesToUpload = Array.from(e.target.files);
    let newFiles = [...uploadedFiles];

    for (const file of filesToUpload) {
      try {
        const result = await uploadFile.mutateAsync({ data: { file } as any });
        if (result) {
          newFiles = [...newFiles, result];
        }
      } catch (error) {
        console.error("Upload failed for", file.name, error);
      }
    }

    setUploadedFiles(newFiles);
    notify(newFiles, linkItems);
    setIsUploading(false);

    if (inputRef.current) inputRef.current.value = "";
  };

  const removeFile = (idToRemove: number) => {
    const newFiles = uploadedFiles.filter(f => f.id !== idToRemove);
    setUploadedFiles(newFiles);
    notify(newFiles, linkItems);
  };

  const addLink = () => {
    if (!linkName.trim() || !linkUrl.trim()) return;
    let finalUrl = linkUrl.trim();
    if (!/^https?:\/\//i.test(finalUrl)) finalUrl = "https://" + finalUrl;
    const newLinks = [...linkItems, { name: linkName.trim(), url: finalUrl }];
    setLinkItems(newLinks);
    notify(uploadedFiles, newLinks);
    setLinkName("");
    setLinkUrl("");
    setShowLinkInput(false);
  };

  const removeLink = (idx: number) => {
    const newLinks = linkItems.filter((_, i) => i !== idx);
    setLinkItems(newLinks);
    notify(uploadedFiles, newLinks);
  };

  const totalCount = uploadedFiles.length + linkItems.length;

  return (
    <div className="space-y-3">
      <div
        className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center bg-gray-50 hover:bg-[#CC0000]/5 hover:border-[#CC0000]/30 cursor-pointer transition-all"
        onClick={() => inputRef.current?.click()}
      >
        <UploadCloud className={`w-7 h-7 mb-2 ${isUploading ? "text-[#CC0000] animate-bounce" : "text-gray-300"}`} />
        <p className="text-sm font-semibold text-gray-600">
          {isUploading ? "กำลังอัพโหลด..." : "คลิกเพื่อเลือกไฟล์ หรือลากมาวาง"}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">รองรับไฟล์ PDF — เลือกได้หลายไฟล์พร้อมกัน</p>
        <input
          type="file"
          ref={inputRef}
          onChange={handleFileChange}
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          disabled={isUploading}
        />
      </div>

      {totalCount > 0 && (
        <ul className="space-y-1.5">
          {uploadedFiles.map(file => (
            <li key={`f-${file.id}`} className="flex items-center justify-between py-2 px-3 bg-white border border-gray-200 rounded-lg group">
              <div className="flex items-center gap-2 overflow-hidden">
                <FileText className="w-4 h-4 text-[#CC0000] shrink-0" />
                <span className="text-sm text-gray-700 truncate">{file.name}</span>
                <span className="text-xs text-gray-400 shrink-0">PDF</span>
              </div>
              <button type="button" onClick={() => removeFile(file.id)} className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
          {linkItems.map((link, idx) => (
            <li key={`l-${idx}`} className="flex items-center justify-between py-2 px-3 bg-blue-50 border border-blue-100 rounded-lg group">
              <div className="flex items-center gap-2 overflow-hidden">
                <Link2 className="w-4 h-4 text-blue-500 shrink-0" />
                <span className="text-sm font-medium text-gray-700 truncate">{link.name}</span>
                <span className="text-xs text-blue-400 truncate hidden sm:inline">{link.url}</span>
              </div>
              <button type="button" onClick={() => removeLink(idx)} className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {showLinkInput ? (
        <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/50 space-y-2.5">
          <p className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-blue-500" /> แนบลิงก์
          </p>
          <input
            type="text"
            value={linkName}
            onChange={e => setLinkName(e.target.value)}
            placeholder="ชื่อที่แสดง เช่น ดาวน์โหลดแบบฟอร์ม"
            className="w-full h-9 px-3 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addLink())}
          />
          <input
            type="text"
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
            placeholder="URL เช่น https://example.com/form.pdf"
            className="w-full h-9 px-3 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addLink())}
          />
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={addLink} disabled={!linkName.trim() || !linkUrl.trim()} className="bg-[#CC0000] hover:bg-[#AA0000] text-white text-xs h-8 px-4">
              เพิ่มลิงก์
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => { setShowLinkInput(false); setLinkName(""); setLinkUrl(""); }} className="text-xs h-8 text-gray-500">
              ยกเลิก
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowLinkInput(true)}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-blue-500 transition-colors border border-dashed border-gray-200 hover:border-blue-300 rounded-lg px-3 py-2 w-full justify-center"
        >
          <Link2 className="w-3.5 h-3.5" />
          แนบลิงก์แทนหรือเพิ่มเติมจาก PDF
        </button>
      )}
    </div>
  );
}
