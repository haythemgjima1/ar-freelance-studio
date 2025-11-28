
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const GoBackButton = () => {
  const navigate = useNavigate();

  const goBack = () => {
    navigate(-1);
  };

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={goBack} 
      className="mb-4 flex items-center gap-1"
    >
      <ArrowLeft className="h-4 w-4" />
      Go Back
    </Button>
  );
};
