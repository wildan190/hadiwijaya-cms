import { SummaryData, DailyVisitor, TopBlog, Hero } from '@/lib/definitions';

const API_BASE_URL = 'https://opposed-eddie-roll-next.trycloudflare.com';

export async function getDashboardData(token: string) {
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
      // Log the error for debugging, but don't throw, so the UI can show a message
      console.error('Failed to fetch dashboard data', { 
        summary: summaryRes.status,
        daily: dailyRes.status,
        topBlogs: topBlogsRes.status
      });
      return { summary: null, daily: null, topBlogs: null };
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

export async function getHeroes(token: string): Promise<Hero[]> {
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/heroes`, {
      headers,
      cache: 'no-store', // Disable caching for this resource
    });

    if (!response.ok) {
      console.error('Failed to fetch heroes:', response.status);
      return [];
    }

    const heroes: Hero[] = await response.json();
    return heroes;
  } catch (error) {
    console.error("Error fetching heroes:", error);
    return [];
  }
}
