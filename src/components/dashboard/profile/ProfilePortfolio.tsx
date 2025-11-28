
import React, { useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Card, 
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { toast } from "sonner";
import { Folder, Link, Pencil, Plus, Trash, X, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface PortfolioProjectsProps {
  portfolioProjects: any[];
  refetchPortfolio: () => Promise<void>;
}

export const ProfilePortfolio = ({ portfolioProjects, refetchPortfolio }: PortfolioProjectsProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    image_url: '',
    project_url: '',
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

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

      // Create a preview before uploading
      const objectUrl = URL.createObjectURL(file);
      setImagePreview(objectUrl);
      
      setUploading(true);
      
      // Create a unique filename with user ID and timestamp
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}_${Date.now()}.${fileExt}`;
      const filePath = `portfolio/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError, data } = await supabase.storage
        .from('portfolio_images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      // Get the public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from('portfolio_images')
        .getPublicUrl(filePath);

      setForm({
        ...form,
        image_url: publicUrl
      });
      
      toast.success('Image uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error(`Error uploading image: ${error.message || 'Please try again'}`);
      // Clean up preview on error
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) {
      toast.error('Project title is required');
      return;
    }

    try {
      const { error } = await supabase
        .from('portfolio_projects')
        .insert({
          ...form,
          user_id: user?.id
        });

      if (error) throw error;
      
      toast.success('Portfolio project added successfully');
      setForm({
        title: '',
        description: '',
        image_url: '',
        project_url: ''
      });
      
      // Clean up preview URL
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
      }
      
      setOpen(false);
      refetchPortfolio();
    } catch (error: any) {
      console.error('Error adding portfolio project:', error);
      toast.error(`Failed to add portfolio project: ${error.message || 'Please try again'}`);
    }
  };

  const handleDelete = async (projectId: string, imageUrl?: string) => {
    try {
      // First delete the image from storage if it exists
      if (imageUrl) {
        try {
          // Extract the path from the public URL
          const urlParts = imageUrl.split('portfolio_images/');
          if (urlParts.length > 1) {
            const imagePath = urlParts[1];
            
            const { error: storageError } = await supabase.storage
              .from('portfolio_images')
              .remove([imagePath]);
              
            if (storageError) {
              console.error('Error deleting image from storage:', storageError);
              // Continue with project deletion even if image deletion fails
            }
          }
        } catch (imageError) {
          console.error('Error processing image deletion:', imageError);
          // Continue with project deletion even if image deletion fails
        }
      }
      
      // Then delete the portfolio project record
      const { error } = await supabase
        .from('portfolio_projects')
        .delete()
        .eq('id', projectId);

      if (error) throw error;
      
      toast.success('Portfolio project deleted successfully');
      refetchPortfolio();
    } catch (error: any) {
      console.error('Error deleting project:', error);
      toast.error(`Failed to delete project: ${error.message || 'Please try again'}`);
    }
  };

  // Reset form when dialog closes
  const handleDialogChange = (open: boolean) => {
    setOpen(open);
    if (!open) {
      setForm({
        title: '',
        description: '',
        image_url: '',
        project_url: ''
      });
      
      // Clean up preview URL
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <Folder className="h-5 w-5" /> Portfolio
        </h3>
        
        <Dialog open={open} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" /> Add Project
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Portfolio Project</DialogTitle>
              <DialogDescription>
                Showcase your work to potential clients
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Project Title*</Label>
                <Input 
                  id="title" 
                  name="title" 
                  value={form.title} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  value={form.description} 
                  onChange={handleChange} 
                  placeholder="Describe your project, technologies used, and your role"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="project_url">Project URL</Label>
                <Input 
                  id="project_url" 
                  name="project_url" 
                  value={form.project_url} 
                  onChange={handleChange}
                  placeholder="https://example.com" 
                />
              </div>
              
              <div className="space-y-2">
                <Label>Project Image</Label>
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="cursor-pointer"
                />
                {uploading && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading image...
                  </div>
                )}
                {(imagePreview || form.image_url) && (
                  <div className="mt-2">
                    <img 
                      src={form.image_url || imagePreview} 
                      alt="Project preview" 
                      className="max-h-40 object-contain rounded-md"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setForm({...form, image_url: ''});
                        if (imagePreview) {
                          URL.revokeObjectURL(imagePreview);
                          setImagePreview(null);
                        }
                      }}
                      className="mt-1"
                    >
                      <X className="h-4 w-4 mr-1" /> Remove
                    </Button>
                  </div>
                )}
              </div>
              
              <DialogFooter>
                <Button type="submit" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Save Project'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {portfolioProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {portfolioProjects.map((project) => (
            <Card key={project.id}>
              {project.image_url && (
                <img 
                  src={project.image_url} 
                  alt={project.title}
                  className="w-full h-40 object-cover rounded-t-lg"
                  onError={(e) => {
                    // Handle broken image
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; 
                    target.src = '/placeholder.svg'; 
                    console.error('Failed to load image:', project.image_url);
                  }}
                />
              )}
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{project.title}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(project.id, project.image_url)}
                  >
                    <Trash className="h-4 w-4 text-destructive" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  {project.description || 'No description provided.'}
                </p>
              </CardContent>
              {project.project_url && (
                <CardFooter>
                  <a 
                    href={project.project_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-primary hover:underline"
                  >
                    <Link className="h-4 w-4 mr-1" /> View Project
                  </a>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground italic">
          No portfolio projects added yet. Showcase your best work by adding projects to your portfolio.
        </p>
      )}
    </div>
  );
};
