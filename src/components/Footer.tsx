
import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-50 border-t mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold gradient-text">AR Studio</h3>
            <p className="text-gray-600 text-sm">
              Plateforme de freelance avec cocréation de portfolio en réalité augmentée.
            </p>
          </div>

          <div>
            <h3 className="font-medium mb-4">Pour les freelances</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/freelancers" className="text-gray-600 hover:text-primary text-sm">
                  Trouver des projets
                </Link>
              </li>
              <li>
                <Link to="/ar-portfolio" className="text-gray-600 hover:text-primary text-sm">
                  Créer un portfolio AR
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-gray-600 hover:text-primary text-sm">
                  Tarifs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium mb-4">Pour les clients</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/hire" className="text-gray-600 hover:text-primary text-sm">
                  Publier un projet
                </Link>
              </li>
              <li>
                <Link to="/talent" className="text-gray-600 hover:text-primary text-sm">
                  Rechercher un talent
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-gray-600 hover:text-primary text-sm">
                  Comment ça marche
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium mb-4">Entreprise</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-600 hover:text-primary text-sm">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-primary text-sm">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/legal" className="text-gray-600 hover:text-primary text-sm">
                  Mentions légales
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} AR Freelance Studio. Tous droits réservés.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-500 hover:text-primary text-sm">
              Confidentialité
            </Link>
            <Link to="/terms" className="text-gray-500 hover:text-primary text-sm">
              Conditions d'utilisation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
