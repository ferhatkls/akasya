"use client";

export default function Question({ text }: { text: string }) {
  return (
    <summary
      className="flex items-center justify-between list-none gap-4 cursor-pointer p-5 font-headline text-lg leading-tight"
      onMouseDown={(event) => {
        // Suppress only the browser's multi-click word/paragraph selection.
        if (event.button === 0 && event.detail > 1 && !event.shiftKey) {
          event.preventDefault();
        }
      }}
      onClick={(event) => {
        const selection = window.getSelection();
        if (
          event.detail === 1 &&
          selection &&
          !selection.isCollapsed &&
          event.currentTarget.contains(selection.anchorNode)
        ) {
          event.preventDefault();
        }
      }}
    >
      {text}
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        className="shrink-0 text-[#973727] group-open:rotate-45"
      >
        <path d="M5 12h14M12 5v14" stroke="currentColor" strokeWidth="2" />
      </svg>
    </summary>
  );
}
