
import React, { useState, useEffect } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Star, X, Pencil } from "lucide-react";

export const ProfileSkills = () => {
  const { user, profile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState("");
  const [years, setYears] = useState<string>("");

  useEffect(() => {
    fetchSkills();
  }, [user]);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('freelancer_skills')
        .select(`
          id,
          years_experience,
          skills (id, name)
        `)
        .eq('freelancer_id', user?.id);

      if (error) throw error;
      setSkills(data || []);
    } catch (error) {
      console.error('Error fetching skills:', error);
      toast.error('Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;

    try {
      // First check if skill exists
      let skillId;
      const { data: existingSkill, error: skillError } = await supabase
        .from('skills')
        .select('id')
        .eq('name', newSkill.trim())
        .maybeSingle();

      if (skillError) throw skillError;

      // If skill doesn't exist, create it
      if (!existingSkill) {
        const { data: newSkillData, error: newSkillError } = await supabase
          .from('skills')
          .insert({ name: newSkill.trim() })
          .select('id')
          .single();

        if (newSkillError) throw newSkillError;
        skillId = newSkillData.id;
      } else {
        skillId = existingSkill.id;
      }

      // Now add the skill to freelancer_skills
      const { error: freelancerSkillError } = await supabase
        .from('freelancer_skills')
        .insert({
          freelancer_id: user?.id,
          skill_id: skillId,
          years_experience: years ? parseInt(years) : null
        });

      if (freelancerSkillError) throw freelancerSkillError;

      toast.success('Skill added successfully');
      setNewSkill("");
      setYears("");
      fetchSkills();
    } catch (error) {
      console.error('Error adding skill:', error);
      toast.error('Failed to add skill');
    }
  };

  const handleRemoveSkill = async (skillId: string) => {
    try {
      const { error } = await supabase
        .from('freelancer_skills')
        .delete()
        .eq('id', skillId);

      if (error) throw error;
      toast.success('Skill removed successfully');
      fetchSkills();
    } catch (error) {
      console.error('Error removing skill:', error);
      toast.error('Failed to remove skill');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <Star className="h-5 w-5" /> Skills
        </h3>
        <Button
          variant="ghost" 
          size="sm"
          onClick={() => setEditing(!editing)}
        >
          <Pencil className="h-4 w-4 mr-1" /> {editing ? 'Done' : 'Edit'}
        </Button>
      </div>

      {editing && (
        <form onSubmit={handleAddSkill} className="flex flex-col md:flex-row gap-2">
          <Input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Skill name (e.g. JavaScript)"
            className="flex-grow"
          />
          <Input
            value={years}
            onChange={(e) => setYears(e.target.value)}
            type="number"
            min="0"
            placeholder="Years of experience"
            className="w-full md:w-36"
          />
          <Button type="submit">Add Skill</Button>
        </form>
      )}

      {loading ? (
        <div>Loading skills...</div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.length > 0 ? (
            skills.map((skill) => (
              <Badge key={skill.id} variant="secondary" className="text-sm py-2">
                {skill.skills?.name}
                {skill.years_experience && ` (${skill.years_experience}+ years)`}
                {editing && (
                  <button 
                    onClick={() => handleRemoveSkill(skill.id)} 
                    className="ml-2 text-destructive hover:text-destructive/80"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </Badge>
            ))
          ) : (
            <p className="text-muted-foreground italic">No skills added yet. Add skills to showcase your expertise to potential clients.</p>
          )}
        </div>
      )}
    </div>
  );
};
