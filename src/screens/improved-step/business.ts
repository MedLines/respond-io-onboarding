/** The business name the Inbox shows, from the setup answers. Setup prefills it, so the fallback is only for an empty answer. */
import { useOnboarding } from "@/lib/onboarding-store";

export const DEFAULT_BUSINESS = "Nilewood";

export function useBusinessName() {
  return useOnboarding().answers.businessName.trim() || DEFAULT_BUSINESS;
}
