import { format, addDays, subDays } from "date-fns";

export interface Post {
  id: string;
  title: string;
  platform: "instagram" | "twitter" | "linkedin" | "tiktok" | "youtube";
  status: "scheduled" | "published" | "failed" | "draft";
  scheduledDate: string; // ISO string
  content: string;
  mediaUrl?: string;
  type: "image" | "video" | "text" | "carousel" | "reel";
}

export const platforms = [
  { id: "instagram", name: "Instagram", color: "bg-pink-500" },
  { id: "twitter", name: "Twitter/X", color: "bg-blue-400" },
  { id: "linkedin", name: "LinkedIn", color: "bg-blue-700" },
  { id: "tiktok", name: "TikTok", color: "bg-black" },
  { id: "youtube", name: "YouTube", color: "bg-red-600" },
];

export const mockPosts: Post[] = [
  {
    id: "1",
    title: "Product Launch Teaser",
    platform: "instagram",
    status: "published",
    scheduledDate: subDays(new Date(), 2).toISOString(),
    content: "Something big is coming... #launch #newproduct",
    type: "image",
    mediaUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: "2",
    title: "Weekly Insights Thread",
    platform: "twitter",
    status: "published",
    scheduledDate: subDays(new Date(), 1).toISOString(),
    content: "Here are 5 things I learned this week about scaling content...",
    type: "text",
  },
  {
    id: "3",
    title: "Behind the Scenes",
    platform: "tiktok",
    status: "scheduled",
    scheduledDate: addDays(new Date(), 1).toISOString(),
    content: "A day in the life at the studio.",
    type: "video",
    mediaUrl: "https://images.unsplash.com/photo-1533750516457-a7f992034fec?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: "4",
    title: "Tutorial: How to use the new feature",
    platform: "youtube",
    status: "scheduled",
    scheduledDate: addDays(new Date(), 3).toISOString(),
    content: "Deep dive into our latest update.",
    type: "video",
  },
  {
    id: "5",
    title: "Community Spotlight",
    platform: "linkedin",
    status: "draft",
    scheduledDate: addDays(new Date(), 5).toISOString(),
    content: "Celebrating our top contributors this month.",
    type: "carousel",
  },
  {
    id: "6",
    title: "Morning Motivation",
    platform: "instagram",
    status: "failed",
    scheduledDate: subDays(new Date(), 3).toISOString(),
    content: "Rise and grind! #motivation",
    type: "image",
  },
];

export const analyticsStats = [
  { label: "Total Posts", value: "142", change: "+12%", trend: "up" },
  { label: "Engagement Rate", value: "4.8%", change: "+0.5%", trend: "up" },
  { label: "Follower Growth", value: "1.2k", change: "+8%", trend: "up" },
  { label: "Scheduled", value: "8", change: "-2", trend: "down" },
];
