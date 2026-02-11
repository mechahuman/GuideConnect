import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Globe, User, Calendar, MessageCircle, BarChart3, LogOut, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { indianCities } from "@/data/mockData";
import { toast } from "sonner";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "availability", label: "Availability", icon: Calendar },
  { id: "bookings", label: "Bookings", icon: BarChart3 },
  { id: "messages", label: "Messages", icon: MessageCircle },
];

const GuideDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const { user, signOut, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/auth");
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r hidden lg:flex flex-col z-40">
        <div className="p-6 border-b">
          <Link to="/" className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">GuideConnect</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === tab.id ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </aside>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t z-40 flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs transition-colors ${activeTab === tab.id ? "text-primary" : "text-muted-foreground"}`}
          >
            <tab.icon className="h-5 w-5" />
            {tab.label}
          </button>
        ))}
      </div>

      <main className="lg:ml-64 p-6 pb-24 lg:pb-6 pt-6">
        <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          {activeTab === "profile" && <ProfileTab userId={user?.id} />}
          {activeTab === "availability" && <AvailabilityTab userId={user?.id} />}
          {activeTab === "bookings" && <BookingsTab />}
          {activeTab === "messages" && <MessagesTab />}
        </motion.div>
      </main>
    </div>
  );
};

const ProfileTab = ({ userId }: { userId?: string }) => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [languages, setLanguages] = useState("");
  const [experience, setExperience] = useState(0);
  const [hourlyRate, setHourlyRate] = useState(500);
  const [specialties, setSpecialties] = useState("");
  const [locations, setLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existing, setExisting] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    supabase.from("guide_profiles").select("*").eq("user_id", userId).maybeSingle().then(({ data }) => {
      if (data) {
        setExisting(true);
        setName(data.name || "");
        setBio(data.bio || "");
        setLanguages((data.languages as string[])?.join(", ") || "");
        setExperience(data.experience || 0);
        setHourlyRate(data.hourly_rate || 500);
        setSpecialties((data.specialties as string[])?.join(", ") || "");
        setLocations((data.locations_served as string[]) || []);
      }
      setLoading(false);
    });
  }, [userId]);

  const handleSave = async () => {
    if (!userId || !name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    const payload = {
      user_id: userId,
      name: name.trim(),
      bio: bio.trim(),
      languages: languages.split(",").map((l) => l.trim()).filter(Boolean),
      experience,
      hourly_rate: hourlyRate,
      specialties: specialties.split(",").map((s) => s.trim()).filter(Boolean),
      locations_served: locations,
    };

    const { error } = existing
      ? await supabase.from("guide_profiles").update(payload).eq("user_id", userId)
      : await supabase.from("guide_profiles").insert(payload);

    if (error) toast.error(error.message);
    else { toast.success("Profile saved!"); setExisting(true); }
    setSaving(false);
  };

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="text-sm font-medium block mb-1">Full Name *</label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></div>
          <div><label className="text-sm font-medium block mb-1">Languages (comma-separated)</label><Input value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="Hindi, English, Marwari" /></div>
          <div><label className="text-sm font-medium block mb-1">Experience (years)</label><Input type="number" value={experience} onChange={(e) => setExperience(Number(e.target.value))} /></div>
          <div><label className="text-sm font-medium block mb-1">Hourly Rate (₹)</label><Input type="number" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} /></div>
          <div className="sm:col-span-2"><label className="text-sm font-medium block mb-1">Specialties (comma-separated)</label><Input value={specialties} onChange={(e) => setSpecialties(e.target.value)} placeholder="Heritage, Food, Photography" /></div>
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Cities You Serve</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {locations.map((c) => (
              <Badge key={c} variant="secondary" className="gap-1">
                {c} <button onClick={() => setLocations(locations.filter((l) => l !== c))} className="ml-1 text-xs">×</button>
              </Badge>
            ))}
          </div>
          <Select onValueChange={(v) => { if (!locations.includes(v)) setLocations([...locations, v]); }}>
            <SelectTrigger><SelectValue placeholder="Add a city" /></SelectTrigger>
            <SelectContent>
              {indianCities.filter((c) => !locations.includes(c)).map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div><label className="text-sm font-medium block mb-1">Bio</label><Textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell tourists about yourself..." /></div>
        <Button onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Profile
        </Button>
      </div>
    </div>
  );
};

const AvailabilityTab = ({ userId }: { userId?: string }) => {
  const [slots, setSlots] = useState<{ id: string; city: string; available_date: string; description: string }[]>([]);
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const fetchSlots = async () => {
    if (!userId) return;
    const { data } = await supabase
      .from("guide_availability")
      .select("id, city, available_date, description")
      .eq("user_id", userId)
      .order("available_date", { ascending: true });
    setSlots((data as any[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchSlots(); }, [userId]);

  const addSlot = async () => {
    if (!city || !date || !userId) { toast.error("Select city and date"); return; }
    setAdding(true);
    const { error } = await supabase.from("guide_availability").insert({
      user_id: userId, city, available_date: date, description: desc,
    });
    if (error) toast.error(error.message);
    else { toast.success("Availability added!"); setCity(""); setDate(""); setDesc(""); fetchSlots(); }
    setAdding(false);
  };

  const removeSlot = async (id: string) => {
    await supabase.from("guide_availability").delete().eq("id", id);
    toast.success("Removed");
    fetchSlots();
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Manage Availability</h2>
      <p className="text-sm text-muted-foreground mb-4">Add the cities and dates when you're available to guide tourists.</p>

      <div className="bg-card border rounded-lg p-4 mb-6 space-y-3">
        <div className="grid sm:grid-cols-3 gap-3">
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
            <SelectContent>
              {indianCities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
          <Input placeholder="Note (optional)" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>
        <Button onClick={addSlot} disabled={adding} size="sm">
          <Plus className="h-4 w-4 mr-1" /> Add Availability
        </Button>
      </div>

      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-2">
          {slots.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-3 bg-card border rounded-lg">
              <div>
                <span className="font-medium text-sm">{s.city}</span>
                <span className="text-muted-foreground text-sm ml-2">
                  {new Date(s.available_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                </span>
                {s.description && <span className="text-xs text-muted-foreground ml-2">— {s.description}</span>}
              </div>
              <Button variant="ghost" size="sm" onClick={() => removeSlot(s.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          {slots.length === 0 && <p className="text-sm text-muted-foreground">No availability slots added yet.</p>}
        </div>
      )}
    </div>
  );
};

const BookingsTab = () => (
  <div>
    <h2 className="text-2xl font-bold mb-6">Bookings</h2>
    <p className="text-muted-foreground">No bookings yet. Once tourists book you, they'll appear here.</p>
  </div>
);

const MessagesTab = () => {
  const navigate = useNavigate();
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Messages</h2>
      <p className="text-muted-foreground mb-4">View and reply to tourist messages in the chat page.</p>
      <Button onClick={() => navigate("/chat")}>
        <MessageCircle className="mr-2 h-4 w-4" /> Open Chat
      </Button>
    </div>
  );
};

export default GuideDashboard;
