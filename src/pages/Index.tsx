import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Shield, MessageCircle, Star, MapPin, Users, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-travel.jpg";
import { testimonials } from "@/data/mockData";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
  }),
};

const stats = [
  { icon: Users, label: "Registered Guides", value: "Growing!" },
  { icon: Globe2, label: "Indian Cities", value: "20+" },
  { icon: Star, label: "Trusted Platform", value: "Verified" },
  { icon: MessageCircle, label: "Real Connections", value: "Direct" },
];

const steps = [
  { icon: Search, title: "Search", desc: "Pick your Indian city and travel date to find available guides." },
  { icon: MessageCircle, title: "Connect", desc: "Chat with your guide to plan the perfect local experience." },
  { icon: MapPin, title: "Explore", desc: "Meet your guide and discover hidden gems of India." },
];

const Index = () => (
  <div className="min-h-screen">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={heroImage} alt="Incredible India" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
      </div>
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <motion.div className="max-w-2xl" initial="hidden" animate="visible">
          <motion.h1 variants={fadeUp} custom={0} className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-6">
            Find Your Perfect Local Guide Across <span className="text-accent">India</span>
          </motion.h1>
          <motion.p variants={fadeUp} custom={1} className="text-lg sm:text-xl text-primary-foreground/80 mb-8 max-w-lg">
            Connect with verified local experts who bring India's incredible destinations to life — from Rajasthan's forts to Kerala's backwaters.
          </motion.p>
          <motion.div variants={fadeUp} custom={2} className="flex flex-wrap gap-4">
            <Link to="/explore">
              <Button size="lg" className="text-base px-8 py-6 rounded-full shadow-lg">
                <Search className="mr-2 h-5 w-5" /> Find a Guide
              </Button>
            </Link>
            <Link to="/auth?role=guide&signup=true">
              <Button size="lg" variant="outline" className="text-base px-8 py-6 rounded-full bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/20">
                Become a Guide
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* Stats */}
    <section className="py-12 bg-card border-b">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <motion.div key={s.label} className="text-center" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <s.icon className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* How It Works */}
    <section className="py-20 bg-secondary/5">
      <div className="container mx-auto px-4">
        <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-muted-foreground max-w-md mx-auto">Three simple steps to explore India with a trusted local.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              className="text-center p-8 rounded-xl bg-card border card-hover"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <step.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Trust */}
    <section className="py-20 bg-card">
      <div className="container mx-auto px-4">
        <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Travel with Confidence</h2>
          <p className="text-muted-foreground max-w-md mx-auto">Safety and trust are at the heart of every GuideConnect experience.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[
            { icon: Shield, title: "Verified Guides", desc: "Every guide is identity-verified before they can list their services." },
            { icon: Star, title: "Real Reviews", desc: "Transparent ratings from real travelers help you choose with confidence." },
            { icon: MessageCircle, title: "Secure Messaging", desc: "Chat safely within the app. Phone numbers shared only after confirmed bookings." },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              className="flex flex-col items-center text-center p-8 bg-background rounded-xl border shadow-sm hover:shadow-md transition-shadow"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <item.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Testimonials */}
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">What Travelers Say</h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              className="bg-card rounded-xl border p-6 card-hover"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 text-accent fill-current" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground mb-4 italic">"{t.text}"</p>
              <div>
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.location}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-20 hero-gradient">
      <div className="container mx-auto px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4">Ready to Explore India?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">
            Find real local guides or start guiding tourists through your city.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link to="/explore">
              <Button size="lg" variant="secondary" className="rounded-full px-8 py-6 text-base">
                Find a Guide
              </Button>
            </Link>
            <Link to="/auth?role=guide&signup=true">
              <Button size="lg" variant="outline" className="rounded-full px-8 py-6 text-base border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                Start Guiding
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>

    <Footer />
  </div>
);

export default Index;
