import MonthlyCompetitiveReport from "@/components/page_components/reports/competitive/MonthlyCompetitiveReport";
import { Suspense } from "react";

export default function Page() {
  return <Suspense fallback={<p className="py-10 text-[14px] text-slate-500">Loading competitive report…</p>}><MonthlyCompetitiveReport /></Suspense>;
}
