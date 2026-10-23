import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-4xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function ConfirmDelete({ onConfirm, label = "Delete", what }: { onConfirm: () => void; label?: string; what: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`${label} ${what}`}><Trash2 className="h-4 w-4" /></Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label} {what}?</AlertDialogTitle>
          <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{label}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function RowActions({ onUp, onDown, onEdit, onDelete, what, first, last }: {
  onUp?: () => void; onDown?: () => void; onEdit: () => void; onDelete: () => void; what: string; first?: boolean; last?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center">
      {onUp && <Button variant="ghost" size="icon" disabled={first} onClick={onUp} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>}
      {onDown && <Button variant="ghost" size="icon" disabled={last} onClick={onDown} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>}
      <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit ${what}`}><Pencil className="h-4 w-4" /></Button>
      <ConfirmDelete what={what} onConfirm={onDelete} />
    </div>
  );
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "success" | "warning" | "danger" | "rose" }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.68rem] font-medium uppercase tracking-wider", {
      "bg-muted text-muted-foreground": tone === "muted",
      "bg-success/15 text-success": tone === "success",
      "bg-warning/20 text-foreground": tone === "warning",
      "bg-destructive/10 text-destructive": tone === "danger",
      "bg-rose-soft text-foreground": tone === "rose",
    })}>{children}</span>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-lg border border-border bg-card p-5", className)}>{children}</div>;
}

export function Thumb({ src, className }: { src: string; className?: string }) {
  return (
    <div className={cn("h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted", className)}>
      {src && <img src={src} alt="" className="h-full w-full object-cover" />}
    </div>
  );
}
