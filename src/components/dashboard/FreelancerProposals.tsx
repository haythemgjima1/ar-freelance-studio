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
import { Pencil, Trash } from "lucide-react";
import { GoBackButton } from "./GoBackButton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Proposal {
  id: string;
  description: string;
  price: number;
  estimated_duration: number;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  project: {
    id: string;
    title: string;
    description: string;
    budget_min: number;
    budget_max: number;
    client: {
      first_name: string;
      last_name: string;
    }
  }
}

export const FreelancerProposals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [proposalDescription, setProposalDescription] = useState("");
  const [proposalPrice, setProposalPrice] = useState("");
  const [proposalDuration, setProposalDuration] = useState("");
  const [savingProposal, setSavingProposal] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const fetchProposals = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          project:project_id(
            id,
            title,
            description,
            budget_min,
            budget_max,
            client:client_id(first_name, last_name)
          )
        `)
        .eq("freelancer_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProposals(data || []);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      toast({
        title: "Error",
        description: "Failed to load your proposals. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, [user]);

  // Filter proposals based on active tab
  const filteredProposals = proposals.filter(proposal => {
    if (activeTab === "all") return true;
    return proposal.status === activeTab;
  });

  const openEditDialog = (proposal: Proposal) => {
    setSelectedProposal(proposal);
    setProposalDescription(proposal.description);
    setProposalPrice(proposal.price.toString());
    setProposalDuration(proposal.estimated_duration.toString());
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (proposal: Proposal) => {
    setSelectedProposal(proposal);
    setDeleteDialogOpen(true);
  };

  const handleUpdateProposal = async () => {
    if (!selectedProposal) return;
    
    if (!proposalDescription.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a description for your proposal.",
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

    setSavingProposal(true);
    
    try {
      const { error } = await supabase
        .from("proposals")
        .update({
          description: proposalDescription,
          price: Number(proposalPrice),
          estimated_duration: Number(proposalDuration)
        })
        .eq("id", selectedProposal.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your proposal has been updated successfully.",
      });

      setEditDialogOpen(false);
      fetchProposals(); // Refresh proposal list
    } catch (error) {
      console.error("Error updating proposal:", error);
      toast({
        title: "Error",
        description: "Failed to update proposal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSavingProposal(false);
    }
  };

  const handleDeleteProposal = async () => {
    if (!selectedProposal) return;
    
    setSavingProposal(true);
    
    try {
      const { error } = await supabase
        .from("proposals")
        .delete()
        .eq("id", selectedProposal.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your proposal has been deleted successfully.",
      });

      setDeleteDialogOpen(false);
      fetchProposals(); // Refresh proposal list
    } catch (error) {
      console.error("Error deleting proposal:", error);
      toast({
        title: "Error",
        description: "Failed to delete proposal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSavingProposal(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full py-10">Loading your proposals...</div>;
  }

  return (
    <div className="space-y-6">
      <GoBackButton />
      
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Proposals</h2>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4 grid grid-cols-4 sm:grid-cols-4 w-full max-w-md">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="accepted">Accepted</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab} className="mt-0">
          {filteredProposals.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-muted-foreground">
                {activeTab === "all" ? "You haven't submitted any proposals yet." : `No ${activeTab} proposals found.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {filteredProposals.map((proposal) => (
                <Card key={proposal.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle>{proposal.project.title}</CardTitle>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(proposal.status)}`}>
                        {proposal.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Client: {proposal.project.client?.first_name} {proposal.project.client?.last_name} • 
                      Submitted {formatDistanceToNow(new Date(proposal.created_at), { addSuffix: true })}
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3 space-y-3">
                    <div>
                      <h4 className="font-medium">Project Description:</h4>
                      <p className="text-sm line-clamp-2">{proposal.project.description}</p>
                    </div>
                    <div>
                      <h4 className="font-medium">Your Proposal:</h4>
                      <p className="text-sm line-clamp-3">{proposal.description}</p>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <div>
                        <span className="font-medium">Your Price:</span> {formatCurrency(proposal.price)}
                      </div>
                      <div>
                        <span className="font-medium">Duration:</span> {proposal.estimated_duration} {proposal.estimated_duration === 1 ? "month" : "months"}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between border-t pt-3">
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Project Budget:</span> {formatCurrency(proposal.project.budget_min)} - {formatCurrency(proposal.project.budget_max)}
                      </div>
                    </div>
                    {proposal.status === "pending" && (
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openEditDialog(proposal)}
                          className="flex items-center gap-1"
                        >
                          <Pencil className="h-4 w-4" /> Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openDeleteDialog(proposal)}
                          className="flex items-center gap-1 text-red-600 hover:text-red-700"
                        >
                          <Trash className="h-4 w-4" /> Delete
                        </Button>
                      </div>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Proposal</DialogTitle>
            <DialogDescription>
              Project: {selectedProposal?.project.title}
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
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateProposal}
              disabled={savingProposal}
            >
              {savingProposal ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Proposal</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this proposal? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDeleteProposal}
              disabled={savingProposal}
            >
              {savingProposal ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
