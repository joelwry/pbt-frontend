# PBT client links and testing notes

## Dashboard links

Set the official destinations in `src/features/dashboard/dashboard-links.ts`:

- `youtube`: official PBT YouTube channel URL
- `gettingStartedGuide`: the Google Drive guide URL (share as view-only / anyone with the link if it is intended for all members).

The dashboard automatically displays the links once these values are supplied.

## Subscription prices shown to existing members

The catalogue prices are fetched from the backend pricing endpoint. The existing subscription amount is the agreed amount stored from the original Stripe checkout. The page displays both separately; existing members' Stripe price is not silently changed. Pathway new monthly signups use a four-month minimum commitment; Plus remains six months and Masterplan/Mentorship remains twelve months pending the client's clarification. Annual plans carry twelve months.

## Resource preview

Member previews and downloads are requested through the backend API using signed short-lived access URLs. Keep `NEXT_PUBLIC_API_BASE_URL` pointing to the Express API origin including `/api/v1`; do not use the frontend origin. Local files must be served by the protected resource endpoint, not a public static upload path.

## PBT Resource Library image

Admins can paste an optional thumbnail image URL in each resource editor. The image appears on that resource's card. The client's separate example image for the Resource Library Hub tab was not included in the supplied files, so this implements per-resource card images rather than recreating an unavailable Hub layout reference.
