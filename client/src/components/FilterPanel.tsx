import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X } from "lucide-react";
import { getDepartmentColor } from "@/lib/graphUtils";

interface FilterPanelProps {
  availableDepartments: string[];
  availableSkills: string[];
  availableLocations: string[];
  availableEmployers: string[];
  selectedDepartments: string[];
  selectedSkills: string[];
  selectedLocations: string[];
  selectedEmployers: string[];
  onDepartmentToggle: (dept: string) => void;
  onSkillToggle: (skill: string) => void;
  onLocationChange: (location: string) => void;
  onEmployerChange: (employer: string) => void;
  onClearFilters: () => void;
}

export function FilterPanel({
  availableDepartments,
  availableSkills,
  availableLocations,
  availableEmployers,
  selectedDepartments,
  selectedSkills,
  selectedLocations,
  selectedEmployers,
  onDepartmentToggle,
  onSkillToggle,
  onLocationChange,
  onEmployerChange,
  onClearFilters,
}: FilterPanelProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>("departments");

  const hasActiveFilters = 
    selectedDepartments.length > 0 || 
    selectedSkills.length > 0 || 
    selectedLocations.length > 0 || 
    selectedEmployers.length > 0;

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <h2 className="font-semibold text-foreground">Filters</h2>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            data-testid="button-clear-filters"
          >
            Clear All
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Departments */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Department</h3>
            <div className="space-y-2">
              {availableDepartments.map((dept) => (
                <div key={dept} className="flex items-center gap-2">
                  <Checkbox
                    id={`dept-${dept}`}
                    checked={selectedDepartments.includes(dept)}
                    onCheckedChange={() => onDepartmentToggle(dept)}
                    data-testid={`checkbox-dept-${dept}`}
                  />
                  <label
                    htmlFor={`dept-${dept}`}
                    className="flex items-center gap-2 text-sm cursor-pointer flex-1"
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getDepartmentColor(dept) }}
                    />
                    <span className="text-foreground">{dept}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Skills</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availableSkills.map((skill) => (
                <div key={skill} className="flex items-center gap-2">
                  <Checkbox
                    id={`skill-${skill}`}
                    checked={selectedSkills.includes(skill)}
                    onCheckedChange={() => onSkillToggle(skill)}
                    data-testid={`checkbox-skill-${skill}`}
                  />
                  <label
                    htmlFor={`skill-${skill}`}
                    className="text-sm cursor-pointer text-foreground"
                  >
                    {skill}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Location</h3>
            <Select
              value={selectedLocations[0] || ""}
              onValueChange={onLocationChange}
            >
              <SelectTrigger data-testid="select-location">
                <SelectValue placeholder="All locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All locations</SelectItem>
                {availableLocations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Employer */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Employer</h3>
            <Select
              value={selectedEmployers[0] || ""}
              onValueChange={onEmployerChange}
            >
              <SelectTrigger data-testid="select-employer">
                <SelectValue placeholder="All employers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All employers</SelectItem>
                {availableEmployers.map((employer) => (
                  <SelectItem key={employer} value={employer}>
                    {employer}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </ScrollArea>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="p-4 border-t border-border">
          <div className="flex flex-wrap gap-2">
            {selectedDepartments.map((dept) => (
              <Badge
                key={dept}
                variant="secondary"
                className="gap-1"
                data-testid={`badge-filter-${dept}`}
              >
                {dept}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => onDepartmentToggle(dept)}
                />
              </Badge>
            ))}
            {selectedSkills.map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="gap-1"
                data-testid={`badge-filter-${skill}`}
              >
                {skill}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => onSkillToggle(skill)}
                />
              </Badge>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
