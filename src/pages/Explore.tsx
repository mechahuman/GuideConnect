import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, MapPin, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import GuideCard from "@/components/GuideCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { mockGuides } from "@/data/mockData";

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);

  const allLanguages = useMemo(() => {
    const langs = new Set<string>();
    mockGuides.forEach((g) => g.languages.forEach((l) => langs.add(l)));
    return Array.from(langs).sort();
  }, []);

  const filtered = useMemo(() => {
    let results = mockGuides.filter((g) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || g.name.toLowerCase().includes(q) || g.location.toLowerCase().includes(q) || g.bio.toLowerCase().includes(q);
      const matchesLang = language === "all" || g.languages.includes(language);
      return matchesSearch && matchesLang;
    });
    if (sortBy === "rating") results.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "price-low") results.sort((a, b) => a.hourlyRate - b.hourlyRate);
    else if (sortBy === "price-high") results.sort((a, b) => b.hourlyRate - a.hourlyRate);
    else if (sortBy === "reviews") results.sort((a, b) => b.reviewCount - a.reviewCount);
    return results;
  }, [searchQuery, language, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Find Your Guide</h1>
            <p className="text-muted-foreground">Discover trusted local experts around the world.</p>
          </div>

          {/* Search Bar */}
          <div className="flex gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, city, or keyword..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              className="shrink-0"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="flex flex-wrap gap-4 mb-6 p-4 bg-card rounded-lg border animate-fade-in">
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Language</label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger><SelectValue placeholder="All Languages" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Languages</SelectItem>
                    {allLanguages.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating"><Star className="inline h-3 w-3 mr-1" />Highest Rated</SelectItem>
                    <SelectItem value="reviews">Most Reviews</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Results */}
          <p className="text-sm text-muted-foreground mb-4">{filtered.length} guides found</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No guides found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Explore;
