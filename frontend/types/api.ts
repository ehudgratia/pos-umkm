export type ApiEnvelope<T> = {
  status: boolean;
  message?: string;
  data?: T;
  total?: number;
};

export type Paged<T> = { items: T[]; total: number };

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; message: string; status: number };

export type FormState = {
  status: "idle" | "success" | "error";
  message: string;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle", message: "" };
