import { mockPosts, Post } from "@/lib/mockData";

// Simulate an in-memory database
let posts: Post[] = [...mockPosts];

export const api = {
  // GET /api/content
  getPosts: async (): Promise<Post[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...posts]), 600);
    });
  },

  // POST /api/content
  addContent: async (postData: Omit<Post, "queueId" | "status">): Promise<Post> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const newPost: Post = {
          ...postData,
          queueId: Math.random().toString(36).substr(2, 9),
          status: "pending",
          title: postData.prompt.substring(0, 30) + (postData.prompt.length > 30 ? "..." : "") // Auto-generate title for UI
        };
        
        posts = [newPost, ...posts];
        resolve(newPost);
      }, 1000);
    });
  },

  // PUT /api/content/:queueId
  updatePost: async (queueId: string, updates: Partial<Post>): Promise<Post> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const postIndex = posts.findIndex(p => p.queueId === queueId);
        if (postIndex === -1) {
          reject(new Error("Post not found"));
          return;
        }

        const updatedPost = { ...posts[postIndex], ...updates };
        posts[postIndex] = updatedPost;
        posts = [...posts];
        resolve(updatedPost);
      }, 800);
    });
  },

  // POST /api/content/:queueId/publish (Trigger n8n)
  publishPost: async (queueId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const postIndex = posts.findIndex(p => p.queueId === queueId);
        if (postIndex !== -1) {
          posts[postIndex] = { ...posts[postIndex], status: "posted" };
          posts = [...posts];
        }
        resolve();
      }, 1000);
    });
  },

  // DELETE /api/content/:queueId
  deletePost: async (queueId: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        posts = posts.filter(p => p.queueId !== queueId);
        resolve();
      }, 600);
    });
  },

  // POST /api/files/upload
  uploadFile: async (file: File): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(URL.createObjectURL(file)); // Return object URL for mock
      }, 1500);
    });
  }
};
