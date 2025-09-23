# **App Name**: InsightBoard

## Core Features:

- Login: Allow users to log in with their credentials using the /api/v1/auth/login endpoint.
- Registration: Allow users to register a new account using the /api/v1/auth/register endpoint.
- Dashboard Summary: Fetch and display total visitor counts (total, landing page, and blog) from the /api/v1/admin/visitors/summary endpoint.
- Daily Visitor Stats: Retrieve and visualize daily visitor statistics for the last 7 days from the /api/v1/admin/visitors/daily endpoint.
- Top Blogs: Fetch and display the top 5 most viewed blogs from the /api/v1/admin/visitors/top-blogs endpoint, including their titles and slugs.
- Intelligent Report Title: AI-powered tool that reasons about the data and generate engaging report titles, suggest optimal display layouts, and highlight significant trends to help focus the Admin's attention. Titles should be appropriate to each section in the UI.

## Style Guidelines:

- Primary color: Deep Indigo (#4B0082) to convey trust and insight.
- Background color: Very light gray (#F5F5F5) to provide a clean and modern backdrop.
- Accent color: Electric Violet (#8F00FF) for highlighting interactive elements and key data points.
- Headline font: 'Space Grotesk', sans-serif, for a techy and modern feel in titles and headings.
- Body font: 'Inter', sans-serif, for clear and readable text throughout the dashboard.
- Use minimalist icons to represent data types and actions.
- Modular grid layout to ensure responsiveness and easy content management.