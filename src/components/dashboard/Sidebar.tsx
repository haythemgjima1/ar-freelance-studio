
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  FileText,
  User,
  PenSquare,
  Settings,
  Briefcase,
  Search,
  MessageCircle,
  Users,
  Bell,
} from "lucide-react";

export const Sidebar = () => {
  const { profile } = useAuth();
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const isClient = profile?.role === "client";

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 h-full">
      <div className="flex flex-col p-4 h-full">
        <div className="space-y-1">
          <Link
            to="/dashboard"
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
              isActive("/dashboard")
                ? "bg-primary text-primary-foreground"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <LayoutDashboard className="mr-3 h-5 w-5" />
            Dashboard
          </Link>

          {isClient ? (
            <>
              <Link
                to="/dashboard/projects"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/projects")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Briefcase className="mr-3 h-5 w-5" />
                My Projects
              </Link>
              <Link
                to="/dashboard/projects/new"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/projects/new")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <PenSquare className="mr-3 h-5 w-5" />
                Post a Project
              </Link>
              <Link
                to="/dashboard/find-freelancers"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/find-freelancers")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Users className="mr-3 h-5 w-5" />
                Find Freelancers
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/dashboard/profile"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/profile")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <User className="mr-3 h-5 w-5" />
                My Profile
              </Link>
              <Link
                to="/dashboard/explore"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/explore")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Search className="mr-3 h-5 w-5" />
                Explore Projects
              </Link>
              <Link
                to="/dashboard/proposals"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/proposals")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <FileText className="mr-3 h-5 w-5" />
                My Proposals
              </Link>
              <Link
                to="/dashboard/notifications"
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  isActive("/dashboard/notifications")
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Bell className="mr-3 h-5 w-5" />
                Notifications
              </Link>
            </>
          )}
          
          {/* Conversations link - available for both roles */}
          <Link
            to="/dashboard/conversations"
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
              isActive("/dashboard/conversations")
                ? "bg-primary text-primary-foreground"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <MessageCircle className="mr-3 h-5 w-5" />
            Conversations
          </Link>

          <Link
            to="/dashboard/edit-profile"
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md ${
              isActive("/dashboard/edit-profile")
                ? "bg-primary text-primary-foreground"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Settings className="mr-3 h-5 w-5" />
            Settings
          </Link>
        </div>
      </div>
    </div>
  );
};
