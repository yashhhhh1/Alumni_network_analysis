import { useState, useMemo, useCallback } from "react";
import { CSVUploader } from "@/components/CSVUploader";
import { NetworkGraph } from "@/components/NetworkGraph";
import { StatsPanel } from "@/components/StatsPanel";
import { AddAlumniForm } from "@/components/AddAlumniForm";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Upload, UserPlus } from "lucide-react";
import type { CSVRow, AlumniNode, GraphData } from "@shared/schema";
import {
  parseCsvToAlumni,
  generateGraphData,
  filterGraphData,
  getUniqueValues,
} from "@/lib/graphUtils";
import { useToast } from "@/hooks/use-toast";

export default function NetworkVisualization() {
  const [alumni, setAlumni] = useState<AlumniNode[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedEmployers, setSelectedEmployers] = useState<string[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [hasUploadedData, setHasUploadedData] = useState(false);
  const { toast } = useToast();

  const handleCsvUpload = useCallback((rows: CSVRow[]) => {
    const parsedAlumni = parseCsvToAlumni(rows);
    setAlumni(parsedAlumni);
    setHasUploadedData(true);
    toast({
      title: "Data Loaded Successfully",
      description: `Loaded ${parsedAlumni.length} alumni records`,
    });
  }, [toast]);

  const fullGraphData = useMemo<GraphData>(() => {
    if (alumni.length === 0) return { nodes: [], links: [] };
    return generateGraphData(alumni);
  }, [alumni]);

  const filteredGraphData = useMemo(() => {
    return filterGraphData(fullGraphData, {
      departments: selectedDepartments,
      skills: selectedSkills,
      locations: selectedLocations,
      employers: selectedEmployers,
    });
  }, [fullGraphData, selectedDepartments, selectedSkills, selectedLocations, selectedEmployers]);

  const filterOptions = useMemo(() => getUniqueValues(alumni), [alumni]);

  const handleDepartmentToggle = useCallback((dept: string) => {
    setSelectedDepartments(prev =>
      prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
    );
  }, []);

  const handleSkillToggle = useCallback((skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  }, []);

  const handleLocationChange = useCallback((location: string) => {
    if (location === "all") {
      setSelectedLocations([]);
    } else {
      setSelectedLocations([location]);
    }
  }, []);

  const handleEmployerChange = useCallback((employer: string) => {
    if (employer === "all") {
      setSelectedEmployers([]);
    } else {
      setSelectedEmployers([employer]);
    }
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedDepartments([]);
    setSelectedSkills([]);
    setSelectedLocations([]);
    setSelectedEmployers([]);
  }, []);

  const handleAddAlumni = useCallback((newAlumni: Omit<AlumniNode, "id">) => {
    const id = `alumni-${Date.now()}`;
    const alumniWithId: AlumniNode = { ...newAlumni, id };
    setAlumni(prev => [...prev, alumniWithId]);
    setShowAddForm(false);
    toast({
      title: "Alumni Added",
      description: `${newAlumni.name} has been added to the network`,
    });
  }, [toast]);

  const handleReset = useCallback(() => {
    setAlumni([]);
    setHasUploadedData(false);
    handleClearFilters();
    setShowAddForm(false);
  }, [handleClearFilters]);

  if (!hasUploadedData) {
    return <CSVUploader onUpload={handleCsvUpload} />;
  }

  const sidebarStyle = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          availableDepartments={filterOptions.departments}
          availableSkills={filterOptions.skills}
          availableLocations={filterOptions.locations}
          availableEmployers={filterOptions.employers}
          selectedDepartments={selectedDepartments}
          selectedSkills={selectedSkills}
          selectedLocations={selectedLocations}
          selectedEmployers={selectedEmployers}
          onDepartmentToggle={handleDepartmentToggle}
          onSkillToggle={handleSkillToggle}
          onLocationChange={handleLocationChange}
          onEmployerChange={handleEmployerChange}
          onClearFilters={handleClearFilters}
          filteredAlumni={filteredGraphData.nodes}
        />
        
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Alumni Network Visualization</h1>
                <p className="text-xs text-muted-foreground">CSE (AIML) - Class of 2021</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                data-testid="button-upload-new"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload New
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => setShowAddForm(!showAddForm)}
                data-testid="button-toggle-add-form"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                {showAddForm ? "Hide Form" : "Add Alumni"}
              </Button>
            </div>
          </header>

          <div className="flex flex-1 overflow-hidden">
            <main className="flex-1 flex flex-col overflow-hidden">
              <div className="p-4">
                <StatsPanel graphData={filteredGraphData} />
              </div>
              <div className="flex-1 min-h-0">
                <NetworkGraph graphData={filteredGraphData} />
              </div>
            </main>

            {showAddForm && (
              <aside className="w-96 border-l border-border overflow-hidden">
                <AddAlumniForm
                  existingAlumni={alumni}
                  onAdd={handleAddAlumni}
                  onClose={() => setShowAddForm(false)}
                />
              </aside>
            )}
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
