
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const Hero = () => {
  return (
    <div className="relative overflow-hidden pt-16">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" style={{ animationDelay: "2s" }}></div>
        <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" style={{ animationDelay: "4s" }}></div>
      </div>

      <div className="container mx-auto px-4 pt-20 pb-24">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Votre projet prend forme en <span className="gradient-text">réalité augmentée</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            La première plateforme de freelance avec visualisation AR collaborative entre clients et freelances pour une validation visuelle immédiate.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
            <Button asChild size="lg" className="text-base px-8 py-6">
              <Link to="/signup">
                Commencer gratuitement 
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-base px-8 py-6">
              <Link to="/how-it-works">
                Comment ça marche
              </Link>
            </Button>
          </div>

          {/* Floating 3D Visualization Mockup */}
          <div className="relative h-64 sm:h-96 my-16">
            <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-pink-500/20 rounded-xl border border-purple-100 shadow-xl backdrop-blur-sm">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-block p-3 rounded-full bg-white/80 shadow-lg mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                      AR
                    </div>
                  </div>
                  <p className="text-gray-800 font-medium">Visualisez vos projets en AR</p>
                </div>
              </div>
              
              {/* Mock 3D objects */}
              <div className="absolute top-1/4 left-1/4 w-12 h-12 bg-blue-500/40 rounded-lg transform -rotate-12 border border-blue-200"></div>
              <div className="absolute bottom-1/3 right-1/3 w-16 h-16 bg-purple-500/40 rounded-full border border-purple-200"></div>
              <div className="absolute top-1/2 right-1/4 w-10 h-10 bg-pink-500/40 rounded-md transform rotate-12 border border-pink-200"></div>
            </div>
          </div>
        </div>

        {/* Key Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                <line x1="9" y1="9" x2="9.01" y2="9"></line>
                <line x1="15" y1="9" x2="15.01" y2="9"></line>
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Immersion client</h3>
            <p className="text-gray-600">Visualisez votre projet en temps réel pour une meilleure communication et satisfaction client.</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-600">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path>
                <path d="m9 12 2 2 4-4"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Validation immédiate</h3>
            <p className="text-gray-600">Obtenez des retours instantanés et validez vos propositions sans délai pour avancer plus rapidement.</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-600">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Différenciation forte</h3>
            <p className="text-gray-600">Démarquez-vous avec des portfolios innovants et une technologie AR que peu de freelances proposent.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
