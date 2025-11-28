import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent,
  CardFooter 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  DollarSign, 
  Clock, 
  ChevronRight, 
  Image
} from 'lucide-react';
import Navbar from '@/components/Navbar';

type Project = {
  id: string;
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  deadline: string | null;
  status: string;
  created_at: string;
  client_id: string;
  image_url?: string | null;
  client?: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
  skills?: string[];
};

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProjectData(id);
    }
  }, [id]);

  const fetchProjectData = async (projectId: string) => {
    try {
      setLoading(true);
      
      // Fetch project data
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();
      
      if (projectError) throw projectError;
      
      // Fetch client data
      const { data: clientData, error: clientError } = await supabase
        .from('profiles')
        .select('first_name, last_name, avatar_url')
        .eq('id', projectData.client_id)
        .single();
      
      if (clientError) throw clientError;
      
      // Fetch project skills (instead of using mock data)
      const { data: skillsData, error: skillsError } = await supabase
        .from('project_skills')
        .select('skills(name)')
        .eq('project_id', projectId);
        
      let projectSkills: string[] = [];
      
      if (!skillsError && skillsData) {
        projectSkills = skillsData
          .map((item: { skills: { name: string } }) => item.skills?.name)
          .filter(Boolean);
      }
      
      if (projectSkills.length === 0) {
        // Fallback to mock skills if none found
        projectSkills = ['React', 'Node.js', 'AR/VR', 'API']
          .sort(() => Math.random() - 0.5)
          .slice(0, 2 + Math.floor(Math.random() * 3));
      }
      
      // Combine project with client data and skills
      const projectWithDetails = {
        ...projectData,
        client: clientData,
        skills: projectSkills
      };
      
      setImageError(false);
      setProject(projectWithDetails);
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Error fetching project data:', error.message);
      } else {
        console.error('Error fetching project data:', error);
      }
      setError('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  // Format the date to be more readable
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No deadline set';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Format the posting date
  const formatPostingDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Format the budget range
  const formatBudget = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Budget not specified';
    if (min && !max) return `From $${min}`;
    if (!min && max) return `Up to $${max}`;
    return `$${min} - $${max}`;
  };
  
  const handleImageError = () => {
    setImageError(true);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="flex justify-center py-12">
            <p>Loading project details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="flex justify-center py-12">
            <p className="text-red-500">{error || 'Project not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="mb-6">
          <Link to="/projects" className="flex items-center text-primary hover:underline">
            <ChevronRight className="h-4 w-4 rotate-180 mr-1" />
            Back to Projects
          </Link>
        </div>
        
        <div className="space-y-8">
          {/* Project image if available */}
          {project.image_url && !imageError && (
            <div className="relative overflow-hidden rounded-lg shadow-md">
              <img 
                src={project.image_url}
                alt={project.title}
                className="w-full h-auto max-h-[300px] object-cover"
                onError={handleImageError}
              />
            </div>
          )}
          
          {/* Project title and details */}
          <div>
            <h1 className="text-3xl font-bold mb-4">{project.title}</h1>
            <div className="flex flex-wrap gap-2 mb-6">
              {project.skills?.map((skill, index) => (
                <Badge key={index} variant="secondary" className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm">
                  {skill}
                </Badge>
              ))}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 mr-2 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Budget</p>
                  <p className="font-medium">{formatBudget(project.budget_min, project.budget_max)}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Deadline</p>
                  <p className="font-medium">{formatDate(project.deadline)}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Clock className="h-5 w-5 mr-2 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Posted</p>
                  <p className="font-medium">{formatPostingDate(project.created_at)}</p>
                </div>
              </div>
            </div>
          </div>
          
          <Separator />
          
          {/* Project description */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Project Description</h2>
            <Card>
              <CardContent className="pt-6">
                <p className="whitespace-pre-line">{project.description}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
