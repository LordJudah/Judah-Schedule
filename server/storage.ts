import { type User } from "@shared/schema";

// Storage interface for user sessions (in-memory for simplicity)
export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  setUser(user: User): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async setUser(user: User): Promise<void> {
    this.users.set(user.id, user);
  }
}

export const storage = new MemStorage();
