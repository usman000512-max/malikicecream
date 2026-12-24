import Image from "next/image";
export function AuthCard({ title, text, children, image = "/products/strawberry.webp", colour = "var(--color-pink)" }: { title: string; text?: string; children: React.ReactNode; image?: string; colour?: string }) {
  return (
    <div className="wrap max-w-5xl pb-20 pt-16 lg:pt-20"><div className="sheet grid overflow-hidden rounded-[48px] md:grid-cols-[1fr_1.1fr]">
      <div className="pointer-events-none relative hidden min-h-[34rem] overflow-hidden md:block" style={{ background: colour }}><Image src="/graphics/milk-splash.webp" alt="" width={1711} height={852} quality={65} sizes="480px" className="absolute -left-10 bottom-6 w-[130%] max-w-none" /><div className="absolute inset-[12%_8%_14%]"><Image src={image} alt="" fill quality={65} sizes="340px" className="object-contain" /></div></div>
      <div className="p-7 sm:p-12"><h1 className="h-lg">{title}</h1>{text && <p className="mt-3 text-lg text-soft">{text}</p>}<div className="mt-7">{children}</div></div>
    </div></div>
  );
}
