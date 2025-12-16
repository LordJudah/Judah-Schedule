import { addDays, subDays } from "date-fns";

export interface Post {
  queueId: string;
  prompt: string;
  scheduledDateTime: string; // ISO string
  platform: "multi" | "instagram" | "youtube" | "facebook";
  priority: "low" | "normal" | "high" | "urgent";
  tags: string[];
  attachedFileUrls: string[];
  contentType: "standard" | "reel" | "story" | "short";
  customInstructions?: string;
  status: "pending" | "processing" | "posted" | "failed";
  
  // Computed/UI only fields (to keep compatibility with existing components if needed, or we refactor)
  title?: string; // We can map prompt to title for display
}

export const platforms = [
  { id: "multi", name: "Multi-Platform", color: "bg-purple-600" },
  { id: "instagram", name: "Instagram", color: "bg-pink-500" },
  { id: "youtube", name: "YouTube", color: "bg-red-600" },
  { id: "facebook", name: "Facebook", color: "bg-blue-600" },
];

export const priorities = [
  { id: "low", name: "Low", color: "bg-gray-100 text-gray-700 border-gray-200" },
  { id: "normal", name: "Normal", color: "bg-gray-200 text-gray-800 border-gray-300" },
  { id: "high", name: "High", color: "bg-orange-100 text-orange-700 border-orange-200" },
  { id: "urgent", name: "Urgent", color: "bg-red-100 text-red-700 border-red-200" },
];

export const contentTypes = [
  { id: "standard", name: "Standard Post" },
  { id: "reel", name: "Reel" },
  { id: "story", name: "Story" },
  { id: "short", name: "YouTube Short" },
];

export const mockPosts: Post[] = [
  {
    queueId: "1",
    prompt: "Product Launch Teaser - Something big is coming...",
    platform: "instagram",
    status: "posted",
    scheduledDateTime: subDays(new Date(), 2).toISOString(),
    priority: "high",
    tags: ["launch", "product"],
    attachedFileUrls: ["https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&auto=format&fit=crop&q=60"],
    contentType: "standard",
    title: "Product Launch Teaser"
  },
  {
    queueId: "2",
    prompt: "Weekly Insights Thread about scaling content",
    platform: "multi",
    status: "posted",
    scheduledDateTime: subDays(new Date(), 1).toISOString(),
    priority: "normal",
    tags: ["education", "growth"],
    attachedFileUrls: [],
    contentType: "standard",
    title: "Weekly Insights"
  },
  {
    queueId: "3",
    prompt: "Behind the Scenes at the studio",
    platform: "youtube",
    status: "pending",
    scheduledDateTime: addDays(new Date(), 1).toISOString(),
    priority: "normal",
    tags: ["bts", "vlog"],
    attachedFileUrls: ["https://images.unsplash.com/photo-1533750516457-a7f992034fec?w=800&auto=format&fit=crop&q=60"],
    contentType: "short",
    title: "Behind the Scenes"
  },
  {
    queueId: "4",
    prompt: "Urgent announcement about downtime",
    platform: "facebook",
    status: "failed",
    scheduledDateTime: subDays(new Date(), 3).toISOString(),
    priority: "urgent",
    tags: ["announcement"],
    attachedFileUrls: [],
    contentType: "standard",
    title: "Service Announcement"
  }
];

export const analyticsStats = [
  { label: "Total Posts", value: "142", change: "+12%", trend: "up" },
  { label: "Engagement Rate", value: "4.8%", change: "+0.5%", trend: "up" },
  { label: "Follower Growth", value: "1.2k", change: "+8%", trend: "up" },
  { label: "Pending", value: "8", change: "-2", trend: "down" },
];
