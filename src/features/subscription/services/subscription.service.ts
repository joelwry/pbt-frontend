import { subscriptionRepository } from "@/features/subscription/repositories/subscription.repository";
import { MEMBERSHIP_TIERS } from "@/features/membership/tiers";
import type { CurrentMember, MembershipTier } from "@/features/session/types";
import type { SubscriptionSummary, Invoice } from "@/features/subscription/types";
import type { Pagination } from "@/types/api";
export interface InvoicesPage{items:Invoice[];pagination:Pagination}
export const subscriptionService={
 async getSubscription(member:CurrentMember):Promise<SubscriptionSummary>{const result=await subscriptionRepository.getCurrentSubscription();const current=result.data;const date=current?.endDate??member.subscriptionDate;const commitment=current?.commitmentEndDate;return{tier:member.membershipTier,cancelled:current?.cancelled??false,contractLabel:MEMBERSHIP_TIERS[member.membershipTier].contractLabel,clientId:member.clientId,nextBillingLabel:new Date(date).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),commitmentEndDate:commitment??null,commitmentEndLabel:commitment?new Date(commitment).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):null,canCancel:!!commitment&&new Date(commitment)<=new Date(),amountLabel:current?`£${current.amount.toLocaleString("en-GB")} + VAT/${current.billingCycle==="monthly"?"month":"year"}`:"—"};},
 async getInvoicesPage(page:number,limit:number):Promise<InvoicesPage>{const result=await subscriptionRepository.getInvoicesPage(page,limit);return{items:result.data,pagination:result.pagination};},
 async cancelSubscription(){return(await subscriptionRepository.cancelSubscription()).data.cancelled;},
 async createCheckoutSession(tier:MembershipTier,cycle:"monthly"|"annual",accepted:boolean){return(await subscriptionRepository.createCheckoutSession(tier,cycle,accepted)).data.checkoutUrl;},
 async downloadReceipt(id:string){return subscriptionRepository.downloadReceipt(id);}
};
