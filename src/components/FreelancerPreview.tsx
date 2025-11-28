
import React from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

type Freelancer = {
  id: string;
  first_name: string;
  last_name: string;
  title: string | null;
  avatar_url: string | null;
};

// Fetch actual freelancer data from the database
const FreelancerCard = ({ freelancer }: { freelancer: Freelancer }) => {
  return (
    <Card className="p-6 border shadow hover:shadow-md transition-shadow duration-300">
      <div className="flex items-center space-x-4 mb-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={freelancer.avatar_url || ''} alt={`${freelancer.first_name} ${freelancer.last_name}`} />
          <AvatarFallback className="bg-primary/10">
            <User className="h-6 w-6 text-primary" />
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium text-lg">{freelancer.first_name} {freelancer.last_name}</h3>
          <p className="text-gray-500 text-sm">{freelancer.title || 'Freelancer'}</p>
        </div>
      </div>
      
      <div className="flex gap-2 mt-4">
        <Button 
          variant="outline" 
          className="w-full"
          asChild
        >
          <Link to={`/freelancer/${freelancer.id}`}>
            View profile
          </Link>
        </Button>
      </div>
    </Card>
  );
};

const FreelancerPreview = () => {
  const [freelancers, setFreelancers] = React.useState<Freelancer[]>([]);
  const [loading, setLoading] = React.useState(true);
  
  React.useEffect(() => {
    const fetchFreelancers = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, title, avatar_url')
          .eq('role', 'freelancer')
          .limit(3);
          
        if (error) throw error;
        
        setFreelancers(data);
      } catch (error) {
        console.error('Error fetching freelancers:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchFreelancers();
  }, []);

  return (
    <div className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">AR Specialist Freelancers</h2>
          <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
            Discover our AR expert freelancers ready to transform your project into an immersive experience.
          </p>
        </div>
        
        {loading ? (
          <div className="flex justify-center">
            <p>Loading freelancers...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {freelancers.map(freelancer => (
              <FreelancerCard key={freelancer.id} freelancer={freelancer} />
            ))}
          </div>
        )}
        
        <div className="text-center mt-12">
          <Button asChild variant="default">
            <Link to="/freelancers">Explore all freelancers</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FreelancerPreview;
