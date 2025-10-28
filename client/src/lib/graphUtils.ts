import type { AlumniNode, AlumniEdge, GraphData, CSVRow } from "@shared/schema";

const DEPARTMENT_COLORS: Record<string, string> = {
  "AI & ML": "#2563eb",
  "Computer Engineering": "#0891b2",
  "Information Technology": "#9333ea",
  "Cyber Security": "#ea580c",
};

export function getDepartmentColor(department: string): string {
  return DEPARTMENT_COLORS[department] || "#64748b";
}

export function parseCsvToAlumni(rows: CSVRow[]): AlumniNode[] {
  return rows.map((row) => ({
    id: row.Enrollment || `alumni-${Date.now()}-${Math.random()}`,
    name: row["Student Name"] || "",
    department: row.department || "",
    jobTitle: row.job_title || "",
    currentEmployer: row.current_employer || "",
    skills: row.skills ? row.skills.split(",").map(s => s.trim()) : [],
    connections: parseInt(row.connections) || 0,
    location: row.location || "",
    email: row.email || "",
    phone: row.phone || "",
    linkedinProfile: row.linkedin_profile || "",
    mentorshipInterest: row.mentorship_interest || "",
    eventsAttended: row.events_attended || "",
    enrollment: row.Enrollment || "",
    graduationYear: parseInt(row.graduation_year) || 2021,
  }));
}

export function calculateSimilarity(alumni1: AlumniNode, alumni2: AlumniNode): { similarity: number; reason: string } {
  let score = 0;
  let reasons: string[] = [];

  // Department similarity (40%)
  if (alumni1.department === alumni2.department) {
    score += 40;
    reasons.push("Same department");
  }

  // Skills similarity (30%)
  const skills1Set = new Set(alumni1.skills.map(s => s.toLowerCase()));
  const skills2Set = new Set(alumni2.skills.map(s => s.toLowerCase()));
  const commonSkills = Array.from(skills1Set).filter(skill => skills2Set.has(skill));
  
  if (commonSkills.length > 0) {
    const skillSimilarity = (commonSkills.length / Math.max(skills1Set.size, skills2Set.size)) * 30;
    score += skillSimilarity;
    reasons.push(`Similar skills: ${commonSkills.slice(0, 3).join(", ")}`);
  }

  // Job title similarity (20%)
  if (alumni1.jobTitle === alumni2.jobTitle) {
    score += 20;
    reasons.push("Same job title");
  }

  // Employer similarity (10%)
  if (alumni1.currentEmployer === alumni2.currentEmployer) {
    score += 10;
    reasons.push("Same employer");
  }

  return {
    similarity: score,
    reason: reasons.join(", ") || "No significant connection",
  };
}

export function generateGraphData(alumni: AlumniNode[]): GraphData {
  const nodes = alumni;
  const links: AlumniEdge[] = [];

  // Generate edges between alumni with >= 60% similarity
  for (let i = 0; i < alumni.length; i++) {
    for (let j = i + 1; j < alumni.length; j++) {
      const { similarity, reason } = calculateSimilarity(alumni[i], alumni[j]);
      
      if (similarity >= 60) {
        links.push({
          source: alumni[i].id,
          target: alumni[j].id,
          similarity,
          reason,
        });
      }
    }
  }

  return { nodes, links };
}

export function filterGraphData(
  graphData: GraphData,
  filters: {
    departments: string[];
    skills: string[];
    locations: string[];
    employers: string[];
  }
): GraphData {
  const filteredNodes = graphData.nodes.filter(node => {
    if (filters.departments.length > 0 && !filters.departments.includes(node.department)) {
      return false;
    }
    if (filters.skills.length > 0 && !filters.skills.some(skill => 
      node.skills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
    )) {
      return false;
    }
    if (filters.locations.length > 0 && !filters.locations.includes(node.location)) {
      return false;
    }
    if (filters.employers.length > 0 && !filters.employers.includes(node.currentEmployer)) {
      return false;
    }
    return true;
  });

  const filteredNodeIds = new Set(filteredNodes.map(n => n.id));
  const filteredLinks = graphData.links.filter(
    link => filteredNodeIds.has(link.source.toString()) && filteredNodeIds.has(link.target.toString())
  );

  return { nodes: filteredNodes, links: filteredLinks };
}

export function getUniqueValues(alumni: AlumniNode[]): {
  departments: string[];
  skills: string[];
  locations: string[];
  employers: string[];
} {
  const departments = Array.from(new Set(alumni.map(a => a.department))).sort();
  const skillsSet = new Set<string>();
  alumni.forEach(a => a.skills.forEach(s => skillsSet.add(s)));
  const skills = Array.from(skillsSet).sort();
  const locations = Array.from(new Set(alumni.map(a => a.location))).sort();
  const employers = Array.from(new Set(alumni.map(a => a.currentEmployer))).sort();

  return { departments, skills, locations, employers };
}

/**
 * Return the top N links (pairs) sorted by similarity desc with node details attached.
 *
 * Useful to find which two people are most strongly connected according to the
 * similarity metric used to build graph edges.
 */
export function getTopConnections(
  graphData: GraphData,
  topN = 5
): Array<{
  sourceId: string;
  targetId: string;
  similarity: number;
  reason?: string;
  source?: AlumniNode | null;
  target?: AlumniNode | null;
}> {
  const nodeById = new Map<string, AlumniNode>();
  graphData.nodes.forEach(n => nodeById.set(n.id.toString(), n));

  const sorted = [...graphData.links].sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

  return sorted.slice(0, topN).map(link => ({
    sourceId: link.source.toString(),
    targetId: link.target.toString(),
    similarity: link.similarity || 0,
    reason: link.reason,
    source: nodeById.get(link.source.toString()) ?? null,
    target: nodeById.get(link.target.toString()) ?? null,
  }));
}

/**
 * Compute connection counts (degree) for each node based on links.
 * Returns a Map from nodeId -> count.
 */
export function getConnectionCounts(graphData: GraphData): Map<string, number> {
  const counts = new Map<string, number>();
  graphData.nodes.forEach(n => counts.set(n.id.toString(), 0));

  graphData.links.forEach(link => {
    const s = link.source.toString();
    const t = link.target.toString();
    counts.set(s, (counts.get(s) || 0) + 1);
    counts.set(t, (counts.get(t) || 0) + 1);
  });

  return counts;
}
