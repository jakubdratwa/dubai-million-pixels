import dynamic from "next/dynamic";
import { WelcomeSidebar } from "@/components/WelcomeSidebar";

const DubaiMap = dynamic(() => import("@/components/DubaiMap"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <div className="text-xl text-gray-700">Ładowanie mapy Dubaju...</div>
      </div>
    </div>
  ),
});

export default function Home() {
  return (
    <div className="flex h-screen pt-16 overflow-hidden">
      <div className="hidden lg:block">
        <WelcomeSidebar />
      </div>
      <div className="flex-1 relative">
        <DubaiMap />
      </div>
    </div>
  );
}
