
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

// Define types for the stats and additionalLinks
interface Stat {
  label: string;
  value: string;
}

interface AdditionalLink {
  href: string;
  label: string;
  icon: React.ComponentType<any>;
}

interface DashboardStatsProps {
  title?: string;
  value?: string;
  icon?: React.ReactNode;
  role?: string;
  stats?: Stat[];
  additionalLinks?: AdditionalLink[];
  isLoading?: boolean;
}

export const DashboardStats = ({ 
  title, 
  value, 
  icon, 
  role,
  stats, 
  additionalLinks,
  isLoading = false
}: DashboardStatsProps) => {
  // If we have stats array, render multiple stat cards
  if (stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // If we have additionalLinks, render stat card with links
  if (additionalLinks) {
    return (
      <div className="mb-6">
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-32 mb-4" />
            ) : (
              <div className="text-2xl font-bold">{value}</div>
            )}
            <div className="mt-4 flex flex-col space-y-2">
              {additionalLinks.map((link, index) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={index}
                    to={link.href}
                    className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Default view for a single stat card
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
};
