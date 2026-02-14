import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MessageCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import ChatWindow from "@/components/ChatWindow";
import Navbar from "@/components/Navbar";

interface Conversation {
  user_id: string;
  name: string;
  avatar_url: string | null;
  last_message: string;
  last_time: string;
  unread: number;
}

const Chat = () => {
  const { user, loading: authLoading } = useAuth();
  const { recipientId } = useParams();
  const [searchParams] = useSearchParams();
  const recipientName = searchParams.get("name") || "Guide";
  const navigate = useNavigate();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<{ id: string; name: string } | null>(
    recipientId ? { id: recipientId, name: recipientName } : null
  );

  const fetchConversations = useCallback(async () => {
    if (!user) return;

    // Get all messages involving current user
    const { data: msgs } = await supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (!msgs || msgs.length === 0) {
      setConversations([]);
      setLoading(false);
      return;
    }

    // Group by other user
    const convMap = new Map<string, { last_message: string; last_time: string; unread: number }>();
    for (const m of msgs) {
      const otherId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
      if (!convMap.has(otherId)) {
        convMap.set(otherId, {
          last_message: m.content,
          last_time: m.created_at,
          unread: 0,
        });
      }
      if (m.receiver_id === user.id && !m.read) {
        const c = convMap.get(otherId)!;
        c.unread++;
      }
    }

    // Fetch names from guide_profiles or profiles
    const otherIds = Array.from(convMap.keys());
    const { data: guideProfiles } = await supabase
      .from("guide_profiles")
      .select("user_id, name, avatar_url")
      .in("user_id", otherIds);

    const { data: userProfiles } = await supabase
      .from("profiles")
      .select("user_id, full_name, avatar_url")
      .in("user_id", otherIds);

    const nameMap = new Map<string, { name: string; avatar: string | null }>();
    guideProfiles?.forEach((g) => nameMap.set(g.user_id, { name: g.name, avatar: g.avatar_url }));
    userProfiles?.forEach((p) => {
      if (!nameMap.has(p.user_id)) {
        nameMap.set(p.user_id, { name: p.full_name || "User", avatar: p.avatar_url });
      }
    });

    const convList: Conversation[] = otherIds.map((uid) => {
      const c = convMap.get(uid)!;
      const info = nameMap.get(uid) || { name: "User", avatar: null };
      return {
        user_id: uid,
        name: info.name,
        avatar_url: info.avatar,
        last_message: c.last_message,
        last_time: c.last_time,
        unread: c.unread,
      };
    });

    convList.sort((a, b) => new Date(b.last_time).getTime() - new Date(a.last_time).getTime());
    setConversations(convList);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchConversations();
  }, [user, authLoading, navigate, fetchConversations]);

  // Realtime: refresh conversations on new messages
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("chat-list")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const msg = payload.new as any;
        if (msg.sender_id === user.id || msg.receiver_id === user.id) {
          fetchConversations();
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, fetchConversations]);



  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 pt-16 flex">
        {/* Conversation list */}
        <div
          className={`w-full sm:w-80 border-r bg-card flex flex-col shrink-0 ${selectedUser ? "hidden sm:flex" : "flex"
            }`}
        >
          <div className="p-4 border-b">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5" /> Messages
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : conversations.length === 0 && !recipientId ? (
              <p className="text-sm text-muted-foreground p-4">No conversations yet.</p>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.user_id}
                  onClick={() => setSelectedUser({ id: c.user_id, name: c.name })}
                  className={`w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors text-left ${selectedUser?.id === c.user_id ? "bg-muted" : ""
                    }`}
                >
                  <img
                    src={c.avatar_url || "/placeholder.svg"}
                    alt={c.name}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-sm truncate">{c.name}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {new Date(c.last_time).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-muted-foreground truncate">{c.last_message}</p>
                      {c.unread > 0 && (
                        <span className="bg-primary text-primary-foreground text-[10px] rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                          {c.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat window */}
        <div className={`flex-1 flex flex-col ${!selectedUser ? "hidden sm:flex" : "flex"}`}>
          {selectedUser ? (
            <>
              <div className="sm:hidden p-2 border-b">
                <button onClick={() => setSelectedUser(null)} className="text-sm text-muted-foreground flex items-center gap-1">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              </div>
              <div className="flex-1 flex flex-col min-h-0">
                <ChatWindow otherUserId={selectedUser.id} otherUserName={selectedUser.name} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
              Select a conversation to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
