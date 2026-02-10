import { useState } from "react";
import { motion } from "framer-motion";
import { Globe, User, Calendar, DollarSign, MessageCircle, BarChart3, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "availability", label: "Availability", icon: Calendar },
  { id: "bookings", label: "Bookings", icon: BarChart3 },
  { id: "messages", label: "Messages", icon: MessageCircle },
];

const GuideDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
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
          <Link to="/">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground" size="sm">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </Link>
        </div>
      </aside>

      {/* Mobile nav */}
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

      {/* Main content */}
      <main className="lg:ml-64 p-6 pb-24 lg:pb-6 pt-6">
        <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          {activeTab === "profile" && <ProfileTab />}
          {activeTab === "availability" && <AvailabilityTab />}
          {activeTab === "bookings" && <BookingsTab />}
          {activeTab === "messages" && <MessagesTab />}
        </motion.div>
      </main>
    </div>
  );
};

const ProfileTab = () => (
  <div className="max-w-2xl">
    <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center">
          <User className="h-8 w-8 text-muted-foreground" />
        </div>
        <Button variant="outline" size="sm">Upload Photo</Button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium block mb-1">Full Name</label><Input placeholder="Your name" defaultValue="Sofia Martinez" /></div>
        <div><label className="text-sm font-medium block mb-1">Location</label><Input placeholder="City, Country" defaultValue="Barcelona, Spain" /></div>
        <div><label className="text-sm font-medium block mb-1">Languages</label><Input placeholder="e.g. English, Spanish" defaultValue="Spanish, English, French" /></div>
        <div><label className="text-sm font-medium block mb-1">Experience (years)</label><Input type="number" defaultValue={8} /></div>
        <div><label className="text-sm font-medium block mb-1">Hourly Rate ($)</label><Input type="number" defaultValue={35} /></div>
        <div><label className="text-sm font-medium block mb-1">Specialties</label><Input placeholder="e.g. Food, History" defaultValue="Architecture, Food Tours, History" /></div>
      </div>
      <div><label className="text-sm font-medium block mb-1">Bio</label><Textarea rows={4} defaultValue="Born and raised in Barcelona, I'll show you the hidden gems of Gaudí's city." /></div>
      <Button>Save Profile</Button>
    </div>
  </div>
);

const AvailabilityTab = () => {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const [available, setAvailable] = useState<Record<string, boolean>>({
    Monday: true, Tuesday: true, Wednesday: true, Thursday: false, Friday: true, Saturday: true, Sunday: false,
  });

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Manage Availability</h2>
      <div className="space-y-3">
        {days.map((day) => (
          <div key={day} className="flex items-center justify-between p-4 bg-card rounded-lg border">
            <span className="font-medium">{day}</span>
            <button
              onClick={() => setAvailable((prev) => ({ ...prev, [day]: !prev[day] }))}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${available[day] ? "bg-secondary/20 text-secondary" : "bg-muted text-muted-foreground"}`}
            >
              {available[day] ? "Available" : "Unavailable"}
            </button>
          </div>
        ))}
      </div>
      <Button className="mt-6">Save Availability</Button>
    </div>
  );
};

const BookingsTab = () => {
  const bookings = [
    { tourist: "Emily Chen", date: "Feb 15, 2026", hours: 4, status: "confirmed", amount: 140 },
    { tourist: "Thomas Weber", date: "Feb 18, 2026", hours: 3, status: "pending", amount: 105 },
    { tourist: "Marie Dubois", date: "Feb 20, 2026", hours: 6, status: "completed", amount: 210 },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Bookings</h2>
      <div className="grid gap-4">
        {bookings.map((b, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-card rounded-lg border">
            <div>
              <p className="font-medium">{b.tourist}</p>
              <p className="text-sm text-muted-foreground">{b.date} · {b.hours} hours</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={b.status === "confirmed" ? "default" : b.status === "pending" ? "secondary" : "outline"}>
                {b.status}
              </Badge>
              <span className="font-bold text-primary">${b.amount}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 p-6 bg-card rounded-lg border">
        <h3 className="font-semibold mb-2 flex items-center gap-2"><DollarSign className="h-4 w-4" /> Earnings Overview</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div><p className="text-2xl font-bold text-primary">$455</p><p className="text-xs text-muted-foreground">This Month</p></div>
          <div><p className="text-2xl font-bold text-foreground">13</p><p className="text-xs text-muted-foreground">Total Bookings</p></div>
          <div><p className="text-2xl font-bold text-foreground">4.9</p><p className="text-xs text-muted-foreground">Avg Rating</p></div>
        </div>
      </div>
    </div>
  );
};

const MessagesTab = () => {
  const conversations = [
    { name: "Emily Chen", lastMsg: "Looking forward to the tour!", time: "2h ago", unread: true },
    { name: "Thomas Weber", lastMsg: "Can we start earlier at 9am?", time: "5h ago", unread: true },
    { name: "Marie Dubois", lastMsg: "Thank you for an amazing day!", time: "2 days ago", unread: false },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Messages</h2>
      <div className="space-y-2">
        {conversations.map((c, i) => (
          <div key={i} className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50 ${c.unread ? "bg-primary/5 border-primary/20" : "bg-card"}`}>
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
              <span className="text-sm font-medium">{c.name.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{c.name}</span>
                <span className="text-xs text-muted-foreground">{c.time}</span>
              </div>
              <p className="text-sm text-muted-foreground truncate">{c.lastMsg}</p>
            </div>
            {c.unread && <div className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GuideDashboard;
