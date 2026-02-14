import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Globe, MessageCircle, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === "/";
  const { user, role, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isLanding ? "glass" : "bg-card border-b"}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <Globe className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-foreground">GuideConnect</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/explore" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Find Guides
            </Link>
            {!user && (
              <Link to="/auth?role=guide&signup=true" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Become a Guide
              </Link>
            )}
            <div className="flex items-center gap-2 ml-2">
              {user ? (
                <>
                  <Link to="/chat">
                    <Button variant="ghost" size="sm"><MessageCircle className="h-4 w-4 mr-1" /> Chat</Button>
                  </Link>
                  {role === "guide" && (
                    <Link to="/guide-dashboard">
                      <Button variant="ghost" size="sm">Dashboard</Button>
                    </Link>
                  )}
                  <Link to="/bookings">
                    <Button variant="ghost" size="sm">Bookings</Button>
                  </Link>
                  {role === "admin" && (
                    <Link to="/admin-dashboard">
                      <Button variant="ghost" size="sm"><Shield className="h-4 w-4 mr-1" /> Admin</Button>
                    </Link>
                  )}
                  <Button variant="ghost" size="sm" onClick={handleSignOut}>Sign Out</Button>
                </>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="ghost" size="sm">Log In</Button>
                  </Link>
                  <Link to="/auth?signup=true">
                    <Button size="sm">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 animate-fade-in">
            <div className="flex flex-col gap-3">
              <Link to="/explore" className="text-sm font-medium text-muted-foreground py-2" onClick={() => setMobileOpen(false)}>Find Guides</Link>
              {!user && (
                <Link to="/auth?role=guide&signup=true" className="text-sm font-medium text-muted-foreground py-2" onClick={() => setMobileOpen(false)}>Become a Guide</Link>
              )}
              <div className="flex gap-2 pt-2">
                {user ? (
                  <>
                    <Link to="/chat" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full" size="sm"><MessageCircle className="h-4 w-4 mr-1" /> Chat</Button>
                    </Link>
                    {role === "guide" && (
                      <Link to="/guide-dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                        <Button variant="outline" className="w-full" size="sm">Dashboard</Button>
                      </Link>
                    )}
                    <Link to="/bookings" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full" size="sm">Bookings</Button>
                    </Link>
                    {role === "admin" && (
                      <Link to="/admin-dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                        <Button variant="outline" className="w-full" size="sm"><Shield className="h-4 w-4 mr-1" /> Admin</Button>
                      </Link>
                    )}
                    <Button variant="outline" className="flex-1" size="sm" onClick={() => { handleSignOut(); setMobileOpen(false); }}>Sign Out</Button>
                  </>
                ) : (
                  <>
                    <Link to="/auth" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full" size="sm">Log In</Button>
                    </Link>
                    <Link to="/auth?signup=true" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button className="w-full" size="sm">Sign Up</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
