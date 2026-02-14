import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, User, Phone, X, Check, Clock, MapPin, MessageCircle, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import JitsiVideoCall from "@/components/JitsiVideoCall";
import DebugErrorBoundary from "@/components/DebugErrorBoundary";

interface Booking {
    id: string;
    booking_date: string;
    status: "pending" | "confirmed" | "cancelled" | "completed";
    tourist?: { full_name: string; phone: string | null };
    guide?: { name: string; avatar_url?: string; phone: string | null };
    guide_id: string;
    tourist_id: string;
    created_at: string;
    city?: string;
    meeting_time?: string | null;
}

const statusBadge = (status: string) => {
    switch (status) {
        case "confirmed": return <Badge className="bg-green-500 hover:bg-green-600 gap-1"><Check className="h-3 w-3" /> Confirmed</Badge>;
        case "pending": return <Badge variant="outline" className="text-yellow-600 border-yellow-600 gap-1"><Clock className="h-3 w-3" /> Pending</Badge>;
        case "cancelled": return <Badge variant="destructive" className="gap-1"><X className="h-3 w-3" /> Cancelled</Badge>;
        default: return <Badge variant="secondary">{status}</Badge>;
    }
};

const BookingCard = ({
    booking,
    role,
    onCancel,
    onSchedule,
    onChat,
    onVideoCall
}: {
    booking: Booking;
    role: "guide" | "tourist" | "admin" | null;
    onCancel: (id: string, date: string) => void;
    onSchedule: (booking: Booking) => void;
    onChat: (id: string, name: string) => void;
    onVideoCall: (id: string) => void;
}) => {
    return (
        <div className="bg-card border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    {role === "tourist" && (
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                            {booking.guide?.avatar_url ? (
                                <img src={booking.guide.avatar_url} alt="Guide" className="h-full w-full object-cover" />
                            ) : (
                                <User className="h-6 w-6 text-muted-foreground" />
                            )}
                        </div>
                    )}
                    {role === "guide" && (
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                            <User className="h-6 w-6 text-muted-foreground" />
                        </div>
                    )}

                    <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2 leading-none">
                            {role === "tourist" ? booking.guide?.name || "Unknown Guide" : booking.tourist?.full_name || "Unknown Tourist"}
                        </h3>
                        <p className="text-muted-foreground text-xs mt-1">
                            {role === "tourist" ? "Your Guide" : "Tourist"}
                        </p>
                    </div>
                </div>
                {statusBadge(booking.status)}
            </div>

            <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                        {new Date(booking.booking_date).toLocaleDateString("en-IN", { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                        {booking.city || "General Booking"}
                    </span>
                </div>
            </div>

            {booking.status === "confirmed" && (
                <div className="bg-muted/50 p-3 rounded-lg mb-4 text-sm space-y-2">
                    <p className="text-muted-foreground mb-1 text-xs uppercase tracking-wider font-semibold">Contact Info</p>
                    <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-primary" />
                        <span className="font-medium">
                            {role === "tourist" ? booking.guide?.phone || "Not available" : booking.tourist?.phone || "Not available"}
                        </span>
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-2 pt-2 border-t mt-2">
                {booking.status === 'confirmed' && (
                    <>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                                const partnerId = role === 'tourist' ? booking.guide_id : booking.tourist_id;
                                const partnerName = role === 'tourist' ? booking.guide?.name || '' : booking.tourist?.full_name || '';
                                onChat(partnerId, partnerName);
                            }}>
                                <MessageCircle className="h-3 w-3 mr-1" /> Chat
                            </Button>

                            {!booking.meeting_time ? (
                                <Button size="sm" className="flex-1" onClick={() => onSchedule(booking)}>
                                    <Calendar className="h-3 w-3 mr-1" /> Schedule Meeting
                                </Button>
                            ) : (
                                <Button size="sm" variant="default" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => onVideoCall(booking.id)}>
                                    <Video className="h-3 w-3 mr-1" /> Join Meeting
                                </Button>
                            )}
                        </div>
                        {booking.meeting_time && (
                            <div className="text-xs text-center bg-muted py-1 rounded flex items-center justify-center gap-1.5 border">
                                <Clock className="h-3 w-3 text-primary" />
                                <span className="font-medium">Meeting Scheduled: {booking.meeting_time}</span>
                            </div>
                        )}
                    </>
                )}
            </div>

            <div className="flex justify-end pt-2">
                {booking.status !== "cancelled" && booking.status !== "completed" && (
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onCancel(booking.id, booking.booking_date)}
                        className="w-full mt-2"
                    >
                        Cancel Booking
                    </Button>
                )}
            </div>
        </div>
    );
};

