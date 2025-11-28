import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

// Define the valid project status types
type ProjectStatus = "draft" | "open" | "in_progress" | "completed" | "canceled";

// Define the form schema with validation
const projectSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters" }),
  description: z.string().min(20, { message: "Description must be at least 20 characters" }),
  deadline: z.string().optional(),
  budget_min: z.coerce.number().min(5, { message: "Minimum budget must be at least 5" }),
  budget_max: z.coerce.number().min(5, { message: "Maximum budget must be at least 5" }),
  category: z.string(),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

interface ProjectFormProps {
  project?: {
    id: string;
    title: string;
    description: string;
    deadline: string | null;
    budget_min: number | null;
    budget_max: number | null;
    category: string;
  };
}

// Project categories
const PROJECT_CATEGORIES = [
  "Web Development",
  "Mobile Development",
  "UI/UX Design",
  "Graphic Design",
  "Content Writing",
  "Digital Marketing",
  "Video Editing",
  "Animation",
  "Data Entry",
  "Other"
];

export const ProjectForm = ({ project }: ProjectFormProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = !!project;

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: project?.title || "",
      description: project?.description || "",
      deadline: project?.deadline ? new Date(project.deadline).toISOString().split('T')[0] : "",
      budget_min: project?.budget_min || 5,
      budget_max: project?.budget_max || 10,
      category: project?.category || "Web Development",
    },
  });

  const onSubmit = async (values: ProjectFormValues) => {
    try {
      if (!user) {
        toast({
          title: "Authentication error",
          description: "You must be logged in to create a project",
          variant: "destructive",
        });
        return;
      }

      const projectStatus: ProjectStatus = "open";
      
      const projectData = {
        title: values.title,
        description: values.description,
        deadline: values.deadline ? new Date(values.deadline).toISOString() : null,
        budget_min: values.budget_min,
        budget_max: values.budget_max,
        client_id: user.id,
        status: projectStatus,
      };

      let data, error;
      if (isEditing && project?.id) {
        ({ data, error } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', project.id)
          .select());
      } else {
        ({ data, error } = await supabase
          .from('projects')
          .insert(projectData)
          .select());
      }

      if (error) throw error;

      // Add category to project_skills table
      if (!isEditing && data && data.length > 0) {
        const projectId = data[0].id;
        
        // Check if category exists in skills table
        const { data: skillData, error: skillError } = await supabase
          .from('skills')
          .select('id')
          .eq('name', values.category)
          .single();
          
        let skillId;
        
        if (skillError || !skillData) {
          // Create the skill if it doesn't exist
          const { data: newSkill, error: newSkillError } = await supabase
            .from('skills')
            .insert({ name: values.category })
            .select()
            .single();
            
          if (newSkillError || !newSkill) {
            throw newSkillError || new Error("Failed to create skill");
          }
          
          skillId = newSkill.id;
        } else {
          skillId = skillData.id;
        }
        
        // Add project-skill relationship
        const { error: projectSkillError } = await supabase
          .from('project_skills')
          .insert({
            project_id: projectId,
            skill_id: skillId
          });
          
        if (projectSkillError) {
          throw projectSkillError;
        }
      }

      toast({
        title: isEditing ? "Project updated" : "Success",
        description: isEditing ? "Your project has been updated successfully." : "Your project has been published successfully.",
      });

      navigate("/dashboard");
    } catch (error) {
      console.error("Error saving project:", error);
      toast({
        title: "Error",
        description: "There was a problem saving your project. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Project" : "Create New Project"}</CardTitle>
        <CardDescription>
          {isEditing
            ? "Make changes to your existing project"
            : "Fill in the details to post a new project for freelancers"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter a clear title for your project" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe your project in detail, including requirements and expectations" 
                      className="min-h-[120px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deadline (Optional)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Category</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PROJECT_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="budget_min"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minimum Budget ($)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="budget_max"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum Budget ($)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" type="button" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit">
                {isEditing ? "Update Project" : "Publish Project"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};