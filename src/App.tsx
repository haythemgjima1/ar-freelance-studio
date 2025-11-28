
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import FindFreelancers from "./pages/FindFreelancers";
import BrowseProjects from "./pages/BrowseProjects";
import FreelancerDetail from "./pages/FreelancerDetail";
import ProjectDetail from "./pages/ProjectDetail";
import ChatBot from "./components/ChatBot/ChatBot";
import AddReview from './pages/AddReview';
import HowItWorksPage from "./pages/HowItWorksPage";

// Create a React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <HelmetProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/dashboard/*" element={<Dashboard />} />
                <Route path="/freelancers" element={<FindFreelancers />} />
                <Route path="/projects" element={<BrowseProjects />} />
                <Route path="/freelancer/:id" element={<FreelancerDetail />} />
                <Route path="/project/:id" element={<ProjectDetail />} />
                <Route path="/review/:freelancerId/:projectId" element={<AddReview />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ChatBot />
            </AuthProvider>
          </BrowserRouter>
        </HelmetProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
