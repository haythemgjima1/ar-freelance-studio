
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Star } from "lucide-react";
import { GoBackButton } from "./GoBackButton";

interface ReviewsProps {
  freelancerId: string;
  projectId: string;
  freelancerName: string;
}

export const Reviews = ({ freelancerId, projectId, freelancerName }: ReviewsProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("You must be logged in to submit a review");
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
      
      const { data, error } = await supabase
        .from("reviews")
        .insert([{
          reviewer_id: user.id,
          reviewee_id: freelancerId,
          project_id: projectId,
          rating,
          comment: comment.trim() || null
        }]);
        
      if (error) {
        console.error("Error submitting review:", error);
        toast.error(`Failed to submit review: ${error.message}`);
        return;
      }
      
      toast.success("Review submitted successfully");
      
      // Create a notification for the freelancer
      const { error: notificationError } = await supabase
        .from("notifications")
        .insert([{
          user_id: freelancerId,
          content: `You received a ${rating}-star review from a client.`,
          type: "review",
          related_id: freelancerId,
          is_read: false
        }]);
      
      if (notificationError) {
        console.error("Error creating notification:", notificationError);
        // Don't block navigation if notification fails
      }
      
      navigate(-1);
    } catch (error: any) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review: " + (error.message || "Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <GoBackButton />
      
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Rate your experience with {freelancerName}
        </h2>
        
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
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
