
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Globe, Pencil, Plus, X } from "lucide-react";

export const ProfileLanguages = () => {
  const { profile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [languages, setLanguages] = useState<string[]>(profile?.languages || []);
  const [newLanguage, setNewLanguage] = useState("");

  const handleAddLanguage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLanguage.trim()) return;
    
    const updatedLanguages = [...languages, newLanguage.trim()];
    setLanguages(updatedLanguages);
    setNewLanguage("");
  };

  const handleRemoveLanguage = (index: number) => {
    const updatedLanguages = [...languages];
    updatedLanguages.splice(index, 1);
    setLanguages(updatedLanguages);
  };

  const handleSave = async () => {
    try {
      await updateProfile({ languages });
      toast.success('Languages updated successfully');
      setEditing(false);
    } catch (error) {
      console.error('Error updating languages:', error);
      toast.error('Failed to update languages');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <Globe className="h-5 w-5" /> Languages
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
          <form onSubmit={handleAddLanguage} className="flex gap-2">
            <Input
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              placeholder="Add language (e.g. English - Fluent)"
              className="flex-grow"
            />
            <Button type="submit">
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </form>
          
          <div className="flex flex-wrap gap-2">
            {languages.map((lang, index) => (
              <Badge key={index} variant="secondary" className="text-sm py-2">
                {lang}
                <button 
                  onClick={() => handleRemoveLanguage(index)} 
                  className="ml-2 text-destructive hover:text-destructive/80"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          
          <Button onClick={handleSave}>Save Languages</Button>
        </div>
      )}

      {!editing && (
        <div className="flex flex-wrap gap-2">
          {languages && languages.length > 0 ? (
            languages.map((lang, index) => (
              <Badge key={index} variant="secondary" className="text-sm py-2">
                {lang}
              </Badge>
            ))
          ) : (
            <p className="text-muted-foreground italic">
              No languages added yet. Add languages you speak to enhance your profile.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
