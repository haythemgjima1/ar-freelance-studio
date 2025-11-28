
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Pencil } from "lucide-react";

export const ProfileBasicInfo = () => {
  const { profile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    title: profile?.title || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile(form);
      toast.success('Basic information updated successfully');
      setEditing(false);
    } catch (error) {
      toast.error('Error updating basic information');
      console.error(error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Basic Information</h3>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">First Name</Label>
              <Input 
                id="first_name" 
                name="first_name" 
                value={form.first_name} 
                onChange={handleChange} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input 
                id="last_name" 
                name="last_name" 
                value={form.last_name} 
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="title">Professional Title</Label>
            <Input 
              id="title" 
              name="title" 
              value={form.title} 
              onChange={handleChange}
              placeholder="e.g. Senior Web Developer"
            />
          </div>
          
          <Button type="submit">Save Changes</Button>
        </form>
      ) : (
        <div className="space-y-2">
          <div className="text-lg font-medium">
            {profile?.first_name} {profile?.last_name}
          </div>
          {profile?.title ? (
            <div className="text-muted-foreground">{profile.title}</div>
          ) : (
            <div className="text-muted-foreground italic">No professional title set</div>
          )}
        </div>
      )}
    </div>
  );
};
