
import React, { useState, useEffect } from "react";
import { DashboardStats } from "./DashboardStats";
import { FileText, LogOut, Bell } from "lucide-react";
import { ExploreProjects } from "./ExploreProjects";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { checkDeadlines } from "@/utils/deadlineNotifications";
import { Badge } from "@/components/ui/badge";

export const FreelancerDashboard = () => {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState([
    { label: "Proposals Submitted", value: "0" },
    { label: "Active Contracts", value: "0" },
    { label: "Completed Projects", value: "0" },
    { label: "Earnings", value: "$0" },
  ]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  
  const additionalLinks = [
    {
      href: "/dashboard/proposals",
      label: "My Proposals",
      icon: FileText,
    },
  ];

  useEffect(() => {
    if (user) {
      fetchFreelancerStats();
      fetchUnreadNotifications();
      
      // Check for approaching deadlines
      checkDeadlines().then(result => {
        if (result.success && result.count > 0) {
          fetchUnreadNotifications();
        }
      });
      
      // Set up real-time listener for new notifications
      const channel = supabase
        .channel("public:notifications")
        .on(
          "postgres_changes",
          { 
            event: "INSERT", 
            schema: "public", 
            table: "notifications",
            filter: `user_id=eq.${user.id}`
          },
          () => {
            fetchUnreadNotifications();
          }
        )
        .subscribe();
      
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchUnreadNotifications = async () => {
    if (!user) return;
    
    try {
      const { count, error } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      
      if (error) throw error;
      
      setUnreadNotifications(count || 0);
    } catch (error) {
      console.error("Error fetching unread notifications:", error);
    }
  };

  const fetchFreelancerStats = async () => {
    if (!user) return;
    
    try {
      // Get proposals submitted count
      const { data: proposalsData, error: proposalsError } = await supabase
        .from("proposals")
        .select("id", { count: "exact" })
        .eq("freelancer_id", user.id);
      
      if (proposalsError) throw proposalsError;

      // Get active contracts count
      const { data: activeContractsData, error: activeContractsError } = await supabase
        .from("contracts")
        .select("id, proposal_id!inner(freelancer_id)", { count: "exact" })
        .eq("proposal_id.freelancer_id", user.id)
        .is("end_date", null);
      
      if (activeContractsError) throw activeContractsError;

      // Get completed projects count
      const { data: completedContractsData, error: completedContractsError } = await supabase
        .from("contracts")
        .select("id, proposal_id!inner(freelancer_id)", { count: "exact" })
        .eq("proposal_id.freelancer_id", user.id)
        .not("end_date", "is", null);
      
      if (completedContractsError) throw completedContractsError;

      // Get total earnings
      const { data: earningsData, error: earningsError } = await supabase
        .from("contracts")
        .select("amount, proposal_id!inner(freelancer_id)")
        .eq("proposal_id.freelancer_id", user.id)
        .eq("is_paid", true);
      
      if (earningsError) throw earningsError;
      
      const totalEarnings = earningsData?.reduce((sum, contract) => sum + (contract.amount || 0), 0) || 0;
      
      setStats([
        { label: "Proposals Submitted", value: String(proposalsData?.length || 0) },
        { label: "Active Contracts", value: String(activeContractsData?.length || 0) },
        { label: "Completed Projects", value: String(completedContractsData?.length || 0) },
        { label: "Earnings", value: `$${totalEarnings}` },
      ]);
    } catch (error) {
      console.error("Error fetching freelancer stats:", error);
      toast.error("Failed to load dashboard statistics");
    } finally {
      setIsLoading(false);
    }
  };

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
        <h2 className="text-2xl font-bold">Freelancer Dashboard</h2>
        <div className="flex gap-2">
          <Link to="/dashboard/notifications">
            <Button 
              variant="outline" 
              className="flex items-center gap-2 relative"
            >
              <Bell className="h-4 w-4" />
              Notifications
              {unreadNotifications > 0 && (
                <Badge 
                  className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-red-500 text-white" 
                  variant="secondary"
                >
                  {unreadNotifications}
                </Badge>
              )}
            </Button>
          </Link>
          <Button 
            variant="outline" 
            className="flex items-center gap-2" 
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
      
      <DashboardStats stats={stats} isLoading={isLoading} />
      
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">My Active Projects</h3>
        <ExploreProjects />
      </div>
    </div>
  );
};
