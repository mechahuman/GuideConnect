import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Globe, User, Calendar, MessageCircle, BarChart3, LogOut, Plus, Trash2, Loader2, Upload, FileText, CheckCircle, XCircle, Clock, AlertTriangle, Phone } from "lucide-react";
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
import { CallLogsList } from "./CallLogs";
import { BookingsList } from "./Bookings";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "availability", label: "Availability", icon: Calendar },
  { id: "bookings", label: "Bookings", icon: BarChart3 },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "calls", label: "Call Logs", icon: Phone },
];

const GuideDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const { user, signOut, role } = useAuth();
  const navigate = useNavigate();
  const [aadhaarStatus, setAadhaarStatus] = useState<string>("not_submitted");

  useEffect(() => {
    if (!user) navigate("/auth");
  }, [user]);

  // Fetch aadhaar status for gating availability
  useEffect(() => {
    if (!user) return;
    supabase.from("guide_profiles").select("aadhaar_status").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) setAadhaarStatus((data as any).aadhaar_status || "not_submitted");
    });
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
          {activeTab === "profile" && <ProfileTab userId={user?.id} onAadhaarChange={setAadhaarStatus} />}
          {activeTab === "availability" && <AvailabilityTab userId={user?.id} aadhaarStatus={aadhaarStatus} />}
          {activeTab === "bookings" && <BookingsTab />}
          {activeTab === "messages" && <MessagesTab />}
          {activeTab === "calls" && <CallsTab />}
        </motion.div>
      </main>
    </div>
  );
};



