import { Link } from "react-router-dom";
import { Star, MapPin, BadgeCheck, Languages } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Guide } from "@/data/mockData";

const GuideCard = ({ guide }: { guide: Guide }) => (
  <Link to={`/guide/${guide.id}`} className="block">
    <div className="bg-card rounded-lg border overflow-hidden card-hover">
      <div className="relative">
        <img
          src={guide.avatar}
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
              <MapPin className="h-3 w-3" /> {guide.location}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-accent">
              <Star className="h-4 w-4 fill-current" />
              <span className="font-semibold text-foreground text-sm">{guide.rating}</span>
            </div>
            <span className="text-xs text-muted-foreground">({guide.reviewCount})</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{guide.bio}</p>

        <div className="flex items-center gap-1 mb-3 flex-wrap">
          <Languages className="h-3 w-3 text-muted-foreground" />
          {guide.languages.map((lang) => (
            <span key={lang} className="text-xs text-muted-foreground">{lang}{guide.languages.indexOf(lang) < guide.languages.length - 1 ? "," : ""}</span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex gap-1 flex-wrap">
            {guide.specialties.slice(0, 2).map((s) => (
              <Badge key={s} variant="secondary" className="text-xs font-normal">{s}</Badge>
            ))}
          </div>
          <p className="font-bold text-primary text-lg">${guide.hourlyRate}<span className="text-xs font-normal text-muted-foreground">/hr</span></p>
        </div>
      </div>
    </div>
  </Link>
);

export default GuideCard;
