
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";

export interface ProfileData {
  id?: string;
  first_name?: string;
  last_name?: string;
  bio?: string;
  title?: string;
  avatar_url?: string;
  summary?: string;
  languages?: string[];
  certifications?: string[];
  role?: 'client' | 'freelancer';
}

export class ProfileModel {
  /**
   * Get profile by user ID
   */
  static async getById(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
      
    if (error) throw error;
    return data;
  }

  /**
   * Update profile
   */
  static async update(userId: string, profile: ProfileData) {
    const { data, error } = await supabase
      .from('profiles')
      .update(profile)
      .eq('id', userId)
      .select()
      .single();
      
    if (error) throw error;
    return data;
  }

  /**
   * Upload profile image
   */
  static async uploadImage(userId: string, file: File) {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}.${fileExt}`;

    // Upload the file
    const { error: uploadError } = await supabase.storage
      .from('profile_images')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile_images')
      .getPublicUrl(filePath);
      
    return publicUrl;
  }
}
