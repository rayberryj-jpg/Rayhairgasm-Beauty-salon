import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteRow, moveRow, saveRow, useAdminRows, useInvalidate, useMediaUrl, type Tables } from "@/lib/admin";
import { AdminHeader, Card, RowActions, Thumb } from "./AdminUi";
import { EditDialog, type FieldDef, type Values } from "./Fields";

type AnyRow = { id: string; sort_order: number } & Record<string, unknown>;

/** Generic owner-editable list: add, edit, reorder and delete rows of one table. */
export function SimpleList({ table, title, description, fields, defaults, itemTitle, itemSubtitle, imageKey, badge, prepare, noun }: {
  table: keyof Tables;
  title: string;
  description?: string;
  fields: FieldDef[];
  defaults: Values;
  itemTitle: (r: AnyRow) => string;
  itemSubtitle?: (r: AnyRow) => ReactNode;
  imageKey?: string;
  badge?: (r: AnyRow) => ReactNode;
  prepare?: (v: Values) => Values;
  noun: string;
}) {
  const rows = useAdminRows(table);
  const invalidate = useInvalidate();
  const [editing, setEditing] = useState<{ row?: AnyRow; values: Values } | null>(null);
  const list = (rows.data ?? []) as unknown as AnyRow[];

  async function save(values: Values) {
    const v = prepare ? prepare(values) : values;
    const payload: Values = {};
    fields.forEach((f) => (payload[f.name] = v[f.name]));
    if (!editing?.row) payload.sort_order = list.length + 1;
    await saveRow(table, payload, editing?.row?.id);
    invalidate(table);
  }

  return (
    <div>
      <AdminHeader title={title} description={description}
        actions={<Button onClick={() => setEditing({ values: { ...defaults } })}><Plus className="h-4 w-4" /> Add {noun}</Button>} />
      <div className="grid gap-2">
        {list.map((r, i) => (
          <Card key={r.id} className="flex items-center gap-4 p-3">
            {imageKey && <RowThumb path={r[imageKey] as string} />}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{itemTitle(r)}</p>
              {itemSubtitle && <div className="truncate text-sm text-muted-foreground">{itemSubtitle(r)}</div>}
            </div>
            {badge?.(r)}
            <RowActions what={noun} first={i === 0} last={i === list.length - 1}
              onUp={async () => { await moveRow(table, list, i, -1); invalidate(table); }}
              onDown={async () => { await moveRow(table, list, i, 1); invalidate(table); }}
              onEdit={() => setEditing({ row: r, values: { ...r } })}
              onDelete={async () => { try { await deleteRow(table, r.id); invalidate(table); toast.success("Deleted"); } catch (e) { toast.error((e as Error).message); } }} />
          </Card>
        ))}
        {!rows.isLoading && !list.length && <p className="text-sm text-muted-foreground">Nothing added yet.</p>}
      </div>
      <EditDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} title={editing?.row ? `Edit ${noun}` : `New ${noun}`}
        fields={fields} initial={editing?.values ?? defaults} onSave={save} />
    </div>
  );
}

function RowThumb({ path }: { path: string }) {
  return <Thumb src={useMediaUrl(path)} />;
}
