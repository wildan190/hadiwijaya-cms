import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TopBlog } from '@/lib/definitions';
import { GenerateReportTitleOutput } from '@/ai/flows/intelligent-report-title';

type TopBlogsTableProps = {
  data: TopBlog[];
  aiData: GenerateReportTitleOutput;
};

export default function TopBlogsTable({ data, aiData }: TopBlogsTableProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline">{aiData.title}</CardTitle>
        <CardDescription>{aiData.layoutSuggestion}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Blog Title</TableHead>
              <TableHead className="text-right">Visitors</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.blog_id}>
                <TableCell className="font-medium truncate max-w-xs">{item.blog.title}</TableCell>
                <TableCell className="text-right">{item.total.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
