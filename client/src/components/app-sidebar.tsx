import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { FilterPanel } from "@/components/FilterPanel";
import { DepartmentLegend } from "@/components/DepartmentLegend";
import type { AlumniNode } from "@shared/schema";

interface AppSidebarProps {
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
  filteredAlumni: AlumniNode[];
}

export function AppSidebar({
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
  filteredAlumni,
}: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <div className="space-y-4 p-4">
              <FilterPanel
                availableDepartments={availableDepartments}
                availableSkills={availableSkills}
                availableLocations={availableLocations}
                availableEmployers={availableEmployers}
                selectedDepartments={selectedDepartments}
                selectedSkills={selectedSkills}
                selectedLocations={selectedLocations}
                selectedEmployers={selectedEmployers}
                onDepartmentToggle={onDepartmentToggle}
                onSkillToggle={onSkillToggle}
                onLocationChange={onLocationChange}
                onEmployerChange={onEmployerChange}
                onClearFilters={onClearFilters}
              />
              <DepartmentLegend alumni={filteredAlumni} />
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
