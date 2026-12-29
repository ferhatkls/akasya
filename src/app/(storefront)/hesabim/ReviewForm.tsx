"use client";
import { useActionState, useState } from "react";
import { publishReview } from "@/app/actions/reviews";

export default function ReviewForm({ item }: { item: string }) {
  const [error, submit, busy] = useActionState(publishReview, "");
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  return (
    <details className="my-2">
      <summary className="cursor-pointer underline">Ürünü değerlendir</summary>
      <form action={submit} className="mt-3 space-y-3">
        <input type="hidden" name="item" value={item} />
        <fieldset>
          <legend>Puanınız</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer">
                <input
                  type="radio"
                  className="peer sr-only"
                  name="stars"
                  value={n}
                  aria-label={n + " yıldız"}
                  required
                  checked={stars === n}
                  onChange={() => setStars(n)}
                />
                <span
                  aria-hidden
                  className="inline-block text-3xl peer-focus-visible:outline"
                  style={{ color: stars >= n ? "#9c501e" : "#786c60" }}
                >
                  {stars >= n ? "★" : "☆"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          Yorumunuz
          <textarea
            name="body"
            rows={3}
            required
            maxLength={1500}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <small>
          Yorumunuz doğrudan yayınlanır. Lütfen kişisel bilgi paylaşmayın.
        </small>
        <button className="cta" disabled={busy}>
          {busy ? "Yayınlanıyor…" : "Yorumu yayınla"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </details>
  );
}
