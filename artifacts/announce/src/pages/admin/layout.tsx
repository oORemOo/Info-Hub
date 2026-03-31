import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, FileText, BookOpen, LogOut, ShieldCheck } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (localStorage.getItem("adminAuth") !== "true") {
      setLocation("/admin/login");
    }
  }, [location, setLocation]);

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    setLocation("/admin/login");
  };

  if (localStorage.getItem("adminAuth") !== "true") return null;

  const navItems = [
    { href: "/admin", label: "ภาพรวม (Dashboard)", icon: LayoutDashboard },
    { href: "/admin/announcements", label: "ประกาศ & คำสั่ง", icon: FileText },
    { href: "/admin/manuals", label: "อื่นๆ (แบบฟอร์ม)", icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar */}
      <aside className="w-[280px] bg-white border-r border-gray-200 flex flex-col fixed h-full z-10 shadow-sm">
        <div className="h-16 flex items-center px-6 border-b border-gray-200 bg-[#800020] text-white">
          <ShieldCheck className="w-5 h-5 mr-3 opacity-90" />
          <h2 className="text-[17px] font-bold tracking-wide">Admin Portal</h2>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/admin" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-[15px] font-semibold transition-all ${isActive ? 'bg-[#800020]/10 text-[#800020]' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                <item.icon className={`w-[22px] h-[22px] ${isActive ? 'text-[#800020]' : 'text-gray-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200 bg-gray-50/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-[15px] font-semibold text-gray-600 hover:bg-white hover:shadow-sm hover:text-gray-900 transition-all border border-transparent hover:border-gray-200"
          >
            <LogOut className="w-[22px] h-[22px] text-gray-400" />
            ออกจากระบบ (Logout)
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-[280px] min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center text-[14px] font-medium text-gray-500">
            <Link href="/" className="hover:text-gray-900 flex items-center gap-2 transition-colors">
              <span className="text-lg">&larr;</span> กลับสู่หน้าเว็บไซต์หลัก (Back to Public Site)
            </Link>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
