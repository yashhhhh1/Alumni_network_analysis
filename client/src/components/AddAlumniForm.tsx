import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Users } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { AlumniNode } from "@shared/schema";
import { calculateSimilarity } from "@/lib/graphUtils";

interface AddAlumniFormProps {
  existingAlumni: AlumniNode[];
  onAdd: (alumni: Omit<AlumniNode, "id">) => void;
  onClose?: () => void;
}

const DEPARTMENTS = ["AI & ML", "Computer Engineering", "Information Technology", "Cyber Security"];
const JOB_TITLES = ["AI Engineer", "Software Engineer", "Data Analyst", "Web Developer", "System Analyst"];
const EMPLOYERS = ["Google", "Microsoft", "Amazon", "IBM", "TCS", "Wipro", "Infosys", "Accenture"];
const LOCATIONS = ["Mumbai", "Bangalore", "Hyderabad", "Pune", "Ahmedabad"];
const EVENTS = ["Hackathon 2024", "AI Conference", "TechFest 2023", "Data Science Workshop", "Coding Bootcamp"];

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  enrollment: z.string().min(1, "Enrollment number is required"),
  department: z.string().min(1, "Department is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  currentEmployer: z.string().min(1, "Employer is required"),
  location: z.string().min(1, "Location is required"),
  email: z.string().email("Invalid email").or(z.literal("")),
  phone: z.string(),
  eventsAttended: z.string(),
  connections: z.coerce.number().min(0),
  mentorshipInterest: z.string(),
  graduationYear: z.coerce.number(),
});

type FormData = z.infer<typeof formSchema>;

export function AddAlumniForm({ existingAlumni, onAdd, onClose }: AddAlumniFormProps) {
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      enrollment: "",
      department: "",
      jobTitle: "",
      currentEmployer: "",
      location: "",
      email: "",
      phone: "",
      eventsAttended: "",
      connections: 0,
      mentorshipInterest: "Yes",
      graduationYear: 2021,
    },
  });

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const getPreviewConnections = () => {
    const values = form.getValues();
    const tempAlumni: AlumniNode = {
      id: "temp",
      ...values,
      skills,
      linkedinProfile: "",
    };

    const potentialConnections = existingAlumni
      .map(alumni => ({
        alumni,
        ...calculateSimilarity(tempAlumni, alumni)
      }))
      .filter(({ similarity }) => similarity >= 60)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    return potentialConnections;
  };

  const onSubmit = (data: FormData) => {
    if (skills.length === 0) {
      form.setError("root", { message: "At least one skill is required" });
      return;
    }

    onAdd({
      ...data,
      skills,
      linkedinProfile: `https://linkedin.com/in/${data.enrollment}`,
    });

    form.reset();
    setSkills([]);
    setShowPreview(false);
  };

  const previewConnections = showPreview ? getPreviewConnections() : [];
  const isValid = form.formState.isValid && skills.length > 0;

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-foreground">Add New Alumni</h2>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-form">
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Full Name" {...field} data-testid="input-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="enrollment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Enrollment Number *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 211310142001" {...field} data-testid="input-enrollment" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DEPARTMENTS.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jobTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Title *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-job-title">
                        <SelectValue placeholder="Select job title" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {JOB_TITLES.map((title) => (
                        <SelectItem key={title} value={title}>
                          {title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currentEmployer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employer *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-employer-form">
                        <SelectValue placeholder="Select employer" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EMPLOYERS.map((emp) => (
                        <SelectItem key={emp} value={emp}>
                          {emp}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-location-form">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LOCATIONS.map((loc) => (
                        <SelectItem key={loc} value={loc}>
                          {loc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="eventsAttended"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Events Attended</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select event" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EVENTS.map((event) => (
                        <SelectItem key={event} value={event}>
                          {event}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="email@college.edu" {...field} data-testid="input-email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="91XXXXXXXXXX" {...field} data-testid="input-phone" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="connections"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Connection Count</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      {...field}
                      data-testid="input-connections"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <Label htmlFor="skills">Skills *</Label>
              <div className="flex gap-2">
                <Input
                  id="skills"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Type a skill and press Enter"
                  data-testid="input-skill"
                />
                <Button type="button" onClick={addSkill} size="icon" data-testid="button-add-skill">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1">
                    {skill}
                    <X
                      className="w-3 h-3 cursor-pointer"
                      onClick={() => removeSkill(skill)}
                    />
                  </Badge>
                ))}
              </div>
              {form.formState.errors.root && (
                <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPreview(!showPreview)}
                disabled={!isValid}
                className="flex-1"
                data-testid="button-preview-connections"
              >
                <Users className="w-4 h-4 mr-2" />
                {showPreview ? "Hide Preview" : "Preview Connections"}
              </Button>
              <Button type="submit" disabled={!isValid} className="flex-1" data-testid="button-add-alumni">
                Add to Network
              </Button>
            </div>

            {showPreview && previewConnections.length > 0 && (
              <Card className="p-4 bg-muted/50">
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Potential Connections ({previewConnections.length})
                </h3>
                <div className="space-y-2">
                  {previewConnections.map(({ alumni, similarity }) => (
                    <div key={alumni.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-foreground truncate">{alumni.name}</span>
                      <Badge variant="secondary">{Math.round(similarity)}%</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </form>
        </Form>
      </ScrollArea>
    </Card>
  );
}
