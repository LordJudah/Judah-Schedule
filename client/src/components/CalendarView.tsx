import { useState, useEffect } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { Post } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { api } from "@/services/api";

export function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    const loadPosts = async () => {
      setIsLoading(true);
      try {
        const data = await api.getContent();
        setPosts(data);
      } catch (error) {
        console.error("Failed to fetch posts", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPosts();
  }, []);

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  // Calculate padding days for the grid (start of week)
  const startDay = startOfMonth(currentMonth).getDay();
  const paddingDays = Array.from({ length: startDay });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const today = () => setCurrentMonth(new Date());

  const handlePostClick = (post: any) => {
    toast({
      title: post.title,
      description: `Scheduled for ${post.platform} on ${format(new Date(post.scheduledDateTime), "MMM d, h:mm a")}`,
    });
  };

  if (isLoading) {
     return (
       <div className="flex items-center justify-center h-full">
         <Loader2 className="h-8 w-8 animate-spin text-primary" />
       </div>
     );
   }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Calendar</h1>
          <p className="text-muted-foreground mt-1">Visualize your content schedule.</p>
        </div>
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg p-1">
          <Button variant="ghost" size="icon" onClick={prevMonth}>
            <ChevronLeft size={16} />
          </Button>
          <Button variant="ghost" onClick={today} className="font-medium w-32">
            {format(currentMonth, "MMMM yyyy")}
          </Button>
          <Button variant="ghost" size="icon" onClick={nextMonth}>
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden border border-border flex-1 min-h-[600px]">
        {/* Header */}
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="bg-muted/50 p-3 text-center text-sm font-semibold text-muted-foreground">
            {day}
          </div>
        ))}

        {/* Padding Days */}
        {paddingDays.map((_, i) => (
          <div key={`padding-${i}`} className="bg-card/50 p-4 min-h-[100px]" />
        ))}

        {/* Days */}
        {days.map((day) => {
          const dayPosts = posts.filter(post => 
            isSameDay(new Date(post.scheduledDateTime), day)
          );
          const isToday = isSameDay(day, new Date());

          return (
            <div 
              key={day.toString()} 
              className={cn(
                "bg-card p-2 min-h-[100px] flex flex-col gap-1 transition-colors hover:bg-muted/30 group relative",
                !isSameMonth(day, currentMonth) && "opacity-50"
              )}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={cn(
                  "text-sm font-medium h-7 w-7 flex items-center justify-center rounded-full",
                  isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                )}>
                  {format(day, "d")}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 -mt-1 -mr-1"
                  onClick={() => setLocation("/create")}
                >
                  <Plus size={14} />
                </Button>
              </div>

              <div className="flex-1 flex flex-col gap-1 overflow-y-auto max-h-[120px]">
                {dayPosts.map(post => (
                  <div 
                    key={post.queueId}
                    className="text-xs p-1.5 rounded bg-secondary/80 border border-transparent hover:border-primary/30 truncate cursor-pointer transition-colors"
                    title={post.title || post.prompt}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePostClick(post);
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", 
                        post.status === 'posted' ? 'bg-[#4ade80]' : 
                        post.status === 'pending' ? 'bg-[#facc15]' :
                        post.status === 'failed' ? 'bg-[#ef4444]' : 'bg-[#3b82f6]'
                      )} />
                      <span className="truncate font-medium">{post.title || post.prompt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
