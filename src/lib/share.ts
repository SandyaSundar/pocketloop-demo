import { toast } from "sonner";

/** Opens the device share sheet for the current page, or copies its link. */
export async function sharePage(title: string) {
  const url = window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    }
  } catch (error) {
    // Closing the share sheet is not a failure.
    if (error instanceof DOMException && error.name === "AbortError") return;
    toast.error("Couldn't share the link. Try again.");
  }
}
