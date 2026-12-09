export interface LoginData {
	email: string;
	password: string;
}

export interface User {
	firstname?: string;
	lastname?: string;
	email: string;
	phone: string;
	address: string;
	password?: string;
	name?: string | number;
	id?: number;
	profilePicture?: string;
	status?: boolean;
}

export type Role =
	| "CHIEF_ACCOUNT_MANAGER"
	| "ACCOUNT_MANAGER"
	| "SUPER_ADMIN"
	| "CLIENT_AGENCY_USER"
	| "FIELD_AUDITOR";

export interface DashboardUser extends User {
	role: Role;
	advertiser?: Advertiser;
}

export interface AccountManager extends User {
	role: "CHIEF_ACCOUNT_MANAGER" | "ACCOUNT_MANAGER" | "SUPER_ADMIN";
	clientIds?: number[];
	clients?: Array<number | string | Client>;
	assignedClients?: Array<number | string | Client>;
}

export interface FieldAuditor extends User {
	role: "FIELD_AUDITOR";
	statesCovered: number[] | State[];
	citiesCovered?: number[] | City[];
}

export interface Client extends User {
	role: "CLIENT_AGENCY_USER";
	industryId?: string | Industry;
	industry?: Industry;
	additionalEmail: string[];
	advertiser?: Advertiser;
	clientManagerAssignment?: unknown;
}

export interface Industry {
	id?: number;
	name: string;
}

export interface State {
	id?: number;
	name: string;
	regionId: number | string;
}

export interface Region {
	id?: number;
	name: string;
}

export interface City {
	id?: number;
	name: string;
	stateId: number | string;
}

export interface Advertiser {
	id?: number;
	name: string;
	categoryId?: number | string;
	categoryIds?: Array<number | string>;
	category?: Category;
	categories?: Array<number | string | Category>;
}

export type AdvertiserFormValues = Omit<Advertiser, "categoryIds"> & {
	categoryIds: Array<number | string>;
};

export interface Category {
	id?: number;
	name: string;
}

export interface Brand {
	id?: number;
	name: string;
	advertiserId: number | string;
	categoryId: number | string;
	advertiser?: Advertiser;
	logo?: string;
	category?: Category;
}

export interface CampaignCreateData {
	clientId: string;
	accountManagerId: string;
}

export interface Campaign {
	id: number;
	clientId: number;
	accountManagerId: number;
	siteList: Site[];
	accountManager?: AccountManager;
	client?: Client;
	campaignID: string;
	uploadedAt?: Date;
}

export interface CampaignAllocation {
	accountManager: string;
	campaignId: string;
	client: { id: number; name: string };
	dateUploaded: string;
	totalAuditors: number;
	totalSites: number;
	mainId: number;
}

export interface Site {
	id?: number;
	city: string;
	cityId?: number;
	code: string;
	brand: string;
	state: string;
	format: string;
	location: string;
	mediaOwner: string;
	fieldAuditorId?: number | null;
	status?: "unassigned" | string;
}

export interface SiteAssignment {
	id: number;
	siteCode: string;
	fieldAuditorId: number | null;
	status: "pending" | "approved" | "disapproved" | "unassigned";
}

export interface SiteAssignmentReport {
	id: number;
	siteCode: string;
	campaignId: number;
	advertiser: string;
	brand: string;
	address: string;
	boardType: string;
	mediaOwner: string;
	message: string;
	structureId: number;
	posterId: number;
	illuminationId: number;
	routeId: number;
	sideId: number;
	comment: string;
	imageUrls: string[];
	geolocations: string;
	capturedTimestamps: Array<{ timestamp: string; filename: string }>;
	uploadedBy: number;
	uploadedAt: string;
	status: string;
	siteAssignmentId: number;
	bsv: string;
	traffic?: string;
	FieldAuditor?: FieldAuditor;
	fieldAuditor?: FieldAuditor;
	city: string;
	Structure: { id: number; name: string };
	Poster: { id: number; name: string };
	Illumination: { id: number; name: string };
	Route: { id: number; name: string };
	Side: { id: number; name: string };
	state: string;
	visibilityDistance: number;
	trafficDensity: number;
	trafficSpeed: number;
	angleVision: number;
	clutterBillboard: number;
	clutterFormat: number;
	proximityCompetition: number;
	pedestrianTraffic: number;
}

export interface CompetitiveUpload {
	advertiser: Advertiser;
	advertiserId: number;
	boardType: { id: number; name: string };
	boardTypeId: number;
	brand: Brand;
	brandId: number;
	capturedTimestamps: string;
	category: { id: number; name: string };
	categoryId: number;
	city: { id: number; name: string; stateId: number };
	cityId: number;
	createdAt: Date;
	geolocations: string;
	id: number;
	images: string[];
	imageUrls?: string[];
	latitude?: number | string;
	longitude?: number | string;
	closeShotUrl?: string | null;
	longShotUrl?: string | null;
	dateCaptured?: string | Date | null;
	region: { id: number; name: string };
	regionId: number;
	state: { id: number; name: string };
	stateId: number;
	uploadedBy: number;
	FieldAuditor: FieldAuditor;
	address?: string;
}
