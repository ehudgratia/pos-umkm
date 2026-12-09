"use client";

import { Field, Input } from "@/components/ui/form";
import { FormDialog } from "@/components/ui/form-dialog";
import { saveCategoryAction } from "@/lib/categoryAction/actions";
import type { Category } from "@/types/models";

export function CategoryFormDialog({ category }: { category?: Category }) {
  return (
    <FormDialog
      triggerLabel={category ? "Ubah" : "Tambah kategori"}
      triggerVariant={category ? "outline" : "primary"}
      triggerSize={category ? "sm" : "default"}
      title={category ? "Ubah kategori" : "Tambah kategori"}
      submitLabel={category ? "Simpan perubahan" : "Tambah kategori"}
      action={saveCategoryAction.bind(null, category?.id ?? null)}
    >
      {(v) => (
        <Field label="Nama kategori" htmlFor="c-name">
          <Input id="c-name" name="name" required maxLength={255} defaultValue={v?.name ?? category?.name} />
        </Field>
      )}
    </FormDialog>
  );
}
