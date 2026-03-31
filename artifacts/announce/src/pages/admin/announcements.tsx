import { useState, useMemo } from "react";
import { useGetAnnouncements, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement, getGetAnnouncementsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FileUpload, type LinkItem } from "@/components/file-upload";
import { Trash2, Edit2, Plus, FileText, AlertCircle, Search, Link2 } from "lucide-react";
import { format } from "date-fns";

export default function AdminAnnouncements() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const [title, setTitle] = useState("");
  const [type, setType] = useState<"announcement" | "order">("announcement");
  const [date, setDate] = useState(format(new Date(), "dd-MM-yyyy"));
  const [fileIds, setFileIds] = useState<number[]>([]);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [initialFiles, setInitialFiles] = useState<any[]>([]);
  const [initialLinks, setInitialLinks] = useState<LinkItem[]>([]);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: announcements, isLoading } = useGetAnnouncements();

  const filtered = useMemo(() => {
    if (!search.trim()) return announcements ?? [];
    const q = search.toLowerCase();
    return (announcements ?? []).filter(a => a.title.toLowerCase().includes(q));
  }, [announcements, search]);

  const createMutation = useCreateAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        try { queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() }); } catch(e){}
        toast({ title: "เพิ่มข้อมูลสำเร็จ" });
        setIsOpen(false);
        resetForm();
      },
      onError: () => toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" })
    }
  });

  const updateMutation = useUpdateAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        try { queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() }); } catch(e){}
        toast({ title: "แก้ไขข้อมูลสำเร็จ" });
        setIsEditOpen(false);
        resetForm();
      },
      onError: () => toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" })
    }
  });

  const deleteMutation = useDeleteAnnouncement({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        try { queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() }); } catch(e){}
        toast({ title: "ลบข้อมูลสำเร็จ" });
      },
      onError: () => toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" })
    }
  });

  const resetForm = () => {
    setTitle(""); setType("announcement");
    setDate(format(new Date(), "dd-MM-yyyy"));
    setFileIds([]); setLinks([]);
    setInitialFiles([]); setInitialLinks([]);
    setEditingId(null);
  };

  const handleAttachmentsChange = (ids: number[], lks: LinkItem[]) => {
    setFileIds(ids); setLinks(lks);
  };

  const handleEditClick = (item: any) => {
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type);
    setDate(item.date);
    const uploaded = (item.files ?? []).filter((f: any) => f.id);
    setInitialFiles(uploaded);
    setFileIds(uploaded.map((f: any) => f.id));
    setInitialLinks([]);
    setLinks([]);
    setIsEditOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    createMutation.mutate({ data: { title, type, date, fileIds, links } as any });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !editingId) return;
    updateMutation.mutate({ id: editingId, data: { title, type, date, fileIds, links } as any });
  };

  const handleDelete = (id: number) => {
    if (confirm("ต้องการลบข้อมูลนี้หรือไม่?")) deleteMutation.mutate({ id });
  };

  const FormContent = ({ isEdit }: { isEdit: boolean }) => (
    <form onSubmit={isEdit ? handleUpdate : handleSubmit} className="p-6 space-y-5 bg-white">
      <div className="space-y-2">
        <Label className="text-[15px] font-semibold text-gray-700">หัวข้อ (Title)</Label>
        <Input className="h-11 bg-gray-50 border-gray-200 focus-visible:ring-[#CC0000]" value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label className="text-[15px] font-semibold text-gray-700">ประเภท (Type)</Label>
          <Select value={type} onValueChange={(v: "announcement" | "order") => setType(v)}>
            <SelectTrigger className="h-11 bg-gray-50 border-gray-200">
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
          <Input className="h-11 bg-gray-50 border-gray-200 font-mono" value={date} onChange={e => setDate(e.target.value)} placeholder="DD-MM-YYYY" required />
        </div>
      </div>
      <div className="space-y-3 pt-4 border-t border-gray-100">
        <Label className="text-[15px] font-semibold text-gray-700">ไฟล์แนบ / ลิงก์</Label>
        <FileUpload
          onAttachmentsChange={handleAttachmentsChange}
          files={isEdit ? initialFiles : []}
          links={isEdit ? initialLinks : []}
        />
      </div>
      <div className="flex justify-end pt-5 gap-3">
        <Button type="button" variant="outline" className="h-11 px-6 font-semibold" onClick={() => isEdit ? setIsEditOpen(false) : setIsOpen(false)}>ยกเลิก</Button>
        <Button type="submit" disabled={isEdit ? updateMutation.isPending : createMutation.isPending} className={`h-11 px-8 text-white font-semibold ${isEdit ? "bg-amber-600 hover:bg-amber-700" : "bg-[#CC0000] hover:bg-[#AA0000]"}`}>
          {(isEdit ? updateMutation.isPending : createMutation.isPending) ? "กำลังบันทึก..." : isEdit ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-black tracking-tight">จัดการ ประกาศ & คำสั่ง</h1>
          <p className="text-gray-500 mt-1 font-medium">เพิ่ม ลบ แก้ไข ข้อมูลประกาศและคำสั่ง</p>
        </div>
        <Dialog open={isOpen} onOpenChange={open => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-[#CC0000] hover:bg-[#AA0000] text-white font-semibold h-11 px-6 shadow-sm">
              <Plus className="w-5 h-5 mr-2" /> เพิ่มรายการใหม่
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-xl">
            <div className="bg-[#CC0000] px-6 py-4">
              <DialogTitle className="text-white text-lg font-bold">เพิ่มประกาศ/คำสั่งใหม่</DialogTitle>
            </div>
            <FormContent isEdit={false} />
          </DialogContent>
        </Dialog>

        <Dialog open={isEditOpen} onOpenChange={open => { setIsEditOpen(open); if (!open) resetForm(); }}>
          <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-xl">
            <div className="bg-amber-600 px-6 py-4">
              <DialogTitle className="text-white text-lg font-bold">แก้ไขประกาศ/คำสั่ง</DialogTitle>
            </div>
            <FormContent isEdit={true} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ค้นหาประกาศหรือคำสั่ง..."
          className="pl-11 h-11 bg-white border-gray-200 focus-visible:ring-[#CC0000]"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[15px] text-left">
            <thead className="bg-gray-50 text-gray-600 font-bold border-b border-gray-200">
              <tr>
                <th className="px-6 py-3.5 w-[15%]">วันที่</th>
                <th className="px-6 py-3.5 w-[12%]">ประเภท</th>
                <th className="px-6 py-3.5 w-[40%]">หัวข้อ</th>
                <th className="px-6 py-3.5 w-[18%]">ไฟล์ / ลิงก์</th>
                <th className="px-6 py-3.5 w-[15%] text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">กำลังโหลดข้อมูล...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-gray-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-200" />
                    <p className="font-semibold">{search ? "ไม่พบผลการค้นหา" : "ไม่มีข้อมูลประกาศหรือคำสั่ง"}</p>
                  </td>
                </tr>
              ) : filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-[13px] text-gray-500">{item.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-[12px] font-bold rounded-full ${item.type === "announcement" ? "bg-[#CC0000]/10 text-[#CC0000]" : "bg-black/8 text-black"}`}>
                      {item.type === "announcement" ? "ประกาศ" : "คำสั่ง"}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{item.title}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {item.files?.map(f => (
                        <span key={f.id} className="inline-flex items-center text-[12px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 gap-1">
                          {/^https?:\/\//.test(f.url) && !f.url.includes("/api/files/") ? <Link2 className="w-3 h-3 text-blue-400 shrink-0" /> : <FileText className="w-3 h-3 text-[#CC0000] shrink-0" />}
                          <span className="truncate max-w-[110px]">{f.name}</span>
                        </span>
                      ))}
                      {(!item.files || item.files.length === 0) && <span className="text-[12px] text-gray-300 italic">ไม่มีไฟล์</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(item)} className="text-gray-400 hover:text-amber-600 hover:bg-amber-50 h-8 w-8 rounded-lg">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && filtered.length > 0 && (
            <div className="px-6 py-3 border-t border-gray-100 text-[13px] text-gray-400">
              แสดง {filtered.length} รายการ{search && ` (ค้นหา: "${search}")`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
