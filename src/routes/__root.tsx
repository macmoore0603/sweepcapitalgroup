import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ErrorComponentProps } from "@tanstack/react-router";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { HealthStatus } from "@/components/HealthStatus";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

function captureFirstTouchAttribution() {
  if (typeof window === "undefined") return;
  try {
    const STORAGE_KEY = "lnc_attribution";
    if (window.sessionStorage.getItem(STORAGE_KEY)) return;
    const url = new URL(window.location.href);
    const data: Record<string, string> = {
      landing_page: window.location.href,
    };
    if (document.referrer) data.referrer = document.referrer;
    for (const k of UTM_KEYS) {
      const v = url.searchParams.get(k);
      if (v) data[k] = v;
    }
    const refCode = url.searchParams.get("ref");
    if (refCode) data.ref = refCode;
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Sweep Capital Group — Futures Trading Education" },
      { name: "description", content: "Futures trading education from Sweep Capital Group in Johns Creek, GA: The Course and Course + Coaching. A written, risk-first process. Education, not advice." },
      { name: "author", content: "Sweep Capital Group" },
      { property: "og:title", content: "Sweep Capital Group — Futures Trading Education" },
      { property: "og:description", content: "Futures trading education from Sweep Capital Group in Johns Creek, GA: The Course and Course + Coaching. A written, risk-first process. Education, not advice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Sweep Capital Group — Futures Trading Education" },
      { name: "twitter:description", content: "Futures trading education from Sweep Capital Group in Johns Creek, GA: The Course and Course + Coaching. A written, risk-first process. Education, not advice." },
      { property: "og:image", content: "https://sweepcapitalgroup.com/og-card.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Sweep Capital Group — Futures trading education in Johns Creek, GA." },
      { name: "twitter:image", content: "https://sweepcapitalgroup.com/og-card.jpg" },
      { name: "twitter:image:alt", content: "Sweep Capital Group — Futures trading education in Johns Creek, GA." },
      { property: "og:site_name", content: "Sweep Capital Group" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;800&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:ital,wght@1,600;1,700&display=swap",
      },
    ],

    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Sweep Capital Group",
          url: "https://sweepcapitalgroup.com",
          logo: "https://sweepcapitalgroup.com/og-card.jpg",
          sameAs: ["https://instagram.com/sweepcapitalgroup"],
          description: "Futures trading education: The Course and Course + Coaching. Education, not financial advice.",
        }),
      },
      {
        src: "https://static.klaviyo.com/onsite/js/ThmCgD/klaviyo.js?company_id=ThmCgD",
        async: true,
        type: "text/javascript",
      },
      {
        type: "text/javascript",
        children: `!function(){if(!window.klaviyo){window._klOnsite=window._klOnsite||[];try{window.klaviyo=new Proxy({},{get:function(n,i){return"push"===i?function(){var n;(n=window._klOnsite).push.apply(n,arguments)}:function(){for(var n=arguments.length,o=new Array(n),w=0;w<n;w++)o[w]=arguments[w];var t="function"==typeof o[o.length-1]?o.pop():void 0,e=new Promise((function(n){window._klOnsite.push([i].concat(o,[function(i){t&&t(i),n(i)}]))}));return e}}})}catch(n){window.klaviyo=window.klaviyo||[],window.klaviyo.push=function(){var n;(n=window._klOnsite).push.apply(n,arguments)}}}}();`,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    captureFirstTouchAttribution();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster richColors theme="dark" position="top-right" />
      {import.meta.env.DEV ? (
        <div className="fixed bottom-3 left-3 z-[100]">
          <HealthStatus />
        </div>
      ) : null}
    </QueryClientProvider>
  );
}
