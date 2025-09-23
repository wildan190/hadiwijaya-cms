import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Users, FileText, MousePointerClick, TrendingUp } from 'lucide-react';
import { SummaryData } from '@/lib/definitions';
import { GenerateReportTitleOutput } from '@/ai/flows/intelligent-report-title';

type SummaryCardsProps = {
  data: SummaryData;
  aiData: GenerateReportTitleOutput;
};

const StatCard = ({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className="text-muted-foreground">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value.toLocaleString()}</div>
    </CardContent>
  </Card>
);

export default function SummaryCards({ data, aiData }: SummaryCardsProps) {
  return (
    <div>
        <h2 className="font-headline text-2xl font-bold tracking-tight">{aiData.title}</h2>
        <div className="flex items-start gap-2 text-sm text-muted-foreground mt-1 mb-4">
            <TrendingUp className="size-4 shrink-0 mt-0.5" />
            <p><span className="font-semibold">AI Trend Highlight:</span> {aiData.trendHighlight}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="Total Visitors" value={data.total_visitors} icon={<Users className="h-4 w-4" />} />
            <StatCard title="Landing Page Visitors" value={data.landing_page_visitors} icon={<MousePointerClick className="h-4 w-4" />} />
            <StatCard title="Blog Visitors" value={data.blog_visitors} icon={<FileText className="h-4 w-4" />} />
        </div>
    </div>
  );
}
