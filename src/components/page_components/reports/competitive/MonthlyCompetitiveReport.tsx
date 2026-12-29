"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import useCredentials from "@/hooks/useCredentials";
import useMonthlyCompetitiveReport from "@/hooks/useMonthlyCompetitiveReport";
import Pagination from "@/components/shared/Pagination";
import type { ActivityDistribution, AdvertiserRanking, MonthlyCompetitiveReport as Report, ReportFormat, ReportObservation } from "@/types/monthlyCompetitiveReport";
import { currentReportMonth, downloadMonthlyReport, isReportMonth, observationShare, reportError, shareMovement } from "@/utils/monthlyCompetitiveReport";

const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white p-6 md:p-8";
const control = "min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[14px] outline-none focus:border-primary focus:ring-2 focus:ring-amber-100 disabled:cursor-wait disabled:opacity-50";
const count = (value: number) => value.toLocaleString("en-GB");

function Metric({ title, value, note }: { title: string; value: string; note: string }) {
  return <div className={panel}>
    <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">{title}</p>
    <p className="mt-3 text-[32px] font-bold leading-tight text-slate-900">{value}</p>
    <p className="mt-2 text-[12px] text-slate-500">{note}</p>
  </div>;
}

function Legend() {
  return <div className="flex flex-wrap gap-5 text-[12px] text-slate-600">
    <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-primary" />Selected advertiser</span>
    <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-violet-800" />Competitors combined</span>
  </div>;
}

function Distribution({ title, rows }: { title: string; rows: ActivityDistribution[] }) {
  const maximum = Math.max(1, ...rows.map((row) => row.total));
  return <section className={panel}>
    <h4 className="text-[17px] font-bold text-slate-900">{title}</h4>
    <p className="mb-5 mt-1 text-[12px] text-slate-500">Top eight by recorded observations</p>
    {rows.length ? <ul className="space-y-5">{rows.slice(0, 8).map((row) => <li key={row.name}>
      <div className="mb-1 flex justify-between gap-4 text-[13px]"><span className="text-slate-700">{row.name}</span><span className="font-semibold tabular-nums">{count(row.total)}</span></div>
      <div role="img" aria-label={`${row.name}: ${row.subject} subject observations and ${row.competitors} competitor observations`} className="flex h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="bg-primary" style={{ width: `${row.subject / maximum * 100}%` }} />
        <div className="bg-violet-800" style={{ width: `${row.competitors / maximum * 100}%` }} />
      </div>
      <p className="mt-1 text-[11px] text-slate-500">Subject {row.subject} · Competitors {row.competitors}</p>
    </li>)}</ul> : <p className="py-8 text-[14px] text-slate-500">No observations recorded for this category.</p>}
  </section>;
}

function Ranking({ rows, advertiser }: { rows: AdvertiserRanking[]; advertiser: string }) {
  return <div className="w-full min-w-0 max-w-full overflow-x-auto rounded-xl border border-slate-200" style={{ contain: "inline-size layout paint" }}>
    <table className="w-full min-w-[700px] text-left text-[13px]">
      <caption className="sr-only">Monthly advertiser ranking for {advertiser}&apos;s selected category</caption>
      <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr>
        {["Advertiser", "Rank", "This month", "Previous month", "Observed share", "Change", "States"].map((label) => <th key={label} scope="col" className="px-4 py-4 font-semibold">{label}</th>)}
      </tr></thead>
      <tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.advertiserId ?? row.advertiser} className={row.isSubject ? "bg-primary/10 font-semibold" : "bg-white"}>
        <th scope="row" className="px-4 py-4 font-medium"><span className={row.isSubject ? "text-[#6B5300]" : "text-slate-800"}>{row.advertiser}</span>{row.isSubject && <span className="ml-2 rounded-full bg-primary/20 px-2 py-1 text-[10px] text-[#6B5300]">Subject</span>}</th>
        <td className="px-4 py-4">{row.rank ?? "—"}</td><td className="px-4 py-4 tabular-nums">{count(row.observations)}</td>
        <td className="px-4 py-4 tabular-nums">{count(row.previousObservations)}</td><td className="px-4 py-4 tabular-nums">{observationShare(row.shareOfObservations)}</td>
        <td className="whitespace-nowrap px-4 py-4 tabular-nums">{row.shareChangePoints === null ? "N/A" : shareMovement(row.shareChangePoints)}</td>
        <td className="px-4 py-4 tabular-nums">{row.states}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function PhotoLink({ url, label }: { url: string | null | undefined; label: string }) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-[#6B5300] underline decoration-primary underline-offset-4 hover:decoration-[#6B5300]">{label}<span className="sr-only"> (opens in a new tab)</span></a>;
}

