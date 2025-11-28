
import { ProfileModel, ProfileData } from "@/models/ProfileModel";
import { useState } from "react";
import { User } from "@supabase/supabase-js";

export const useProfileController = (userId: string) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Update profile data
   */
  const updateProfile = async (profileData: ProfileData) => {
    if (!userId) {
      setError(new Error("User not authenticated"));
      return null;
    }
    
    try {
      setLoading(true);
      setError(null);
      const updatedProfile = await ProfileModel.update(userId, profileData);
      return updatedProfile;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Upload profile photo
   */
  const uploadProfilePhoto = async (file: File) => {
    if (!userId) {
      setError(new Error("User not authenticated"));
      return null;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      // Upload the image
      const publicUrl = await ProfileModel.uploadImage(userId, file);
      
      // Update profile with new image URL
      await ProfileModel.update(userId, { avatar_url: publicUrl });
      
      return publicUrl;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to upload profile photo'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    updateProfile,
    uploadProfilePhoto,
    loading,
    error
  };
};
