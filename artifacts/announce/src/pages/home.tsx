import { useState } from "react";
import { useGetAnnouncements, useGetManuals } from "@workspace/api-client-react";
import { FileText, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type TabType = "all" | "announcement" | "order" | "manual";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("all");

  const params = activeTab === "announcement" || activeTab === "order"
    ? { type: activeTab as "announcement" | "order" }
    : undefined;

  const { data: announcements, isLoading: isLoadingAnnouncements } = useGetAnnouncements(params);
  const { data: manuals, isLoading: isLoadingManuals } = useGetManuals();

  const tabs = [
    { id: "all", label: "ทั้งหมด" },
    { id: "announcement", label: "ประกาศ" },
    { id: "order", label: "คำสั่ง" },
    { id: "manual", label: "อื่นๆ (แบบฟอร์ม ต่างๆ) - Manual" },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-10 px-4 sm:px-6">
      <div className="w-full max-w-5xl bg-white shadow border border-gray-200 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-[#CC0000] text-white py-6 px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">ระบบประกาศ (Announcement System)</h1>
            <p className="text-white/80 mt-1 text-sm font-medium">เอกสาร ประกาศ และคำสั่งภายในองค์กร</p>
          </div>
          <div className="hidden sm:block">
            <div className="w-12 h-12 bg-white/15 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-white overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`px-6 py-4 text-[15px] font-semibold whitespace-nowrap transition-colors border-b-[3px] ${
                activeTab === tab.id
                  ? "border-[#CC0000] text-[#CC0000] bg-white"
                  : "border-transparent text-gray-500 hover:text-black hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="flex justify-end border-b-2 border-gray-100 pb-3 mb-6">
            <span className="text-sm font-bold text-black uppercase tracking-wider">Last Update</span>
          </div>

          <div className="space-y-8">
            {isLoadingAnnouncements || isLoadingManuals ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-md bg-gray-100" />
                ))}
              </div>
            ) : (
              <>
                {(activeTab === "all" || activeTab === "announcement" || activeTab === "order") && (
                  <div className="space-y-0 divide-y divide-gray-100">
                    {announcements?.filter(a => activeTab === "all" || a.type === activeTab).map((item) => (
                      <div key={`ann-${item.id}`} className="py-5 hover:bg-gray-50 transition-colors group px-2 rounded-md">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="mt-2 w-2.5 h-2.5 bg-[#CC0000] rounded-sm shrink-0" />
                            <div className="flex-1">
                              <h3 className="text-[16px] font-semibold text-black group-hover:text-[#CC0000] transition-colors leading-snug">
                                {item.title}
                              </h3>
                              {item.files && item.files.length > 0 && (
                                <div className="mt-3 space-y-2.5">
                                  {item.files.map((file) => (
                                    <a
                                      key={file.id}
                                      href={file.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-2.5 text-[14px] text-gray-600 hover:text-[#CC0000] ml-1.5"
                                    >
                                      <div className="w-1.5 h-1.5 bg-[#CC0000]/70 rotate-45 shrink-0" />
                                      <span className="underline-offset-4 hover:underline decoration-gray-300 hover:decoration-[#CC0000]">{file.name}</span>
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="text-[14px] font-medium text-gray-600 shrink-0 font-mono tracking-tight bg-gray-50 px-2.5 py-1 rounded border border-gray-100">
                            {item.date}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!announcements || announcements.filter(a => activeTab === "all" || a.type === activeTab).length === 0) && activeTab !== "manual" && (
                      <div className="py-16 text-center text-gray-400 font-medium">
                        ไม่พบข้อมูล (No announcements found)
                      </div>
                    )}
                  </div>
                )}

                {(activeTab === "all" || activeTab === "manual") && (
                  <div className="space-y-10 mt-8">
                    {manuals?.map((group) => (
                      <div key={`man-${group.id}`} className="bg-white">
                        <div className="flex justify-between items-center border-b-[3px] border-black pb-3 mb-4">
                          <h3 className="text-lg font-bold text-black flex items-center gap-2">
                            <BookIcon className="w-5 h-5 text-[#CC0000]" />
                            {group.title}
                          </h3>
                          <span className="text-[14px] font-medium text-gray-600 font-mono tracking-tight bg-gray-50 px-2.5 py-1 rounded border border-gray-100">
                            {group.date}
                          </span>
                        </div>
                        <div className="space-y-1.5 pl-1">
                          {group.files?.map((file) => (
                            <a
                              key={file.id}
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-3 py-2.5 px-3 rounded-md hover:bg-red-50 group/file transition-all border border-transparent hover:border-red-100"
                            >
                              <div className="w-1.5 h-1.5 bg-[#CC0000]/70 rotate-45 shrink-0" />
                              <span className="text-[15px] font-medium text-gray-700 group-hover/file:text-[#CC0000] flex-1">{file.name}</span>
                              <ChevronRight className="w-4 h-4 text-gray-300 opacity-0 group-hover/file:opacity-100 transition-opacity transform group-hover/file:translate-x-1" />
                            </a>
                          ))}
                          {(!group.files || group.files.length === 0) && (
                            <div className="text-sm text-gray-400 italic py-3 px-3">ไม่มีไฟล์ (No files)</div>
                          )}
                        </div>
                      </div>
                    ))}
                    {(!manuals || manuals.length === 0) && activeTab === "manual" && (
                      <div className="py-16 text-center text-gray-400 font-medium">
                        ไม่พบข้อมูล (No manuals found)
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function BookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}
