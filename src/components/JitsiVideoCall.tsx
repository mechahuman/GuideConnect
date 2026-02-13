import { useEffect, useRef, useState } from "react";
import { Video, VideoOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface JitsiVideoCallProps {
  roomName: string;
  displayName: string;
  onClose: () => void;
}

const JitsiVideoCall = ({ roomName, displayName, onClose }: JitsiVideoCallProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  // Sanitize room name for Jitsi
  const sanitizedRoom = roomName.replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const jitsiUrl = `https://meet.jit.si/${sanitizedRoom}#userInfo.displayName="${encodeURIComponent(displayName)}"&config.prejoinPageEnabled=false`;

  return (
    <div className="fixed inset-0 z-50 bg-background/95 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-card">
        <div className="flex items-center gap-2">
          <Video className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-sm">Video Call</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex-1 relative" ref={containerRef}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
            <div className="text-center">
              <Video className="h-10 w-10 text-primary mx-auto mb-3 animate-pulse" />
              <p className="text-muted-foreground text-sm">Connecting to video call...</p>
            </div>
          </div>
        )}
        <iframe
          src={jitsiUrl}
          className="w-full h-full border-0"
          allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
          title="Video Call"
        />
      </div>
    </div>
  );
};

export default JitsiVideoCall;
