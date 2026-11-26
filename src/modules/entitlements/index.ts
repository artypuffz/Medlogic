/**
 * Public API of the `entitlements` module.
 *
 * Free/premium access decisions (single decision point for content gating).
 * The server-side `canAccess` decision is planned for milestone M2.
 */
export type { AccessTier } from "./domain/access-tier";
export { AccessBadge } from "./ui/access-badge";
