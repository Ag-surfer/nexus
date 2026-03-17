"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { NexusLogo, PlantIllustration } from "@/components/ui/illustrations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Cpu, Server, Shield, BrainCircuit, ChevronRight, Leaf } from "lucide-react";

interface OnboardingFlowProps {
  onComplete: (pathId: string) => void;
  className?: string;
}

const DOMAINS = [
  {
    id: "cs" as const,
    icon: Cpu,
    name: "Computer Science",
    description: "Algorithms, data structures, systems design",
    accent: "text-garden-gold",
    bg: "bg-garden-gold/10",
    border: "border-garden-gold/20",
    hoverBorder: "hover:border-garden-gold/50",
    suggestions: ["Python Basics", "Data Structures", "Operating Systems", "Compiler Design"],
  },
  {
    id: "infrastructure" as const,
    icon: Server,
    name: "Infrastructure",
    description: "Docker, Kubernetes, cloud, networking",
    accent: "text-garden-cyan",
    bg: "bg-garden-cyan/10",
    border: "border-garden-cyan/20",
    hoverBorder: "hover:border-garden-cyan/50",
    suggestions: ["Docker Fundamentals", "Kubernetes Basics", "Terraform", "Linux Deep Dive"],
  },
  {
    id: "security" as const,
    icon: Shield,
    name: "Security",
    description: "Cryptography, network security, ethical hacking",
    accent: "text-garden-rose",
    bg: "bg-garden-rose/10",
    border: "border-garden-rose/20",
    hoverBorder: "hover:border-garden-rose/50",
    suggestions: ["Web Security Basics", "Cryptography", "Network Penetration", "Zero Trust"],
  },
  {
    id: "ai-ml" as const,
    icon: BrainCircuit,
    name: "AI / ML",
    description: "Machine learning, LLMs, neural networks",
    accent: "text-garden-violet",
    bg: "bg-garden-violet/10",
    border: "border-garden-violet/20",
    hoverBorder: "hover:border-garden-violet/50",
    suggestions: ["ML Fundamentals", "Fine-Tuning LLMs", "RAG Systems", "Neural Networks"],
  },
];

