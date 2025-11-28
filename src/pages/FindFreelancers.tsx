import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Star, User, MessageSquare } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

type FreelancerProfile = {
  id: string;
  first_name: string;
  last_name: string;
  title: string | null;
  avatar_url: string | null;
  skills: string[] | null;
};

const FindFreelancers = () => {
  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFreelancer, setSelectedFreelancer] = useState<FreelancerProfile | null>(null);
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchFreelancers();
  }, []);

  const fetchFreelancers = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, title, avatar_url')
        .eq('role', 'freelancer');
      
      if (error) throw error;
      
      // Convert the data to our expected format
      const freelancersWithoutMockData = data.map(freelancer => ({
        ...freelancer,
        skills: null // We'll set this to null as we don't have skills data yet
      }));
      
      setFreelancers(freelancersWithoutMockData);
    } catch (error: any) {
      console.error('Error fetching freelancers:', error);
      setError('Failed to load freelancers');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter freelancers based on the search term
  };

  const handleContactClick = (freelancer: FreelancerProfile) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to contact freelancers",
        variant: "destructive"
      });
      return;
    }
    
    setSelectedFreelancer(freelancer);
    setMessageDialogOpen(true);
  };

  const filteredFreelancers = freelancers.filter(freelancer => 
    searchTerm === '' || 
    freelancer.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    freelancer.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    freelancer.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <h1 className="text-3xl font-bold mb-8">Find Freelancers</h1>
        
        {/* Search Bar */}
        <div className="mb-10">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search by name, title, or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 py-6 text-base"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </div>
        
        {/* Freelancers Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <p>Loading freelancers...</p>
          </div>
        ) : error ? (
          <div className="flex justify-center py-12">
            <p className="text-red-500">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFreelancers.length > 0 ? (
              filteredFreelancers.map((freelancer) => (
                <FreelancerCard 
                  key={freelancer.id} 
                  freelancer={freelancer} 
                  onContactClick={handleContactClick} 
                />
              ))
            ) : (
              <div className="col-span-3 text-center py-12">
                <p>No freelancers found matching your search.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contact Dialog */}
      {selectedFreelancer && (
        <MessageDialog
          open={messageDialogOpen}
          onOpenChange={setMessageDialogOpen}
          freelancer={selectedFreelancer}
        />
      )}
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
          <h3 className="font-medium text-lg">
            {freelancer.first_name} {freelancer.last_name}
          </h3>
          <p className="text-gray-500 text-sm">{freelancer.title || 'Freelancer'}</p>
        </div>
      </div>
      
      {/* Skills section - only displayed if available */}
      {freelancer.skills && freelancer.skills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {freelancer.skills.map((skill, index) => (
            <Badge key={index} variant="outline" className="bg-gray-50">
              {skill}
            </Badge>
          ))}
        </div>
      )}
      
      {/* Actions */}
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

const MessageDialog = ({ 
  open, 
  onOpenChange, 
  freelancer 
}: { 
  open: boolean, 
  onOpenChange: (open: boolean) => void, 
  freelancer: FreelancerProfile 
}) => {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSendMessage = async () => {
    if (!user || !message.trim()) return;

    setSending(true);
    try {
      const { error } = await supabase.from("messages").insert({
        content: message.trim(),
        sender_id: user.id,
        receiver_id: freelancer.id,
        is_read: false
      });

      if (error) throw error;

      toast({
        title: "Message sent",
        description: `Your message has been sent to ${freelancer.first_name}`,
      });
      
      setMessage("");
      onOpenChange(false);
      
    } catch (error: any) {
      toast({
        title: "Error sending message",
        description: error.message,
        variant: "destructive",
      });
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Message {freelancer.first_name} {freelancer.last_name}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center space-x-4">
            <Avatar>
              <AvatarImage src={freelancer.avatar_url || ''} />
              <AvatarFallback className="bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">
                {freelancer.first_name} {freelancer.last_name}
              </p>
              <p className="text-xs text-gray-500">{freelancer.title}</p>
            </div>
          </div>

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
            After sending this message, you can continue your conversation in the Messages section of your dashboard.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FindFreelancers;
