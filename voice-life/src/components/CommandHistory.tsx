import type { CommandEntry } from "../types";
import { MessageCircle } from "lucide-react";

interface CommandHistoryProps {
  commands: CommandEntry[];
  lastResponse: string;
}

export function CommandHistory({ commands, lastResponse }: CommandHistoryProps) {
  if (!lastResponse && commands.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface-raised/40 p-4 backdrop-blur-sm">
      <div className="mb-2 flex items-center gap-2 text-white/50">
        <MessageCircle className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase tracking-wider">Assistant</span>
      </div>

      {lastResponse && (
        <p className="text-sm leading-relaxed text-accent-glow/90 animate-fade-up">
          {lastResponse}
        </p>
      )}

      {commands.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-white/5 pt-3">
          {commands.slice(0, 3).map((cmd) => (
            <li key={cmd.id} className="text-xs text-white/30">
              <span className="text-white/50">You:</span> {cmd.transcript}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
