import { getIndustryInsights } from "@/actions/dashboard";
import PageHeader from "@/components/page-header";
import DashboardView from "./_components/dashboard-view";
import ClearDataButton from "./_components/clear-data-view";

export const metadata = { title: "Industry Insights" };

export default async function IndustryInsightsPage() {
  // redirects to /onboarding itself when the user has no industry yet
  const insights = await getIndustryInsights();

  return (
    <>
      <PageHeader
        eyebrow="Market intelligence"
        title="Industry Insights"
        description="Salaries, demand and the skills that matter in your field — refreshed weekly by AI."
      />
      <DashboardView insights={insights} />
      <div className="mt-10 flex justify-end">
        <ClearDataButton />
      </div>
    </>
  );
}
