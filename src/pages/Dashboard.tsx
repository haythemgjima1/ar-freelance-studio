
import React from "react";
import { Routes, Route } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ClientDashboard } from "@/components/dashboard/ClientDashboard";
import { FreelancerDashboard } from "@/components/dashboard/FreelancerDashboard";
import { ProjectForm } from "@/components/dashboard/ProjectForm";
import { ProjectsList } from "@/components/dashboard/ProjectsList";
import { FreelancerProfile } from "@/components/dashboard/FreelancerProfile";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { ExploreProjects } from "@/components/dashboard/ExploreProjects";
import { FreelancerProposals } from "@/components/dashboard/FreelancerProposals";
import { ProposalsList } from "@/components/dashboard/ProposalsList";
import ConversationsList from "@/components/dashboard/ConversationsList";
import { FindFreelancers } from "@/components/dashboard/FindFreelancers";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Reviews } from "@/components/dashboard/Reviews";
import { Notifications } from "@/components/dashboard/Notifications";

const Dashboard = () => {
  const { user, profile } = useAuth();

  if (!user || !profile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Please login to access the dashboard</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-6 overflow-y-auto">
        <Routes>
          <Route
            index
            element={
              profile.role === "client" ? (
                <ClientDashboard />
              ) : (
                <FreelancerDashboard />
              )
            }
          />
          <Route path="projects/new" element={<ProjectForm />} />
          <Route path="projects" element={<ProjectsList />} />
          <Route path="profile" element={<FreelancerProfile />} />
          <Route path="edit-profile" element={<ProfileEditor />} />
          <Route path="conversations" element={<ConversationsList />} />
          <Route path="explore" element={<ExploreProjects />} />
          <Route path="proposals" element={<FreelancerProposals />} />
          <Route path="project-proposals/:id" element={<ProposalsList projectId="" />} />
          <Route path="find-freelancers" element={<FindFreelancers />} />
          <Route path="reviews/:freelancerId/:projectId" element={
            <Reviews freelancerId="" projectId="" freelancerName="" />
          } />
          <Route path="notifications" element={<Notifications />} />
        </Routes>
      </div>
    </div>
  );
};

export default Dashboard;
