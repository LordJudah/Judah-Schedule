import { type User as AppUser } from "@shared/schema";

// Storage interface for user sessions (in-memory for simplicity)
export interface IStorage {
  getUser(id: string): Promise<AppUser | undefined>;
  setUser(user: AppUser): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, AppUser>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<AppUser | undefined> {
    return this.users.get(id);
  }

  async setUser(user: AppUser): Promise<void> {
    this.users.set(user.id, user);
  }
}

export const storage = new MemStorage();
