import axios from "axios";
import { ApiInstance } from "@/utils";
import type { MonthlyCompetitiveReport, ReportFormat } from "@/types/monthlyCompetitiveReport";

export function currentReportMonth(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos", year: "numeric", month: "2-digit",
  }).formatToParts(now);
  return `${parts.find((p) => p.type === "year")!.value}-${parts.find((p) => p.type === "month")!.value}`;
}

export const isReportMonth = (value: string | null): value is string =>
  !!value && /^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(value);

export const observationShare = (value: number | null | undefined) =>
  value === null || value === undefined ? "N/A" : `${value.toFixed(1)}%`;

export const shareMovement = (value: number | null | undefined) =>
  value === null || value === undefined ? "No prior comparison" : `${value > 0 ? "+" : ""}${value.toFixed(1)} pp`;

export function reportError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      return error.response?.data?.error || "You do not have access to this advertiser's report. Sign in with an authorized account.";
    }
    if (error.response?.status === 404) return "This advertiser's monthly report could not be found.";
    const data = error.response?.data;
    if (data && !(data instanceof Blob)) return data.error || data.message || "Unable to load the competitive report.";
    if (!error.response) return "Unable to reach the reporting service. Check your connection and try again.";
  }
  return error instanceof Error ? error.message : "Unable to load the competitive report.";
}

export async function fetchMonthlyReport(advertiserId: string, month: string, token: string, signal?: AbortSignal) {
  const response = await ApiInstance.get<{ data: MonthlyCompetitiveReport }>(
    `/advertisers/${advertiserId}/competitive-report`,
    { params: { month }, headers: { "auth-token": token }, signal }
  );
  const report = response.data?.data;
  if (!report?.advertiser || !report.summary?.subject || !Array.isArray(report.categories) || !Array.isArray(report.observations)) {
    throw new Error("The reporting service returned an incomplete report. Please try again.");
  }
  return report;
}

export async function downloadMonthlyReport({ advertiserId, advertiserName, month, format, token, signal }: {
  advertiserId: string; advertiserName: string; month: string; format: ReportFormat; token: string; signal?: AbortSignal;
}) {
  let response;
  try {
    response = await ApiInstance.get<Blob>(`/advertisers/${advertiserId}/competitive-report`, {
      params: { month, format }, headers: { "auth-token": token }, responseType: "blob", signal,
    });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      let message = "Unable to download this report. Please try again.";
      try {
        const body = JSON.parse(await error.response.data.text());
        message = body.error || body.message || message;
      } catch { /* Keep a readable fallback for non-JSON errors. */ }
      throw new Error(message);
    }
    throw error;
  }
  if (signal?.aborted) return;
  if (!response.data.size) throw new Error("The reporting service returned an empty file.");
  if (String(response.headers["content-type"]).includes("json")) {
    const body = JSON.parse(await response.data.text());
    throw new Error(body.error || "The report could not be generated.");
  }
  const name = advertiserName.replace(/[^a-zA-Z0-9]+/g, "-").slice(0, 70) || "advertiser";
  const disposition = String(response.headers["content-disposition"] || "");
  const serverName = /filename="([^"]+)"/i.exec(disposition)?.[1];
  const filename = serverName?.replace(/[\\/\r\n]/g, "-") || `MediaTrak-${name}-${month}-competitive-report.${format}`;
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
