"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import type { Order } from "@/types/models";
// @ts-expect-error CSS side-effect imports are handled by the bundler.
import "./receipt.css";

type Width = "58" | "80";
const KEY = "receipt-width";

function savedWidth(): Width {
  try {
    return localStorage.getItem(KEY) === "80" ? "80" : "58";
  } catch {
    return "58"; // localStorage bisa ditolak (mode privat); cukup pakai default
  }
}

// Hanya dirender setelah pesanan tersimpan (client-side), jadi aman membaca localStorage di initial state.
export function ReceiptPrint({ order, businessName }: { order: Order; businessName: string }) {
  const [width, setWidth] = useState<Width>(savedWidth);

  function pick(w: Width) {
    setWidth(w);
    try {
      localStorage.setItem(KEY, w);
    } catch {}
  }

  return (
    <>
      <Select
        aria-label="Lebar kertas"
        value={width}
        onChange={(e) => pick(e.target.value as Width)}
        className="w-auto"
      >
        <option value="58">Kertas 58 mm</option>
        <option value="80">Kertas 80 mm</option>
      </Select>
      {/* Printer dipilih di dialog cetak browser; web tidak bisa mendaftar printer sendiri. */}
      <Button variant="outline" onClick={() => window.print()}>
        Cetak struk
      </Button>

      {createPortal(
        <div className="receipt-root" data-width={width}>
          <style>{`@page { size: ${width}mm auto; margin: 0; }`}</style>
          <div className="receipt">
            <p className="c b">{businessName}</p>
            <p className="c">{formatDateTime(order.created_at)}</p>
            <p className="c">Pesanan #{order.id}</p>
            <hr />
            {(order.items ?? []).map((it) => (
              <div key={it.id} style={{ marginBottom: "1mm" }}>
                <div>
                  {it.product_name} ({it.variant_name})
                </div>
                <div className="row">
                  <span>
                    {it.qty} x {formatRupiah(it.price)}
                  </span>
                  <span>{formatRupiah(Number(it.price) * it.qty)}</span>
                </div>
              </div>
            ))}
            <hr />
            <div className="row b">
              <span>TOTAL</span>
              <span>{formatRupiah(order.total)}</span>
            </div>
            <hr />
            <p className="c">Terima kasih</p>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}