function ObservationRows({ rows, subjectId, showReason = false }: { rows: ReportObservation[]; subjectId: number; showReason?: boolean }) {
  return <div className="w-full min-w-0 max-w-full overflow-x-auto" style={{ contain: "inline-size layout paint" }}><table className="w-full min-w-[1020px] text-left text-[13px]">
    <caption className="sr-only">Monthly observation register with source-specific detail and photo links</caption>
    <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr>{["Advertiser / Brand", "Category", "Source / Status", "Location / Format", "Uploaded", "Evidence", ...(showReason ? ["Mapping issue"] : [])].map((label) => <th scope="col" key={label} className="px-4 py-4">{label}</th>)}</tr></thead>
    <tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={`${row.source}-${row.id}`}>
      <th scope="row" className="max-w-[240px] px-4 py-4 font-normal"><p className="font-semibold text-slate-800">{row.advertiser}{row.advertiserId === subjectId && <span className="ml-2 text-[10px] text-[#6B5300]">Subject</span>}</p><p className="text-slate-500">{row.brand || "No brand specified"}</p></th>
      <td className="px-4 py-4 text-slate-600">{row.category || "Unclassified"}</td>
      <td className="px-4 py-4"><span className={`inline-block rounded-full px-3 py-1 text-[11px] font-medium ${row.source === "compliance" ? "bg-blue-50 text-blue-800" : "bg-violet-50 text-violet-800"}`}>{row.source === "compliance" ? "Compliance" : "Competitive"}</span><p className="mt-1 text-[11px] capitalize text-slate-500">{row.status}</p></td>
      <td className="px-4 py-4"><p>{[row.city, row.state].filter(Boolean).join(", ") || "Not recorded"}</p><p className="text-[12px] text-slate-500">{row.boardType || "No format recorded"}</p></td>
      <td className="whitespace-nowrap px-4 py-4 text-slate-600"><time dateTime={row.date}>{new Date(row.date).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "2-digit", month: "short", year: "numeric" })}</time></td>
      <td className="px-4 py-4"><div className="flex min-w-[140px] flex-col gap-2">
        {(row.source === "competitive" || row.siteAssignmentId) && <Link href={row.source === "compliance" ? `/campaigns/site-report/${row.siteAssignmentId}` : `/reports/competitive/details/${row.id}`} className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4">View {row.source} report</Link>}
        <PhotoLink url={row.closeShotUrl || row.imageUrls[0]} label={row.closeShotUrl ? "Close shot" : "Photo"} />
        <PhotoLink url={row.longShotUrl} label="Long shot" />
        <details className="text-[12px] text-slate-500"><summary className="cursor-pointer">Metadata</summary><p className="mt-1">Captured: {row.dateCaptured ? new Date(row.dateCaptured).toLocaleString("en-GB", { timeZone: "Africa/Lagos" }) : "Not available"}</p><p>GPS: {row.latitude || row.longitude ? `${row.latitude}, ${row.longitude}` : "Not available"}</p><p>Reference: {row.source}-{row.id}</p></details>
      </div></td>{showReason && <td className="max-w-[260px] px-4 py-4 text-slate-600">{row.reason}</td>}
    </tr>)}</tbody>
  </table></div>;
}

