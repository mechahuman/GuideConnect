import { Link } from "react-router-dom";
import { Star, MapPin, BadgeCheck, Languages } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface GuideCardData {
  user_id: string;
  name: string;
  avatar_url: string | null;
  bio: string;
  languages: string[];
  hourly_rate: number;
  specialties: string[];
  verified: boolean;
  locations_served: string[];
}

const GuideCard = ({ guide }: { guide: GuideCardData }) => (
  <Link to={`/guide/${guide.user_id}`} className="block">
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
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-foreground">{guide.name}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {guide.locations_served?.join(", ") || "India"}
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{guide.bio}</p>

        <div className="flex items-center gap-1 mb-3 flex-wrap">
          <Languages className="h-3 w-3 text-muted-foreground" />
          {guide.languages?.map((lang, i) => (
            <span key={lang} className="text-xs text-muted-foreground">{lang}{i < guide.languages.length - 1 ? "," : ""}</span>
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
);

export default GuideCard;
