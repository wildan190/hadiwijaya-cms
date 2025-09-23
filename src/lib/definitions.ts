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
  expiresAt: Date;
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
