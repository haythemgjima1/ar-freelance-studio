
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { GoBackButton } from "./GoBackButton";
import { ProfilePhotoSection } from "./profile/ProfilePhotoSection";
import { ProfileBasicInfo } from "./profile/ProfileBasicInfo";
import { ProfileSummary } from "./profile/ProfileSummary";
import { ProfileSkills } from "./profile/ProfileSkills";
import { ProfilePortfolio } from "./profile/ProfilePortfolio";
import { ProfileExperience } from "./profile/ProfileExperience";
import { ProfileCertifications } from "./profile/ProfileCertifications";
import { ProfileLanguages } from "./profile/ProfileLanguages";

export const FreelancerProfile = () => {
  const { user, profile, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [workExperiences, setWorkExperiences] = useState<any[]>([]);
  const [portfolioProjects, setPortfolioProjects] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchWorkExperience();
      fetchPortfolioProjects();
    }
  }, [user]);

  const fetchWorkExperience = async () => {
    try {
      const { data, error } = await supabase
        .from('work_experience')
        .select('*')
        .eq('user_id', user?.id)
        .order('start_date', { ascending: false });

      if (error) throw error;
      setWorkExperiences(data || []);
    } catch (error: any) {
      console.error("Error fetching work experience:", error);
      toast.error("Failed to load work experience");
    }
  };

  const fetchPortfolioProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPortfolioProjects(data || []);
    } catch (error: any) {
      console.error("Error fetching portfolio projects:", error);
      toast.error("Failed to load portfolio projects");
    }
  };

  if (!profile) {
    return <div>Loading profile...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Freelancer Profile</h2>
        <GoBackButton />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <ProfilePhotoSection />
            </div>
            <div className="lg:col-span-2 space-y-6">
              <ProfileBasicInfo />
              <ProfileSummary />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="skills">
        <TabsList className="grid grid-cols-5 mb-4">
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          <TabsTrigger value="experience">Work Experience</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="languages">Languages</TabsTrigger>
        </TabsList>
        
        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <CardTitle>Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileSkills />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="portfolio">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfilePortfolio 
                portfolioProjects={portfolioProjects} 
                refetchPortfolio={fetchPortfolioProjects} 
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="experience">
          <Card>
            <CardHeader>
              <CardTitle>Work Experience</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileExperience 
                workExperiences={workExperiences} 
                refetchExperience={fetchWorkExperience} 
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="certifications">
          <Card>
            <CardHeader>
              <CardTitle>Certifications</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileCertifications />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="languages">
          <Card>
            <CardHeader>
              <CardTitle>Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileLanguages />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
