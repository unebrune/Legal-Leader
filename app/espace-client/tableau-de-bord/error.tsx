"use client";

import PortalErrorView from "@/components/portail/PortalErrorView";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <PortalErrorView reset={reset} />;
}
