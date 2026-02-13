import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, BadgeCheck, Languages, Clock, Calendar, MessageCircle, ArrowLeft, Phone, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import JitsiVideoCall from "@/components/JitsiVideoCall";

interface GuideData {
  user_id: string;
  name: string;
  avatar_url: string | null;
  bio: string;
  languages: string[];
  hourly_rate: number;
  experience: number;
  specialties: string[];
  locations_served: string[];
  verified: boolean;
}

interface Availability {
  city: string;
  available_date: string;
  description: string;
}

const GuideProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [guide, setGuide] = useState<GuideData | null>(null);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [booked, setBooked] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [guidePhone, setGuidePhone] = useState<string | null>(null);

  useEffect(() => {
    const fetchGuide = async () => {
      const { data } = await supabase
        .from("guide_profiles")
        .select("*")
        .eq("user_id", id!)
        .maybeSingle();
      setGuide(data as GuideData | null);

      if (data) {
        const { data: avail } = await supabase
          .from("guide_availability")
          .select("city, available_date, description")
          .eq("user_id", id!)
          .gte("available_date", new Date().toISOString().split("T")[0])
          .order("available_date", { ascending: true });
        setAvailability((avail as Availability[]) || []);
      }
      setLoading(false);
    };
    fetchGuide();
  }, [id]);

  const handleDummyBook = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    // Fetch guide phone from profiles table
    const { data: profile } = await supabase
      .from("profiles")
      .select("phone")
      .eq("user_id", id!)
      .maybeSingle();
    setGuidePhone(profile?.phone || "+91 98XXXXXXXX");
    setBooked(true);
    toast.success("Booking confirmed! (Prototype — no payment required)");
  };

  const handleVideoCall = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setShowVideoCall(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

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

  // Generate a unique room name based on both user IDs
  const roomName = `GuideConnect_${[user?.id, guide.user_id].sort().join("_")}`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {showVideoCall && user && (
        <JitsiVideoCall
          roomName={roomName}
          displayName={user.user_metadata?.full_name || user.email || "Tourist"}
          onClose={() => setShowVideoCall(false)}
        />
      )}

      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link to="/explore" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to search
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border overflow-hidden">
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
              <img src={guide.avatar_url || "/placeholder.svg"} alt={guide.name} className="w-32 h-32 rounded-xl object-cover shrink-0" />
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
                      <MapPin className="h-4 w-4" /> {guide.locations_served?.join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">₹{guide.hourly_rate}<span className="text-sm font-normal text-muted-foreground">/hr</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {guide.experience} years exp.</span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <Languages className="h-4 w-4 text-muted-foreground" />
                  {guide.languages?.map((l) => (
                    <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t px-6 sm:px-8 py-6 space-y-8">
              <div>
                <h2 className="font-semibold mb-2">About</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">{guide.bio}</p>
              </div>

              <div>
                <h2 className="font-semibold mb-2">Specialties</h2>
                <div className="flex gap-2 flex-wrap">
                  {guide.specialties?.map((s) => (
                    <Badge key={s} variant="secondary">{s}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-semibold mb-2 flex items-center gap-2"><Calendar className="h-4 w-4" /> Upcoming Availability</h2>
                {availability.length > 0 ? (
                  <div className="space-y-2">
                    {availability.map((a, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <span className="font-medium text-sm">{a.city}</span>
                          <span className="text-muted-foreground text-sm ml-2">
                            {new Date(a.available_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                          </span>
                        </div>
                        {a.description && <span className="text-xs text-muted-foreground">{a.description}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No upcoming availability posted.</p>
                )}
              </div>

              {/* Post-booking: Phone + Video */}
              {booked && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-muted rounded-xl p-5 space-y-4 border border-primary/20"
                >
                  <h3 className="font-semibold text-primary flex items-center gap-2">
                    🎉 Booking Confirmed
                  </h3>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Guide Phone Number</p>
                      <p className="font-semibold text-lg">{guidePhone}</p>
                    </div>
                  </div>
                  <Button className="w-full rounded-full" size="lg" onClick={handleVideoCall}>
                    <Video className="mr-2 h-4 w-4" /> Start Video Call
                  </Button>
                </motion.div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                {!booked ? (
                  <Button className="flex-1 rounded-full" size="lg" onClick={handleDummyBook}>
                    <Calendar className="mr-2 h-4 w-4" /> Book Now
                  </Button>
                ) : (
                  <Button className="flex-1 rounded-full" size="lg" variant="outline" onClick={handleVideoCall}>
                    <Video className="mr-2 h-4 w-4" /> Video Call
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  size="lg"
                  onClick={() => {
                    if (!user) { navigate("/auth"); return; }
                    navigate(`/chat/${guide.user_id}?name=${encodeURIComponent(guide.name)}`);
                  }}
                >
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
