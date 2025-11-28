
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const Navbar = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-colors duration-300",
        isScrolled
          ? "bg-white/80 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        {/* Logo */}
        <div>
          <Link to="/" className="flex items-center">
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">FreelanceAR</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <Link to="/" className={navigationMenuTriggerStyle()}>
                  Accueil
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/how-it-works" className={navigationMenuTriggerStyle()}>
                  Comment ça marche
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/freelancers" className={navigationMenuTriggerStyle()}>
                  Freelances
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/projects" className={navigationMenuTriggerStyle()}>
                  Projets
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Authentication Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <Button 
                variant="outline" 
                onClick={() => navigate("/dashboard")}
                className={cn(
                  isScrolled ? "border-gray-300" : "border-white/30 text-white hover:text-primary"
                )}
              >
                Dashboard
              </Button>
              <Button
                variant="default"
                onClick={handleLogout}
              >
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Button 
                variant="outline" 
                onClick={() => navigate("/login")}
                className={cn(
                  isScrolled ? "border-gray-300" : "border-white/30 text-white hover:text-primary"
                )}
              >
                Connexion
              </Button>
              <Button
                variant="default"
                onClick={() => navigate("/signup")}
              >
                Inscription
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <Sheet>
          <SheetTrigger asChild className="flex md:hidden">
            <Button variant="ghost" size="icon">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <div className="flex flex-col gap-4 pt-8">
              <Link to="/" className="px-4 py-2 hover:bg-accent rounded-md">
                Accueil
              </Link>
              <Link to="/how-it-works" className="px-4 py-2 hover:bg-accent rounded-md">
                Comment ça marche
              </Link>
              <Link to="/freelancers" className="px-4 py-2 hover:bg-accent rounded-md">
                Freelances
              </Link>
              <Link to="/projects" className="px-4 py-2 hover:bg-accent rounded-md">
                Projets
              </Link>
              
              <div className="border-t pt-4 mt-4">
                {user ? (
                  <>
                    <Button className="w-full mb-2" onClick={() => navigate("/dashboard")}>
                      Dashboard
                    </Button>
                    <Button variant="outline" className="w-full" onClick={handleLogout}>
                      Déconnexion
                    </Button>
                  </>
                ) : (
                  <>
                    <Button className="w-full mb-2" onClick={() => navigate("/login")}>
                      Connexion
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => navigate("/signup")}>
                      Inscription
                    </Button>
                  </>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Navbar;
