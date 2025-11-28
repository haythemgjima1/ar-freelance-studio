
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Star } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const AddReview = () => {
  const { freelancerId, projectId } = useParams<{ freelancerId: string; projectId: string }>();
  const location = useLocation();
  const freelancerName = location.state?.freelancerName || 'this freelancer';
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingReview, setExistingReview] = useState<any>(null);

  useEffect(() => {
    if (!user || profile?.role !== 'client') {
      toast.error('Only clients can leave reviews');
      navigate('/freelancers');
      return;
    }

    checkExistingReview();
  }, [user, freelancerId, projectId]);

  const checkExistingReview = async () => {
    if (!user || !freelancerId || !projectId) return;

    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('reviewer_id', user.id)
        .eq('reviewee_id', freelancerId)
        .eq('project_id', projectId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking existing review:', error);
        return;
      }

      if (data) {
        setExistingReview(data);
        setRating(data.rating);
        setComment(data.comment || '');
        toast.info('You have already reviewed this freelancer for this project. You can update your review.');
      }
    } catch (error) {
      console.error('Error checking existing review:', error);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("You must be logged in to submit a review");
      return;
    }
    
    if (profile?.role !== 'client') {
      toast.error("Only clients can submit reviews");
      return;
    }
    
    if (!freelancerId || !projectId) {
      toast.error("Missing required information");
      return;
    }
    
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      console.log("Submitting review with data:", {
        reviewer_id: user.id,
        reviewee_id: freelancerId,
        project_id: projectId,
        rating,
        comment: comment.trim() || null
      });
      
      const reviewData = {
        reviewer_id: user.id,
        reviewee_id: freelancerId,
        project_id: projectId,
        rating,
        comment: comment.trim() || null
      };
      
      let error;
      
      if (existingReview) {
        // Update existing review
        console.log("Updating existing review with ID:", existingReview.id);
        const { error: updateError } = await supabase
          .from("reviews")
          .update(reviewData)
          .eq('id', existingReview.id);
          
        error = updateError;
        
        if (!updateError) {
          toast.success("Review updated successfully");
        } else {
          console.error("Error updating review:", updateError);
        }
      } else {
        // Create new review
        console.log("Creating new review");
        const { error: insertError } = await supabase
          .from("reviews")
          .insert([reviewData]);
          
        error = insertError;
        
        if (!insertError) {
          toast.success("Review submitted successfully");
          
          // Create a notification for the freelancer
          await supabase
            .from("notifications")
            .insert([{
              user_id: freelancerId,
              content: `You received a ${rating}-star review from a client.`,
              type: "review",
              related_id: freelancerId,
              is_read: false
            }]);
        } else {
          console.error("Error inserting review:", insertError);
        }
      }
      
      if (error) {
        console.error("Error detail:", error);
        throw error;
      }
      
      navigate(`/freelancer/${freelancerId}`);
    } catch (error: any) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review: " + (error.message || "Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Button 
          variant="outline" 
          onClick={() => navigate(-1)} 
          className="mb-6"
        >
          Back
        </Button>
        
        <Card>
          <CardHeader>
            <CardTitle>
              {existingReview ? 'Update your review' : 'Leave a review'} for {freelancerName}
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="space-y-2">
                <label className="block font-medium">Rating</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="focus:outline-none"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <Star 
                        className={`h-8 w-8 ${
                          (hoverRating || rating) >= star 
                            ? "text-yellow-400 fill-yellow-400" 
                            : "text-gray-300"
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="comment" className="block font-medium">
                  Comments (optional)
                </label>
                <Textarea
                  id="comment"
                  placeholder="Share your experience working with this freelancer..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>
              
              <div className="flex justify-end space-x-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting || rating === 0}
                >
                  {isSubmitting ? "Submitting..." : existingReview ? "Update Review" : "Submit Review"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddReview;
