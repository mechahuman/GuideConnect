import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Users, MapPin, Shield, Trash2, Loader2, Globe, LogOut,
  UserCheck, UserX, MessageCircle, BarChart3, Search,
  FileText, CheckCircle, XCircle, Clock, ExternalLink, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Card, CardContent, CardHeader, CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const tabs = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "aadhaar", label: "Aadhaar Verify", icon: FileText },
  { id: "guides", label: "Guides", icon: UserCheck },
  { id: "tourists", label: "Tourists", icon: Users },
  { id: "cities", label: "Cities & Data", icon: MapPin },
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const { user, signOut, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/auth");
    if (role && role !== "admin") navigate("/");
  }, [user, role, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (role !== "admin") return null;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed left-0 top-0 bottom-0 w-60 bg-card border-r hidden lg:flex flex-col z-40">
        <div className="p-5 border-b">
          <Link to="/" className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-bold text-base">Admin Panel</span>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === tab.id
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t">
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
            className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs transition-colors ${activeTab === tab.id ? "text-primary" : "text-muted-foreground"
              }`}
          >
            <tab.icon className="h-5 w-5" />
            {tab.label}
          </button>
        ))}
      </div>

      <main className="lg:ml-60 p-6 pb-24 lg:pb-6">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {activeTab === "overview" && <OverviewTab />}
          {activeTab === "aadhaar" && <AadhaarTab />}
          {activeTab === "guides" && <GuidesTab />}
          {activeTab === "tourists" && <TouristsTab />}
          {activeTab === "cities" && <CitiesTab />}
        </motion.div>
      </main>
    </div>
  );
};

/* ---------- Overview ---------- */
const OverviewTab = () => {
  const [stats, setStats] = useState({ guides: 0, tourists: 0, cities: 0, messages: 0, pendingAadhaar: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [guides, tourists, cities, messages] = await Promise.all([
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "guide"),
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "tourist"),
        supabase.from("guide_availability").select("city"),
        supabase.from("messages").select("id", { count: "exact", head: true }),
      ]);
      // Fetch pending aadhaar count separately to avoid deep type instantiation
      const { data: allGuideProfiles } = await supabase.from("guide_profiles").select("aadhaar_status");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pendingCount = (allGuideProfiles || []).filter((p: any) => p.aadhaar_status === "pending").length;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uniqueCities = new Set((cities.data || []).map((r: any) => r.city));
      setStats({
        guides: guides.count || 0,
        tourists: tourists.count || 0,
        cities: uniqueCities.size,
        messages: messages.count || 0,
        pendingAadhaar: pendingCount,
      });
      setLoading(false);
    };
    load();
  }, []);

  const cards = [
    { label: "Total Guides", value: stats.guides, icon: UserCheck, color: "text-secondary" },
    { label: "Total Tourists", value: stats.tourists, icon: Users, color: "text-primary" },
    { label: "Pending Aadhaar", value: stats.pendingAadhaar, icon: FileText, color: "text-yellow-500" },
    { label: "Cities Active", value: stats.cities, icon: MapPin, color: "text-accent" },
    { label: "Messages Sent", value: stats.messages, icon: MessageCircle, color: "text-muted-foreground" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {cards.map((c) => (
            <Card key={c.label} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">{c.label}</CardTitle>
                <c.icon className={`h-4 w-4 ${c.color}`} />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{c.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Recent Bookings */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">Recent Bookings</h3>
        <RecentBookingsList />
      </div>
    </div>
  );
};

function RecentBookingsList() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("bookings")
      .select("*, tourist:profiles(full_name), guide:guide_profiles(name)")
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => {
        setBookings(data || []);
        setLoading(false);
      });
  }, []);

  if (loading) return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />;
  if (bookings.length === 0) return <p className="text-muted-foreground text-sm">No recent bookings.</p>;

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tourist</TableHead>
            <TableHead>Guide</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((b) => (
            <TableRow key={b.id}>
              <TableCell>{b.tourist?.full_name || "Unknown"}</TableCell>
              <TableCell>{b.guide?.name || "Unknown"}</TableCell>
              <TableCell>{new Date(b.booking_date).toLocaleDateString()}</TableCell>
              <TableCell>
                <Badge variant={b.status === "confirmed" ? "default" : "secondary"} className="text-xs">
                  {b.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/* ---------- Aadhaar Verification Tab ---------- */
const AadhaarTab = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    const { data: allProfiles } = await supabase
      .from("guide_profiles")
      .select("user_id, name, aadhaar_url, aadhaar_status, created_at")
      .order("created_at", { ascending: false });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filtered = (allProfiles || []).filter((p: any) =>
      filter === "pending" ? p.aadhaar_status === "pending" : p.aadhaar_status !== "not_submitted"
    );
    setRequests(filtered);
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleDecision = async (userId: string, decision: "approved" | "denied") => {
    setProcessing(userId);
    console.log(`Attempting to ${decision} user ${userId}`);

    const { error } = await supabase
      .from("guide_profiles")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .update({ aadhaar_status: decision, verified: decision === "approved" } as any)
      .eq("user_id", userId);

    if (error) {
      console.error("Verification failed:", error);
      toast.error("Failed: " + error.message);
    } else {
      toast.success(decision === "approved" ? "Guide approved!" : "Guide denied.");
      fetchRequests();
    }
    setProcessing(null);
  };

  const viewAadhaar = async (path: string) => {
    const { data } = await supabase.storage.from("aadhaar-docs").createSignedUrl(path, 300);
    if (data?.signedUrl) {
      window.open(data.signedUrl, "_blank");
    } else {
      toast.error("Could not generate download link");
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge variant="outline" className="text-yellow-600 gap-1"><Clock className="h-3 w-3" /> Pending</Badge>;
      case "approved": return <Badge variant="outline" className="text-green-600 gap-1"><CheckCircle className="h-3 w-3" /> Approved</Badge>;
      case "denied": return <Badge variant="outline" className="text-destructive gap-1"><XCircle className="h-3 w-3" /> Denied</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Aadhaar Verification</h2>
        <div className="flex gap-2">
          <Button
            variant={filter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("pending")}
          >
            Pending
          </Button>
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("all")}
          >
            All
          </Button>
        </div>
      </div>

      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      ) : requests.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {filter === "pending" ? "No pending requests" : "No Aadhaar submissions"}
          </h3>
          <p className="text-muted-foreground text-sm">
            {filter === "pending" ? "All Aadhaar verifications are up to date." : "No guides have submitted their Aadhaar yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.user_id} className="bg-card border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold truncate">{r.name}</h4>
                  {statusBadge(r.aadhaar_status)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Submitted {new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {r.aadhaar_url && (
                  <Button variant="outline" size="sm" onClick={() => viewAadhaar(r.aadhaar_url)} className="gap-1">
                    <Eye className="h-4 w-4" /> View PDF
                  </Button>
                )}
                {r.aadhaar_status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleDecision(r.user_id, "approved")}
                      disabled={processing === r.user_id}
                      className="gap-1"
                    >
                      {processing === r.user_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDecision(r.user_id, "denied")}
                      disabled={processing === r.user_id}
                      className="gap-1"
                    >
                      <XCircle className="h-4 w-4" /> Deny
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------- Guides Tab ---------- */
const GuidesTab = () => {
  const [guides, setGuides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchGuides = useCallback(async () => {
    setLoading(true);
    const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "guide");
    if (!roles || roles.length === 0) { setGuides([]); setLoading(false); return; }
    const ids = roles.map((r) => r.user_id);
    const { data: profiles } = await supabase.from("guide_profiles").select("*").in("user_id", ids);
    const { data: userProfiles } = await supabase.from("profiles").select("user_id, full_name").in("user_id", ids);
    const nameMap = new Map<string, string>((userProfiles || []).map((p) => [p.user_id, p.full_name]));
    setGuides(
      (profiles || []).map((g) => ({ ...g, account_name: nameMap.get(g.user_id) || g.name }))
    );
    setLoading(false);
  }, []);

  useEffect(() => { fetchGuides(); }, [fetchGuides]);

  const removeUser = async (userId: string) => {
    await supabase.from("guide_profiles").delete().eq("user_id", userId);
    await supabase.from("guide_availability").delete().eq("user_id", userId);
    await supabase.from("user_roles").delete().eq("user_id", userId);
    toast.success("Guide removed");
    fetchGuides();
  };

  const filtered = guides.filter((g) =>
    g.name?.toLowerCase().includes(search.toLowerCase()) ||
    g.locations_served?.some((l: string) => l.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Guides ({guides.length})</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search guides..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Cities</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((g) => (
                <TableRow key={g.user_id}>
                  <TableCell className="font-medium">{g.name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {g.locations_served?.slice(0, 2).map((c: string) => (
                        <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                      ))}
                      {g.locations_served?.length > 2 && (
                        <Badge variant="outline" className="text-xs">+{g.locations_served.length - 2}</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>₹{g.hourly_rate}/hr</TableCell>
                  <TableCell>{g.experience}y</TableCell>
                  <TableCell>
                    <Badge variant={g.verified ? "default" : "secondary"} className="text-xs">
                      {g.verified ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DeleteDialog label={g.name} onConfirm={() => removeUser(g.user_id)} />
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No guides found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

/* ---------- Tourists Tab ---------- */
const TouristsTab = () => {
  const [tourists, setTourists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchTourists = useCallback(async () => {
    setLoading(true);
    const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "tourist");
    if (!roles || roles.length === 0) { setTourists([]); setLoading(false); return; }
    const ids = roles.map((r) => r.user_id);
    const { data: profiles } = await supabase.from("profiles").select("*").in("user_id", ids);
    setTourists(profiles || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTourists(); }, [fetchTourists]);

  const removeUser = async (userId: string) => {
    await supabase.from("profiles").delete().eq("user_id", userId);
    await supabase.from("user_roles").delete().eq("user_id", userId);
    toast.success("Tourist removed");
    fetchTourists();
  };

  const filtered = tourists.filter((t) =>
    t.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Tourists ({tourists.length})</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search tourists..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.user_id}>
                  <TableCell className="font-medium">{t.full_name || "—"}</TableCell>
                  <TableCell>{t.phone || "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(t.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </TableCell>
                  <TableCell>
                    <DeleteDialog label={t.full_name || "this tourist"} onConfirm={() => removeUser(t.user_id)} />
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No tourists found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

/* ---------- Cities Tab ---------- */
const CitiesTab = () => {
  const [cityData, setCityData] = useState<{ city: string; guides: number; slots: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: avail } = await supabase.from("guide_availability").select("city, user_id");
      const { data: guideProfiles } = await supabase.from("guide_profiles").select("locations_served");

      const cityMap = new Map<string, { guides: Set<string>; slots: number }>();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (guideProfiles || []).forEach((g: any) => {
        (g.locations_served || []).forEach((city: string) => {
          if (!cityMap.has(city)) cityMap.set(city, { guides: new Set(), slots: 0 });
        });
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (avail || []).forEach((a: any) => {
        if (!cityMap.has(a.city)) cityMap.set(a.city, { guides: new Set(), slots: 0 });
        const entry = cityMap.get(a.city)!;
        entry.guides.add(a.user_id);
        entry.slots++;
      });

      const result = Array.from(cityMap.entries())
        .map(([city, data]) => ({ city, guides: data.guides.size, slots: data.slots }))
        .sort((a, b) => b.guides - a.guides || a.city.localeCompare(b.city));

      setCityData(result);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Cities & Coverage</h2>
      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>City</TableHead>
                <TableHead>Active Guides</TableHead>
                <TableHead>Availability Slots</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cityData.map((c) => (
                <TableRow key={c.city}>
                  <TableCell className="font-medium">{c.city}</TableCell>
                  <TableCell>{c.guides}</TableCell>
                  <TableCell>{c.slots}</TableCell>
                </TableRow>
              ))}
              {cityData.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No city data yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

/* ---------- Delete Dialog ---------- */
const DeleteDialog = ({ label, onConfirm }: { label: string; onConfirm: () => void }) => (
  <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button variant="ghost" size="sm">
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Remove {label}?</AlertDialogTitle>
        <AlertDialogDescription>
          This will remove their role and profile data. This action cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
          Remove
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default AdminDashboard;
