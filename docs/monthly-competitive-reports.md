# Monthly competitive report screen

Reports > Competitive Report lists advertisers using
`GET /advertisers?scope=competitive-report`. The server scopes this picker to the
signed-in client's advertiser or the account manager's assigned clients;
administrators can select any advertiser.

Selecting a card opens `/reports/competitive/:advertiserId`. The month picker
persists `?month=YYYY-MM` in the URL and defaults to the current Lagos month.
`GET /advertisers/:advertiserId/competitive-report?month=YYYY-MM` supplies the
view. Excel, PDF and PowerPoint downloads use the same request with
`format=xlsx|pdf|pptx`, authenticated via the `auth-token` header and saved as blobs.

The report includes portfolio KPIs, a complete category scorecard, selectable
category analysis, all observed competitor rankings, geography and format
distributions, insights/actions, review status, definitions, and a paginated
evidence register. Evidence can be searched or filtered by category, source and
subject/competitors without refetching the complete report. Downloads always
contain the full advertiser/month and do not inherit evidence filters.

Pending/approved compliance and competitive records remain distinguishable.
Detail links use competitive report IDs for competitive observations and site
assignment IDs for compliance observations. Missing category mappings are shown
separately. Null comparison values render as N/A, never as zero.

Install/deploy the matching backend monthly reporting changes before using this
screen. No additional frontend dependencies are required. The existing upload
and report-detail flows are retained.

Checks:

```powershell
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js src/components/page_components/reports/competitive/MonthlyCompetitiveReport.tsx src/components/page_components/reports/AdvertisersForCompetitiveReport.tsx src/components/page_components/reports/ReportsTab.tsx src/hooks/useMonthlyCompetitiveReport.ts src/types/monthlyCompetitiveReport.ts src/utils/monthlyCompetitiveReport.ts "src/app/(mainapp)/reports/competitive/[advertiserId]/page.tsx"
npm.cmd run build
```
