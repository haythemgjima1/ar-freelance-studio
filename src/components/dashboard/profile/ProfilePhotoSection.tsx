
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { User, Loader2 } from "lucide-react";
import { useProfileController } from "@/controllers/ProfileController";

export const ProfilePhotoSection = () => {
  const { user, profile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const { uploadProfilePhoto, error } = useProfileController(user?.id || '');

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || !event.target.files[0]) {
        return;
      }

      const file = event.target.files[0];
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload a valid image file (JPEG, PNG, GIF, WEBP)');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      
      setUploading(true);
      toast.info('Uploading image...');

      const publicUrl = await uploadProfilePhoto(file);
      
      if (publicUrl) {
        toast.success('Profile image updated successfully');
      } else if (error) {
        toast.error(`Error uploading image: ${error.message}`);
      }
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error(`Error uploading image: ${error.message || 'Please try again'}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <Avatar className="h-32 w-32 border-2 border-primary">
        <AvatarImage 
          src={profile?.avatar_url || ''} 
          alt={`${profile?.first_name} ${profile?.last_name}`} 
          onError={(e) => {
            // Handle broken image
            const target = e.target as HTMLImageElement;
            target.onerror = null; 
            target.src = '/placeholder.svg'; 
          }}
        />
        <AvatarFallback className="text-2xl">
          <User className="h-12 w-12" />
        </AvatarFallback>
      </Avatar>
      
      <div className="w-full">
        <div className="relative">
          <Input
            id="avatar-upload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={uploading}
            className="w-full cursor-pointer"
          />
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1 text-center">
          {uploading ? 'Uploading...' : 'Upload a profile picture (Max: 5MB)'}
        </p>
      </div>
    </div>
  );
};