function ReportContent({ report }: { report: Report }) {
  const [activeCategoryId, setActiveCategoryId] = useState(String(report.categories[0]?.id || ""));
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const [party, setParty] = useState("all");
  const [evidenceCategory, setEvidenceCategory] = useState("all");
  const [page, setPage] = useState(1);
  const active = report.categories.find((category) => String(category.id) === activeCategoryId);
  const subject = report.summary.subject;
  const observations = useMemo(() => {
    const term = search.trim().toLowerCase();
    return report.observations.filter((row) =>
      (source === "all" || row.source === source) &&
      (party === "all" || (row.advertiserId === report.advertiser.id) === (party === "subject")) &&
      (evidenceCategory === "all" || row.category === evidenceCategory) &&
      (!term || [row.advertiser, row.brand, row.city, row.state, row.boardType, row.siteCode, String(row.id)].some((v) => v.toLowerCase().includes(term)))
    );
  }, [report, search, source, party, evidenceCategory]);
  const totalPages = Math.max(1, Math.ceil(observations.length / 10));
  const safePage = Math.min(page, totalPages);
  const pageRows = observations.slice((safePage - 1) * 10, safePage * 10);
  const resetFilters = () => { setSearch(""); setSource("all"); setParty("all"); setEvidenceCategory("all"); setPage(1); };

  return <div className="space-y-7 pb-12">
    {report.period.isPartialMonth && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-4 text-[13px] text-amber-900"><strong>Month in progress.</strong> These results cover activity recorded so far. Comparisons use the full previous month and are provisional.</div>}
    {report.period.isFutureMonth && <div role="status" className="rounded-xl border border-blue-200 bg-blue-50 px-6 py-4 text-[13px] text-blue-900">This reporting month has not started.</div>}
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <Metric title="Your observations" value={count(subject.observations)} note={`${subject.compliance} compliance · ${subject.competitive} competitive`} />
      <Metric title="Share of observations" value={observationShare(subject.shareOfObservations)} note={`${shareMovement(subject.shareChangePoints)} vs previous month`} />
      <Metric title="Observed competitors" value={count(report.summary.competitorsObserved)} note={`Across ${report.summary.categories} linked categories`} />
      <Metric title="Total recorded activity" value={count(report.summary.observations)} note={`${count(report.summary.previousObservations)} observations in previous month`} />
    </div>
    <p className="text-[12px] text-slate-500">An observation is one submitted report, not a unique physical site. Observation shares do not measure market share, advertising spend or audience reach.</p>

    <section className={`${panel} overflow-hidden !p-0`}>
      <div className="p-6 md:p-8"><h2 className="text-[20px] font-bold text-slate-900">Category performance</h2><p className="mt-1 text-[13px] text-slate-500">Every linked category, including those without recorded activity. Select a category to explore its competitors.</p></div>
      {report.categories.length ? <div className="w-full min-w-0 max-w-full overflow-x-auto" style={{ contain: "inline-size layout paint" }}><table className="w-full min-w-[750px] text-left text-[13px]">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr>{["Category", "Your observations", "All observations", "Your share", "Monthly change", "Observed rivals"].map((label) => <th scope="col" key={label} className="px-6 py-4">{label}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">{report.categories.map((category) => <tr key={category.id} className={String(category.id) === activeCategoryId ? "bg-primary/10" : ""}>
          <th scope="row" className="px-6 py-4"><button type="button" aria-pressed={String(category.id) === activeCategoryId} onClick={() => setActiveCategoryId(String(category.id))} className="text-left font-semibold text-[#6B5300] underline decoration-primary underline-offset-4">{category.name}</button></th>
          <td className="px-6 py-4 tabular-nums">{category.subject.observations}</td><td className="px-6 py-4 tabular-nums">{category.observations}</td><td className="px-6 py-4 tabular-nums">{observationShare(category.subject.shareOfObservations)}</td>
          <td className="whitespace-nowrap px-6 py-4">{category.subject.shareChangePoints === null ? "N/A" : shareMovement(category.subject.shareChangePoints)}</td><td className="px-6 py-4">{category.competitorsObserved}</td>
        </tr>)}</tbody>
      </table></div> : <div className="px-8 pb-8 text-[14px] text-slate-500">No categories are linked to this advertiser yet. Category comparisons will appear when its advertiser or brand categories are mapped.</div>}
    </section>

    {active && <section aria-label="Selected category analysis" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[11px] font-semibold uppercase tracking-widest text-[#6B5300]">Category intelligence</p><h2 className="text-[24px] font-bold text-slate-900">{active.name}</h2></div>
        <label className="flex flex-col gap-1 text-[12px] text-slate-500">Explore a category<select value={activeCategoryId} onChange={(event) => setActiveCategoryId(event.target.value)} className={control}>{report.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className={panel}><h3 className="text-[17px] font-bold text-slate-900">What the data shows</h3><ul className="mt-4 space-y-4 text-[14px] leading-relaxed text-slate-600">{active.insights.map((insight) => <li key={insight} className="border-l-2 border-primary pl-4">{insight}</li>)}</ul></div>
        <div className={`${panel} !border-violet-200 !bg-violet-50/30`}><h3 className="text-[17px] font-bold text-slate-900">Recommended actions</h3><p className="mt-1 text-[12px] text-slate-500">Validate these opportunities before making investment decisions.</p><ol className="mt-4 list-inside list-decimal space-y-4 text-[14px] leading-relaxed text-slate-600">{active.recommendedActions.map((action) => <li key={action}>{action}</li>)}</ol></div>
      </div>
      <div className={panel}><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-[18px] font-bold text-slate-900">Advertiser comparison</h3><p className="mt-1 text-[12px] text-slate-500">{active.observations} observations · {active.competitorsObserved} active competitors · Ties share the same rank</p></div><span className="rounded-full bg-slate-100 px-4 py-2 text-[12px] text-slate-600">Previous month: {report.period.previousMonth}</span></div>
        <Ranking rows={active.ranking} advertiser={report.advertiser.name} />
        {active.registeredAdvertisers.some((a) => !a.isSubject && !a.observations) && <details className="mt-5 text-[13px] text-slate-600"><summary className="cursor-pointer font-medium">Registered advertisers without recorded monthly activity ({active.registeredAdvertisers.filter((a) => !a.isSubject && !a.observations).length})</summary><p className="mt-2 text-[12px] text-slate-500">Registration does not confirm activity or absence in this month.</p><div className="mt-3 flex max-h-[200px] flex-wrap gap-2 overflow-y-auto">{active.registeredAdvertisers.filter((a) => !a.isSubject && !a.observations).map((a) => <span key={a.id} className="rounded-full border border-slate-200 px-3 py-1">{a.name}</span>)}</div></details>}
      </div>
      <Legend />
      <div className="grid gap-5 lg:grid-cols-2"><Distribution title="State coverage" rows={active.geography} /><Distribution title="Board formats" rows={active.formats} /></div>
      <details className={panel}><summary className="cursor-pointer text-[16px] font-semibold text-slate-800">Explore cities and brands</summary><div className="mt-6 grid gap-5 lg:grid-cols-2"><Distribution title="City coverage" rows={active.cities} /><Distribution title="Brand activity" rows={active.brands} /></div></details>
    </section>}

    <section className={`${panel} !p-0`}>
      <div className="p-6 md:p-8"><h2 className="text-[20px] font-bold text-slate-900">Monthly evidence register</h2><p className="mt-1 text-[13px] text-slate-500">Compliance and competitive observations from the same month. Downloaded reports include the full advertiser/month, regardless of these filters.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="flex flex-col gap-1 text-[12px] text-slate-500">Search evidence<input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Advertiser, brand, location…" className={control} /></label>
          <label className="flex flex-col gap-1 text-[12px] text-slate-500">Category<select value={evidenceCategory} onChange={(e) => { setEvidenceCategory(e.target.value); setPage(1); }} className={control}><option value="all">All categories</option>{report.categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}</select></label>
          <label className="flex flex-col gap-1 text-[12px] text-slate-500">Report source<select value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }} className={control}><option value="all">Both sources</option><option value="compliance">Compliance</option><option value="competitive">Competitive</option></select></label>
          <label className="flex flex-col gap-1 text-[12px] text-slate-500">Advertiser group<select value={party} onChange={(e) => { setParty(e.target.value); setPage(1); }} className={control}><option value="all">Subject and competitors</option><option value="subject">Subject only</option><option value="competitors">Competitors only</option></select></label>
          <button type="button" onClick={resetFilters} className={`${control} mt-auto font-medium text-slate-600 hover:bg-slate-50`}>Clear filters</button>
        </div>
        <p aria-live="polite" className="mt-4 text-[12px] text-slate-500">{count(observations.length)} matching observations{observations.length ? ` · Showing ${(safePage - 1) * 10 + 1}–${Math.min(safePage * 10, observations.length)}` : ""}</p>
      </div>
      {pageRows.length ? <ObservationRows rows={pageRows} subjectId={report.advertiser.id} /> : <div className="px-8 pb-10 text-[14px] text-slate-500">{report.observations.length ? "No observations match these filters." : "No classified observations were recorded for this advertiser's categories in this month. Try an earlier month or review the mapping notes below."}</div>}
      {totalPages > 1 && <div className="flex justify-end overflow-x-auto border-t border-slate-100 p-5"><Pagination currentPage={safePage} totalPages={totalPages} setCurrentPage={setPage} /></div>}
    </section>

    {!!report.unclassifiedSubjectReports.length && <details className={`${panel} !border-amber-200`}><summary className="cursor-pointer text-[16px] font-semibold text-amber-900">Unclassified subject compliance records ({report.unclassifiedSubjectReports.length})</summary><p className="mb-4 mt-3 text-[13px] text-slate-600">These records could not be assigned to one category. They are excluded from comparison metrics and included in the Excel download.</p><ObservationRows rows={report.unclassifiedSubjectReports} subjectId={report.advertiser.id} showReason /></details>}
    <section className="grid gap-5 lg:grid-cols-2">
      <details className={panel}><summary className="cursor-pointer text-[16px] font-semibold text-slate-800">Data quality and review status</summary><ul className="mt-4 list-inside list-disc space-y-3 text-[13px] leading-relaxed text-slate-600">{report.dataQuality.warnings.map((warning) => <li key={warning}>{warning}</li>)}<li>{report.dataQuality.unclassifiedComplianceAcrossCurrentMonth} compliance records could not be classified in the scanned month.</li><li>{report.dataQuality.disapprovedExcludedAcrossTwoMonths} disapproved compliance records excluded across both months.</li></ul><div className="mt-4 flex flex-wrap gap-3">{Object.entries(report.summary.complianceStatusCounts).map(([status, total]) => <span key={status} className="rounded-full bg-slate-100 px-3 py-1 text-[12px] capitalize text-slate-600">{status}: {total}</span>)}</div></details>
      <details className={panel}><summary className="cursor-pointer text-[16px] font-semibold text-slate-800">How this report is calculated</summary><ol className="mt-4 list-inside list-decimal space-y-3 text-[13px] leading-relaxed text-slate-600">{report.methodology.map((definition) => <li key={definition}>{definition}</li>)}</ol></details>
    </section>
  </div>;
}

export default function MonthlyCompetitiveReport() {
  const { advertiserId } = useParams<{ advertiserId: string }>();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const monthParam = searchParams.get("month");
  const month = isReportMonth(monthParam) ? monthParam : currentReportMonth();
  const { accessToken } = useCredentials();
  const { data: report, isPending, isFetching, error, refetch } = useMonthlyCompetitiveReport(advertiserId, month);
  const [exporting, setExporting] = useState<ReportFormat | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  function changeMonth(value: string) {
    if (!isReportMonth(value)) return;
    const query = new URLSearchParams(searchParams.toString());
    query.set("month", value);
    setDownloadError("");
    router.replace(`${pathname}?${query}`, { scroll: false });
  }

  async function download(format: ReportFormat) {
    if (!report || !accessToken || controller.current) return;
    const request = new AbortController();
    controller.current = request;
    setExporting(format);
    setDownloadError("");
    try {
      await downloadMonthlyReport({ advertiserId, advertiserName: report.advertiser.name, month, format, token: accessToken, signal: request.signal });
    } catch (error) {
      if (!axios.isCancel(error) && !request.signal.aborted) setDownloadError(reportError(error));
    } finally {
      controller.current = null;
      if (!request.signal.aborted) setExporting(null);
    }
  }

  return <div className="w-full min-w-0 max-w-full py-8 text-slate-800">
    <Link href="/reports" className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600 hover:text-slate-900"><span aria-hidden="true">←</span> All reports</Link>
    <header className="my-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center md:p-8">
      <div><p className="text-[11px] font-semibold uppercase tracking-widest text-[#6B5300]">Monthly competitive intelligence</p><h1 className="mt-2 break-words text-[26px] font-bold leading-tight text-slate-900 md:text-[30px]">{report?.advertiser.name || "Competitive report"}</h1><p className="mt-2 text-[13px] text-slate-500">{report?.period.label || month} · Category performance and competitor activity</p></div>
      <Image src="/itrak-logo.png" alt="iTrak Billboard Tracking" width={200} height={86} className="h-auto w-[200px] shrink-0 self-start" />
    </header>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <label className="flex flex-col gap-1 text-[12px] font-medium text-slate-600">Reporting month (Lagos)<input type="month" min="2000-01" max={currentReportMonth()} value={month} disabled={!!exporting} onChange={(e) => changeMonth(e.target.value)} className={control} /></label>
      <div className="flex flex-wrap items-center gap-2" aria-label="Download full monthly report">{([['xlsx', 'Excel'], ['pdf', 'PDF'], ['pptx', 'PowerPoint']] as const).map(([format, label]) => <button key={format} type="button" disabled={!report || !!exporting || isPending || !!error} onClick={() => void download(format)} aria-busy={exporting === format} className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-[13px] font-semibold text-slate-700 transition hover:border-primary hover:text-[#6B5300] disabled:cursor-not-allowed disabled:opacity-50">{exporting === format ? `Preparing ${label}…` : `Download ${label}`}</button>)}</div>
    </div>
    {downloadError && <div role="alert" className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-[13px] text-red-800"><p>{downloadError}</p><button type="button" aria-label="Dismiss download error" onClick={() => setDownloadError("")} className="font-bold">×</button></div>}
    {error ? <section role="alert" className={panel}><h2 className="text-[18px] font-bold">Unable to load this report</h2><p className="my-4 text-[14px] text-slate-600">{reportError(error)}</p><button type="button" disabled={isFetching} onClick={() => void refetch()} className={`${control} font-semibold text-[#6B5300]`}>{isFetching ? "Retrying…" : "Try again"}</button></section>
      : isPending ? <div role="status" aria-label="Loading monthly report" className="space-y-5"><p className="text-[14px] text-slate-500">Loading monthly report…</p><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-[130px] animate-pulse rounded-2xl bg-slate-200" />)}</div><div className="h-[320px] animate-pulse rounded-2xl bg-slate-200" /></div>
      : report ? <><div aria-live="polite" className="mb-4 text-[11px] text-slate-400">{isFetching ? "Refreshing observations…" : `Updated ${new Date(report.period.generatedAt).toLocaleString("en-GB", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" })} (Lagos)`}</div><ReportContent key={`${advertiserId}-${month}`} report={report} /></> : null}
  </div>;
}
