import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, MapPin, BadgeCheck, Languages, Clock, Calendar, MessageCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { mockGuides } from "@/data/mockData";

const GuideProfile = () => {
  const { id } = useParams();
  const guide = mockGuides.find((g) => g.id === id);

  if (!guide) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Guide not found</h2>
          <Link to="/explore"><Button>Back to Search</Button></Link>
        </div>
      </div>
    );
  }

  const mockReviews = [
    { name: "Alex R.", rating: 5, text: "Absolutely wonderful experience! Highly recommended.", date: "2 weeks ago" },
    { name: "Sarah M.", rating: 5, text: "Knowledgeable, friendly, and showed us the best local spots.", date: "1 month ago" },
    { name: "David L.", rating: 4, text: "Great guide with lots of stories and recommendations.", date: "2 months ago" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link to="/explore" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to search
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border overflow-hidden">
            {/* Header */}
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
              <img src={guide.avatar} alt={guide.name} className="w-32 h-32 rounded-xl object-cover shrink-0" />
              <div className="flex-1">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-2xl font-bold">{guide.name}</h1>
                      {guide.verified && (
                        <Badge className="bg-secondary text-secondary-foreground gap-1">
                          <BadgeCheck className="h-3 w-3" /> Verified
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-4 w-4" /> {guide.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">${guide.hourlyRate}<span className="text-sm font-normal text-muted-foreground">/hr</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Star className="h-4 w-4 text-accent fill-current" /> {guide.rating} ({guide.reviewCount} reviews)</span>
                  <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {guide.experience} years exp.</span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <Languages className="h-4 w-4 text-muted-foreground" />
                  {guide.languages.map((l) => (
                    <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t px-6 sm:px-8 py-6 space-y-8">
              {/* Bio */}
              <div>
                <h2 className="font-semibold mb-2">About</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">{guide.bio}</p>
              </div>

              {/* Specialties */}
              <div>
                <h2 className="font-semibold mb-2">Specialties</h2>
                <div className="flex gap-2 flex-wrap">
                  {guide.specialties.map((s) => (
                    <Badge key={s} variant="secondary">{s}</Badge>
                  ))}
                </div>
              </div>

              {/* Availability mock */}
              <div>
                <h2 className="font-semibold mb-2 flex items-center gap-2"><Calendar className="h-4 w-4" /> Availability</h2>
                <div className="grid grid-cols-7 gap-1">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                    <div key={day} className="text-center text-xs">
                      <span className="text-muted-foreground">{day}</span>
                      <div className={`mt-1 h-8 rounded-md flex items-center justify-center text-xs ${["Mon", "Tue", "Wed", "Fri", "Sat"].includes(day) ? "bg-secondary/20 text-secondary" : "bg-muted text-muted-foreground"}`}>
                        {["Mon", "Tue", "Wed", "Fri", "Sat"].includes(day) ? "✓" : "—"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              <div>
                <h2 className="font-semibold mb-4">Reviews</h2>
                <div className="space-y-4">
                  {mockReviews.map((r, i) => (
                    <div key={i} className="border-b last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{r.name}</span>
                        <span className="text-xs text-muted-foreground">{r.date}</span>
                      </div>
                      <div className="flex gap-0.5 mb-1">
                        {Array.from({ length: r.rating }).map((_, j) => (
                          <Star key={j} className="h-3 w-3 text-accent fill-current" />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <Button className="flex-1 rounded-full" size="lg">
                  <Calendar className="mr-2 h-4 w-4" /> Book Now
                </Button>
                <Button variant="outline" className="flex-1 rounded-full" size="lg">
                  <MessageCircle className="mr-2 h-4 w-4" /> Chat
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default GuideProfile;
