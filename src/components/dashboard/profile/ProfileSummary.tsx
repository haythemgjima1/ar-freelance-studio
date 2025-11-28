
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Pencil, FileText } from "lucide-react";

export const ProfileSummary = () => {
  const { profile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState(profile?.summary || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({ summary });
      toast.success('Summary updated successfully');
      setEditing(false);
    } catch (error) {
      toast.error('Error updating summary');
      console.error(error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <FileText className="h-5 w-5" /> Summary
        </h3>
        <Button
          variant="ghost" 
          size="sm"
          onClick={() => setEditing(!editing)}
        >
          <Pencil className="h-4 w-4 mr-1" /> {editing ? 'Cancel' : 'Edit'}
        </Button>
      </div>

      {editing ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Write a brief summary about yourself, your skills, and your experience..."
            className="min-h-[150px]"
          />
          <Button type="submit">Save Summary</Button>
        </form>
      ) : (
        <div>
          {profile?.summary ? (
            <p className="text-muted-foreground whitespace-pre-wrap">{profile.summary}</p>
          ) : (
            <p className="text-muted-foreground italic">
              No summary provided. Add a summary to tell clients about your background, expertise, and what you can offer.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
