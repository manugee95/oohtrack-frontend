"use client";
import { useQuery } from "@tanstack/react-query";
import useCredentials from "@/hooks/useCredentials";
import { useRootStore } from "@/components/shared/providers/RootProvider";
import { fetchMonthlyReport } from "@/utils/monthlyCompetitiveReport";

export default function useMonthlyCompetitiveReport(advertiserId: string, month: string) {
  const { accessToken } = useCredentials();
  const { userDetails } = useRootStore();
  return useQuery({
    queryKey: ["monthly-competitive-report", userDetails?.id, userDetails?.role, advertiserId, month],
    queryFn: ({ signal }) => fetchMonthlyReport(advertiserId, month, accessToken!, signal),
    enabled: !!accessToken && !!userDetails && /^\d+$/.test(advertiserId),
    staleTime: 60_000,
    retry: false,
  });
}
