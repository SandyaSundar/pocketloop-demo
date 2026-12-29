import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import { cn } from "@/lib/utils";

import { shopkeeperRepository } from "../data/shopkeeper.repository";
import { RACK_OPTIONS, applicationProblem, mobileDigits } from "../rules";
import type { RackSize } from "../types";
import { MobilePrefix, SHOP_INPUT, SHOP_INPUT_BOX, SHOP_PAGE } from "./ShopkeeperParts";

const LABEL = "font-display text-[12px] font-bold";
const FORM_ID = "shop-application";

export function ShopkeeperApplicationScreen() {
  const navigate = useNavigate();
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [location, setLocation] = useState("");
  const [rackSize, setRackSize] = useState<RackSize>("small");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const application = { shopName, ownerName, mobile, location, rackSize, photoName };
    const problem = applicationProblem(application);
    if (problem) {
      toast.error(problem);
      return;
    }
    setBusy(true);
    try {
      await shopkeeperRepository.submitApplication(application);
      toast.success("Application submitted", {
        description: "We will share your Partner ID once your shop is approved.",
      });
      void navigate({ to: "/shopkeeper" });
    } catch {
      toast.error("Couldn't send your application. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${SHOP_PAGE} justify-between`}>
      <div className="flex flex-col gap-4 px-4 pt-4 pb-5">
        <header className="flex items-center gap-3">
          <Link
            to="/shopkeeper"
            aria-label="Back to sign in"
            className="-ml-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary"
          >
            <MaterialIcon name="arrow_back_ios_new" className="text-[20px]" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-display text-[19px] leading-tight font-bold">
              Partner Application
            </h1>
            <p className="mt-0.5 text-[12px] leading-tight text-muted-foreground">
              Swiggy Shelf Network
            </p>
          </div>
        </header>

        <div className="flex items-center gap-2.5 rounded-xl border border-pocket-border bg-promo px-3.5 py-3">
          <MaterialIcon name="monetization_on" filled className="shrink-0 text-[22px] text-coin" />
          <p className="text-[12.5px] leading-snug">
            <strong className="font-bold text-promo-foreground">Earn extra income</strong> from
            spare shelf space
          </p>
        </div>

        <section className="flex flex-col gap-3.5 rounded-2xl border border-border/80 bg-background p-4 shadow-md">
          <h2 className="font-display text-[18px] leading-snug font-bold">Shop Details</h2>

          <form id={FORM_ID} onSubmit={submit} noValidate className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="shop-name" className={LABEL}>
                Shop Name
              </label>
              <div className={SHOP_INPUT_BOX}>
                <input
                  id="shop-name"
                  type="text"
                  maxLength={80}
                  value={shopName}
                  onChange={(event) => setShopName(event.target.value)}
                  placeholder="e.g., Balaji General Stores"
                  className={SHOP_INPUT}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="owner-name" className={LABEL}>
                Owner Full Name
              </label>
              <div className={SHOP_INPUT_BOX}>
                <input
                  id="owner-name"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={ownerName}
                  onChange={(event) => setOwnerName(event.target.value)}
                  placeholder="Enter full name"
                  className={SHOP_INPUT}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="app-mobile" className={LABEL}>
                Mobile Number
              </label>
              <div className={SHOP_INPUT_BOX}>
                <MobilePrefix />
                <input
                  id="app-mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={mobile}
                  onChange={(event) => setMobile(mobileDigits(event.target.value))}
                  placeholder="98765 43210"
                  className={`${SHOP_INPUT} tabular-nums`}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="shop-location" className={LABEL}>
                Shop Location / Gate
              </label>
              <div className={`${SHOP_INPUT_BOX} gap-2`}>
                <MaterialIcon name="location_on" className="shrink-0 text-[18px]" />
                <input
                  id="shop-location"
                  type="text"
                  maxLength={120}
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Near Saveetha Gate, Chennai"
                  className={SHOP_INPUT}
                />
              </div>
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className={`${LABEL} mb-2`}>Available Spare Shelf Space</legend>
              <div className="flex flex-wrap items-center gap-1.5">
                {RACK_OPTIONS.map((option) => {
                  const selected = option.id === rackSize;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setRackSize(option.id)}
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded-full border px-2 py-1.5 text-[10.5px] whitespace-nowrap transition-colors",
                        selected
                          ? "border-coin/60 bg-promo font-semibold"
                          : "border-border bg-secondary font-medium",
                      )}
                    >
                      {option.label}
                      {selected && <MaterialIcon name="check" className="text-[12px] text-coin" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </form>
        </section>

        <section className="flex items-center justify-between gap-2.5 rounded-2xl border border-border/80 bg-background p-3.5 shadow-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pocket-border/40 bg-promo">
            <MaterialIcon name="photo_camera" className="text-[20px] text-primary" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[13px] leading-tight font-bold">
              Upload Shop Front Photo
            </p>
            <p className="mt-0.5 truncate text-[11px] leading-snug text-muted-foreground">
              {photoName ?? "Helps us verify location faster"}
            </p>
          </div>
          <label className="shrink-0 cursor-pointer rounded-lg border border-coin/60 bg-background px-2.5 py-1.5 font-display text-[11.5px] font-semibold whitespace-nowrap text-promo-foreground transition-colors focus-within:ring-2 focus-within:ring-primary hover:bg-promo">
            {photoName ? "Change Photo" : "+ Add Photo"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => setPhotoName(event.target.files?.[0]?.name ?? null)}
            />
          </label>
        </section>
      </div>

      <footer className="sticky bottom-0 flex flex-col items-center gap-2 border-t border-border/60 bg-background px-4 pt-3 pb-4">
        <button
          type="submit"
          form={FORM_ID}
          disabled={busy}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-3.5 font-display text-[15px] font-bold text-primary-foreground shadow-sm transition-colors hover:bg-promo-foreground disabled:opacity-60"
        >
          {busy ? "Sending…" : "Submit Application"}
          <MaterialIcon name="arrow_forward" className="text-[18px]" />
        </button>
        <p className="text-center text-[11.5px] text-muted-foreground">
          Swiggy team verifies within 24 hours
        </p>
      </footer>
    </div>
  );
}
