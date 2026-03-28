import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Upload } from "lucide-react";
import { useState } from "react";

interface BulkImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (friends: Array<{ name: string; phone: string }>) => Promise<void>;
}

export function BulkImportModal({
  open,
  onClose,
  onImport,
}: BulkImportModalProps) {
  const [csvText, setCsvText] = useState("");
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState<
    Array<{ name: string; phone: string }>
  >([]);

  const parseCSV = (text: string) => {
    const lines = text.trim().split("\n").filter(Boolean);
    const parsed: Array<{ name: string; phone: string }> = [];
    for (const line of lines) {
      const [name, phone] = line.split(",").map((s) => s.trim());
      if (name && phone) parsed.push({ name, phone });
    }
    setPreview(parsed);
  };

  const handleTextChange = (val: string) => {
    setCsvText(val);
    parseCSV(val);
  };

  const handleImport = async () => {
    if (preview.length === 0) return;
    setImporting(true);
    try {
      await onImport(preview);
      setCsvText("");
      setPreview([]);
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-ocid="bulk.dialog" className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">
            Bulk Import Friends
          </DialogTitle>
          <DialogDescription>
            Paste CSV with one friend per line:{" "}
            <code className="text-xs bg-muted px-1 rounded">Name, Phone</code>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <Textarea
            value={csvText}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder={
              "Alice Smith, +14155552671\nBob Jones, +447911123456\nCarla Rosa, +5511987654321"
            }
            rows={8}
            className="font-mono text-sm"
            data-ocid="bulk.textarea"
          />
          {preview.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Preview:{" "}
                <Badge variant="secondary">
                  {preview.length} contact{preview.length !== 1 ? "s" : ""}
                </Badge>
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {preview.slice(0, 10).map((p, i) => (
                  <div
                    key={`${p.name}-${i}`}
                    className="text-sm flex gap-2 px-2 py-1 rounded bg-muted"
                  >
                    <span className="font-medium text-foreground">
                      {p.name}
                    </span>
                    <span className="text-muted-foreground">{p.phone}</span>
                  </div>
                ))}
                {preview.length > 10 && (
                  <p className="text-xs text-muted-foreground px-2">
                    ...and {preview.length - 10} more
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="bulk.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={importing || preview.length === 0}
            data-ocid="bulk.submit_button"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {importing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Import {preview.length > 0 ? preview.length : ""} Friends
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
