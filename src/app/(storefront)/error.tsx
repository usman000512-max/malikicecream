"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap max-w-xl py-24 text-center" role="alert"><h1 className="h-lg">Something went wrong on our side</h1><p className="mt-4 text-lg">Your cart is safe. Try again, and if it keeps happening, tell us what you were doing.</p><button type="button" onClick={reset} className="btn btn-pink mt-7">Try again</button></div>;
}
