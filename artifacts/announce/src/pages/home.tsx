import { useState } from "react";
import { useGetAnnouncements, useGetManuals } from "@workspace/api-client-react";
import { FileText, Download, ChevronRight, Megaphone, ClipboardList, FolderOpen, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import logo from "@/assets/logo.png";

type TabType = "all" | "announcement" | "order" | "manual";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();

  const params =
    activeTab === "announcement" || activeTab === "order"
      ? { type: activeTab as "announcement" | "order" }
      : undefined;

  const { data: announcements, isLoading: isLoadingAnn } = useGetAnnouncements(params);
  const { data: manuals, isLoading: isLoadingMan } = useGetManuals();

  const isLoading = isLoadingAnn || isLoadingMan;

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: "ทั้งหมด", icon: <ClipboardList className="w-4 h-4" /> },
    { id: "announcement", label: "ประกาศ", icon: <Megaphone className="w-4 h-4" /> },
    { id: "order", label: "คำสั่ง", icon: <FileText className="w-4 h-4" /> },
    { id: "manual", label: "แบบฟอร์ม / อื่นๆ", icon: <FolderOpen className="w-4 h-4" /> },
  ];

  const filteredAnnouncements = announcements?.filter((a) => {
    const matchType = activeTab === "all" || a.type === activeTab;
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Top Bar */}
      <div className="bg-black text-white text-[13px] py-2 px-6 flex justify-between items-center">
        <span className="font-medium tracking-wide opacity-80">ระบบประกาศภายในองค์กร</span>
        <button
          onClick={() => setLocation("/admin/login")}
          className="opacity-60 hover:opacity-100 transition-opacity font-medium"
        >
          เข้าสู่ระบบผู้ดูแล →
        </button>
      </div>

      {/* Header */}
      <header className="bg-white border-b-4 border-[#CC0000]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center gap-5">
          <img src={logo} alt="AIRA Securities" className="h-16 w-auto object-contain flex-shrink-0" />
          <div className="border-l border-gray-200 pl-5">
            <h1 className="text-[22px] font-extrabold tracking-tight text-black leading-tight">ระบบประกาศ</h1>
            <p className="text-gray-500 text-[13px] mt-0.5 font-medium">Announcement System — เอกสาร ประกาศ และคำสั่งภายในองค์กร</p>
          </div>
        </div>
      </header>

      {/* Tab Bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSearch(""); }}
              className={`flex items-center gap-2 px-5 py-4 text-[14px] font-semibold whitespace-nowrap border-b-[3px] transition-all ${
                activeTab === tab.id
                  ? "border-[#CC0000] text-[#CC0000]"
                  : "border-transparent text-gray-500 hover:text-black hover:border-gray-300"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8 space-y-6">

        {/* Search Bar (not on manual tab) */}
        {activeTab !== "manual" && (
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาประกาศ..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-[14px] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#CC0000]/30 focus:border-[#CC0000] placeholder-gray-400"
            />
          </div>
        )}

        {/* Announcement List */}
        {(activeTab === "all" || activeTab === "announcement" || activeTab === "order") && (
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Section Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/60">
              <div className="flex items-center gap-2">
                <span className="w-1 h-5 bg-[#CC0000] rounded-full block" />
                <h2 className="text-[15px] font-bold text-black">
                  {activeTab === "order" ? "คำสั่ง" : activeTab === "announcement" ? "ประกาศ" : "ประกาศ & คำสั่งทั้งหมด"}
                </h2>
              </div>
              <span className="text-[13px] text-gray-400 font-medium">
                {filteredAnnouncements?.length ?? 0} รายการ
              </span>
            </div>

            {isLoading ? (
              <div className="divide-y divide-gray-100">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="px-6 py-5 flex gap-4 items-start">
                    <Skeleton className="w-20 h-4 rounded bg-gray-100 shrink-0 mt-1" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="w-3/4 h-4 rounded bg-gray-100" />
                      <Skeleton className="w-1/3 h-3 rounded bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !filteredAnnouncements || filteredAnnouncements.length === 0 ? (
              <div className="py-20 text-center">
                <FileText className="w-10 h-10 mx-auto text-gray-200 mb-3" />
                <p className="text-gray-400 font-medium text-[15px]">ไม่พบข้อมูลประกาศ</p>
                {search && (
                  <button onClick={() => setSearch("")} className="mt-2 text-[13px] text-[#CC0000] hover:underline">
                    ล้างการค้นหา
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredAnnouncements.map((item, idx) => (
                  <div key={item.id} className="px-6 py-5 hover:bg-red-50/30 transition-colors group">
                    <div className="flex items-start gap-5">
                      {/* Number */}
                      <span className="text-[13px] font-bold text-gray-300 w-6 text-center shrink-0 mt-0.5 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full tracking-wide ${
                            item.type === "announcement"
                              ? "bg-[#CC0000]/10 text-[#CC0000]"
                              : "bg-black/8 text-black"
                          }`}>
                            {item.type === "announcement" ? "ประกาศ" : "คำสั่ง"}
                          </span>
                          <span className="text-[12px] text-gray-400 font-mono">{item.date}</span>
                        </div>
                        <h3 className="text-[15px] font-semibold text-black group-hover:text-[#CC0000] transition-colors leading-snug">
                          {item.title}
                        </h3>
                        {item.files && item.files.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {item.files.map((file) => (
                              <a
                                key={file.id}
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gray-600 hover:text-[#CC0000] bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-[#CC0000]/30 px-3 py-1.5 rounded-lg transition-all"
                              >
                                <Download className="w-3.5 h-3.5" />
                                {file.name}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Manual Groups */}
        {(activeTab === "all" || activeTab === "manual") && (
          <section className="space-y-4">
            {activeTab === "all" && (
              <div className="flex items-center gap-2 mt-2">
                <span className="w-1 h-5 bg-black rounded-full block" />
                <h2 className="text-[15px] font-bold text-black">แบบฟอร์ม / อื่นๆ</h2>
              </div>
            )}

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
                    <Skeleton className="w-1/3 h-5 rounded bg-gray-100" />
                    <Skeleton className="w-full h-4 rounded bg-gray-100" />
                    <Skeleton className="w-2/3 h-4 rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : !manuals || manuals.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 py-20 text-center shadow-sm">
                <FolderOpen className="w-10 h-10 mx-auto text-gray-200 mb-3" />
                <p className="text-gray-400 font-medium text-[15px]">ไม่พบแบบฟอร์มหรือเอกสาร</p>
              </div>
            ) : (
              manuals.map((group) => (
                <div key={group.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  {/* Group Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/60">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#CC0000]/10 flex items-center justify-center">
                        <FolderOpen className="w-4 h-4 text-[#CC0000]" />
                      </div>
                      <h3 className="text-[15px] font-bold text-black">{group.title}</h3>
                    </div>
                    <span className="text-[12px] text-gray-400 font-mono bg-white border border-gray-200 px-2.5 py-1 rounded-lg">{group.date}</span>
                  </div>
                  {/* Files */}
                  <div className="divide-y divide-gray-50 px-2 py-2">
                    {group.files && group.files.length > 0 ? (
                      group.files.map((file) => (
                        <a
                          key={file.id}
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 group/file transition-all"
                        >
                          <div className="w-8 h-8 rounded-lg bg-gray-100 group-hover/file:bg-[#CC0000] flex items-center justify-center transition-colors flex-shrink-0">
                            <FileText className="w-4 h-4 text-gray-500 group-hover/file:text-white transition-colors" />
                          </div>
                          <span className="text-[14px] font-medium text-gray-700 group-hover/file:text-[#CC0000] flex-1 transition-colors">{file.name}</span>
                          <ChevronRight className="w-4 h-4 text-gray-300 group-hover/file:text-[#CC0000] transition-colors" />
                        </a>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-[13px] text-gray-400 italic text-center">ไม่มีไฟล์</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-5 text-center text-[13px] text-gray-400 font-medium mt-4">
        ระบบประกาศภายในองค์กร &mdash; สงวนลิขสิทธิ์ {new Date().getFullYear()}
      </footer>
    </div>
  );
}
