
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Award, Pencil, Plus, X } from "lucide-react";

export const ProfileCertifications = () => {
  const { profile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [certifications, setCertifications] = useState<string[]>(profile?.certifications || []);
  const [newCertification, setNewCertification] = useState("");

  const handleAddCertification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCertification.trim()) return;
    
    const updatedCertifications = [...certifications, newCertification.trim()];
    setCertifications(updatedCertifications);
    setNewCertification("");
  };

  const handleRemoveCertification = (index: number) => {
    const updatedCertifications = [...certifications];
    updatedCertifications.splice(index, 1);
    setCertifications(updatedCertifications);
  };

  const handleSave = async () => {
    try {
      await updateProfile({ certifications });
      toast.success('Certifications updated successfully');
      setEditing(false);
    } catch (error) {
      console.error('Error updating certifications:', error);
      toast.error('Failed to update certifications');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <Award className="h-5 w-5" /> Certifications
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
        <div className="space-y-4">
          <form onSubmit={handleAddCertification} className="flex gap-2">
            <Input
              value={newCertification}
              onChange={(e) => setNewCertification(e.target.value)}
              placeholder="Add certification or award (e.g. AWS Certified Developer)"
              className="flex-grow"
            />
            <Button type="submit">
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </form>
          
          <div className="flex flex-wrap gap-2">
            {certifications.map((cert, index) => (
              <Badge key={index} variant="secondary" className="text-sm py-2">
                {cert}
                <button 
                  onClick={() => handleRemoveCertification(index)} 
                  className="ml-2 text-destructive hover:text-destructive/80"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          
          <Button onClick={handleSave}>Save Certifications</Button>
        </div>
      )}

      {!editing && (
        <div className="flex flex-wrap gap-2">
          {certifications && certifications.length > 0 ? (
            certifications.map((cert, index) => (
              <Badge key={index} variant="secondary" className="text-sm py-2">
                {cert}
              </Badge>
            ))
          ) : (
            <p className="text-muted-foreground italic">
              No certifications added yet. Add your certifications and awards to highlight your qualifications.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
