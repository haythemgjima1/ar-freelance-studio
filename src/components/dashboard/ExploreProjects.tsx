import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { formatDistanceToNow } from "date-fns";
import { GoBackButton } from "./GoBackButton";

interface Project {
  id: string;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  status: string;
  created_at: string;
  client: {
    first_name: string;
    last_name: string;
  };
  _count?: {
    proposals: number;
  };
}

export const ExploreProjects = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [proposalDescription, setProposalDescription] = useState("");
  const [proposalPrice, setProposalPrice] = useState("");
  const [proposalDuration, setProposalDuration] = useState("");
  const [submittingProposal, setSubmittingProposal] = useState(false);
  const [userProposals, setUserProposals] = useState<Record<string, boolean>>({});

  // Fetch all published projects
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("projects")
        .select(`
          *,
          client:client_id(first_name, last_name)
        `)
        .eq("status", "open") // Changed from "published" to "open"
        .order("created_at", { ascending: false });

      if (error) throw error;

      // If user is a freelancer, check which projects they've already submitted proposals for
      if (profile?.role === "freelancer" && user) {
        const { data: proposals, error: proposalsError } = await supabase
          .from("proposals")
          .select("project_id")
          .eq("freelancer_id", user.id);

        if (!proposalsError && proposals) {
          const proposalMap: Record<string, boolean> = {};
          proposals.forEach((proposal) => {
            proposalMap[proposal.project_id] = true;
          });
          setUserProposals(proposalMap);
        }
      }

      // Count proposals for each project
      const projectsWithCounts = await Promise.all(
        (data || []).map(async (project) => {
          const { count, error: countError } = await supabase
            .from("proposals")
            .select("*", { count: "exact", head: true })
            .eq("project_id", project.id);
          
          return {
            ...project,
            _count: {
              proposals: count || 0
            }
          };
        })
      );

      setProjects(projectsWithCounts);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast({
        title: "Error",
        description: "Failed to load projects. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openProposalDialog = (project: Project) => {
    setSelectedProject(project);
    setProposalOpen(true);
    setProposalDescription("");
    setProposalPrice("");
    setProposalDuration("");
  };

  const handleSubmitProposal = async () => {
    if (!user || !selectedProject) return;
    
    if (!proposalDescription.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a description of your proposal.",
        variant: "destructive",
      });
      return;
    }

    if (!proposalPrice || isNaN(Number(proposalPrice)) || Number(proposalPrice) <= 0) {
      toast({
        title: "Invalid price",
        description: "Please enter a valid price for your proposal.",
        variant: "destructive",
      });
      return;
    }

    if (!proposalDuration || isNaN(Number(proposalDuration)) || Number(proposalDuration) <= 0) {
      toast({
        title: "Invalid duration",
        description: "Please enter a valid estimated duration in months.",
        variant: "destructive",
      });
      return;
    }

    setSubmittingProposal(true);
    
    try {
      const { data, error } = await supabase
        .from("proposals")
        .insert({
          freelancer_id: user.id,
          project_id: selectedProject.id,
          description: proposalDescription,
          price: Number(proposalPrice),
          estimated_duration: Number(proposalDuration),
          status: "pending"
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your proposal has been submitted successfully.",
      });

      // Update the userProposals state to mark this project as having a proposal
      setUserProposals({
        ...userProposals,
        [selectedProject.id]: true
      });

      setProposalOpen(false);
      fetchProjects(); // Refresh project list to update proposal counts
    } catch (error) {
      console.error("Error submitting proposal:", error);
      toast({
        title: "Error",
        description: "Failed to submit proposal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmittingProposal(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full py-10">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      <GoBackButton />
      
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Explore Projects</h2>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-muted-foreground">No projects available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle>{project.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="ml-auto">
                      {formatCurrency(project.budget_min)} - {formatCurrency(project.budget_max)}
                    </Badge>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Posted by {project.client?.first_name} {project.client?.last_name} • {formatDistanceToNow(new Date(project.created_at), { addSuffix: true })}
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <p className="text-sm line-clamp-3">{project.description}</p>
              </CardContent>
              <CardFooter className="flex justify-between border-t pt-3">
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <span className="mr-1">Proposals:</span>
                    <span>{project._count?.proposals || 0}</span>
                  </div>
                </div>
                {profile?.role === "freelancer" && (
                  <Button 
                    onClick={() => openProposalDialog(project)} 
                    disabled={userProposals[project.id]}
                    variant={userProposals[project.id] ? "outline" : "default"}
                  >
                    {userProposals[project.id] ? "Proposal Submitted" : "Submit Proposal"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={proposalOpen} onOpenChange={setProposalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Submit a Proposal</DialogTitle>
            <DialogDescription>
              Project: {selectedProject?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="proposal-description" className="text-sm font-medium">
                Proposal Description
              </label>
              <Textarea
                id="proposal-description"
                value={proposalDescription}
                onChange={(e) => setProposalDescription(e.target.value)}
                placeholder="Describe how you plan to approach this project..."
                className="min-h-[120px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="proposal-price" className="text-sm font-medium">
                  Price (USD)
                </label>
                <input
                  id="proposal-price"
                  type="number"
                  value={proposalPrice}
                  onChange={(e) => setProposalPrice(e.target.value)}
                  placeholder="Your price"
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="proposal-duration" className="text-sm font-medium">
                  Duration (months)
                </label>
                <input
                  id="proposal-duration"
                  type="number"
                  value={proposalDuration}
                  onChange={(e) => setProposalDuration(e.target.value)}
                  placeholder="Estimated months"
                  className="w-full p-2 border rounded-md"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProposalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitProposal}
              disabled={submittingProposal}
            >
              {submittingProposal ? "Submitting..." : "Submit Proposal"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
