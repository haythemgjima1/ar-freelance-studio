
import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { GoBackButton } from "./GoBackButton";
import { ProfilePhotoSection } from "./profile/ProfilePhotoSection";
import { useProfileController } from "@/controllers/ProfileController";

export const ProfileEditor = () => {
  const { profile } = useAuth();
  const [form, setForm] = useState({
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    bio: profile?.bio || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { updateProfile, error, loading } = useProfileController(profile?.id || '');

  useEffect(() => {
    if (profile) {
      setForm({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        bio: profile.bio || "",
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const result = await updateProfile(form);
      if (result) {
        toast.success('Profile updated successfully');
      } else if (error) {
        toast.error(`Error updating profile: ${error.message}`);
      }
    } catch (error) {
      toast.error('Error updating profile');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <GoBackButton />
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <ProfilePhotoSection />
          </div>
          
          <div className="space-y-4 md:w-2/3">
            <div>
              <label className="text-sm font-medium">First Name</label>
              <Input
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                required
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Last Name</label>
              <Input
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium">Bio</label>
              <Textarea
                value={form.bio || ""}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..."
                className="min-h-32"
              />
            </div>
            
            <Button type="submit" disabled={isSubmitting || loading}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
