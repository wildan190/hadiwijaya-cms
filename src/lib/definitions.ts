export type SummaryData = {
  total_visitors: number;
  landing_page_visitors: number;
  blog_visitors: number;
};

export type DailyVisitor = {
  date: string;
  total: number;
};

export type TopBlog = {
  blog_id: number;
  total: number;
  blog: {
    id: number;
    title: string;
    slug: string;
  };
};

export type User = {
  id: number;
  name: string;
  email: string;
};

export type SessionPayload = {
  user: User;
  token: string;
};

export type Hero = {
  id: number;
  title: string;
  subtitle: string | null;
};

export type Faq = {
  id: number;
  category: string;
  question: string;
  answer: string;
};

export type Blog = {
  id: number;
  title: string;
  slug: string;
  category: string;
  headline_img: string | null;
  content: string;
  keywords: string | null;
  date: string;
  status: 'draft' | 'published';
};

export type PaginatedBlogs = {
  data: Blog[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type Project = {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  picture_upload: string | null;
};

export type PricingTable = {
  id: number;
  size: string;
  alat_berat_hydraulic: string | null;
  mini_crane: string | null;
  straus_pile: string | null;
};

export type Layanan = {
  id: number;
  name: string;
  subtitle: string;
  price: number;
  location: string;
  description: string;
  picture1: string | null;
  picture2: string | null;
  picture3: string | null;
  picture4: string | null;
};
