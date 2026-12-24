import Image from "next/image";
import Link from "next/link";
import { Badge, Price, Stars } from "@/components/ui/bits";
import type { Product } from "@/services/catalogue";
import { CardButtons, WishButton } from "./card-buttons";

/** Rendered on the server. Only the buttons ship JavaScript. */
export function ProductCard({ product, priority, level = 3 }: { product: Product; priority?: boolean; level?: 2 | 3 }) {
  const single = product.variants.length === 1;
  const image = product.images[0];
  const Title = `h${level}` as "h2" | "h3";
  return (
    <article data-card className="group relative flex flex-col">
      <div className="relative">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden prefetch={false} className="relative isolate block aspect-[4/5] overflow-hidden rounded-card" style={{ background: product.flavour?.colour ?? "#FFDBE8" }}>
          {/* A paler pool behind the cup keeps purple packaging clear of dark flavour colours */}
          <span aria-hidden className="absolute -bottom-[18%] left-1/2 h-[70%] w-[130%] -translate-x-1/2 rounded-[50%] bg-white/25" />
          {image && <span className="cup-shadow absolute inset-x-[7%] bottom-[7%] top-[9%] z-0 transition-transform duration-500 ease-out group-hover:-rotate-2 group-hover:scale-[1.05]">
            <Image src={image.url} alt="" fill sizes="(min-width:1280px) 260px, (min-width:1024px) 20vw, (min-width:768px) 28vw, 40vw" quality={65} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} className={`object-contain object-bottom ${product.in_stock ? "" : "grayscale-[.7]"}`} /></span>}
        </Link>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {!product.in_stock ? <Badge tone="plain">Sold out</Badge> : product.is_bestseller && <Badge tone="plain">Best seller</Badge>}
        </div>
        <WishButton id={product.id} name={product.name} className="absolute right-2.5 top-2.5 bg-white hover:!bg-blush" />
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <Title className="text-xl leading-tight sm:text-[1.4rem]"><Link href={`/product/${product.slug}`} className="hover:underline">{product.name}</Link></Title>
        <p className="mt-1 text-[0.95rem] leading-snug text-soft">{product.short_description}</p>
        <Stars value={product.rating} count={product.review_count} className="mt-1" />
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <Price paise={product.price_from} from={!single} className="text-xl leading-tight" />
          <CardButtons slug={product.slug} name={product.name} only={single ? product.variants[0].id : null} inStock={product.in_stock} />
        </div>
      </div>
    </article>
  );
}
