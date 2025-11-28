
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Camera,
  FileText,
  Users,
  CheckCircle,
  ArrowRight,
  Search,
  MessageCircle,
  Zap
} from "lucide-react";

const steps = [
  {
    number: 1,
    title: "Créez votre projet",
    description: "Décrivez vos besoins, fixez votre budget et publiez votre projet pour attirer les meilleurs talents.",
    icon: <FileText className="h-8 w-8" />,
    color: "bg-blue-100 text-blue-600",
  },
  {
    number: 2,
    title: "Recevez des propositions",
    description: "Comparez les profils, portfolios et propositions des freelances intéressés par votre projet.",
    icon: <Search className="h-8 w-8" />,
    color: "bg-purple-100 text-purple-600",
  },
  {
    number: 3,
    title: "Collaborez en AR",
    description: "Visualisez votre projet en réalité augmentée et travaillez ensemble dans un espace 3D interactif.",
    icon: <Camera className="h-8 w-8" />,
    color: "bg-green-100 text-green-600",
  },
  {
    number: 4,
    title: "Validez et payez",
    description: "Approuvez le travail final et effectuez le paiement sécurisé quand vous êtes satisfait du résultat.",
    icon: <CheckCircle className="h-8 w-8" />,
    color: "bg-amber-100 text-amber-600",
  },
];

const features = [
  {
    title: "Communication en temps réel",
    description: "Discutez directement avec vos freelances via notre messagerie intégrée.",
    icon: <MessageCircle className="h-6 w-6" />,
  },
  {
    title: "Collaboration AR/VR",
    description: "Visualisez les designs et les projets en réalité augmentée avant validation.",
    icon: <Zap className="h-6 w-6" />,
  },
  {
    title: "Freelances vérifiés",
    description: "Tous nos freelances sont vérifiés pour garantir des services de qualité.",
    icon: <Users className="h-6 w-6" />,
  },
];

const HowItWorks = () => {
  return (
    <div className="bg-gradient-to-b from-white to-gray-50 py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Comment ça marche</h2>
          <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-lg">
            Notre plateforme innovante combine freelancing et réalité augmentée pour des projets réussis.
          </p>
        </div>
        
        {/* Process Steps - Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((step, index) => (
            <div key={step.number} className="relative">
              <Card className="h-full transition-all duration-300 hover:shadow-lg border-t-4" style={{ borderTopColor: step.color.split(' ')[1] }}>
                <CardContent className="pt-6">
                  <div className={`w-12 h-12 rounded-full ${step.color} flex items-center justify-center mb-4`}>
                    {step.icon}
                  </div>
                  <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-700">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-medium mb-2">{step.title}</h3>
                  <p className="text-gray-600 text-sm">{step.description}</p>
                </CardContent>
              </Card>
              
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2 z-10">
                  <ArrowRight className="text-gray-300 h-6 w-6" />
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* Link to full How It Works page */}
        <div className="text-center mt-10 mb-16">
          <Button asChild size="lg" variant="outline">
            <Link to="/how-it-works">Découvrir plus en détail comment ça marche</Link>
          </Button>
        </div>
        
        {/* CTA Section */}
        <div className="bg-indigo-600 rounded-xl p-8 text-center text-white">
          <h3 className="text-2xl font-bold mb-4">Prêt à commencer votre projet?</h3>
          <p className="mb-6 max-w-2xl mx-auto">
            Rejoignez notre communauté et découvrez comment la réalité augmentée peut transformer votre façon de travailler avec des freelances.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild size="lg" variant="secondary">
              <Link to="/signup">Créer un compte</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white hover:bg-white/10">
              <Link to="/projects">Explorer les projets</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
