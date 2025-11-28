
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { toast } from "sonner";
import { Briefcase, Plus, Trash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface WorkExperienceProps {
  workExperiences: any[];
  refetchExperience: () => Promise<void>;
}

export const ProfileExperience = ({ workExperiences, refetchExperience }: WorkExperienceProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    company_name: '',
    position: '',
    description: '',
    start_date: '',
    end_date: '',
    current_job: false
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleCurrentJobChange = (checked: boolean) => {
    setForm({
      ...form,
      current_job: checked,
      end_date: checked ? '' : form.end_date
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company_name || !form.position || !form.start_date) {
      toast.error('Company name, position, and start date are required');
      return;
    }

    try {
      const { error } = await supabase
        .from('work_experience')
        .insert({
          company_name: form.company_name,
          position: form.position,
          description: form.description,
          start_date: form.start_date,
          end_date: form.current_job ? null : form.end_date || null,
          current_job: form.current_job,
          user_id: user?.id
        });

      if (error) throw error;
      
      toast.success('Work experience added successfully');
      setForm({
        company_name: '',
        position: '',
        description: '',
        start_date: '',
        end_date: '',
        current_job: false
      });
      setOpen(false);
      refetchExperience();
    } catch (error) {
      console.error('Error adding work experience:', error);
      toast.error('Failed to add work experience');
    }
  };

  const handleDelete = async (experienceId: string) => {
    try {
      const { error } = await supabase
        .from('work_experience')
        .delete()
        .eq('id', experienceId);

      if (error) throw error;
      
      toast.success('Work experience deleted successfully');
      refetchExperience();
    } catch (error) {
      console.error('Error deleting work experience:', error);
      toast.error('Failed to delete work experience');
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'MMM yyyy');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <Briefcase className="h-5 w-5" /> Work Experience
        </h3>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" /> Add Experience
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Work Experience</DialogTitle>
              <DialogDescription>
                Add your professional experience to showcase your work history
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">Company Name*</Label>
                <Input 
                  id="company_name" 
                  name="company_name" 
                  value={form.company_name} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="position">Position*</Label>
                <Input 
                  id="position" 
                  name="position" 
                  value={form.position} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Job Description</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  value={form.description} 
                  onChange={handleChange} 
                  placeholder="Describe your responsibilities and achievements"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date*</Label>
                  <Input 
                    id="start_date" 
                    name="start_date" 
                    type="date" 
                    value={form.start_date} 
                    onChange={handleChange} 
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input 
                    id="end_date" 
                    name="end_date" 
                    type="date" 
                    value={form.end_date} 
                    onChange={handleChange}
                    disabled={form.current_job}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="current_job" 
                  checked={form.current_job}
                  onCheckedChange={handleCurrentJobChange}
                />
                <Label htmlFor="current_job" className="font-normal">
                  I currently work here
                </Label>
              </div>
              
              <DialogFooter>
                <Button type="submit">Save Experience</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {workExperiences.length > 0 ? (
        <div className="space-y-4">
          {workExperiences.map((exp) => (
            <Card key={exp.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xl">{exp.position}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(exp.id)}
                >
                  <Trash className="h-4 w-4 text-destructive" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="mb-2">
                  <div className="font-semibold">{exp.company_name}</div>
                  <div className="text-sm text-muted-foreground">
                    {formatDate(exp.start_date)} - {exp.current_job ? 'Present' : exp.end_date ? formatDate(exp.end_date) : 'N/A'}
                  </div>
                </div>
                {exp.description && (
                  <p className="text-sm text-muted-foreground mt-2">{exp.description}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground italic">
          No work experience added yet. Add your professional history to showcase your career path.
        </p>
      )}
    </div>
  );
};
