import { useState, useEffect } from "react";
import { Post, platforms, priorities } from "@/lib/mockData";
import { cn, formatDate, formatTime } from "@/lib/utils";
import { api } from "@/services/api";
import { 
  MoreHorizontal, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileEdit,
  Trash2,
  Send,
  Filter,
  Loader2,
  AlertTriangle,
  Play
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export function QueueDashboard() {
  const [filter, setFilter] = useState("all");
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const data = await api.getContent();
      setPosts(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load posts",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const filteredPosts = filter === "all" 
    ? posts 
    : posts.filter(p => p.status === filter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "posted": return <CheckCircle2 size={16} className="text-[#4ade80]" />;
      case "pending": return <Clock size={16} className="text-[#facc15]" />;
      case "processing": return <Loader2 size={16} className="text-[#3b82f6] animate-spin" />;
      case "failed": return <AlertCircle size={16} className="text-[#ef4444]" />;
      default: return <FileEdit size={16} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "posted": return "bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20";
      case "pending": return "bg-[#facc15]/10 text-yellow-700 border-[#facc15]/20";
      case "processing": return "bg-[#3b82f6]/10 text-[#3b82f6] border-[#3b82f6]/20";
      case "failed": return "bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getPriorityBadge = (priority: string) => {
    const p = priorities.find(p => p.id === priority) || priorities[0];
    return (
      <Badge variant="outline" className={cn("text-[10px] h-5 px-1.5 border-0", p.color)}>
        {p.name}
      </Badge>
    );
  };

  const handleDelete = async (id: string, title: string) => {
    try {
      await api.deleteContent(id);
      setPosts(posts.filter(p => p.queueId !== id));
      toast({
        title: "Deleted",
        description: `"${title}" has been removed from Google Sheets.`,
      });
    } catch (error) {
      toast({ title: "Error", description: "Could not delete post", variant: "destructive" });
    }
  };

  const handlePostNow = async (id: string, title: string) => {
    try {
      toast({
        title: "Triggering n8n...",
        description: "Sending publishing request to n8n webhook.",
      });
      
      await api.publishNow(id);
      
      // Optimistic update
      setPosts(posts.map(p => p.queueId === id ? { ...p, status: "posted" } : p));
      
      toast({
        title: "Success",
        description: "Publishing triggered! Check n8n workflow status.",
      });
    } catch (error) {
      toast({ title: "Error", description: "Could not trigger publishing", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Content Queue</h1>
          <p className="text-muted-foreground mt-1">Manage your Google Sheets content calendar.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 gap-2">
            <Filter size={16} />
            Filter
          </Button>
          <Button size="sm" className="h-9" onClick={() => setLocation("/create")}>
            Create New
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-border pb-1">
        {["all", "pending", "processing", "posted", "failed"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize",
              filter === tab 
                ? "bg-secondary text-foreground" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {filteredPosts.map((post) => (
          <div 
            key={post.queueId} 
            className="group bg-card border border-border rounded-xl p-4 transition-all hover:shadow-md hover:border-primary/20"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <div className="h-24 w-24 bg-muted rounded-lg overflow-hidden flex-shrink-0 border border-border/50 relative">
                  {post.attachedFileUrls && post.attachedFileUrls.length > 0 ? (
                    <img 
                      src={post.attachedFileUrls[0]} 
                      alt={post.prompt} 
                      className="h-full w-full object-cover transition-transform group-hover:scale-105" 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground bg-secondary/50">
                      <span className="text-xs font-medium">No File</span>
                    </div>
                  )}
                  {post.contentType === 'reel' || post.contentType === 'short' ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <Play size={20} className="text-white fill-white" />
                    </div>
                  ) : null}
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className={cn("capitalize border", getStatusColor(post.status))}>
                      {getStatusIcon(post.status)}
                      <span className="ml-1.5">{post.status}</span>
                    </Badge>
                    
                    {getPriorityBadge(post.priority)}

                    <Badge variant="secondary" className="capitalize text-xs font-normal">
                      {post.platform}
                    </Badge>
                    
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      {formatDate(post.scheduledDateTime)} at {formatTime(post.scheduledDateTime)}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-lg leading-tight line-clamp-1">{post.title || post.prompt}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                    {post.prompt}
                  </p>
                  
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {post.tags.split(',').slice(0, 3).map((tag, i) => (
                        <span key={`${tag}-${i}`} className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreHorizontal size={16} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => toast({ title: "Edit", description: "Editing functionality coming soon" })}>
                    <FileEdit size={14} className="mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handlePostNow(post.queueId, post.title || "Post")}>
                    <Send size={14} className="mr-2" /> Post Now
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive focus:text-destructive"
                    onClick={() => handleDelete(post.queueId, post.title || "Post")}
                  >
                    <Trash2 size={14} className="mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}

        {filteredPosts.length === 0 && (
          <div className="text-center py-12 border-2 border-dashed border-border rounded-xl">
            <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
              <FileEdit className="text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground">No posts found</h3>
            <p className="text-muted-foreground">Try changing the filter or create a new post.</p>
          </div>
        )}
      </div>
    </div>
  );
}
