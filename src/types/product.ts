export type Product = Awaited<
  ReturnType<typeof import("@/lib/db").catalog>
>["products"][number];
