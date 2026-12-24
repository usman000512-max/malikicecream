"use client";
import { Copy } from "lucide-react";
import { useShop } from "@/components/cart/shop-provider";
export function CopyCode({ code }: { code: string }) {
  const { toast } = useShop();
  return <button type="button" className="btn flex-none border-2 border-dashed border-ink bg-white" onClick={async () => { try { await navigator.clipboard.writeText(code); toast(`${code} copied. Paste it in your cart.`); } catch { toast(`Type ${code} in your cart.`); } }} aria-label={`Copy code ${code}`}>{code}<Copy size={17} aria-hidden /></button>;
}
