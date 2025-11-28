
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Camera,
  FileText,
  Users,
  CheckCircle,
  ArrowRight,
  Search,
  MessageCircle,
  Zap,
  Lightbulb,
  ShieldCheck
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
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Collaboration AR/VR",
    description: "Visualisez les designs et les projets en réalité augmentée avant validation.",
    icon: <Zap className="h-6 w-6" />,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Freelances vérifiés",
    description: "Tous nos freelances sont vérifiés pour garantir des services de qualité.",
    icon: <ShieldCheck className="h-6 w-6" />,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Idées et solutions innovantes",
    description: "Accédez à des talents créatifs qui apportent des perspectives uniques à vos projets.",
    icon: <Lightbulb className="h-6 w-6" />,
    color: "bg-amber-50 text-amber-600",
  },
];

const testimonials = [
  {
    name: "Marie Dupont",
    role: "Directrice Marketing",
    company: "InnovaTech",
    content: "La réalité augmentée a complètement changé notre façon de collaborer avec les freelances. Nous pouvons visualiser les concepts avant de les finaliser, ce qui nous fait gagner un temps précieux.",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    name: "Thomas Martin",
    role: "Architecte d'intérieur",
    company: "DesignPlus",
    content: "En tant que freelance, pouvoir montrer mes concepts en AR à mes clients a augmenté mon taux de conversion de 40%. La plateforme facilite vraiment la collaboration à distance.",
    avatar: "https://randomuser.me/api/portraits/men/86.jpg",
  },
];

const HowItWorksPage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-indigo-50 to-white pt-24 pb-16">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Comment fonctionne notre plateforme ?
              </h1>
              <p className="text-lg md:text-xl text-gray-600 mb-8">
                Découvrez comment notre technologie AR révolutionne la collaboration entre clients et freelances pour des projets plus efficaces et créatifs.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg">
                  <Link to="/signup">Commencer maintenant</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/projects">Explorer les projets</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Process Steps */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Un processus simple et efficace
              </h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-lg">
                De la création du projet à sa réalisation, suivez ces étapes pour une expérience réussie.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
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
                      <p className="text-gray-600">{step.description}</p>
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
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Fonctionnalités clés
              </h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-lg">
                Notre plateforme offre des outils innovants pour faciliter votre collaboration.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="transition-all duration-300 hover:shadow-lg h-full">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className={`w-12 h-12 rounded-full ${feature.color} flex items-center justify-center mb-4`}>
                      {feature.icon}
                    </div>
                    <h4 className="text-lg font-medium mb-2">{feature.title}</h4>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-indigo-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Ce que disent nos utilisateurs
              </h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-lg">
                Découvrez comment notre plateforme transforme la collaboration freelance.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <img 
                        src={testimonial.avatar} 
                        alt={testimonial.name} 
                        className="w-12 h-12 rounded-full mr-4"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "https://via.placeholder.com/150";
                        }}
                      />
                      <div>
                        <p className="font-medium">{testimonial.name}</p>
                        <p className="text-sm text-gray-600">{testimonial.role}, {testimonial.company}</p>
                      </div>
                    </div>
                    <p className="text-gray-600 italic">"{testimonial.content}"</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Questions fréquentes
              </h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-lg">
                Tout ce que vous devez savoir sur notre plateforme de freelance en réalité augmentée.
              </p>
            </div>
            
            <div className="max-w-3xl mx-auto">
              <div className="space-y-6">
                {[
                  {
                    question: "Comment fonctionne la réalité augmentée dans les projets ?",
                    answer: "Notre technologie AR permet de visualiser des éléments 3D dans votre environnement réel via votre smartphone ou tablette. Les freelances peuvent partager leurs concepts en AR, que vous pouvez examiner sous tous les angles avant approbation."
                  },
                  {
                    question: "Dois-je avoir un équipement spécial pour utiliser la fonction AR ?",
                    answer: "Non, un smartphone ou une tablette récent est suffisant. Notre application fonctionne sur la plupart des appareils iOS et Android sortis ces dernières années."
                  },
                  {
                    question: "Comment sont sélectionnés les freelances sur la plateforme ?",
                    answer: "Tous les freelances passent par un processus de vérification qui inclut la validation de leur identité, de leurs compétences et de leur expérience professionnelle. Nous évaluons également leurs travaux précédents et maintenons un système de notation transparent."
                  },
                  {
                    question: "Comment sont protégés les paiements sur la plateforme ?",
                    answer: "Nous utilisons un système de paiement sécurisé par séquestre. Les fonds sont débloqués uniquement lorsque vous êtes satisfait du travail livré, offrant ainsi une protection tant aux clients qu'aux freelances."
                  }
                ].map((faq, index) => (
                  <Card key={index}>
                    <CardContent className="p-6">
                      <h3 className="text-lg font-medium mb-2">{faq.question}</h3>
                      <p className="text-gray-600">{faq.answer}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-20 bg-indigo-600">
          <div className="container mx-auto px-4 text-center text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Prêt à transformer votre façon de collaborer ?
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Rejoignez notre communauté et découvrez comment la réalité augmentée peut révolutionner vos projets freelance.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" variant="secondary">
                <Link to="/signup">Créer un compte</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white hover:bg-white/10">
                <Link to="/projects">Explorer les projets</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default HowItWorksPage;
