import { useState } from "react";
import { useGetAnnouncements, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement, getGetAnnouncementsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FileUpload } from "@/components/file-upload";
import { Trash2, Edit2, Plus, FileText, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function AdminAnnouncements() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"announcement" | "order">("announcement");
  const [date, setDate] = useState(format(new Date(), "dd-MM-yyyy"));
  const [fileIds, setFileIds] = useState<number[]>([]);
  const [initialFiles, setInitialFiles] = useState<any[]>([]);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: announcements, isLoading } = useGetAnnouncements();
  
  const createMutation = useCreateAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        try { queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() }); } catch(e){}
        toast({ title: "เพิ่มข้อมูลสำเร็จ (Added successfully)" });
        setIsOpen(false);
        resetForm();
      },
      onError: () => toast({ title: "เกิดข้อผิดพลาด (Error)", variant: "destructive" })
    }
  });

  const updateMutation = useUpdateAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        try { queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() }); } catch(e){}
        toast({ title: "แก้ไขข้อมูลสำเร็จ (Updated successfully)" });
        setIsEditOpen(false);
        resetForm();
      },
      onError: () => toast({ title: "เกิดข้อผิดพลาด (Error)", variant: "destructive" })
    }
  });

  const deleteMutation = useDeleteAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        try { queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() }); } catch(e){}
        toast({ title: "ลบข้อมูลสำเร็จ (Deleted successfully)" });
      },
      onError: () => toast({ title: "เกิดข้อผิดพลาด (Error)", variant: "destructive" })
    }
  });

  const resetForm = () => {
    setTitle("");
    setType("announcement");
    setDate(format(new Date(), "dd-MM-yyyy"));
    setFileIds([]);
    setInitialFiles([]);
    setEditingId(null);
  };

  const handleEditClick = (item: any) => {
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type);
    setDate(item.date);
    setInitialFiles(item.files || []);
    setFileIds(item.files?.map((f: any) => f.id) || []);
    setIsEditOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    createMutation.mutate({
      data: { title, type, date, fileIds }
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !editingId) return;
    updateMutation.mutate({
      id: editingId,
      data: { title, type, date, fileIds }
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("ต้องการลบข้อมูลนี้หรือไม่? (Are you sure you want to delete?)")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">จัดการ ประกาศ & คำสั่ง</h1>
          <p className="text-gray-500 mt-1 font-medium">เพิ่ม ลบ แก้ไข ข้อมูลประกาศและคำสั่ง</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if(!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-[#800020] hover:bg-[#600018] text-white font-semibold h-11 px-6 shadow-sm">
              <Plus className="w-5 h-5 mr-2" />
              เพิ่มรายการใหม่ (Add New)
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-xl">
            <div className="bg-[#800020] px-6 py-4">
              <DialogTitle className="text-white text-lg font-bold">เพิ่มประกาศ/คำสั่งใหม่</DialogTitle>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-white">
              <div className="space-y-2">
                <Label className="text-[15px] font-semibold text-gray-700">หัวข้อ (Title)</Label>
                <Input className="h-11 bg-gray-50 border-gray-200 focus-visible:ring-[#800020]" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold text-gray-700">ประเภท (Type)</Label>
                  <Select value={type} onValueChange={(v: "announcement"|"order") => setType(v)}>
                    <SelectTrigger className="h-11 bg-gray-50 border-gray-200 focus:ring-[#800020]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="announcement" className="font-medium">ประกาศ</SelectItem>
                      <SelectItem value="order" className="font-medium">คำสั่ง</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold text-gray-700">วันที่ (Date)</Label>
                  <Input className="h-11 bg-gray-50 border-gray-200 focus-visible:ring-[#800020] font-mono" value={date} onChange={(e) => setDate(e.target.value)} placeholder="DD-MM-YYYY" required />
                </div>
              </div>
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <Label className="text-[15px] font-semibold text-gray-700">ไฟล์แนบ (Files)</Label>
                <FileUpload onFilesChange={setFileIds} />
              </div>
              <div className="flex justify-end pt-5 gap-3">
                <Button type="button" variant="outline" className="h-11 px-6 font-semibold" onClick={() => setIsOpen(false)}>ยกเลิก</Button>
                <Button type="submit" disabled={createMutation.isPending} className="h-11 px-8 bg-[#800020] hover:bg-[#600018] text-white font-semibold">
                  {createMutation.isPending ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={(open) => {
          setIsEditOpen(open);
          if(!open) resetForm();
        }}>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-xl">
            <div className="bg-amber-600 px-6 py-4">
              <DialogTitle className="text-white text-lg font-bold">แก้ไขประกาศ/คำสั่ง</DialogTitle>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-5 bg-white">
              <div className="space-y-2">
                <Label className="text-[15px] font-semibold text-gray-700">หัวข้อ (Title)</Label>
                <Input className="h-11 bg-gray-50 border-gray-200 focus-visible:ring-amber-600" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold text-gray-700">ประเภท (Type)</Label>
                  <Select value={type} onValueChange={(v: "announcement"|"order") => setType(v)}>
                    <SelectTrigger className="h-11 bg-gray-50 border-gray-200 focus:ring-amber-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="announcement" className="font-medium">ประกาศ</SelectItem>
                      <SelectItem value="order" className="font-medium">คำสั่ง</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold text-gray-700">วันที่ (Date)</Label>
                  <Input className="h-11 bg-gray-50 border-gray-200 focus-visible:ring-amber-600 font-mono" value={date} onChange={(e) => setDate(e.target.value)} placeholder="DD-MM-YYYY" required />
                </div>
              </div>
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <Label className="text-[15px] font-semibold text-gray-700">ไฟล์แนบ (Files)</Label>
                <FileUpload onFilesChange={setFileIds} files={initialFiles} />
              </div>
              <div className="flex justify-end pt-5 gap-3">
                <Button type="button" variant="outline" className="h-11 px-6 font-semibold" onClick={() => setIsEditOpen(false)}>ยกเลิก</Button>
                <Button type="submit" disabled={updateMutation.isPending} className="h-11 px-8 bg-amber-600 hover:bg-amber-700 text-white font-semibold">
                  {updateMutation.isPending ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[15px] text-left">
            <thead className="bg-[#F8F9FA] text-gray-600 font-bold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 w-[15%]">วันที่ (Date)</th>
                <th className="px-6 py-4 w-[15%]">ประเภท (Type)</th>
                <th className="px-6 py-4 w-[40%]">หัวข้อ (Title)</th>
                <th className="px-6 py-4 w-[15%]">ไฟล์ (Files)</th>
                <th className="px-6 py-4 w-[15%] text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium">กำลังโหลดข้อมูล...</td></tr>
              ) : announcements?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-gray-400">
                    <AlertCircle className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                    <p className="font-semibold text-gray-500">ไม่มีข้อมูลประกาศหรือคำสั่ง</p>
                  </td>
                </tr>
              ) : announcements?.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-gray-600">{item.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 text-[13px] font-bold rounded-md ${item.type === 'announcement' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                      {item.type === 'announcement' ? 'ประกาศ' : 'คำสั่ง'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-800">{item.title}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      {item.files?.map(f => (
                        <span key={f.id} className="inline-flex items-center text-[13px] font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded">
                          <FileText className="w-3.5 h-3.5 mr-1.5 text-[#800020]" /> <span className="truncate max-w-[120px]">{f.name}</span>
                        </span>
                      ))}
                      {(!item.files || item.files.length === 0) && (
                        <span className="text-[13px] text-gray-400 italic">ไม่มีไฟล์</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(item)} className="text-gray-400 hover:text-amber-600 hover:bg-amber-50 h-9 w-9 rounded-full transition-colors">
                        <Edit2 className="w-4.5 h-4.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-600 hover:bg-red-50 h-9 w-9 rounded-full transition-colors">
                        <Trash2 className="w-4.5 h-4.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
