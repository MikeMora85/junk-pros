import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-voice-idle to-indigo-600">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-white">
            VocaLife
          </h1>
          <p className="text-xs text-white/50">Your voice, your life</p>
        </div>
      </div>
    </header>
  );
}