export const BookingsList = ({ role, userId }: { role: "guide" | "tourist" | "admin" | null, userId: string | undefined }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Scheduling State
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
    const [meetingTimeInput, setMeetingTimeInput] = useState("");
    const [isScheduling, setIsScheduling] = useState(false);
    const [showVideoCall, setShowVideoCall] = useState<string | null>(null);

    const fetchBookings = async () => {
        if (!userId) return;
        setLoading(true);

        try {
            let query = supabase.from("bookings").select(
                `*, 
                 tourist:profiles!bookings_tourist_id_profile_fkey(full_name, phone), 
                 guide:guide_profiles!bookings_guide_id_profile_fkey(name, avatar_url)`
            );

            if (role === "tourist") {
                query = query.eq("tourist_id", userId);
            } else if (role === "guide") {
                query = query.eq("guide_id", userId);
            }

            const { data, error } = await query.order("booking_date", { ascending: true });

            if (error) throw error;

            const isJoinSuccessful = data.every(b => role === 'tourist' ? b.guide : b.tourist);

            if (!isJoinSuccessful) {
                await enrichBookings(data, role);
            } else {
                setBookings(data as any);
            }

        } catch (err) {
            const { data: simpleData, error: simpleError } = await supabase
                .from("bookings")
                .select("*")
                .order("booking_date", { ascending: true });

            if (simpleData) {
                await enrichBookings(simpleData, role);
            } if (simpleError) {
                console.error(simpleError);
                toast.error("Failed to fetch bookings");
            }
        } finally {
            setLoading(false);
        }
    };

    const enrichBookings = async (rawBookings: any[], role: string | null) => {
        if (!rawBookings.length) {
            setBookings([]);
            return;
        }

        const enriched = [...rawBookings];

        if (role === 'tourist') {
            const guideIds = [...new Set(rawBookings.map(b => b.guide_id))];
            const { data: guides } = await supabase
                .from("guide_profiles")
                .select("user_id, name, avatar_url")
                .in("user_id", guideIds);

            const { data: guidePhones } = await supabase
                .from("profiles")
                .select("user_id, phone")
                .in("user_id", guideIds);

            const guideMap = new Map(guides?.map(g => [g.user_id, g]));
            const phoneMap = new Map(guidePhones?.map(p => [p.user_id, p.phone]));

            for (const b of enriched) {
                if (!b.guide) b.guide = guideMap.get(b.guide_id) || { name: 'Unknown Guide' };
                if (b.guide && !b.guide.phone) b.guide.phone = phoneMap.get(b.guide_id);
            }
        } else if (role === 'guide') {
            const touristIds = [...new Set(rawBookings.map(b => b.tourist_id))];
            const { data: tourists } = await supabase
                .from("profiles")
                .select("user_id, full_name, phone")
                .in("user_id", touristIds);

            const touristMap = new Map(tourists?.map(t => [t.user_id, t]));

            for (const b of enriched) {
                if (!b.tourist) b.tourist = touristMap.get(b.tourist_id) || { full_name: 'Unknown Tourist', phone: null };
            }
        }
        setBookings(enriched);
    };

    const handleScheduleConfirm = async () => {
        if (!selectedBookingId || !meetingTimeInput) return;
        setIsScheduling(true);

        const { error } = await supabase
            .from("bookings")
            .update({ meeting_time: meetingTimeInput } as any)
            .eq("id", selectedBookingId);

        if (error) {
            toast.error("Failed to schedule meeting");
        } else {
            toast.success("Meeting scheduled successfully!");
            setBookings(prev => prev.map(b =>
                b.id === selectedBookingId ? { ...b, meeting_time: meetingTimeInput } : b
            ));
            setIsScheduleOpen(false);
        }
        setIsScheduling(false);
    };

    useEffect(() => {
        fetchBookings();
    }, [userId, role]);

    const handleCancel = async (bookingId: string, dateStr: string) => {
        const bookingDate = new Date(dateStr);
        const today = new Date();
        const diffDays = Math.ceil((bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 2) {
            toast.error("Cannot cancel less than 2 days before the trip.");
            return;
        }

        const { error } = await supabase
            .from("bookings")
            .update({ status: "cancelled" })
            .eq("id", bookingId);

        if (error) toast.error("Failed to cancel");
        else {
            toast.success("Booking cancelled");
            fetchBookings();
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <p className="text-muted-foreground animate-pulse">Loading bookings...</p>
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <div className="text-center py-16 border rounded-xl bg-card">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold">No bookings found</h3>
                <p className="text-muted-foreground">You haven't made any bookings yet.</p>
            </div>
        );
    }

    const activeBookings = bookings.filter(b => b.status !== "cancelled");
    const cancelledBookings = bookings.filter(b => b.status === "cancelled");

    return (
        <div className="space-y-6">
            {showVideoCall && (
                <div className="fixed inset-0 z-50 bg-background/90">
                    <JitsiVideoCall
                        roomName={showVideoCall}
                        displayName={role === "guide" ? "Guide" : "Tourist"}
                        onClose={() => setShowVideoCall(null)}
                    />
                </div>
            )}

            <Tabs defaultValue="ongoing" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 mx-auto sm:mx-0">
                    <TabsTrigger value="ongoing">Ongoing ({activeBookings.length})</TabsTrigger>
                    <TabsTrigger value="cancelled">Cancelled ({cancelledBookings.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="ongoing" className="mt-0 space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {activeBookings.length === 0 ? (
                            <div className="col-span-full text-center py-12 border rounded-xl bg-muted/20 border-dashed">
                                <Calendar className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                                <h3 className="text-lg font-medium">No ongoing bookings</h3>
                                <p className="text-sm text-muted-foreground">Your active schedule will appear here.</p>
                            </div>
                        ) : (
                            activeBookings.map((booking) => (
                                <BookingCard
                                    key={booking.id}
                                    booking={booking}
                                    role={role}
                                    onCancel={handleCancel}
                                    onChat={(id, name) => navigate(`/chat/${id}?name=${encodeURIComponent(name)}`)}
                                    onSchedule={(b) => {
                                        setSelectedBookingId(b.id);
                                        setMeetingTimeInput(b.meeting_time || "10:00");
                                        setIsScheduleOpen(true);
                                    }}
                                    onVideoCall={() => {
                                        const room = `GuideConnect_${[booking.guide_id, booking.tourist_id].sort().join("_")}`;
                                        setShowVideoCall(room);
                                    }}
                                />
                            ))
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="cancelled" className="mt-0 space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 opacity-75 grayscale-[0.5]">
                        {cancelledBookings.length === 0 ? (
                            <div className="col-span-full text-center py-12 border rounded-xl bg-muted/20 border-dashed">
                                <X className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                                <h3 className="text-lg font-medium">No cancelled bookings</h3>
                            </div>
                        ) : (
                            cancelledBookings.map((booking) => (
                                <BookingCard
                                    key={booking.id}
                                    booking={booking}
                                    role={role}
                                    onCancel={handleCancel}
                                    onChat={(id, name) => navigate(`/chat/${id}?name=${encodeURIComponent(name)}`)}
                                    onSchedule={(b) => {
                                        setSelectedBookingId(b.id);
                                        setMeetingTimeInput(b.meeting_time || "10:00");
                                        setIsScheduleOpen(true);
                                    }}
                                    onVideoCall={() => { }} // No video call for cancelled
                                />
                            ))
                        )}
                    </div>
                </TabsContent>
            </Tabs>

            <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Schedule Meeting</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="time">Select Time</Label>
                            <Input
                                id="time"
                                type="time"
                                value={meetingTimeInput}
                                onChange={(e) => setMeetingTimeInput(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsScheduleOpen(false)}>Cancel</Button>
                        <Button onClick={handleScheduleConfirm} disabled={isScheduling}>
                            {isScheduling ? "Scheduling..." : "Confirm Time"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
};

const Bookings = () => {
    const { user, role } = useAuth();

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 py-8 pt-24">
                <h1 className="text-3xl font-bold mb-6">My Bookings</h1>
                <DebugErrorBoundary>
                    <BookingsList role={role} userId={user?.id} />
                </DebugErrorBoundary>
            </div>
        </div>
    );
};

export default Bookings;
