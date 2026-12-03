import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { createCheckoutSession } from "@/lib/checkout.functions";
import { useEffect, useState } from 'react';
import type { Stripe } from '@stripe/stripe-js';

interface Props {
  priceId: string;
  customerEmail?: string;
  returnUrl?: string;
  referralCode?: string;
}

export function StripeEmbeddedCheckout({ priceId, customerEmail, returnUrl, referralCode }: Props) {
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    getStripe().then((client) => {
      if (active) setStripe(client);
    }).catch(() => { if (active) setError('Payments are temporarily unavailable. Please contact us to enroll.'); });
    return () => { active = false; };
  }, []);
  const fetchClientSecret = async (): Promise<string> => {
    try {
      const secret = await createCheckoutSession({
      data: {
        priceId,
        customerEmail,
        returnUrl:
          returnUrl ||
          `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
        environment: await getStripeEnvironment(),
        referralCode,
      },
    });
    if (!secret) throw new Error("Failed to create checkout session");
    return secret;
    } catch (cause) {
      setError('Payments are temporarily unavailable for this program. Please contact us to enroll.');
      throw cause;
    }
  };

  if (error) {
    return (
      <div role="alert" className="px-6 py-8 text-foreground">
        <p>{error}</p>
        <p className="mt-4 text-sm text-muted-foreground">
          Nothing was charged. The fastest way to enroll right now:
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <a
            href="/call"
            className="bg-foreground px-5 py-3 text-center text-[11px] font-extrabold uppercase tracking-widest text-background hover:bg-accent"
          >
            Book a free 15-min call
          </a>
          <a
            href="tel:+14782978388"
            className="border border-border px-5 py-3 text-center text-[11px] font-extrabold uppercase tracking-widest hover:bg-white/5"
          >
            Call (478) 297-8388
          </a>
        </div>
      </div>
    );
  }
  if (!stripe) return <p role="status" className="py-8 text-muted-foreground">Loading checkout…</p>;

  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={stripe} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
