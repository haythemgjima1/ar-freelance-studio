
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, User, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type FreelancerProfile = {
  id: string;
  first_name: string;
  last_name: string;
  title: string | null;
  avatar_url: string | null;
};

export const FindFreelancers = () => {
  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [selectedFreelancer, setSelectedFreelancer] = useState<FreelancerProfile | null>(null);
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchFreelancers();
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const { data, error } = await supabase
        .from('skills')
        .select('name')
        .order('name');
      
      if (error) throw error;
      
      setSkills(data.map(skill => skill.name));
    } catch (error) {
      console.error('Error fetching skills:', error);
    }
  };

  const fetchFreelancers = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, title, avatar_url')
        .eq('role', 'freelancer');
      
      if (error) throw error;
      
      setFreelancers(data);
    } catch (error: any) {
      console.error('Error fetching freelancers:', error);
      setError('Failed to load freelancers');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would query the database with the search term
  };

  const handleContactClick = (freelancer: FreelancerProfile) => {
    if (!user) {
      toast("Please log in to contact freelancers");
      return;
    }
    
    setSelectedFreelancer(freelancer);
    setMessageDialogOpen(true);
  };

  const handleSendMessage = async () => {
    if (!user || !selectedFreelancer || !message.trim()) return;

    setSending(true);
    try {
      const { error } = await supabase.from("messages").insert({
        content: message.trim(),
        sender_id: user.id,
        receiver_id: selectedFreelancer.id,
        is_read: false
      });

      if (error) throw error;

      toast.success(`Message sent to ${selectedFreelancer.first_name}`);
      setMessage("");
      setMessageDialogOpen(false);
      
    } catch (error: any) {
      toast.error("Error sending message");
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleSkillFilter = (skill: string) => {
    if (selectedSkill === skill) {
      setSelectedSkill(null);
    } else {
      setSelectedSkill(skill);
    }
  };

  const filteredFreelancers = freelancers.filter(freelancer => {
    const matchesSearch = searchTerm === '' || 
      freelancer.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      freelancer.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      freelancer.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6">Find Freelancers</h2>
      
      {/* Search and Filter Section */}
      <div className="mb-8 space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="Search by name, title, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
        
        {/* Skills filter */}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {skills.slice(0, 8).map((skill) => (
              <Badge 
                key={skill}
                variant={selectedSkill === skill ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => handleSkillFilter(skill)}
              >
                {skill}
              </Badge>
            ))}
          </div>
        )}
      </div>
      
      {/* Freelancers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-4 w-20 mb-4" />
              <div className="flex flex-wrap gap-2 mb-5">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-6 w-16 rounded-full" />
                ))}
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-10 w-24" />
              </div>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="flex justify-center py-12">
          <p className="text-red-500">{error}</p>
        </div>
      ) : (
        <>
          {filteredFreelancers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFreelancers.map((freelancer) => (
                <FreelancerCard 
                  key={freelancer.id} 
                  freelancer={freelancer} 
                  onContactClick={handleContactClick} 
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p>No freelancers found matching your criteria.</p>
            </div>
          )}
        </>
      )}

      {/* Contact Dialog */}
      <Dialog open={messageDialogOpen} onOpenChange={setMessageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Message {selectedFreelancer?.first_name} {selectedFreelancer?.last_name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedFreelancer && (
              <div className="flex items-center space-x-4">
                <Avatar>
                  <AvatarImage src={selectedFreelancer.avatar_url || ''} />
                  <AvatarFallback className="bg-primary/10">
                    <User className="h-4 w-4 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">
                    {selectedFreelancer.first_name} {selectedFreelancer.last_name}
                  </p>
                  <p className="text-xs text-gray-500">{selectedFreelancer.title}</p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium">
                Your message
              </label>
              <textarea
                id="message"
                className="w-full min-h-[100px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
                placeholder="Write your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              ></textarea>
            </div>

            <div className="flex justify-end">
              <Button 
                onClick={handleSendMessage} 
                disabled={sending || !message.trim()}
              >
                {sending ? "Sending..." : "Send Message"}
              </Button>
            </div>
            
            <p className="text-xs text-gray-500 mt-2">
              After sending this message, you can continue your conversation in the Conversations section of your dashboard.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const FreelancerCard = ({ 
  freelancer,
  onContactClick
}: { 
  freelancer: FreelancerProfile,
  onContactClick: (freelancer: FreelancerProfile) => void
}) => {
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
          className="flex-1"
          asChild
        >
          <Link to={`/freelancer/${freelancer.id}`}>
            View profile
          </Link>
        </Button>
        <Button 
          variant="default" 
          onClick={() => onContactClick(freelancer)}
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          Contact
        </Button>
      </div>
    </Card>
  );
};