const ProfileTab = ({ userId, onAadhaarChange }: { userId?: string; onAadhaarChange: (status: string) => void }) => {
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

  // Aadhaar state
  const [aadhaarStatus, setAadhaarStatus] = useState<string>("not_submitted");
  const [aadhaarUrl, setAadhaarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        setAadhaarStatus((data as any).aadhaar_status || "not_submitted");
        setAadhaarUrl((data as any).aadhaar_url || null);
        onAadhaarChange((data as any).aadhaar_status || "not_submitted");
      }
      setLoading(false);
    });
  }, [userId]);

  const handleSave = async () => {
    if (!userId || !name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);

    // Check for guide role first
    const { data: roleData } = await supabase.from('user_roles').select('role').eq('user_id', userId).eq('role', 'guide').maybeSingle();

    if (!roleData) {
      toast.error("You do not have the 'guide' role. Please contact support.");
      setSaving(false);
      return;
    }

    const payload = {
      user_id: userId,
      name: name.trim(),
      bio: bio.trim(),
      languages: languages.split(",").map((l) => l.trim()).filter(Boolean),
      experience,
      hourly_rate: hourlyRate,
      specialties: specialties.split(",").map((s) => s.trim()).filter(Boolean),
      locations_served: locations,
      updated_at: new Date().toISOString(),
    };

    console.log("Saving profile payload:", payload);

    // Use upsert to handle both insert and update
    const { error } = await supabase.from("guide_profiles").upsert(payload, { onConflict: 'user_id' });

    if (error) {
      console.error("Profile save error:", error);
      toast.error(`Failed to save profile: ${error.message}`);
    } else {
      toast.success("Profile saved!");
      setExisting(true);
    }
    setSaving(false);
  };

  const handleAadhaarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB");
      return;
    }

    setUploading(true);
    const filePath = `${userId}/aadhaar_${Date.now()}.pdf`;

    console.log("Uploading Aadhaar to path:", filePath);

    const { error: uploadError } = await supabase.storage
      .from("aadhaar-docs")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.error("Aadhaar upload error:", uploadError);
      if (uploadError.message.includes("Bucket not found")) {
        toast.error("System Error: Storage bucket missing. Migrations may not be applied.");
      } else {
        toast.error("Upload failed: " + uploadError.message);
      }
      setUploading(false);
      return;
    }

    // Update guide profile with aadhaar info
    const { error: updateError } = await supabase
      .from("guide_profiles")
      .update({ aadhaar_url: filePath, aadhaar_status: "pending" } as any)
      .eq("user_id", userId);

    if (updateError) {
      console.error("Profile update error after upload:", updateError);
      toast.error("Failed to update profile status: " + updateError.message);
    } else {
      setAadhaarStatus("pending");
      setAadhaarUrl(filePath);
      onAadhaarChange("pending");
      toast.success("Aadhaar uploaded! Waiting for admin verification.");
    }
    setUploading(false);
  };

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  const aadhaarStatusConfig: Record<string, { icon: any; label: string; color: string; bg: string }> = {
    not_submitted: { icon: Upload, label: "Not Submitted", color: "text-muted-foreground", bg: "bg-muted" },
    pending: { icon: Clock, label: "Pending Review", color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-950/20" },
    approved: { icon: CheckCircle, label: "Verified", color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/20" },
    denied: { icon: XCircle, label: "Denied — Please re-upload", color: "text-destructive", bg: "bg-destructive/5" },
  };

  const status = aadhaarStatusConfig[aadhaarStatus] || aadhaarStatusConfig.not_submitted;
  const StatusIcon = status.icon;

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
      <div className="space-y-6">
        {/* Aadhaar Verification Section */}
        <div className={`rounded-xl border p-5 space-y-3 ${status.bg}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Aadhaar Verification</h3>
            </div>
            <Badge variant="outline" className={`gap-1 ${status.color}`}>
              <StatusIcon className="h-3 w-3" />
              {status.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Upload your Aadhaar card as a PDF to get verified. Your account must be verified before you can post availability.
          </p>
          {(aadhaarStatus === "not_submitted" || aadhaarStatus === "denied") && existing && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleAadhaarUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="gap-2"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Uploading..." : aadhaarStatus === "denied" ? "Re-upload Aadhaar PDF" : "Upload Aadhaar PDF"}
              </Button>
            </div>
          )}
          {aadhaarStatus === "pending" && (
            <p className="text-sm text-yellow-600 flex items-center gap-1">
              <Clock className="h-4 w-4" /> Your Aadhaar is being reviewed by the admin team.
            </p>
          )}
          {aadhaarStatus === "approved" && (
            <p className="text-sm text-green-600 flex items-center gap-1">
              <CheckCircle className="h-4 w-4" /> Your identity has been verified. You can now post availability.
            </p>
          )}
          {!existing && (
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" /> Save your profile first to enable Aadhaar upload.
            </p>
          )}
        </div>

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

const AvailabilityTab = ({ userId, aadhaarStatus }: { userId?: string; aadhaarStatus: string }) => {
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

  if (aadhaarStatus !== "approved") {
    return (
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold mb-6">Manage Availability</h2>
        <div className="bg-muted rounded-xl border p-8 text-center space-y-3">
          <AlertTriangle className="h-10 w-10 text-yellow-500 mx-auto" />
          <h3 className="font-semibold text-lg">Aadhaar Verification Required</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {aadhaarStatus === "not_submitted" && "You must upload your Aadhaar card and get it approved by an admin before you can post availability."}
            {aadhaarStatus === "pending" && "Your Aadhaar is currently under review. You'll be able to post availability once it's approved."}
            {aadhaarStatus === "denied" && "Your Aadhaar was denied. Please re-upload a valid document from your Profile tab."}
          </p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Go to Profile Tab
          </Button>
        </div>
      </div>
    );
  }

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

const BookingsTab = () => {
  const { user, role } = useAuth();

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Bookings</h2>
      <BookingsList role={role} userId={user?.id} />
    </div>
  );
};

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

const CallsTab = () => {
  const { user, role } = useAuth();
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Call Logs</h2>
      <CallLogsList role={role} userId={user?.id} />
    </div>
  );
};

export default GuideDashboard;
