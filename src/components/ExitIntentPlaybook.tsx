import { useEffect, useState } from "react";
import { OptInForm } from "@/components/OptInForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const SEEN_KEY = "scg_playbook_exit_seen";

/**
 * Last-chance capture: fires on desktop exit intent (cursor leaves the viewport
 * top) or, on touch devices, after 40s of engaged scrolling. Shown at most once
 * per browser.
 */
export function ExitIntentPlaybook() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(SEEN_KEY)) return;

    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      localStorage.setItem(SEEN_KEY, "1");
      setOpen(true);
      cleanup();
    };

    const onMouseOut = (e: MouseEvent) => {
      if (e.clientY <= 0 && !e.relatedTarget) fire();
    };

    const timer = window.setTimeout(() => {
      const scrolled =
        window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
      if (scrolled > 0.25) fire();
    }, 40000);

    const cleanup = () => {
      document.removeEventListener("mouseout", onMouseOut);
      window.clearTimeout(timer);
    };

    document.addEventListener("mouseout", onMouseOut);
    return cleanup;
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md border-border bg-background">
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold uppercase tracking-tighter">
            Before you go
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Take the Session Sweep Playbook with you — the 5–15 Gap and Power of 3 framework, written
          out in full. Free, no call required.
        </p>
        <OptInForm
          placement="exit-intent"
          buttonLabel="Send me the playbook"
          className="pt-2 [&_input]:py-3 sm:flex-col"
        />
      </DialogContent>
    </Dialog>
  );
}
