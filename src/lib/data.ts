'use server';

import { SummaryData, DailyVisitor, TopBlog, Hero, Faq, PaginatedBlogs, Blog, Project, PaginatedFaqs, PaginatedProjects } from '@/lib/definitions';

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
    const results = await Promise.allSettled([
      fetch(`${API_BASE_URL}/api/v1/admin/visitors/summary`, { headers }),
      fetch(`${API_BASE_URL}/api/v1/admin/visitors/daily`, { headers }),
      fetch(`${API_BASE_URL}/api/v1/admin/visitors/top-blogs`, { headers }),
    ]);

    const [summaryResult, dailyResult, topBlogsResult] = results;

    let summary: SummaryData | null = null;
    if (summaryResult.status === 'fulfilled' && summaryResult.value.ok) {
        summary = await summaryResult.value.json();
    } else if (summaryResult.status === 'fulfilled') {
        console.error('Failed to fetch summary data:', summaryResult.value.status, await summaryResult.value.text());
    } else {
        console.error('Failed to fetch summary data (network error):', summaryResult.reason);
    }
    
    let daily: DailyVisitor[] | null = null;
    if (dailyResult.status === 'fulfilled' && dailyResult.value.ok) {
        daily = await dailyResult.value.json();
    } else if (dailyResult.status === 'fulfilled') {
        console.error('Failed to fetch daily data:', dailyResult.value.status, await dailyResult.value.text());
    } else {
        console.error('Failed to fetch daily data (network error):', dailyResult.reason);
    }

    let topBlogs: TopBlog[] | null = null;
    if (topBlogsResult.status === 'fulfilled' && topBlogsResult.value.ok) {
        topBlogs = await topBlogsResult.value.json();
    } else if (topBlogsResult.status === 'fulfilled') {
        console.error('Failed to fetch top blogs data:', topBlogsResult.value.status, await topBlogsResult.value.text());
    } else {
        console.error('Failed to fetch top blogs data (network error):', topBlogsResult.reason);
    }

    if (!summary && !daily && !topBlogs) {
       console.error('Failed to fetch any dashboard data.');
    }

    return { summary, daily, topBlogs };
    
  } catch (error) {
    console.error("An unexpected error occurred while fetching dashboard data:", error);
    return { summary: null, daily: null, topBlogs: null };
  }
}

export async function getHeroes(token: string): Promise<Hero[]> {
  const headers = await getAuthHeaders(token);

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

export async function getFaqs(token: string, page: number = 1): Promise<PaginatedFaqs> {
  const headers = await getAuthHeaders(token);
  const defaultPaginatedData: PaginatedFaqs = { data: [], current_page: 1, last_page: 1, per_page: 10, total: 0 };
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/faqs?page=${page}`, { headers, cache: 'no-store' });
    if (!response.ok) {
      console.error('Failed to fetch FAQs:', response.status, await response.text());
      return defaultPaginatedData;
    }
    const data = await response.json();
    // Ensure data is always an array
    if (!data.data) {
      data.data = [];
    }
    return data;
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return defaultPaginatedData;
  }
}

export async function getFaqById(token: string, id: number): Promise<Faq | null> {
    const headers = await getAuthHeaders(token);
    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/faqs/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch FAQ with id ${id}:`, response.status);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching FAQ with id ${id}:`, error);
        return null;
    }
}

export async function getBlogs(token: string, page: number = 1): Promise<PaginatedBlogs | null> {
    const headers = await getAuthHeaders(token);
    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/blogs?page=${page}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error('Failed to fetch Blogs:', response.status);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching Blogs:", error);
        return null;
    }
}

export async function getBlogById(token: string, id: number): Promise<Blog | null> {
    const headers = await getAuthHeaders(token);
    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/blogs/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch Blog with id ${id}:`, response.status);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching Blog with id ${id}:`, error);
        return null;
    }
}

export async function getProjects(token: string, page: number = 1): Promise<PaginatedProjects> {
  const headers = await getAuthHeaders(token);
  const defaultPaginatedData: PaginatedProjects = { data: [], current_page: 1, last_page: 1, per_page: 10, total: 0 };

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/projects?page=${page}`, { headers, cache: 'no-store' });
    if (!response.ok) {
      console.error('Failed to fetch Projects:', response.status, await response.text());
      return defaultPaginatedData;
    }
    const data = await response.json();
    // Ensure data is always an array
    if (!data.data) {
      data.data = [];
    }
    return data;
  } catch (error) {
    console.error("Error fetching Projects:", error);
    return defaultPaginatedData;
  }
}

export async function getProjectById(token: string, id: number): Promise<Project | null> {
    const headers = await getAuthHeaders(token);
    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/projects/${id}`, { headers, cache: 'no-store' });
        if (!response.ok) {
            console.error(`Failed to fetch Project with id ${id}:`, response.status);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching Project with id ${id}:`, error);
        return null;
    }
}
