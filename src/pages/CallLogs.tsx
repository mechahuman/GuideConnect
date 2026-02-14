import { useState, useEffect } from "react";
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface CallLog {
    id: string;
    caller_id: string;
    receiver_id: string;
    start_time: string;
    duration: number; // in seconds
    status: "completed" | "missed" | "rejected";
    created_at: string;
    caller?: { full_name: string; phone: string };
    receiver?: { full_name: string; phone: string };
    other_party_name?: string;
}

export const CallLogsList = ({ role, userId }: { role: "guide" | "tourist" | "admin" | null, userId: string | undefined }) => {
    const [logs, setLogs] = useState<CallLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;

        const fetchLogs = async () => {
            // We need to fetch logs where user is either caller or receiver
            const { data, error } = await supabase
                .from("call_logs")
                .select(`
          *,
          caller:profiles!caller_id(full_name, phone),
          receiver:profiles!receiver_id(full_name, phone)
        `)
                .or(`caller_id.eq.${userId},receiver_id.eq.${userId}`)
                .order("created_at", { ascending: false });

            if (error) {
                console.error("Error fetching call logs:", error);
            } else {
                // Process data to determine "other party"
                const processed = (data || []).map((log: any) => {
                    const isCaller = log.caller_id === userId;
                    return {
                        ...log,
                        other_party_name: isCaller ? log.receiver?.full_name : log.caller?.full_name,
                        direction: isCaller ? "outgoing" : "incoming",
                    };
                });
                setLogs(processed);
            }
            setLoading(false);
        };

        fetchLogs();
    }, [userId, role]);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

    if (logs.length === 0) {
        return (
            <div className="text-center py-12 border rounded-lg bg-card">
                <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Call Logs</h3>
                <p className="text-muted-foreground text-sm">You haven't made or received any calls yet.</p>
            </div>
        );
    }

    const formatDuration = (seconds: number) => {
        if (!seconds) return "0s";
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    return (
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {logs.map((log) => (
                        <TableRow key={log.id}>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    {log.status === "missed" ? (
                                        <PhoneMissed className="h-4 w-4 text-destructive" />
                                    ) : (log as any).direction === "outgoing" ? (
                                        <PhoneOutgoing className="h-4 w-4 text-blue-500" />
                                    ) : (
                                        <PhoneIncoming className="h-4 w-4 text-green-500" />
                                    )}
                                    <span className="text-xs text-muted-foreground capitalize">{(log as any).direction}</span>
                                </div>
                            </TableCell>
                            <TableCell className="font-medium">{log.other_party_name || "Unknown"}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                                {new Date(log.created_at).toLocaleString("en-IN", {
                                    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                                })}
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-1 text-sm">
                                    <Clock className="h-3 w-3 text-muted-foreground" />
                                    {formatDuration(log.duration)}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant={log.status === "completed" ? "default" : log.status === "missed" ? "destructive" : "secondary"} className="text-xs capitalize">
                                    {log.status}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};
