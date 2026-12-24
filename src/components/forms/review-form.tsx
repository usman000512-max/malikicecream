"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { reviewAction } from "@/app/actions";
import { ActionForm, Field } from "./form";

export function ReviewForm({ products }: { products: { id: string; name: string }[] }) {
  const [rating, setRating] = useState(0);
  return (
    <ActionForm action={reviewAction} submit="Send review">
      {(state) => (<>
        {products.length === 1 ? <input type="hidden" name="product_id" value={products[0].id} /> : <Field as="select" name="product_id" label="Which one did you have?" state={state} required>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Field>}
        <fieldset aria-describedby="rating-error"><legend className="label">Your rating</legend>
          <div className="flex">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="grid h-11 w-11 place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-violet"><input type="radio" name="rating" value={n} className="sr-only" onChange={() => setRating(n)} aria-invalid={state.errors?.rating ? true : undefined} /><Star aria-hidden size={30} className={n <= rating ? "fill-mango text-[#a86f00]" : "text-[#7b6d93]"} /><span className="sr-only">{n} out of 5</span></label>)}</div>
          {state.errors?.rating && <p id="rating-error" className="text-sm font-semibold text-bad">{state.errors.rating}</p>}
        </fieldset>
        <Field as="textarea" name="body" label="Your review" state={state} required maxLength={1000} />
      </>)}
    </ActionForm>
  );
}
