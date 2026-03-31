import { useGetStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Megaphone, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[28px] font-bold text-gray-900 tracking-tight">ภาพรวมระบบ (Dashboard)</h1>
        <p className="text-gray-500 mt-1 font-medium text-[16px]">สถิติข้อมูลประกาศและเอกสารทั้งหมดในระบบ</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-[140px] rounded-xl bg-white border border-gray-100 shadow-sm" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-sm ring-1 ring-gray-200 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-[15px] font-bold text-gray-600">ประกาศ (Announcements)</CardTitle>
              <Megaphone className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-[40px] font-extrabold text-gray-900">{stats?.announcements || 0}</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm ring-1 ring-gray-200 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-[15px] font-bold text-gray-600">คำสั่ง (Orders)</CardTitle>
              <FileText className="w-5 h-5 text-amber-500" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-[40px] font-extrabold text-gray-900">{stats?.orders || 0}</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm ring-1 ring-gray-200 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#800020]/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-[15px] font-bold text-gray-600">แบบฟอร์ม/อื่นๆ (Manuals)</CardTitle>
              <BookOpen className="w-5 h-5 text-[#800020]" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-[40px] font-extrabold text-gray-900">{stats?.manuals || 0}</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
