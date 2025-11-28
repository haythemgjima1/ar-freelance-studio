import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { ProposalsList } from "./ProposalsList";
import { Pencil, Trash2, MessageSquare, Clock, Calendar, Eye, CheckCircle } from "lucide-react";
import { formatDistanceToNow, isPast, format } from "date-fns";
import { toast as sonnerToast } from "sonner";

interface Project {
  id: string;
  title: string;
  status: string;
  created_at: string;
  deadline: string | null;
}

export const ProjectsList = () => {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [projectToComplete, setProjectToComplete] = useState<string | null>(null);
  const [viewingProposalsFor, setViewingProposalsFor] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchProjects = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      if (profile?.role === 'client') {
        // For clients - fetch projects they created
        const { data, error } = await supabase
          .from("projects")
          .select("id, title, status, created_at, deadline")
          .eq("client_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setProjects(data || []);
      } else {
        // For freelancers - fetch projects where they have accepted proposals
        const { data, error } = await supabase
          .from("proposals")
          .select(`
            project:project_id(
              id,
              title,
              status,
              created_at,
              deadline
            )
          `)
          .eq("freelancer_id", user.id)
          .eq("status", "accepted")
          .order("created_at", { ascending: false });

        if (error) throw error;
        
        // Transform the data to match the Project interface
        const freelancerProjects = data
          .filter(item => item.project) // Filter out any null projects
          .map(item => ({
            id: item.project.id,
            title: item.project.title,
            status: item.project.status,
            created_at: item.project.created_at,
            deadline: item.project.deadline
          }));
        
        setProjects(freelancerProjects);
      }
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
  }, [user, profile]);

  const handleDelete = async () => {
    if (!projectToDelete) return;
    
    try {
      // Delete project-skill relationships first
      const { error: projectSkillError } = await supabase
        .from("project_skills")
        .delete()
        .eq("project_id", projectToDelete);
        
      if (projectSkillError) throw projectSkillError;
      
      // Then delete the project
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", projectToDelete);

      if (error) throw error;

      toast({
        title: "Project deleted",
        description: "Your project has been deleted successfully.",
      });

      setProjects((prev) => prev.filter((p) => p.id !== projectToDelete));
    } catch (error) {
      console.error("Error deleting project:", error);
      toast({
        title: "Error",
        description: "Failed to delete project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProjectToDelete(null);
    }
  };

  const handleCompleteProject = async () => {
    if (!projectToComplete) return;
    
    try {
      const { error } = await supabase
        .from("projects")
        .update({ status: "completed" })
        .eq("id", projectToComplete);

      if (error) throw error;

      sonnerToast.success("Project marked as completed");
      
      // Update the project status in the local state
      setProjects((prev) => prev.map(p => 
        p.id === projectToComplete ? {...p, status: "completed"} : p
      ));
      
    } catch (error) {
      console.error("Error completing project:", error);
      sonnerToast.error("Failed to complete project. Please try again.");
    } finally {
      setProjectToComplete(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getTimeRemaining = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    
    if (isPast(deadlineDate)) {
      return "Overdue";
    }
    
    return formatDistanceToNow(deadlineDate, { addSuffix: true });
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-200 text-gray-800";
      case "open":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return <div className="text-center py-4">Loading projects...</div>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Deadline</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No projects found
              </TableCell>
            </TableRow>
          ) : (
            projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell className="font-medium">{project.title}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(project.status)}`}>
                    {project.status.replace("_", " ").toUpperCase()}
                  </span>
                </TableCell>
                <TableCell>{formatDate(project.created_at)}</TableCell>
                <TableCell>
                  {project.status === "in_progress" && project.deadline ? (
                    <div className="flex items-center gap-1 text-sm">
                      <Clock className="h-4 w-4 text-blue-500" />
                      {getTimeRemaining(project.deadline)}
                      <span className="text-xs text-muted-foreground ml-1">
                        ({format(new Date(project.deadline), "MMM d, yyyy")})
                      </span>
                    </div>
                  ) : project.deadline ? (
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(project.deadline), "MMM d, yyyy")}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">No deadline</span>
                  )}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  {profile?.role === 'client' ? (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/dashboard/edit-project/${project.id}`)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewingProposalsFor(project.id)}
                      >
                        <MessageSquare className="h-4 w-4 text-blue-500" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/project/${project.id}`)}
                      >
                        <Eye className="h-4 w-4 text-green-500" />
                      </Button>

                      {project.status === 'in_progress' && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setProjectToComplete(project.id)}
                            >
                              <CheckCircle className="h-4 w-4 text-purple-500" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Complete Project</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to mark this project as completed? This will allow you to leave reviews for the freelancer.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                              <DialogClose asChild>
                                <Button variant="outline">Cancel</Button>
                              </DialogClose>
                              <Button onClick={handleCompleteProject}>
                                Complete Project
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setProjectToDelete(project.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete Project</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this project? This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter className="gap-2">
                            <DialogClose asChild>
                              <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button variant="destructive" onClick={handleDelete}>
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </>
                  ) : (
                    // Freelancer actions
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/dashboard/project-details/${project.id}`)}
                    >
                      View Details
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Proposals Dialog */}
      <Dialog open={!!viewingProposalsFor} onOpenChange={(open) => !open && setViewingProposalsFor(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Project Proposals</DialogTitle>
            <DialogDescription>
              Review and manage proposals submitted for this project.
            </DialogDescription>
          </DialogHeader>
          
          {viewingProposalsFor && (
            <ProposalsList 
              projectId={viewingProposalsFor} 
              onClose={() => setViewingProposalsFor(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
