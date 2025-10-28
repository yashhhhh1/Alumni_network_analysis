import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getDepartmentColor } from "@/lib/graphUtils";
import type { AlumniNode } from "@shared/schema";

interface DepartmentLegendProps {
  alumni: AlumniNode[];
}

export function DepartmentLegend({ alumni }: DepartmentLegendProps) {
  const departmentCounts = alumni.reduce((acc, node) => {
    acc[node.department] = (acc[node.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const departments = Object.entries(departmentCounts).sort((a, b) => b[1] - a[1]);

  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-foreground mb-3">Department Legend</h3>
      <div className="space-y-2">
        {departments.map(([dept, count]) => (
          <div key={dept} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: getDepartmentColor(dept) }}
              />
              <span className="text-sm text-foreground truncate">{dept}</span>
            </div>
            <Badge variant="secondary" className="shrink-0" data-testid={`badge-dept-count-${dept}`}>
              {count}
            </Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
