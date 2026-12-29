"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ApiInstance } from "@/utils";
import useCredentials from "@/hooks/useCredentials";
import { useRootStore } from "@/components/shared/providers/RootProvider";
import Pagination from "@/components/shared/Pagination";
import { reportError } from "@/utils/monthlyCompetitiveReport";

interface AdvertiserPage {
  data: { id: number; name: string; categoryIds?: number[] }[];
  total: number;
  totalPages: number;
  currentPage: number;
}

export default function AdvertisersForCompetitiveReport() {
  const { accessToken } = useCredentials();
  const { userDetails } = useRootStore();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const { data, isPending, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ["competitive-report-advertisers", userDetails?.id, userDetails?.role, page, search],
    queryFn: async ({ signal }) => {
      const response = await ApiInstance.get<AdvertiserPage>("/advertisers", {
        params: { page, search, scope: "competitive-report" },
        headers: { "auth-token": accessToken }, signal,
      });
      return response.data;
    },
    enabled: !!accessToken && !!userDetails,
    placeholderData: keepPreviousData,
    retry: false,
  });

  return <section className="pb-10">
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div><h2 className="text-[21px] font-bold text-slate-900">Monthly competitive intelligence</h2><p className="mt-2 text-[14px] text-slate-500">{userDetails?.role === "CLIENT_AGENCY_USER" ? "Open your advertiser's monthly category and competitor analysis." : userDetails?.role === "ACCOUNT_MANAGER" ? "Select an advertiser linked to one of your assigned clients." : "Select an advertiser to compare activity across its categories."}</p></div>
      <form onSubmit={(event) => { event.preventDefault(); setSearch(draft.trim()); setPage(1); }} className="flex gap-2">
        <label className="sr-only" htmlFor="competitive-advertiser-search">Search advertisers</label><input id="competitive-advertiser-search" type="search" value={draft} onChange={(event) => { setDraft(event.target.value); if (!event.target.value) { setSearch(""); setPage(1); } }} placeholder="Search advertisers" className="min-h-[42px] min-w-0 rounded-xl border border-slate-300 bg-white px-4 text-[14px] outline-none focus:ring-2 focus:ring-amber-200" /><button type="submit" className="rounded-xl bg-slate-900 px-5 text-[13px] font-semibold text-white">Search</button>
      </form>
    </div>
    {error ? <div role="alert" className="my-8 rounded-xl border border-red-200 bg-red-50 p-6 text-[14px] text-red-800"><p>{reportError(error)}</p><button type="button" onClick={() => void refetch()} disabled={isFetching} className="mt-3 font-semibold underline">{isFetching ? "Retrying…" : "Try again"}</button></div>
      : isPending ? <div role="status" aria-label="Loading advertisers" className="my-8 grid gap-5 md:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-[115px] animate-pulse rounded-2xl bg-slate-200" />)}</div>
      : !data?.data.length ? <div className="my-8 rounded-2xl border border-slate-200 bg-white p-8 text-[14px] text-slate-600">{search ? "No advertisers match your search." : "No advertisers are currently linked to your account or assigned clients."}</div>
      : <>
        <p aria-live="polite" className="mt-6 text-[12px] text-slate-500">{isFetching ? "Updating advertisers…" : `${data.total.toLocaleString()} advertisers available`}</p>
        <div className={`my-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3 ${isPlaceholderData ? "opacity-60" : ""}`}>{data.data.map((advertiser) => <Link key={advertiser.id} href={`/reports/competitive/${advertiser.id}`} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-primary hover:shadow-sm focus-visible:outline-primary"><h3 className="text-[17px] font-semibold text-slate-900">{advertiser.name}</h3><p className="mt-2 text-[12px] text-slate-500">Category comparisons · Monthly analysis</p><p className="mt-4 text-[13px] font-semibold text-[#6B5300]">View competitive report <span aria-hidden="true">→</span></p></Link>)}</div>
        {data.totalPages > 1 && <div className={`flex justify-end overflow-x-auto ${isPlaceholderData ? "pointer-events-none opacity-50" : ""}`} aria-busy={isFetching}><Pagination currentPage={page} totalPages={data.totalPages} setCurrentPage={setPage} /></div>}
      </>}
  </section>;
}
