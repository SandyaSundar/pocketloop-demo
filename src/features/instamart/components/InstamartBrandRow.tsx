export function InstamartBrandRow({ deliveryEta }: { deliveryEta: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <svg
          className="h-9 w-8 shrink-0 text-primary"
          viewBox="0 0 24 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 1C6.48 1 2 5.48 2 11c0 6.8 10 15.5 10 15.5S22 17.8 22 11c0-5.52-4.48-10-10-10z"
            fill="currentColor"
          />
          <path
            className="fill-primary-foreground"
            d="M14.7 8.4c-.35-.8-1.2-1.25-2.35-1.25-1.35 0-2.35.65-2.35 1.7 0 .9.65 1.35 2.05 1.7l.85.2c1.35.35 2.15.9 2.15 2.05 0 1.35-1.2 2.25-2.9 2.25-1.45 0-2.6-.55-3.05-1.6l1.35-.6c.3.6.9.95 1.7.95.9 0 1.45-.35 1.45-.9 0-.45-.35-.8-1.25-1.05l-.85-.2c-1.45-.35-2.45-1-2.45-2.25 0-1.35 1.25-2.35 3.05-2.35 1.35 0 2.45.55 2.9 1.45l-1.3.6z"
          />
        </svg>
        <div className="flex flex-col leading-none">
          <span className="font-display text-label-sm tracking-wider text-promo-foreground uppercase">
            SWIGGY
          </span>
          <span className="font-display text-headline-lg-mobile leading-none text-pool">
            instamart
          </span>
        </div>
      </div>

      <div className="flex flex-col items-end leading-tight">
        <span className="font-display text-title-md text-promo-foreground tabular-nums">
          {deliveryEta}
        </span>
        <span className="text-body-sm text-muted-foreground">Groceries delivered in mins</span>
      </div>
    </div>
  );
}
