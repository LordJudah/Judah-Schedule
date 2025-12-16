import { useState } from "react";
import { mockPosts, platforms } from "@/lib/mockData";
import { cn, formatDate, formatTime } from "@/lib/utils";
import { 
  MoreHorizontal, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileEdit,
  Trash2,
  Send,
  Filter,
  Copy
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

export function QueueDashboard() {
  const [filter, setFilter] = useState("all");
  const { toast } = useToast();

  const filteredPosts = filter === "all" 
    ? mockPosts 
    : mockPosts.filter(p => p.status === filter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "published": return <CheckCircle2 size={16} className="text-green-500" />;
      case "scheduled": return <Clock size={16} className="text-blue-500" />;
      case "failed": return <AlertCircle size={16} className="text-red-500" />;
      default: return <FileEdit size={16} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published": return "bg-green-500/10 text-green-700 border-green-200";
      case "scheduled": return "bg-blue-500/10 text-blue-700 border-blue-200";
      case "failed": return "bg-red-500/10 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const handleAction = (action: string, postTitle: string) => {
    toast({
      title: `${action} Successful`,
      description: `Action performed on "${postTitle}"`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Content Queue</h1>
          <p className="text-muted-foreground mt-1">Manage your upcoming and published content.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 gap-2">
            <Filter size={16} />
            Filter
          </Button>
          <Button size="sm" className="h-9" onClick={() => toast({ title: "Processing Queue", description: "Publishing pending items..." })}>
            Post Now
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-border pb-1">
        {["all", "scheduled", "published", "draft", "failed"].map((tab) => (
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
            key={post.id} 
            className="group bg-card border border-border rounded-xl p-4 transition-all hover:shadow-md hover:border-primary/20"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <div className="h-24 w-24 bg-muted rounded-lg overflow-hidden flex-shrink-0 border border-border/50">
                  {post.mediaUrl ? (
                    <img 
                      src={post.mediaUrl} 
                      alt={post.title} 
                      className="h-full w-full object-cover transition-transform group-hover:scale-105" 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground bg-secondary/50">
                      <span className="text-xs font-medium">No Media</span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={cn("capitalize border", getStatusColor(post.status))}>
                      {getStatusIcon(post.status)}
                      <span className="ml-1.5">{post.status}</span>
                    </Badge>
                    <Badge variant="secondary" className="capitalize text-xs font-normal">
                      {post.platform}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      {formatDate(post.scheduledDate)} at {formatTime(post.scheduledDate)}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-lg leading-tight">{post.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                    {post.content}
                  </p>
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
                  <DropdownMenuItem onClick={() => handleAction("Edit", post.title)}>
                    <FileEdit size={14} className="mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleAction("Duplicate", post.title)}>
                    <Copy size={14} className="mr-2" /> Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleAction("Posted", post.title)}>
                    <Send size={14} className="mr-2" /> Post Now
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive focus:text-destructive"
                    onClick={() => handleAction("Deleted", post.title)}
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
