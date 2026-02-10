import { Globe } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="bg-card border-t py-12">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">GuideConnect</span>
          </div>
          <p className="text-sm text-muted-foreground">Connecting travelers with trusted local guides across India.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">For Tourists</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/explore" className="hover:text-foreground transition-colors">Find Guides</Link></li>
            <li><Link to="/" className="hover:text-foreground transition-colors">How It Works</Link></li>
            <li><Link to="/" className="hover:text-foreground transition-colors">Safety</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">For Guides</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/auth?role=guide&signup=true" className="hover:text-foreground transition-colors">Become a Guide</Link></li>
            <li><Link to="/" className="hover:text-foreground transition-colors">Resources</Link></li>
            <li><Link to="/" className="hover:text-foreground transition-colors">Community</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-foreground transition-colors">About</Link></li>
            <li><Link to="/" className="hover:text-foreground transition-colors">Contact</Link></li>
            <li><Link to="/" className="hover:text-foreground transition-colors">Privacy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} GuideConnect. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
