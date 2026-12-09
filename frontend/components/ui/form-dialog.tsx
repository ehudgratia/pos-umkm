"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form";
import { initialFormState, type FormState } from "@/types/api";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Body({
  action,
  submitLabel,
  onSuccess,
  children,
}: {
  action: Action;
  submitLabel: string;
  onSuccess: () => void;
  children: (values: Record<string, string> | undefined) => React.ReactNode;
}) {
  const [state, formAction, pending] = React.useActionState(action, initialFormState);
  const handled = React.useRef<FormState | null>(null);

  React.useEffect(() => {
    if (state.status === "success" && handled.current !== state) {
      handled.current = state;
      toast.success(state.message);
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {children(state.values)}
      <FormMessage message={state.status === "error" ? state.message : ""} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}

/** Dialog berisi formulir Server Action. Isinya dibuat ulang tiap dibuka, jadi tidak membawa sisa isian lama. */
export function FormDialog({
  triggerLabel,
  triggerVariant = "outline",
  triggerSize = "sm",
  title,
  description,
  submitLabel,
  action,
  children,
}: {
  triggerLabel: string;
  triggerVariant?: "primary" | "outline";
  triggerSize?: "default" | "sm";
  title: string;
  description?: string;
  submitLabel: string;
  action: Action;
  children: (values: Record<string, string> | undefined) => React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size={triggerSize}>
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent title={title} description={description}>
        <Body action={action} submitLabel={submitLabel} onSuccess={close}>
          {children}
        </Body>
      </DialogContent>
    </Dialog>
  );
}
