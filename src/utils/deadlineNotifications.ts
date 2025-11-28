
import { supabase } from "@/integrations/supabase/client";

export const checkDeadlines = async () => {
  try {
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 1);
    
    // Get projects with deadlines approaching within 24 hours
    const { data: projects, error } = await supabase
      .from("projects")
      .select(`
        id,
        title,
        deadline,
        client_id,
        contracts(
          proposal_id,
          proposals(
            freelancer_id
          )
        )
      `)
      .eq("status", "in_progress")
      .lt("deadline", tomorrow.toISOString())
      .gt("deadline", now.toISOString());
    
    if (error) throw error;
    
    // Create notifications for each project
    let notificationCount = 0;
    
    for (const project of projects || []) {
      // Check if the project has contracts array
      if (!project.contracts || !Array.isArray(project.contracts) || project.contracts.length === 0) {
        continue;
      }
      
      // Process each contract for the project
      for (const contract of project.contracts) {
        // Check if the contract has valid proposals data
        if (contract.proposals && contract.proposals.freelancer_id) {
          const freelancerId = contract.proposals.freelancer_id;
          
          // Create notification for freelancer
          const { data, error: notificationError } = await supabase
            .from("notifications")
            .insert({
              user_id: freelancerId,
              content: `Deadline approaching: "${project.title}" is due within 24 hours.`,
              type: "deadline",
              related_id: project.id,
              is_read: false
            });
          
          if (!notificationError) {
            notificationCount++;
          } else {
            console.error("Error creating deadline notification:", notificationError);
          }
        }
      }
    }
    
    return { success: true, count: notificationCount };
  } catch (error) {
    console.error("Error checking deadlines:", error);
    return { success: false, error };
  }
};
