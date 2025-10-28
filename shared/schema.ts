import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const alumni = pgTable("alumni", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  srn: integer("srn").notNull(),
  enrollment: text("enrollment").notNull(),
  name: text("name").notNull(),
  branch: text("branch").notNull(),
  jobTitle: text("job_title").notNull(),
  department: text("department").notNull(),
  graduationYear: integer("graduation_year").notNull(),
  currentEmployer: text("current_employer").notNull(),
  skills: text("skills").array().notNull(),
  eventsAttended: text("events_attended").notNull(),
  connections: integer("connections").notNull(),
  mentorshipInterest: text("mentorship_interest").notNull(),
  linkedinProfile: text("linkedin_profile").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  location: text("location").notNull(),
});

export const insertAlumniSchema = createInsertSchema(alumni).omit({
  id: true,
});

export type InsertAlumni = z.infer<typeof insertAlumniSchema>;
export type Alumni = typeof alumni.$inferSelect;

// Frontend-only types for graph visualization
export interface AlumniNode {
  id: string;
  name: string;
  department: string;
  jobTitle: string;
  currentEmployer: string;
  skills: string[];
  connections: number;
  location: string;
  email: string;
  phone: string;
  linkedinProfile: string;
  mentorshipInterest: string;
  eventsAttended: string;
  enrollment: string;
  graduationYear: number;
}

export interface AlumniEdge {
  source: string;
  target: string;
  similarity: number;
  reason: string; // e.g., "Same department", "Similar skills: Python, Java"
}

export interface GraphData {
  nodes: AlumniNode[];
  links: AlumniEdge[];
}

export interface FilterOptions {
  departments: string[];
  skills: string[];
  locations: string[];
  employers: string[];
}

export interface CSVRow {
  Srn: string;
  Enrollment: string;
  "Student Name": string;
  BRANCH: string;
  job_title: string;
  department: string;
  graduation_year: string;
  current_employer: string;
  skills: string;
  events_attended: string;
  connections: string;
  mentorship_interest: string;
  linkedin_profile: string;
  email: string;
  phone: string;
  location: string;
}
