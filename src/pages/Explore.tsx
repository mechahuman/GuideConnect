import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, MapPin, Star, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { indianCities } from "@/data/mockData";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Languages, BadgeCheck } from "lucide-react";

interface GuideResult {
  user_id: string;
  name: string;
  avatar_url: string | null;
  bio: string;
  languages: string[];
  hourly_rate: number;
  experience: number;
  specialties: string[];
  verified: boolean;
  locations_served: string[];
  city?: string;
  available_date?: string;
}

const Explore = () => {
  const [city, setCity] = useState("all");
  const [date, setDate] = useState("");
  const [sortBy, setSortBy] = useState("rate-low");
  const [showFilters, setShowFilters] = useState(false);
  const [guides, setGuides] = useState<GuideResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);

    let query = supabase.from("guide_profiles").select("*");

    if (city !== "all") {
      // If a city is selected, check availability
      if (date) {
        // Get guides available for this city AND date
        const { data: availability } = await supabase
          .from("guide_availability")
          .select("user_id, city, available_date")
          .eq("city", city)
          .eq("available_date", date);

        const availableUserIds = availability?.map((a: any) => a.user_id) || [];
        if (availableUserIds.length === 0) {
          setGuides([]);
          setLoading(false);
          return;
        }
        query = query.in("user_id", availableUserIds);
      } else {
        // Just filter by locations_served
        query = query.contains("locations_served", [city]);
      }
    }

    const { data, error } = await query;
    if (error) {
      console.error(error);
      setGuides([]);
    } else {
      let results = (data || []) as GuideResult[];
      if (sortBy === "rate-low") results.sort((a, b) => a.hourly_rate - b.hourly_rate);
      else if (sortBy === "rate-high") results.sort((a, b) => b.hourly_rate - a.hourly_rate);
      else if (sortBy === "experience") results.sort((a, b) => b.experience - a.experience);
      setGuides(results);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Find Your Guide in India</h1>
            <p className="text-muted-foreground">Search by city and date to find real, verified local guides.</p>
          </div>

          {/* Search */}
          <div className="bg-card rounded-xl border p-6 mb-8">
            <div className="grid sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">City</label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger><SelectValue placeholder="Select a city" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {indianCities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Date</label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
              </div>
              <div className="flex items-end">
                <Button className="w-full" onClick={handleSearch} disabled={loading}>
                  <Search className="h-4 w-4 mr-2" /> {loading ? "Searching..." : "Search Guides"}
                </Button>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rate-low">Price: Low to High</SelectItem>
                    <SelectItem value="rate-high">Price: High to Low</SelectItem>
                    <SelectItem value="experience">Most Experienced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Results */}
          {searched && (
            <>
              <p className="text-sm text-muted-foreground mb-4">{guides.length} guide{guides.length !== 1 ? "s" : ""} found</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {guides.map((guide) => (
                  <Link to={`/guide/${guide.user_id}`} key={guide.user_id} className="block">
                    <div className="bg-card rounded-lg border overflow-hidden card-hover">
                      <div className="relative">
                        <img
                          src={guide.avatar_url || "/placeholder.svg"}
                          alt={guide.name}
                          className="w-full h-48 object-cover"
                        />
                        {guide.verified && (
                          <div className="absolute top-3 right-3">
                            <Badge className="bg-secondary text-secondary-foreground gap-1">
                              <BadgeCheck className="h-3 w-3" /> Verified
                            </Badge>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-foreground">{guide.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                          <MapPin className="h-3 w-3" /> {guide.locations_served?.join(", ") || "India"}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{guide.bio}</p>
                        <div className="flex items-center gap-1 mb-3 flex-wrap">
                          <Languages className="h-3 w-3 text-muted-foreground" />
                          {guide.languages?.map((lang) => (
                            <span key={lang} className="text-xs text-muted-foreground">{lang}</span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t">
                          <div className="flex gap-1 flex-wrap">
                            {guide.specialties?.slice(0, 2).map((s) => (
                              <Badge key={s} variant="secondary" className="text-xs font-normal">{s}</Badge>
                            ))}
                          </div>
                          <p className="font-bold text-primary text-lg">₹{guide.hourly_rate}<span className="text-xs font-normal text-muted-foreground">/hr</span></p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {guides.length === 0 && (
                <div className="text-center py-16">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No guides found</h3>
                  <p className="text-muted-foreground text-sm">
                    {city !== "all" && date
                      ? `No guides are available in ${city} on this date. Try a different date or city.`
                      : "No guides have registered yet. Be the first to become a guide!"}
                  </p>
                  <Link to="/auth?role=guide&signup=true">
                    <Button variant="outline" className="mt-4">Become a Guide</Button>
                  </Link>
                </div>
              )}
            </>
          )}

          {!searched && (
            <div className="text-center py-16">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Search for guides</h3>
              <p className="text-muted-foreground text-sm">Select a city and date to find available local guides.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Explore;
