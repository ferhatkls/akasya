"use client";
import { useActionState } from "react";
import { moderateReview } from "@/app/actions/reviews";

export default function ReviewControl({
  item,
  hidden,
}: {
  item: string;
  hidden: boolean;
}) {
  const [error, submit, busy] = useActionState(moderateReview, "");
  return (
    <form action={submit}>
      <input type="hidden" name="item" value={item} />
      <input type="hidden" name="mode" value={hidden ? "show" : "hide"} />
      <button className="tool" disabled={busy}>
        {hidden ? "Tekrar yayınla" : "Yayından kaldır"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
