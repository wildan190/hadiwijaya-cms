import { getSession } from "@/lib/session";
import { SummaryData, DailyVisitor, TopBlog } from "@/lib/definitions";
import { generateReportTitle } from "@/ai/flows/intelligent-report-title";
import SummaryCards from "@/components/dashboard/summary-cards";
import VisitorsChart from "@/components/dashboard/visitors-chart";
import TopBlogsTable from "@/components/dashboard/top-blogs-table";
import { redirect } from "next/navigation";

const API_BASE_URL = 'https://opposed-eddie-roll-next.trycloudflare.com';

async function getDashboardData(token: string) {
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
  };

  try {
    const [summaryRes, dailyRes, topBlogsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/api/v1/admin/visitors/summary`, { headers }),
      fetch(`${API_BASE_URL}/api/v1/admin/visitors/daily`, { headers }),
      fetch(`${API_BASE_URL}/api/v1/admin/visitors/top-blogs`, { headers }),
    ]);

    if (!summaryRes.ok || !dailyRes.ok || !topBlogsRes.ok) {
      throw new Error('Failed to fetch dashboard data');
    }

    const summary: SummaryData = await summaryRes.json();
    const daily: DailyVisitor[] = await dailyRes.json();
    const topBlogs: TopBlog[] = await topBlogsRes.json();
    
    return { summary, daily, topBlogs };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return { summary: null, daily: null, topBlogs: null };
  }
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const { summary, daily, topBlogs } = await getDashboardData(session.token);

  if (!summary || !daily || !topBlogs) {
    return <div className="text-center text-destructive">Failed to load dashboard data. Please try again later.</div>;
  }
  
  const [summaryAi, dailyAi, topBlogsAi] = await Promise.all([
    generateReportTitle({
      sectionName: 'Visitor Summary',
      dataSummary: `Total visitors: ${summary.total_visitors}, Landing page visitors: ${summary.landing_page_visitors}, Blog visitors: ${summary.blog_visitors}.`
    }),
    generateReportTitle({
      sectionName: 'Daily Visitor Statistics',
      dataSummary: 'Daily visitor counts for the last 7 days. Data: ' + JSON.stringify(daily),
    }),
    generateReportTitle({
      sectionName: 'Top Performing Blogs',
      dataSummary: 'A list of the top 5 most viewed blogs. Data: ' + JSON.stringify(topBlogs.map(b => ({ title: b.blog.title, views: b.total }))),
    })
  ]);

  return (
    <div className="flex flex-col gap-6">
      <SummaryCards data={summary} aiData={summaryAi} />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <VisitorsChart data={daily} aiData={dailyAi} />
        </div>
        <div className="lg:col-span-2">
          <TopBlogsTable data={topBlogs} aiData={topBlogsAi} />
        </div>
      </div>
    </div>
  );
}
