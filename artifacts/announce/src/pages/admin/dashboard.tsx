import { useGetStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Megaphone, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[28px] font-bold text-black tracking-tight">ภาพรวมระบบ (Dashboard)</h1>
        <p className="text-gray-500 mt-1 font-medium text-[16px]">สถิติข้อมูลประกาศและเอกสารทั้งหมดในระบบ</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-[140px] rounded-xl bg-white border border-gray-100 shadow-sm" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border border-gray-200 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#CC0000]" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5">
              <CardTitle className="text-[15px] font-bold text-gray-600">ประกาศ (Announcements)</CardTitle>
              <Megaphone className="w-5 h-5 text-[#CC0000]" />
            </CardHeader>
            <CardContent>
              <div className="text-[40px] font-extrabold text-black">{stats?.announcements || 0}</div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-black" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5">
              <CardTitle className="text-[15px] font-bold text-gray-600">คำสั่ง (Orders)</CardTitle>
              <FileText className="w-5 h-5 text-black" />
            </CardHeader>
            <CardContent>
              <div className="text-[40px] font-extrabold text-black">{stats?.orders || 0}</div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#CC0000]" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5">
              <CardTitle className="text-[15px] font-bold text-gray-600">แบบฟอร์ม/อื่นๆ (Manuals)</CardTitle>
              <BookOpen className="w-5 h-5 text-[#CC0000]" />
            </CardHeader>
            <CardContent>
              <div className="text-[40px] font-extrabold text-black">{stats?.manuals || 0}</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
