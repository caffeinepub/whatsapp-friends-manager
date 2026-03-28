import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Friend } from "../backend.d";
import { useActor } from "./useActor";

export type FriendWithId = Friend & { id: string };

export function useGetAllFriends() {
  const { actor, isFetching } = useActor();
  return useQuery<FriendWithId[]>({
    queryKey: ["friends"],
    queryFn: async () => {
      if (!actor) return [];
      const friends = await actor.getAllFriends();
      return friends.map((f) => ({ ...f, id: f.phone }));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchFriends(searchTerm: string) {
  const { actor, isFetching } = useActor();
  return useQuery<FriendWithId[]>({
    queryKey: ["friends", "search", searchTerm],
    queryFn: async () => {
      if (!actor) return [];
      const friends = await actor.searchFriends(searchTerm);
      return friends.map((f) => ({ ...f, id: f.phone }));
    },
    enabled: !!actor && !isFetching && searchTerm.length > 0,
  });
}

export function useAddFriend() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (friend: Omit<Friend, "createdAt" | "updatedAt">) => {
      if (!actor) throw new Error("Not connected");
      const now = BigInt(Date.now()) * BigInt(1_000_000);
      const fullFriend: Friend = { ...friend, createdAt: now };
      const id = await actor.addFriend(fullFriend);
      return { id, friend: fullFriend };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
  });
}

export function useUpdateFriend() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      friend,
    }: { id: string; friend: Omit<Friend, "createdAt" | "updatedAt"> }) => {
      if (!actor) throw new Error("Not connected");
      const now = BigInt(Date.now()) * BigInt(1_000_000);
      const fullFriend: Friend = { ...friend, createdAt: now, updatedAt: now };
      await actor.updateFriend(id, fullFriend);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
  });
}

export function useDeleteFriend() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteFriend(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
  });
}
