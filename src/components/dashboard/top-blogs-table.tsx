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

type TopBlogsTableProps = {
  data: TopBlog[];
};

export default function TopBlogsTable({ data }: TopBlogsTableProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline">Top Performing Blogs</CardTitle>
        <CardDescription>A list of the top 5 most viewed blogs.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">No.</TableHead>
              <TableHead>Blog Title</TableHead>
              <TableHead className="text-right">Visitors</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item, index) => (
              <TableRow key={item.blog_id}>
                <TableCell>{index + 1}</TableCell>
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
