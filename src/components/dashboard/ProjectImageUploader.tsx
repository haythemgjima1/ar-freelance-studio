
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { X, Loader2, Upload } from "lucide-react";

interface ProjectImageUploaderProps {
  onImageUploaded: (url: string) => void;
  existingImageUrl?: string;
}

export const ProjectImageUploader = ({ onImageUploaded, existingImageUrl }: ProjectImageUploaderProps) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(existingImageUrl || '');
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingImageUrl || null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = e.target.files;
      if (!files || !files.length) return;

      const file = files[0];
      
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

      // Create a preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      
      setUploading(true);
      
      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `project_${user?.id}_${Date.now()}.${fileExt}`;
      const filePath = `project_images/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('portfolio_images') // Reusing the portfolio_images bucket for project images
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('portfolio_images')
        .getPublicUrl(filePath);

      setImageUrl(publicUrl);
      onImageUploaded(publicUrl);
      toast.success('Image uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error(`Error uploading image: ${error.message || 'Please try again'}`);
      // Clean up preview on error
      if (previewUrl && previewUrl !== existingImageUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(existingImageUrl || null);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    // If we have a preview URL that's not the existing image, revoke it
    if (previewUrl && previewUrl !== existingImageUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    
    setImageUrl('');
    setPreviewUrl(null);
    onImageUploaded('');
  };

  return (
    <div className="space-y-2">
      <Label>Project Image (Optional)</Label>
      
      <div className="flex flex-col gap-2">
        <Input
          id="project-image-upload"
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          disabled={uploading}
          className="cursor-pointer"
        />
        
        {uploading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> 
            Uploading image...
          </div>
        )}
        
        {(previewUrl || imageUrl) && (
          <div className="mt-2">
            <div className="relative inline-block">
              <img 
                src={previewUrl || imageUrl} 
                alt="Project preview" 
                className="max-h-40 object-contain rounded-md"
                onError={(e) => {
                  // Handle broken image
                  const target = e.target as HTMLImageElement;
                  target.onerror = null; 
                  target.src = '/placeholder.svg'; 
                }}
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-0 right-0 m-1 h-6 w-6"
                onClick={handleRemoveImage}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
