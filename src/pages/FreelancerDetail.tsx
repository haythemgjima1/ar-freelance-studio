import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Briefcase,
  Calendar,
  Clock,
  Code,
  FileText,
  Globe,
  GraduationCap,
  Languages,
  MapPin,
  Star,
  User,
  MessageSquare,
  CheckCircle,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

// Update the Freelancer type to include the optional properties
type Review = {
  id: string;
  created_at: string;
  rating: number;
  comment: string | null;
  project_id: string;
  reviewer: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
};

type PortfolioItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  created_at: string | null;
};

type ExperienceItem = {
  id: string;
  title: string;
  company: string;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

type EducationItem = {
  id: string;
  institution: string;
  degree: string;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

// Updated Freelancer type with optional properties
type Freelancer = {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  title: string | null;
  bio: string | null;
  skills: string[];
  hourly_rate: number;
  location: string;
  languages: string[] | null;
  portfolio: PortfolioItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
};

const FreelancerDetail = () => {
  const [freelancer, setFreelancer] = useState<Freelancer | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [completedProjects, setCompletedProjects] = useState<any[]>([]);
  const [canReview, setCanReview] = useState(false);

  useEffect(() => {
    if (id) {
      fetchFreelancerData(id);
    }
  }, [id]);

  useEffect(() => {
    // Check if the logged-in client has any completed projects with this freelancer
    if (profile?.role === 'client' && user && freelancer) {
      checkCompletedProjects();
    }
  }, [profile, user, freelancer]);

  const checkCompletedProjects = async () => {
    if (!user || !freelancer) return;
    
    try {
      // Find completed projects where this freelancer worked for the logged-in client
      const { data, error } = await supabase
        .from('proposals')
        .select(`
          id,
          project:project_id(
            id,
            title,
            status,
            client_id
          )
        `)
        .eq('freelancer_id', freelancer.id)
        .eq('status', 'accepted');
      
      if (error) throw error;
      
      // Filter for completed projects that belong to the current client
      const clientCompletedProjects = data
        .filter(item => 
          item.project && 
          item.project.client_id === user.id && 
          item.project.status === 'completed'
        )
        .map(item => item.project);
      
      if (clientCompletedProjects.length > 0) {
        setCompletedProjects(clientCompletedProjects);
        setCanReview(true);
      }
      
    } catch (error) {
      console.error("Error checking completed projects:", error);
    }
  };

  const fetchFreelancerData = async (freelancerId: string) => {
    try {
      setLoading(true);
      
      // Fetch freelancer profile
      const { data: freelancerData, error: freelancerError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', freelancerId)
        .single();
      
      if (freelancerError) throw freelancerError;
      
      // Fetch portfolio items
      const { data: portfolioData, error: portfolioError } = await supabase
        .from('portfolio_projects')
        .select('*')
        .eq('user_id', freelancerId);
      
      if (portfolioError) throw portfolioError;
      
      // Fetch experience items
      const { data: experienceData, error: experienceError } = await supabase
        .from('work_experience')
        .select('*')
        .eq('user_id', freelancerId);
      
      if (experienceError) throw experienceError;
      
      // Since there's no education table, we'll use empty array
      const educationData: EducationItem[] = [];

      // Fetch reviews for the freelancer with proper column specification
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select(`
          id,
          created_at, 
          rating,
          comment,
          project_id,
          reviewer_id,
          reviewee_id,
          reviewer:profiles!reviewer_id(
            first_name,
            last_name,
            avatar_url
          )
        `)
        .eq('reviewee_id', freelancerId);

      if (reviewsError) throw reviewsError;
      
      // Process the reviews data to match our type
      const processedReviews: Review[] = reviewsData 
        ? reviewsData.map(review => {
            // Ensure reviewer object matches the expected type
            const reviewerObj = review.reviewer || { 
              first_name: 'Unknown', 
              last_name: 'User', 
              avatar_url: null 
            };
            
            return {
              id: review.id,
              created_at: review.created_at,
              rating: review.rating,
              comment: review.comment,
              project_id: review.project_id,
              reviewer: reviewerObj as {
                first_name: string;
                last_name: string;
                avatar_url: string | null;
              }
            };
          })
        : [];
      
      // Combine all data and ensure it matches the Freelancer type
      // Add default values for required fields that might not exist in the database
      const freelancerWithDetails: Freelancer = {
        ...freelancerData,
        // Explicitly add these properties with defaults as they don't exist in the profiles table
        skills: [], // Empty array as default for skills
        hourly_rate: 0, // Default hourly rate
        location: 'Remote', // Default location
        portfolio: portfolioData || [],
        // Map work_experience data to match ExperienceItem type
        experience: (experienceData || []).map(exp => ({
          id: exp.id,
          title: exp.position || '',
          company: exp.company_name || '',
          start_date: exp.start_date || '',
          end_date: exp.end_date,
          description: exp.description || ''
        })),
        education: educationData,
      };
      
      setFreelancer(freelancerWithDetails);
      setReviews(processedReviews);
    } catch (error: any) {
      console.error('Error fetching freelancer data:', error);
      setError('Failed to load freelancer details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Present';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long'
    });
  };

  const getPortfolioYearRange = (portfolioItem: PortfolioItem) => {
    if (portfolioItem.created_at) {
      const createdDate = new Date(portfolioItem.created_at);
      return createdDate.getFullYear();
    }
    return 'N/A';
  };

  const handleAddReview = (projectId: string) => {
    if (!freelancer) {
      console.error("Freelancer data not available");
      return;
    }
    
    navigate(`/review/${freelancer.id}/${projectId}`, { 
      state: { 
        freelancerName: `${freelancer.first_name} ${freelancer.last_name}` 
      } 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="flex justify-center py-12">
            <p>Loading freelancer details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !freelancer) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="flex justify-center py-12">
            <p className="text-red-500">{error || 'Freelancer not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Profile header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main content - 2/3 width */}
          <div className="md:col-span-2">
            {/* Profile Header */}
            <Card className="mb-8">
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                    {freelancer.avatar_url ? (
                      <img
                        src={freelancer.avatar_url}
                        alt="Freelancer Avatar"
                        className="object-cover h-full w-full"
                      />
                    ) : (
                      <User className="h-8 w-8 text-primary" />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold">{freelancer.first_name} {freelancer.last_name}</CardTitle>
                    <CardDescription className="text-gray-500">{freelancer.title}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p>{freelancer.bio}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {freelancer.skills?.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <div className="h-5 w-5 mr-2 text-gray-500">$</div>
                    <div>
                      <p className="text-sm text-gray-500">Hourly Rate</p>
                      <p className="font-medium">${freelancer.hourly_rate}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium">{freelancer.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Languages className="h-5 w-5 mr-2 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Languages</p>
                      <p className="font-medium">{freelancer.languages?.join(', ')}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Tabs section */}
            <Tabs defaultValue="portfolio" className="mt-8">
              <TabsList className="grid grid-cols-4 mb-8">
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="portfolio" className="space-y-4">
                {freelancer.portfolio?.map(item => (
                  <Card key={item.id}>
                    <CardHeader>
                      <CardTitle>{item.title}</CardTitle>
                      <CardDescription>
                        {getPortfolioYearRange(item)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="relative rounded-md overflow-hidden bg-muted aspect-video mb-4">
                        <img
                          src={item.image_url || '/placeholder.svg'}
                          alt={item.title}
                          className="object-cover h-full w-full"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>
                      <a href={item.project_url || '#'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary hover:underline mt-2">
                        View Project <Globe className="ml-1 h-4 w-4" />
                      </a>
                    </CardContent>
                  </Card>
                ))}
                {freelancer.portfolio?.length === 0 && (
                  <div className="flex justify-center py-12">
                    <p className="text-gray-500">No portfolio items yet.</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="experience" className="space-y-4">
                {freelancer.experience?.map(item => (
                  <Card key={item.id}>
                    <CardHeader>
                      <CardTitle>{item.title}</CardTitle>
                      <CardDescription>
                        {item.company} • {formatDate(item.start_date)} - {formatDate(item.end_date)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
                {freelancer.experience?.length === 0 && (
                  <div className="flex justify-center py-12">
                    <p className="text-gray-500">No work experience items yet.</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="education" className="space-y-4">
                {freelancer.education?.map(item => (
                  <Card key={item.id}>
                    <CardHeader>
                      <CardTitle>{item.degree}</CardTitle>
                      <CardDescription>
                        {item.institution} • {formatDate(item.start_date)} - {formatDate(item.end_date)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
                {freelancer.education?.length === 0 && (
                  <div className="flex justify-center py-12">
                    <p className="text-gray-500">No education items yet.</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                {reviews.map(review => (
                  <Card key={review.id}>
                    <CardHeader>
                      <div className="flex items-center space-x-4">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                          {review.reviewer?.avatar_url ? (
                            <img
                              src={review.reviewer.avatar_url}
                              alt="Reviewer Avatar"
                              className="object-cover h-full w-full"
                            />
                          ) : (
                            <User className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div>
                          <CardTitle>{review.reviewer?.first_name} {review.reviewer?.last_name}</CardTitle>
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-500 mr-1" />
                            <span>{review.rating}</span>
                          </div>
                        </div>
                      </div>
                      <CardDescription className="text-gray-500">
                        {new Date(review.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                    </CardContent>
                  </Card>
                ))}
                {reviews.length === 0 && (
                  <div className="flex justify-center py-12">
                    <p className="text-gray-500">No reviews yet.</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
          
          {/* Sidebar - 1/3 width */}
          <div className="md:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Hire {freelancer?.first_name}</CardTitle>
                <CardDescription>Connect and collaborate</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Hourly Rate</p>
                    <p className="font-medium">${freelancer?.hourly_rate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium">{freelancer?.location}</p>
                  </div>
                </div>
                
                <Button className="w-full">Contact</Button>
                <Button variant="outline" className="w-full">
                  Invite to Job
                </Button>
                
                {profile?.role === 'client' && canReview && completedProjects.length > 0 && (
                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-2">Leave a review for completed projects:</p>
                    <div className="space-y-2">
                      {completedProjects.map(project => (
                        <Button 
                          key={project.id}
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleAddReview(project.id)}
                          className="w-full text-xs"
                        >
                          Review for "{project.title}"
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                
                {profile?.role === 'client' && !canReview && (
                  <div className="pt-4 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-xs"
                      onClick={() => toast.info("You can leave a review after completing a project with this freelancer")}
                    >
                      Add Review
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FreelancerDetail;
