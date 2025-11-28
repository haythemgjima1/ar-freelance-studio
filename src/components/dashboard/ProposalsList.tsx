import React from 'react';
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Proposal {
  id: string;
  freelancer_id: string;
  description: string;
  price: number;
  estimated_duration: number;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  freelancer: {
    first_name: string;
    last_name: string;
  };
}

interface ProposalsListProps {
  projectId?: string;
  onClose?: () => void;
}

export const ProposalsList: React.FC<ProposalsListProps> = ({ projectId, onClose }) => {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProposals = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          freelancer:profiles(first_name, last_name)
        `)
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProposals(data || []);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      toast({
        title: "Error",
        description: "Failed to load proposals. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, [projectId]);

  const handleAcceptProposal = async (proposalId: string) => {
    try {
      // Update proposal status to accepted
      const { error } = await supabase
        .from("proposals")
        .update({ status: "accepted" })
        .eq("id", proposalId);

      if (error) throw error;

      // Update project status to in_progress
      const { error: projectError } = await supabase
        .from("projects")
        .update({ status: "in_progress" })
        .eq("id", projectId);

      if (projectError) throw projectError;

      // Reject all other proposals
      const { error: rejectError } = await supabase
        .from("proposals")
        .update({ status: "rejected" })
        .eq("project_id", projectId)
        .neq("id", proposalId);

      if (rejectError) throw rejectError;

      toast({
        title: "Proposal accepted",
        description: "The proposal has been accepted and the project is now in progress.",
      });

      fetchProposals();
    } catch (error) {
      console.error("Error accepting proposal:", error);
      toast({
        title: "Error",
        description: "Failed to accept proposal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRejectProposal = async (proposalId: string) => {
    try {
      const { error } = await supabase
        .from("proposals")
        .update({ status: "rejected" })
        .eq("id", proposalId);

      if (error) throw error;

      toast({
        title: "Proposal rejected",
        description: "The proposal has been rejected.",
      });

      fetchProposals();
    } catch (error) {
      console.error("Error rejecting proposal:", error);
      toast({
        title: "Error",
        description: "Failed to reject proposal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatDuration = (months: number) => {
    return months === 1 ? "1 month" : `${months} months`;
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
    return <div className="text-center py-4">Loading proposals...</div>;
  }

  return (
    <div>
      {proposals.length === 0 ? (
        <div className="text-center py-4 text-muted-foreground">
          No proposals have been submitted for this project yet.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Freelancer</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {proposals.map((proposal) => (
              <TableRow key={proposal.id}>
                <TableCell>
                  {proposal.freelancer?.first_name} {proposal.freelancer?.last_name}
                </TableCell>
                <TableCell>{formatCurrency(proposal.price)}</TableCell>
                <TableCell>{formatDuration(proposal.estimated_duration)}</TableCell>
                <TableCell>{formatDate(proposal.created_at)}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(proposal.status)}`}>
                    {proposal.status.toUpperCase()}
                  </span>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  {proposal.status === "pending" && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleAcceptProposal(proposal.id)}
                        className="bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800"
                      >
                        Accept
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleRejectProposal(proposal.id)}
                        className="bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800"
                      >
                        Reject
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      
      <div className="flex justify-end mt-4">
        <Button variant="outline" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
};
