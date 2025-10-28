import { Card } from "@/components/ui/card";
import { Users, Network, Briefcase, TrendingUp } from "lucide-react";
import type { GraphData } from "@shared/schema";

interface StatsPanelProps {
  graphData: GraphData;
}

export function StatsPanel({ graphData }: StatsPanelProps) {
  const totalNodes = graphData.nodes.length;
  const totalLinks = graphData.links.length;
  const avgConnections = totalNodes > 0 
    ? (graphData.nodes.reduce((sum, node) => sum + node.connections, 0) / totalNodes).toFixed(1)
    : 0;
  
  const topEmployer = graphData.nodes.reduce((acc, node) => {
    acc[node.currentEmployer] = (acc[node.currentEmployer] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const mostCommonEmployer = Object.entries(topEmployer).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Total Alumni
            </p>
            <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-total-alumni">
              {totalNodes}
            </p>
          </div>
          <div className="rounded-full bg-primary/10 p-3">
            <Users className="w-5 h-5 text-primary" />
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Connections
            </p>
            <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-total-connections">
              {totalLinks}
            </p>
          </div>
          <div className="rounded-full bg-chart-2/10 p-3">
            <Network className="w-5 h-5 text-chart-2" />
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Avg Connections
            </p>
            <p className="text-2xl font-bold text-foreground mt-1" data-testid="text-avg-connections">
              {avgConnections}
            </p>
          </div>
          <div className="rounded-full bg-chart-3/10 p-3">
            <TrendingUp className="w-5 h-5 text-chart-3" />
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Top Employer
            </p>
            <p className="text-lg font-bold text-foreground mt-1 truncate" data-testid="text-top-employer">
              {mostCommonEmployer?.[0] || "N/A"}
            </p>
          </div>
          <div className="rounded-full bg-chart-4/10 p-3 shrink-0">
            <Briefcase className="w-5 h-5 text-chart-4" />
          </div>
        </div>
      </Card>
    </div>
  );
}
