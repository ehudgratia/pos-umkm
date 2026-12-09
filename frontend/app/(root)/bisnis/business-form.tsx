"use client";

import { Field, Input, Textarea } from "@/components/ui/form";
import { FormDialog } from "@/components/ui/form-dialog";
import { saveBusinessAction } from "@/lib/businessAction/actions";
import type { Business } from "@/types/models";

export function BusinessFormDialog({ business }: { business?: Business }) {
  const id = business?.id ?? null;
  return (
    <FormDialog
      triggerLabel={business ? "Ubah" : "Tambah bisnis"}
      triggerVariant={business ? "outline" : "primary"}
      triggerSize={business ? "sm" : "default"}
      title={business ? "Ubah bisnis" : "Tambah bisnis"}
      submitLabel={business ? "Simpan perubahan" : "Buat bisnis"}
      action={saveBusinessAction.bind(null, id)}
    >
      {(v) => (
        <>
          <Field label="Nama bisnis" htmlFor="b-name">
            <Input id="b-name" name="name" required maxLength={255} defaultValue={v?.name ?? business?.name} />
          </Field>
          <Field label="Deskripsi (opsional)" htmlFor="b-desc">
            <Textarea id="b-desc" name="description" defaultValue={v?.description ?? business?.description ?? ""} />
          </Field>
          <Field label="URL gambar (opsional)" htmlFor="b-img" hint="Alamat lengkap diawali http:// atau https://">
            <Input
              id="b-img"
              name="image_url"
              type="url"
              maxLength={2048}
              defaultValue={v?.image_url ?? business?.image_url ?? ""}
            />
          </Field>
        </>
      )}
    </FormDialog>
  );
}
