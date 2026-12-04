import type { MembershipTier } from "@/features/session/types";
export interface SubscriptionSummary { tier:MembershipTier; cancelled:boolean; contractLabel:string; clientId:string; nextBillingLabel:string; commitmentEndDate:string|null; commitmentEndLabel:string|null; canCancel:boolean; amountLabel:string; }
export type InvoiceStatus="Paid"|"Pending"|"Failed";
export interface Invoice{id:string;invoiceNumber:string;dateLabel:string;amountLabel:string;status:InvoiceStatus;}
