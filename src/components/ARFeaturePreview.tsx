
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const ARFeaturePreview = () => {
  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 py-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2 space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Cocréation de portfolio en <span className="gradient-text">réalité augmentée</span>
            </h2>
            <p className="text-gray-600 text-lg">
              Visualisez et collaborez en temps réel sur des maquettes 3D ou des wireframes. 
              Notre espace AR permet aux clients et freelances de déposer, positionner et 
              annoter des éléments visuels pour une validation immédiate.
            </p>
            <ul className="space-y-3">
              {["Immersion totale pour le client", "Visualisation immédiate des concepts", "Réduction des malentendus", "Itération rapide sur les designs"].map((item, index) => (
                <li key={index} className="flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary mr-2 mt-1">
                    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
                    <path d="m9 12 2 2 4-4"></path>
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4">
              <Button asChild>
                <Link to="/ar-demo">
                  Explorer une démo AR
                </Link>
              </Button>
            </div>
          </div>
          
          <div className="md:w-1/2">
            <div className="relative">
              {/* AR Visualization Mockup */}
              <div className="bg-white rounded-xl shadow-xl overflow-hidden border aspect-video">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center p-6">
                    <div className="inline-flex p-3 rounded-full bg-indigo-50 mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path>
                        <circle cx="12" cy="13" r="3"></circle>
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium mb-2">Visualisation AR</h3>
                    <p className="text-gray-500 max-w-xs mx-auto">
                      Notre technologie permet de visualiser les projets et de collaborer en temps réel.
                    </p>
                  </div>
                </div>
                
                {/* Mock AR interface elements */}
                <div className="absolute bottom-4 left-4 right-4 h-12 bg-gray-800/80 rounded-lg backdrop-blur-sm flex items-center justify-between px-4">
                  <div className="flex space-x-2">
                    <div className="w-8 h-8 bg-indigo-500 rounded-full"></div>
                    <div className="w-8 h-8 bg-purple-500 rounded-full"></div>
                    <div className="w-8 h-8 bg-pink-500 rounded-full"></div>
                  </div>
                  <div className="flex space-x-2">
                    <div className="w-8 h-8 bg-white/20 rounded-full"></div>
                    <div className="w-8 h-8 bg-white/20 rounded-full"></div>
                  </div>
                </div>
                
                {/* Mock 3D objects */}
                <div className="absolute top-1/4 left-1/4 w-16 h-16 bg-blue-500/40 rounded-lg transform -rotate-12 border border-blue-200"></div>
                <div className="absolute bottom-1/3 right-1/3 w-24 h-24 bg-purple-500/40 rounded-full border border-purple-200"></div>
                <div className="absolute top-1/2 right-1/4 w-12 h-12 bg-pink-500/40 rounded-md transform rotate-12 border border-pink-200"></div>

                {/* Annotation example */}
                <div className="absolute top-1/3 right-1/4 bg-white p-2 rounded shadow-md border border-gray-200 text-xs">
                  Ajustez la taille
                  <div className="absolute left-full top-1/2 w-8 h-0.5 bg-gray-400"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ARFeaturePreview;
