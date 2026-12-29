export type ReportSource = "compliance" | "competitive";
export type ReportFormat = "xlsx" | "pdf" | "pptx";

export interface AdvertiserRanking {
  advertiserId: number | null;
  advertiser: string;
  isSubject: boolean;
  observations: number;
  previousObservations: number;
  compliance: number;
  competitive: number;
  states: number;
  cities: number;
  brands: number;
  shareOfObservations: number | null;
  previousShareOfObservations: number | null;
  observationChange: number;
  observationChangePercent: number | null;
  shareChangePoints: number | null;
  rank: number | null;
}

export interface ActivityDistribution {
  name: string;
  subject: number;
  competitors: number;
  total: number;
}

export interface CompetitiveCategory {
  id: number;
  ids: number[];
  name: string;
  observations: number;
  previousObservations: number;
  subject: AdvertiserRanking;
  competitorsObserved: number;
  ranking: AdvertiserRanking[];
  geography: ActivityDistribution[];
  cities: ActivityDistribution[];
  formats: ActivityDistribution[];
  brands: ActivityDistribution[];
  insights: string[];
  recommendedActions: string[];
  registeredAdvertisers: { id: number; name: string; isSubject: boolean; observations: number }[];
}

export interface ReportObservation {
  source: ReportSource;
  id: number;
  advertiserId: number | null;
  advertiserKey: string;
  advertiser: string;
  brand: string;
  category?: string;
  categoryKey?: string;
  date: string;
  status: string;
  boardType: string;
  state: string;
  city: string;
  region: string;
  siteCode: string;
  siteAssignmentId?: number | null;
  address: string;
  imageUrls: string[];
  closeShotUrl: string | null;
  longShotUrl: string | null;
  latitude: number;
  longitude: number;
  dateCaptured: string | null;
  categoryMapping: string;
  reason?: string;
}

export interface MonthlyCompetitiveReport {
  advertiser: { id: number; name: string };
  period: {
    month: string;
    previousMonth: string;
    label: string;
    timezone: string;
    generatedAt: string;
    isPartialMonth: boolean;
    isFutureMonth: boolean;
  };
  summary: {
    observations: number;
    previousObservations: number;
    subject: AdvertiserRanking;
    categories: number;
    competitorsObserved: number;
    compliance: number;
    competitive: number;
    complianceStatusCounts: Record<string, number>;
    subjectUnclassifiedCompliance: number;
  };
  ranking: AdvertiserRanking[];
  categories: CompetitiveCategory[];
  geography: ActivityDistribution[];
  formats: ActivityDistribution[];
  observations: ReportObservation[];
  unclassifiedSubjectReports: ReportObservation[];
  dataQuality: {
    warnings: string[];
    disapprovedExcludedAcrossTwoMonths: number;
    unclassifiedComplianceAcrossCurrentMonth: number;
  };
  methodology: string[];
}
