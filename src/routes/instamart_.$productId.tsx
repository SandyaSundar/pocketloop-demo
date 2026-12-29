import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import { ProductDetailScreen } from "@/features/instamart/components/ProductDetailScreen";
import { productPageQueryOptions } from "@/features/instamart/data/instamart.repository";

export const Route = createFileRoute("/instamart_/$productId")({
  loader: async ({ context, params }) => {
    const page = await context.queryClient.ensureQueryData(
      productPageQueryOptions(params.productId),
    );
    if (!page) throw notFound();
    return { name: page.product.name, imageUrl: page.product.imageUrl };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Product — PocketLoop Instamart" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.name} — PocketLoop Instamart`;
    const description = `Get ${loaderData.name} delivered on campus in minutes, with pool deals and free pooled delivery.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPageRoute,
  errorComponent: ProductError,
  notFoundComponent: ProductNotFound,
});

function ProductPageRoute() {
  const { productId } = Route.useParams();
  const { data: page } = useSuspenseQuery(productPageQueryOptions(productId));
  if (!page) return <ProductNotFound />;
  // Remount per product so pack size and quantity start fresh.
  return <ProductDetailScreen key={productId} page={page} />;
}

function ProductNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">We couldn't find that product</p>
      <Link
        to="/instamart"
        className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
      >
        Back to Instamart
      </Link>
    </div>
  );
}

function ProductError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-headline-sm text-foreground">Couldn't load this product</p>
      <button
        type="button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
        className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
