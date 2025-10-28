import { type Alumni, type InsertAlumni } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getAllAlumni(): Promise<Alumni[]>;
  getAlumniById(id: string): Promise<Alumni | undefined>;
  createAlumni(alumni: InsertAlumni): Promise<Alumni>;
  createManyAlumni(alumniList: InsertAlumni[]): Promise<Alumni[]>;
  deleteAllAlumni(): Promise<void>;
}

export class MemStorage implements IStorage {
  private alumni: Map<string, Alumni>;

  constructor() {
    this.alumni = new Map();
  }

  async getAllAlumni(): Promise<Alumni[]> {
    return Array.from(this.alumni.values());
  }

  async getAlumniById(id: string): Promise<Alumni | undefined> {
    return this.alumni.get(id);
  }

  async createAlumni(insertAlumni: InsertAlumni): Promise<Alumni> {
    const id = randomUUID();
    const alumni: Alumni = { ...insertAlumni, id };
    this.alumni.set(id, alumni);
    return alumni;
  }

  async createManyAlumni(alumniList: InsertAlumni[]): Promise<Alumni[]> {
    const createdAlumni: Alumni[] = [];
    
    for (const insertAlumni of alumniList) {
      const id = randomUUID();
      const alumni: Alumni = { ...insertAlumni, id };
      this.alumni.set(id, alumni);
      createdAlumni.push(alumni);
    }
    
    return createdAlumni;
  }

  async deleteAllAlumni(): Promise<void> {
    this.alumni.clear();
  }
}

export const storage = new MemStorage();
