
import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ARFeaturePreview from "@/components/ARFeaturePreview";
import FreelancerPreview from "@/components/FreelancerPreview";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Hero />
        <ARFeaturePreview />
        <FreelancerPreview />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
