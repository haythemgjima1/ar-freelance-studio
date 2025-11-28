
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from 'react-router-dom';
import { Search, Calendar, DollarSign } from 'lucide-react';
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
  skills?: string[];
};

const BrowseProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('status', 'open');
      
      if (error) throw error;

      // Add mock skills for each project
      // In a real app, you would fetch this from a related table
      const projectsWithSkills = data.map(project => ({
        ...project,
        skills: ['React', 'Node.js', 'AR/VR', 'API'].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3))
      }));
      
      setProjects(projectsWithSkills);
    } catch (error: any) {
      console.error('Error fetching projects:', error);
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter projects based on the search term
    // In a real app, you would query the database instead
  };

  const filteredProjects = projects.filter(project => 
    searchTerm === '' || 
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <h1 className="text-3xl font-bold mb-8">Browse Projects</h1>
        
        {/* Search Bar */}
        <div className="mb-10">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 py-6 text-base"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </div>
        
        {/* Projects Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <p>Loading projects...</p>
          </div>
        ) : error ? (
          <div className="flex justify-center py-12">
            <p className="text-red-500">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))
            ) : (
              <div className="col-span-2 text-center py-12">
                <p>No projects found matching your search.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const ProjectCard = ({ project }: { project: Project }) => {
  // Format the date to be more readable
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No deadline';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Format the budget range
  const formatBudget = () => {
    if (!project.budget_min && !project.budget_max) return 'Budget not specified';
    if (project.budget_min && !project.budget_max) return `From $${project.budget_min}`;
    if (!project.budget_min && project.budget_max) return `Up to $${project.budget_max}`;
    return `$${project.budget_min} - $${project.budget_max}`;
  };

  // Truncate long descriptions
  const truncateDescription = (description: string, maxLength: number = 150) => {
    if (description.length <= maxLength) return description;
    return `${description.slice(0, maxLength)}...`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="text-xl">{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-600">
          {truncateDescription(project.description)}
        </p>
        <div className="flex flex-wrap gap-2">
          {project.skills?.map((skill, index) => (
            <Badge key={index} variant="secondary" className="bg-gray-100 hover:bg-gray-200 text-gray-700">
              {skill}
            </Badge>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row justify-between text-sm text-gray-500 pt-2">
          <div className="flex items-center mb-2 sm:mb-0">
            <DollarSign className="h-4 w-4 mr-1" />
            {formatBudget()}
          </div>
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            {formatDate(project.deadline)}
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" variant="outline">
          <Link to={`/project/${project.id}`}>
            View Project
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default BrowseProjects;
