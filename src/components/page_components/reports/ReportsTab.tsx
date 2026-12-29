"use client";
import { useReportStore } from "@/components/shared/providers/ReportsProvider";
import { useRootStore } from "@/components/shared/providers/RootProvider";

export default function ReportsTab() {
  const { currentTab, setCurrentTab } = useReportStore();
  const { userDetails } = useRootStore();
  const tabs = [
    { value: "competitive" as const, label: "Competitive Report" },
    { value: "compliance" as const, label: "Compliance Report" },
    ...(["SUPER_ADMIN", "CHIEF_ACCOUNT_MANAGER", "ACCOUNT_MANAGER"].includes(userDetails?.role || "")
      ? [{ value: "all-competitive" as const, label: "All Competitive Reports" }] : []),
  ];
  return <section className="py-8"><div className="flex w-full items-center gap-6 overflow-x-auto border-b border-[#E0E0E0]" aria-label="Report sections">
    {tabs.map((tab) => <button type="button" key={tab.value} onClick={() => setCurrentTab(tab.value)} aria-pressed={currentTab === tab.value} className={`whitespace-nowrap border-b-[1.5px] p-[10px] text-2xl transition ${currentTab === tab.value ? "border-primary font-bold text-primary" : "border-transparent font-medium text-[#868686]"}`}>{tab.label}</button>)}
  </div></section>;
}
