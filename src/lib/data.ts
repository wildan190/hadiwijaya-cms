'use server';

import { SummaryData, DailyVisitor, TopBlog, Hero, Faq, PaginatedBlogs, Blog, Project, PricingTable, Layanan } from '@/lib/definitions';

const API_BASE_URL = 'https://opposed-eddie-roll-next.trycloudflare.com';

async function getAuthHeaders(token: string) {
    return {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
    };
}

export async function getDashboardData(token: string): Promise<{
    summary: SummaryData | null;
    daily: DailyVisitor[] | null;
    topBlogs: TopBlog[] | null;
}> {
  const headers = await getAuthHeaders(token);

  try {
    const [summaryRes, dailyRes, topBlogsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/admin/visitors/summary`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE_URL}/api/v1/admin/visitors/daily`, { headers, cache: 'no-store' }),
        fetch(`${API_BASE_URL}/api/v1/admin/visitors/top-blogs`, { headers, cache: 'no-store' }),
    ]);

    const summary = summaryRes.ok ? await summaryRes.json() : null;
    const daily = dailyRes.ok ? await dailyRes.json() : null;
    const topBlogs = topBlogsRes.ok ? await topBlogsRes.json() : null;
    
    if (!summaryRes.ok) console.error('Failed to fetch summary data:', await summaryRes.text());
    if (!dailyRes.ok) console.error('Failed to fetch daily data:', await dailyRes.text());
    if (!topBlogsRes.ok) console.error('Failed to fetch top blogs data:', await topBlogsRes.text());

    return { summary, daily, topBlogs };
    
  } catch (error) {
    console.error("An unexpected error occurred while fetching dashboard data:", error);
    return { summary: null, daily: null, topBlogs: null };
  }
}

export async function getHeroes(token: string): Promise<Hero[]> {
  try {
    const headers = await getAuthHeaders(token);
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/heroes`, {
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('Failed to fetch heroes:', response.status, await response.text());
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching heroes:", error);
    return [];
  }
}

export async function getFaqs(token: string): Promise<Faq[]> {
  try {
    const headers = await getAuthHeaders(token);
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/faqs`, { headers, cache: 'no-store' });
    if (!response.ok) {
      console.error('Failed to fetch FAQs:', response.status, await response.text());
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return [];
  }
}

export async function getFaqById(token: string, id: number): Promise<Faq | null> {
    try {
        const headers = await getAuthHeaders(token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/faqs/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch FAQ with id ${id}:`, response.status, await response.text());
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching FAQ with id ${id}:`, error);
        return null;
    }
}

export async function getBlogs(token: string, page: number = 1): Promise<PaginatedBlogs | null> {
    try {
        const headers = await getAuthHeaders(token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/blogs?page=${page}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error('Failed to fetch Blogs:', response.status, await response.text());
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching Blogs:", error);
        return null;
    }
}

export async function getBlogById(token: string, id: number): Promise<Blog | null> {
    try {
        const headers = await getAuthHeaders(token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/blogs/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch Blog with id ${id}:`, response.status, await response.text());
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching Blog with id ${id}:`, error);
        return null;
    }
}

export async function getProjects(token: string): Promise<Project[]> {
  try {
    const headers = await getAuthHeaders(token);
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/projects`, { headers, cache: 'no-store' });
    if (!response.ok) {
      console.error('Failed to fetch Projects:', response.status, await response.text());
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching Projects:", error);
    return [];
  }
}

export async function getProjectById(token: string, id: number): Promise<Project | null> {
    try {
        const headers = await getAuthHeaders(token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/projects/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch Project with id ${id}:`, response.status, await response.text());
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching Project with id ${id}:`, error);
        return null;
    }
}

export async function getPricingTables(token: string): Promise<PricingTable[]> {
  try {
    const headers = await getAuthHeaders(token);
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/pricing-tables`, { headers, cache: 'no-store' });
    if (!response.ok) {
      console.error('Failed to fetch Pricing Tables:', response.status, await response.text());
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching Pricing Tables:", error);
    return [];
  }
}

export async function getPricingTableById(token: string, id: number): Promise<PricingTable | null> {
    try {
        const headers = await getAuthHeaders(token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/pricing-tables/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch Pricing Table with id ${id}:`, response.status, await response.text());
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching Pricing Table with id ${id}:`, error);
        return null;
    }
}

export async function getLayanans(token: string): Promise<Layanan[]> {
  try {
    const headers = await getAuthHeaders(token);
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/layanans`, { headers, cache: 'no-store' });
    if (!response.ok) {
      console.error('Failed to fetch Layanans:', response.status, await response.text());
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching Layanans:", error);
    return [];
  }
}

export async function getLayananById(token: string, id: number): Promise<Layanan | null> {
    try {
        const headers = await getAuthHeaders(token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/layanans/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch Layanan with id ${id}:`, response.status, await response.text());
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching Layanan with id ${id}:`, error);
        return null;
    }
}
