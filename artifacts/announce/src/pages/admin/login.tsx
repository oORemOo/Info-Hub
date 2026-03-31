import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useVerifyAdminPassword } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const verify = useVerifyAdminPassword();

  useEffect(() => {
    if (localStorage.getItem("adminAuth") === "true") {
      setLocation("/admin");
    }
  }, [setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verify.mutate(
      { data: { password } },
      {
        onSuccess: (data) => {
          if (data.success) {
            localStorage.setItem("adminAuth", "true");
            toast({ title: "เข้าสู่ระบบสำเร็จ (Login successful)" });
            setLocation("/admin");
          } else {
            toast({
              title: "รหัสผ่านไม่ถูกต้อง (Invalid password)",
              variant: "destructive",
            });
          }
        },
        onError: () => {
          toast({
            title: "เกิดข้อผิดพลาด (Error)",
            description: "โปรดลองใหม่อีกครั้ง",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#CC0000] rounded-full mx-auto mb-5 flex items-center justify-center shadow">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-black tracking-tight">ผู้ดูแลระบบ (Admin)</h1>
          <p className="text-[15px] font-medium text-gray-500 mt-2">กรุณาใส่รหัสผ่านเพื่อเข้าสู่ระบบจัดการประกาศ</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-black font-semibold">รหัสผ่าน (Password)</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="h-12 border-gray-300 focus-visible:ring-[#CC0000]"
            />
          </div>
          <Button
            type="submit"
            className="w-full h-12 bg-[#CC0000] hover:bg-[#AA0000] text-white font-semibold text-[16px] shadow-sm transition-all"
            disabled={verify.isPending}
          >
            {verify.isPending ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ (Login)"}
          </Button>
        </form>
        <div className="mt-8 text-center">
          <Button variant="link" onClick={() => setLocation("/")} className="text-gray-500 hover:text-black">
            &larr; กลับสู่หน้าหลัก
          </Button>
        </div>
      </div>
    </div>
  );
}
