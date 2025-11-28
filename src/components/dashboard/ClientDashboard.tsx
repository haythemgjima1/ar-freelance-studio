
import React, { useState, useEffect } from "react";
import { DashboardStats } from "./DashboardStats";
import { ProjectsList } from "./ProjectsList";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

export const ClientDashboard = () => {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState([
    { label: "Projects Posted", value: "0" },
    { label: "Proposals Received", value: "0" },
    { label: "Active Projects", value: "0" },
    { label: "Completed Projects", value: "0" },
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      if (!user) return;
      
      try {
        // Get projects posted count
        const { data: projectsData, error: projectsError } = await supabase
          .from("projects")
          .select("id", { count: "exact" })
          .eq("client_id", user.id);
        
        if (projectsError) throw projectsError;
        
        // Get proposals received count
        const { data: proposalsData, error: proposalsError } = await supabase
          .from("proposals")
          .select("id, project_id!inner(client_id)", { count: "exact" })
          .eq("project_id.client_id", user.id);
        
        if (proposalsError) throw proposalsError;
        
        // Get active projects count
        const { data: activeProjectsData, error: activeProjectsError } = await supabase
          .from("projects")
          .select("id", { count: "exact" })
          .eq("client_id", user.id)
          .eq("status", "in_progress");  // Changed from "active" to "in_progress"
        
        if (activeProjectsError) throw activeProjectsError;
        
        // Get completed projects count
        const { data: completedProjectsData, error: completedProjectsError } = await supabase
          .from("projects")
          .select("id", { count: "exact" })
          .eq("client_id", user.id)
          .eq("status", "completed");
        
        if (completedProjectsError) throw completedProjectsError;
        
        setStats([
          { label: "Projects Posted", value: String(projectsData?.length || 0) },
          { label: "Proposals Received", value: String(proposalsData?.length || 0) },
          { label: "Active Projects", value: String(activeProjectsData?.length || 0) },
          { label: "Completed Projects", value: String(completedProjectsData?.length || 0) },
        ]);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        toast.error("Failed to load dashboard statistics");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Successfully signed out");
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("Failed to sign out");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Client Dashboard</h2>
        <Button 
          variant="outline" 
          className="flex items-center gap-2" 
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
      
      <DashboardStats stats={stats} isLoading={isLoading} />
      
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">My Projects</h3>
        <ProjectsList />
      </div>
    </div>
  );
};
