export interface Guide {
  id: string;
  name: string;
  avatar: string;
  location: string;
  languages: string[];
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  bio: string;
  experience: number;
  verified: boolean;
  specialties: string[];
}

export const mockGuides: Guide[] = [
  {
    id: "1",
    name: "Sofia Martinez",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
    location: "Barcelona, Spain",
    languages: ["Spanish", "English", "French"],
    hourlyRate: 35,
    rating: 4.9,
    reviewCount: 127,
    bio: "Born and raised in Barcelona, I'll show you the hidden gems of Gaudí's city — from secret tapas bars to rooftop views most tourists never see.",
    experience: 8,
    verified: true,
    specialties: ["Architecture", "Food Tours", "History"],
  },
  {
    id: "2",
    name: "Kenji Tanaka",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
    location: "Tokyo, Japan",
    languages: ["Japanese", "English"],
    hourlyRate: 45,
    rating: 4.8,
    reviewCount: 93,
    bio: "From Shibuya's neon lights to serene temple gardens, I bridge the gap between modern and traditional Japan for curious travelers.",
    experience: 6,
    verified: true,
    specialties: ["Culture", "Food", "Photography"],
  },
  {
    id: "3",
    name: "Amara Osei",
    avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=face",
    location: "Accra, Ghana",
    languages: ["English", "Twi", "French"],
    hourlyRate: 25,
    rating: 5.0,
    reviewCount: 64,
    bio: "Experience the vibrant culture, music, and flavors of West Africa with a guide who's passionate about sharing authentic Ghanaian life.",
    experience: 4,
    verified: true,
    specialties: ["Culture", "Music", "Markets"],
  },
  {
    id: "4",
    name: "Luca Romano",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
    location: "Rome, Italy",
    languages: ["Italian", "English", "German"],
    hourlyRate: 40,
    rating: 4.7,
    reviewCount: 156,
    bio: "A historian by training, I bring ancient Rome to life with stories that textbooks miss. From the Colosseum to hidden catacombs.",
    experience: 12,
    verified: true,
    specialties: ["History", "Art", "Wine"],
  },
  {
    id: "5",
    name: "Priya Sharma",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
    location: "Jaipur, India",
    languages: ["Hindi", "English", "Rajasthani"],
    hourlyRate: 20,
    rating: 4.9,
    reviewCount: 88,
    bio: "Discover the Pink City's royal palaces, bustling bazaars, and incredible street food with a local who knows every colorful corner.",
    experience: 5,
    verified: false,
    specialties: ["Heritage", "Food", "Shopping"],
  },
  {
    id: "6",
    name: "Carlos Mendez",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
    location: "Mexico City, Mexico",
    languages: ["Spanish", "English"],
    hourlyRate: 30,
    rating: 4.8,
    reviewCount: 112,
    bio: "From ancient Aztec ruins to world-class museums and the best tacos you'll ever taste — I'll make your Mexico City trip unforgettable.",
    experience: 7,
    verified: true,
    specialties: ["History", "Food", "Art"],
  },
];

export const testimonials = [
  {
    name: "Emily Chen",
    location: "San Francisco, USA",
    text: "Our guide in Barcelona was absolutely incredible. She took us to places we never would have found on our own. Best travel experience ever!",
    rating: 5,
  },
  {
    name: "Thomas Weber",
    location: "Berlin, Germany",
    text: "GuideConnect made our Tokyo trip magical. Kenji's knowledge of hidden spots and local culture was invaluable. Highly recommend!",
    rating: 5,
  },
  {
    name: "Marie Dubois",
    location: "Paris, France",
    text: "Safe, easy to use, and the guides are all vetted. We felt comfortable exploring Accra with Amara. A must-have app for travelers.",
    rating: 5,
  },
];
