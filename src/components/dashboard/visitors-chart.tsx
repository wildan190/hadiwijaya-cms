'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { DailyVisitor } from '@/lib/definitions';
import { GenerateReportTitleOutput } from '@/ai/flows/intelligent-report-title';
import { format } from 'date-fns';

type VisitorsChartProps = {
  data: DailyVisitor[];
  aiData: GenerateReportTitleOutput;
};

export default function VisitorsChart({ data, aiData }: VisitorsChartProps) {
  const chartData = data.map(item => ({
    date: format(new Date(item.date), 'MMM d'),
    total: item.total,
  })).reverse();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline">{aiData.title}</CardTitle>
        <CardDescription>{aiData.trendHighlight}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis
              dataKey="date"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}`}
            />
             <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              contentStyle={{ 
                background: 'hsl(var(--background))', 
                border: '1px solid hsl(var(--border))',
                borderRadius: 'var(--radius)'
              }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
