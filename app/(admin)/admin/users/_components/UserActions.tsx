"use client";

import { useMutation } from "@tanstack/react-query";
import { MoreHorizontalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import type { Role, SessionUser } from "@/types/user";

type Action =
  | { kind: "status"; value: "ACTIVE" | "SUSPENDED" }
  | { kind: "role"; value: Role };

const ROLE_LABEL: Record<Role, string> = {
  PLAYER: "player",
  OWNER: "owner",
  ADMIN: "admin",
};

// Suspend / activate and change role, each confirmed in a dialog first.
export function UserActions({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [action, setAction] = useState<Action | null>(null);
  const name = user.profile?.name ?? user.email;

  const save = useMutation({
    mutationFn: (a: Action) =>
      clientFetch(`/users/${user.id}/${a.kind}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ [a.kind]: a.value }),
      }),
    onSuccess: (_r, a) => {
      setAction(null);
      toast.success(
        a.kind === "role"
          ? `${name} is now ${ROLE_LABEL[a.value]}`
          : a.value === "SUSPENDED"
            ? `${name} is suspended`
            : `${name} is active again`,
      );
      router.refresh();
    },
    onError: (err) =>
      toast.error("User not updated", { description: err.message }),
  });

  const suspend = user.status === "ACTIVE";
  const text = !action
    ? ""
    : action.kind === "status"
      ? action.value === "SUSPENDED"
        ? `${name} is logged out of every device and can't log in until you activate the account again.`
        : `${name} can log in and book again.`
      : `${name} becomes ${ROLE_LABEL[action.value]} on their next request and only sees that area of the app.`;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Actions for ${name}`}
          >
            <MoreHorizontalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() =>
              setAction({
                kind: "status",
                value: suspend ? "SUSPENDED" : "ACTIVE",
              })
            }
          >
            {suspend ? "Suspend" : "Activate"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Change role</DropdownMenuLabel>
          {(["PLAYER", "OWNER", "ADMIN"] as const)
            .filter((r) => r !== user.role)
            .map((r) => (
              <DropdownMenuItem
                key={r}
                onSelect={() => setAction({ kind: "role", value: r })}
              >
                Make {ROLE_LABEL[r]}
              </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={action !== null}
        onOpenChange={(o) => !o && setAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {action?.kind === "role"
                ? `Make ${name} ${ROLE_LABEL[action.value]}?`
                : action?.value === "SUSPENDED"
                  ? `Suspend ${name}?`
                  : `Activate ${name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>{text}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep as is</AlertDialogCancel>
            <Button
              variant={
                action?.value === "SUSPENDED" ? "destructive" : "default"
              }
              disabled={save.isPending}
              onClick={() => action && save.mutate(action)}
            >
              {save.isPending && <Spinner data-icon="inline-start" />}
              Confirm
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
