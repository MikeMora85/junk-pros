import type { Note } from "../types";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";

interface NotesPanelProps {
  notes: Note[];
  onDelete: (id: string) => void;
}

export function NotesPanel({ notes, onDelete }: NotesPanelProps) {
  if (notes.length === 0) {
    return (
      <EmptyState message='Say "note meeting went well" to save a quick note.' />
    );
  }

  return (
    <div className="space-y-2 animate-fade-up">
      {notes.map((note) => (
        <div
          key={note.id}
          className="group rounded-xl border border-white/10 bg-surface-raised/60 p-4 backdrop-blur-sm"
        >
          <p className="text-sm leading-relaxed text-white/80">{note.content}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-white/30">
              {format(new Date(note.createdAt), "MMM d, h:mm a")}
            </span>
            <button
              type="button"
              onClick={() => onDelete(note.id)}
              aria-label="Delete note"
              className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-12 text-center">
      <p className="max-w-xs text-sm text-white/40">{message}</p>
    </div>
  );
}
