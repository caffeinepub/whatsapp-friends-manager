import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FriendWithId } from "../hooks/useQueries";
import type { StorageClient } from "../utils/StorageClient";

interface SaveData {
  name: string;
  phone: string;
  notes?: string;
  photoKey?: string;
}

interface FriendFormModalProps {
  open: boolean;
  editFriend: FriendWithId | null;
  storageClient: StorageClient | null;
  onClose: () => void;
  onSave: (data: SaveData, id?: string) => Promise<void>;
}

export function FriendFormModal({
  open,
  editFriend,
  storageClient,
  onClose,
  onSave,
}: FriendFormModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [photoKey, setPhotoKey] = useState<string | undefined>(undefined);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(editFriend?.name ?? "");
      setPhone(editFriend?.phone ?? "");
      setNotes(editFriend?.notes ?? "");
      setPhotoKey(editFriend?.photoKey);
      setPhotoPreview(null);
      setErrors({});
    }
  }, [open, editFriend]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storageClient) return;
    setUploading(true);
    try {
      const preview = URL.createObjectURL(file);
      setPhotoPreview(preview);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { hash } = await storageClient.putFile(bytes);
      setPhotoKey(hash);
    } catch {
      // ignore
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const errs: { name?: string; phone?: string } = {};
    if (!name.trim()) errs.name = "Name is required";
    if (!phone.trim()) errs.phone = "Phone number is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          phone: phone.trim(),
          notes: notes.trim() || undefined,
          photoKey,
        },
        editFriend?.id,
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-ocid="friend.dialog" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">
            {editFriend ? "Edit Friend" : "Add New Friend"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16">
                {photoPreview && <AvatarImage src={photoPreview} />}
                <AvatarFallback className="bg-primary/20 text-primary font-semibold text-xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                  <Loader2 className="h-5 w-5 text-white animate-spin" />
                </div>
              )}
            </div>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || !storageClient}
                onClick={() => fileInputRef.current?.click()}
                data-ocid="friend.upload_button"
              >
                <Upload className="h-4 w-4 mr-1.5" />
                {uploading ? "Uploading..." : "Upload Photo"}
              </Button>
              <p className="text-xs text-muted-foreground mt-1">
                JPG, PNG up to 5MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="friend-name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="friend-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              data-ocid="friend.input"
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="friend.name_error"
              >
                {errors.name}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="friend-phone">
              Phone <span className="text-destructive">*</span>
              <span className="text-muted-foreground font-normal ml-1 text-xs">
                (e.g. +1234567890)
              </span>
            </Label>
            <Input
              id="friend-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1234567890"
              data-ocid="friend.input"
            />
            {errors.phone && (
              <p
                className="text-xs text-destructive"
                data-ocid="friend.phone_error"
              >
                {errors.phone}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="friend-notes">Notes</Label>
            <Textarea
              id="friend-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a note about this friend..."
              rows={3}
              data-ocid="friend.textarea"
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="friend.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saving || uploading}
            data-ocid="friend.submit_button"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : editFriend ? (
              "Save Changes"
            ) : (
              "Add Friend"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
