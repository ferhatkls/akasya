export default function Icon({ name }: { name: string }) {
  return (
    <span aria-hidden className="material-symbols-outlined">
      {name}
    </span>
  );
}
