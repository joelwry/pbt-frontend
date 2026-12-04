import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, ApiPaginated } from "@/types/api";
import type { Invoice } from "@/features/subscription/types";
import type { MembershipTier } from "@/features/session/types";
export interface BackendSubscription { tier:"pathway"|"plus"|"mentorship"; status:"active"|"pending"|"cancelled"|"expired"; endDate:string; commitmentEndDate:string; minimumTermMonths:number; cancelled:boolean; amount:number; billingCycle:"monthly"|"annual"; }
export const subscriptionRepository={
 async getCurrentSubscription():Promise<ApiSuccess<BackendSubscription|null>>{const{data}=await apiClient.get<ApiSuccess<BackendSubscription|null>>("/subscriptions/current");return data;},
 async getInvoicesPage(page:number,limit:number):Promise<ApiPaginated<Invoice>>{const{data}=await apiClient.get<ApiPaginated<Invoice>>("/subscriptions/invoices",{params:{page,limit}});return data;},
 async cancelSubscription():Promise<ApiSuccess<{cancelled:boolean}>>{const{data}=await apiClient.post<ApiSuccess<{cancelled:boolean}>>("/subscriptions/cancel",{});return data;},
 async downloadReceipt(id:string):Promise<Blob>{const{data}=await apiClient.get<Blob>(`/subscriptions/invoices/${id}/receipt`,{responseType:"blob"});return data;},
 async createCheckoutSession(tier:MembershipTier,billingCycle:"monthly"|"annual",agreedToMinimumTerm:boolean):Promise<ApiSuccess<{checkoutUrl:string}>>{const{data}=await apiClient.post<ApiSuccess<{checkoutUrl:string}>>("/billing/checkout-session",{tier,billingCycle,agreedToMinimumTerm});return data;}
};
