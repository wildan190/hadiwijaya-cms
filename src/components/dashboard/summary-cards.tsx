import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Users, FileText, MousePointerClick } from 'lucide-react';
import { SummaryData } from '@/lib/definitions';

type SummaryCardsProps = {
  data: SummaryData;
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

export default function SummaryCards({ data }: SummaryCardsProps) {
  return (
    <div>
        <h2 className="font-headline text-2xl font-bold tracking-tight mb-4">Visitor Summary</h2>
        <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="Total Visitors" value={data.total_visitors} icon={<Users className="h-4 w-4" />} />
            <StatCard title="Landing Page Visitors" value={data.landing_page_visitors} icon={<MousePointerClick className="h-4 w-4" />} />
            <StatCard title="Blog Visitors" value={data.blog_visitors} icon={<FileText className="h-4 w-4" />} />
        </div>
    </div>
  );
}
