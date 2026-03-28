import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import {
  LogIn,
  LogOut,
  MessageCircle,
  Search,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { BulkImportModal } from "./components/BulkImportModal";
import { FriendCard } from "./components/FriendCard";
import { FriendFormModal } from "./components/FriendFormModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  type FriendWithId,
  useAddFriend,
  useDeleteFriend,
  useGetAllFriends,
  useSearchFriends,
  useUpdateFriend,
} from "./hooks/useQueries";
import { useStorageClient } from "./hooks/useStorageClient";

export default function App() {
  const { identity, login, clear, isLoggingIn, loginStatus } =
    useInternetIdentity();
  const isAuthenticated = loginStatus === "success" && !!identity;

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editFriend, setEditFriend] = useState<FriendWithId | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const storageClient = useStorageClient();
  const allFriendsQuery = useGetAllFriends();
  const searchResults = useSearchFriends(debouncedSearch);
  const addFriend = useAddFriend();
  const updateFriend = useUpdateFriend();
  const deleteFriend = useDeleteFriend();

  const isSearching = debouncedSearch.length > 0;
  const friends = isSearching
    ? (searchResults.data ?? [])
    : (allFriendsQuery.data ?? []);
  const isLoading = isSearching
    ? searchResults.isLoading
    : allFriendsQuery.isLoading;

  const handleSaveFriend = useCallback(
    async (
      data: { name: string; phone: string; notes?: string; photoKey?: string },
      id?: string,
    ) => {
      if (id) {
        await updateFriend.mutateAsync({ id, friend: data });
        toast.success("Friend updated!");
      } else {
        await addFriend.mutateAsync(data);
        toast.success("Friend added!");
      }
    },
    [addFriend, updateFriend],
  );

  const handleBulkImport = useCallback(
    async (items: Array<{ name: string; phone: string }>) => {
      await Promise.all(items.map((item) => addFriend.mutateAsync(item)));
      toast.success(`Imported ${items.length} friends!`);
    },
    [addFriend],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteId) return;
    await deleteFriend.mutateAsync(deleteId);
    toast.success("Friend removed");
    setDeleteId(null);
  }, [deleteId, deleteFriend]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header
        className="sticky top-0 z-40"
        style={{ background: "oklch(var(--header-bg))" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
              <MessageCircle className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-sidebar-fg tracking-tight">
              WA Friends
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => clear()}
                data-ocid="nav.toggle"
                className="text-sidebar-fg hover:bg-white/10 gap-1.5"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => login()}
                disabled={isLoggingIn}
                data-ocid="nav.primary_button"
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
              >
                <LogIn className="h-4 w-4" />
                {isLoggingIn ? "Connecting..." : "Login"}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        {!isAuthenticated ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center min-h-[60vh] text-center"
          >
            <img
              src="/assets/generated/wa-friends-empty.dim_400x300.png"
              alt="WA Friends"
              className="w-64 h-auto mx-auto mb-6 opacity-90"
            />
            <h1 className="font-display font-bold text-3xl text-foreground mb-2">
              Your WhatsApp Friends Hub
            </h1>
            <p className="text-muted-foreground text-lg max-w-md mb-8">
              Store, organize, and instantly open chats with all your WhatsApp
              contacts in one place.
            </p>
            <Button
              size="lg"
              onClick={() => login()}
              disabled={isLoggingIn}
              data-ocid="auth.primary_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 gap-2 text-base"
            >
              <LogIn className="h-5 w-5" />
              {isLoggingIn ? "Connecting..." : "Get Started"}
            </Button>
          </motion.div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search friends by name or phone..."
                  className="pl-9"
                  data-ocid="friends.search_input"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowBulkModal(true)}
                  data-ocid="friends.secondary_button"
                  className="gap-1.5"
                >
                  <Upload className="h-4 w-4" />
                  <span className="hidden sm:inline">Bulk Import</span>
                </Button>
                <Button
                  onClick={() => {
                    setEditFriend(null);
                    setShowAddModal(true);
                  }}
                  data-ocid="friends.primary_button"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
                >
                  <UserPlus className="h-4 w-4" />
                  <span className="hidden sm:inline">Add Friend</span>
                </Button>
              </div>
            </div>

            {!isLoading && (allFriendsQuery.data?.length ?? 0) > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 mb-6"
              >
                <Users className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {isSearching
                    ? `${friends.length} result${friends.length !== 1 ? "s" : ""} for \u201c${debouncedSearch}\u201d`
                    : `${allFriendsQuery.data?.length} friend${allFriendsQuery.data?.length !== 1 ? "s" : ""}`}
                </p>
              </motion.div>
            )}

            {isLoading ? (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                data-ocid="friends.loading_state"
              >
                {["s1", "s2", "s3", "s4", "s5", "s6"].map((sk) => (
                  <div key={sk} className="bg-card rounded-xl p-5 shadow-card">
                    <div className="flex items-start gap-4">
                      <Skeleton className="h-14 w-14 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Skeleton className="h-8 flex-1" />
                      <Skeleton className="h-8 w-10" />
                      <Skeleton className="h-8 w-10" />
                    </div>
                  </div>
                ))}
              </div>
            ) : friends.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-24 text-center"
                data-ocid="friends.empty_state"
              >
                {isSearching ? (
                  <>
                    <Search className="h-12 w-12 text-muted-foreground/40 mb-4" />
                    <h3 className="font-display font-semibold text-xl text-foreground mb-2">
                      No results found
                    </h3>
                    <p className="text-muted-foreground">
                      Try a different name or phone number.
                    </p>
                  </>
                ) : (
                  <>
                    <img
                      src="/assets/generated/wa-friends-empty.dim_400x300.png"
                      alt="No friends yet"
                      className="w-48 h-auto mx-auto mb-6 opacity-70"
                    />
                    <h3 className="font-display font-semibold text-xl text-foreground mb-2">
                      No friends yet!
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      Add your first WhatsApp contact to get started.
                    </p>
                    <Button
                      onClick={() => {
                        setEditFriend(null);
                        setShowAddModal(true);
                      }}
                      data-ocid="friends.open_modal_button"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                    >
                      <UserPlus className="h-4 w-4" />
                      Add Your First Friend
                    </Button>
                  </>
                )}
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  data-ocid="friends.list"
                >
                  {friends.map((friend, i) => (
                    <FriendCard
                      key={friend.id}
                      friend={friend}
                      index={i}
                      storageClient={storageClient}
                      onEdit={(f) => {
                        setEditFriend(f);
                        setShowAddModal(true);
                      }}
                      onDelete={(id) => setDeleteId(id)}
                    />
                  ))}
                </div>
              </AnimatePresence>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-border py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          \u00a9 {new Date().getFullYear()}. Built with \u2665 using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      <FriendFormModal
        open={showAddModal}
        editFriend={editFriend}
        storageClient={storageClient}
        onClose={() => {
          setShowAddModal(false);
          setEditFriend(null);
        }}
        onSave={handleSaveFriend}
      />

      <BulkImportModal
        open={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onImport={handleBulkImport}
      />

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="friends.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Friend?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this friend from your list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="friends.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              data-ocid="friends.confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Toaster richColors position="top-right" />
    </div>
  );
}
