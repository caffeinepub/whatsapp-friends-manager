import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MessageCircle, Pencil, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { FriendWithId } from "../hooks/useQueries";
import type { StorageClient } from "../utils/StorageClient";

interface FriendCardProps {
  friend: FriendWithId;
  index: number;
  storageClient: StorageClient | null;
  onEdit: (friend: FriendWithId) => void;
  onDelete: (id: string) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const avatarColors = [
  "bg-emerald-500",
  "bg-teal-500",
  "bg-cyan-500",
  "bg-sky-500",
  "bg-violet-500",
  "bg-pink-500",
  "bg-orange-500",
];

export function FriendCard({
  friend,
  index,
  storageClient,
  onEdit,
  onDelete,
}: FriendCardProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (friend.photoKey && storageClient) {
      storageClient
        .getDirectURL(friend.photoKey)
        .then(setPhotoUrl)
        .catch(() => {});
    }
  }, [friend.photoKey, storageClient]);

  const handleWhatsApp = () => {
    const digits = friend.phone.replace(/\D/g, "");
    window.open(`https://wa.me/${digits}`, "_blank");
  };

  const colorIdx = friend.name.charCodeAt(0) % avatarColors.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      data-ocid={`friends.item.${index + 1}`}
      className="bg-card rounded-xl shadow-card hover:shadow-card-hover transition-shadow duration-200 flex flex-col overflow-hidden"
    >
      <div className="p-5 flex items-start gap-4">
        <Avatar className="h-14 w-14 flex-shrink-0">
          {photoUrl && <AvatarImage src={photoUrl} alt={friend.name} />}
          <AvatarFallback
            className={`${avatarColors[colorIdx]} text-white font-semibold text-lg`}
          >
            {getInitials(friend.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-base truncate">
            {friend.name}
          </h3>
          <p className="text-muted-foreground text-sm mt-0.5">{friend.phone}</p>
          {friend.notes && (
            <p className="text-muted-foreground text-xs mt-1.5 line-clamp-2">
              {friend.notes}
            </p>
          )}
        </div>
      </div>
      <div className="mt-auto px-5 pb-4 flex items-center gap-2">
        <Button
          size="sm"
          onClick={handleWhatsApp}
          data-ocid={`friends.button.${index + 1}`}
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 font-medium"
        >
          <MessageCircle className="h-4 w-4" />
          Chat
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onEdit(friend)}
          data-ocid={`friends.edit_button.${index + 1}`}
          className="px-2.5"
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onDelete(friend.id)}
          data-ocid={`friends.delete_button.${index + 1}`}
          className="px-2.5 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