const slideVariants = {
  enter: (dir: number) => ({ x: dir * 40, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  exit: (dir: number) => ({ x: dir * -40, opacity: 0, transition: { duration: 0.25 } }),
};

export default function OnboardingFlow({ onComplete, className }: OnboardingFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedDomain, setSelectedDomain] = useState<(typeof DOMAINS)[number] | null>(null);
  const [topic, setTopic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function advance() {
    setDirection(1);
    setStep((s) => s + 1);
  }

  async function handleGenerate() {
    if (!selectedDomain || !topic.trim()) return;
    setStep(3);
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_curriculum", payload: { topic: topic.trim(), domain: selectedDomain.id } }),
      });
      const json = await res.json();
      const pathId: string = (json.data as { pathId?: string })?.pathId ?? "";
      if (!pathId) throw new Error("No path created");
      onComplete(pathId);
      router.push(`/learn/${pathId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsLoading(false);
      setStep(2);
    }
  }

  return (
    <div className={cn("flex flex-col items-center justify-center min-h-[60vh] px-4", className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-2xl"
      >
        {/* Step dots */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={{ width: i === step ? 24 : 8, backgroundColor: i <= step ? "var(--color-garden-gold)" : "var(--color-garden-border)" }}
              transition={{ duration: 0.3 }}
              className="h-2 rounded-full"
            />
          ))}
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          {step === 0 && (
            <motion.div key="step-0" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit"
              className="relative overflow-hidden rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle p-10 text-center"
            >
              <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-garden-gold-soft blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center gap-6">
                <NexusLogo size={72} />
                <div>
                  <h1 className="font-serif text-3xl font-bold text-garden-text mb-2">Welcome to NEXUS</h1>
                  <p className="text-garden-gold font-sans text-base">Your personal learning garden</p>
                </div>
                <p className="text-garden-text-muted font-sans text-sm max-w-sm leading-relaxed">
                  NEXUS grows with you. Plant a learning path, tend to it daily, and watch your knowledge bloom into something remarkable.
                </p>
                <Button onClick={advance} className="gap-2 mt-2">
                  Begin Your Journey <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step-1" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit">
              <div className="text-center mb-6">
                <h2 className="font-serif text-2xl font-bold text-garden-text">Choose your first path</h2>
                <p className="text-garden-text-muted text-sm mt-1">Pick a domain that calls to you</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {DOMAINS.map((domain, i) => {
                  const Icon = domain.icon;
                  const isSelected = selectedDomain?.id === domain.id;
                  return (
                    <motion.button
                      key={domain.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedDomain(domain)}
                      className={cn(
                        "relative overflow-hidden rounded-2xl p-5 text-left border transition-all duration-200",
                        "bg-garden-surface/75 backdrop-blur-md",
                        isSelected ? cn(domain.border, "ring-1", domain.border.replace("border-", "ring-")) : cn("border-garden-border-subtle", domain.hoverBorder),
                        isSelected && domain.bg,
                      )}
                    >
                      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl mb-3", domain.bg)}>
                        <Icon className={cn("h-5 w-5", domain.accent)} />
                      </div>
                      <p className={cn("font-serif text-sm font-semibold mb-1", isSelected ? domain.accent : "text-garden-text")}>
                        {domain.name}
                      </p>
                      <p className="font-sans text-xs text-garden-text-muted leading-relaxed">{domain.description}</p>
                    </motion.button>
                  );
                })}
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={advance} disabled={!selectedDomain} className="gap-2">
                  Continue <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && selectedDomain && (
            <motion.div key="step-2" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit"
              className="relative overflow-hidden rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle p-8"
            >
              <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-garden-green-soft blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <h2 className="font-serif text-2xl font-bold text-garden-text mb-1">What do you want to learn?</h2>
                <p className="text-garden-text-muted text-sm mb-6">Within {selectedDomain.name} — be specific for best results</p>

                <Input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && topic.trim() && handleGenerate()}
                  placeholder={`e.g. ${selectedDomain.suggestions[0]}`}
                  className="h-12 text-base mb-4 bg-garden-bg border-garden-border focus-visible:border-garden-gold/50"
                  autoFocus
                />

                <p className="text-xs text-garden-text-muted uppercase tracking-wider mb-2">Suggestions</p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedDomain.suggestions.map((s) => (
                    <motion.button
                      key={s}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setTopic(s)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-sans border transition-colors duration-150",
                        topic === s
                          ? cn(selectedDomain.bg, selectedDomain.border, selectedDomain.accent)
                          : "border-garden-border-subtle text-garden-text-muted hover:text-garden-text hover:border-garden-border",
                      )}
                    >
                      {s}
                    </motion.button>
                  ))}
                </div>

                {error && (
                  <p className="text-sm text-garden-rose mb-4">{error}</p>
                )}

                <Button onClick={handleGenerate} disabled={!topic.trim()} className="w-full gap-2">
                  <Leaf className="h-4 w-4" /> Plant Your Seed
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step-3" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit"
              className="relative overflow-hidden rounded-2xl bg-garden-surface/75 backdrop-blur-md border border-garden-border-subtle p-10 text-center"
            >
              <div className="absolute inset-0 bg-garden-green-soft pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center gap-4">
                <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                  <PlantIllustration growth={isLoading ? 30 : 70} domain={selectedDomain?.id ?? "cs"} size={100} />
                </motion.div>
                <h2 className="font-serif text-2xl font-bold text-garden-text">Planting your seed...</h2>
                <p className="text-garden-text-muted text-sm max-w-xs">
                  ATLAS is designing your personalized curriculum. This takes a moment.
                </p>
                <div className="flex gap-1.5 mt-2">
                  {[0, 1, 2].map((i) => (
                    <motion.div key={i} className="h-2 w-2 rounded-full bg-garden-gold"
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                      transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
