import { apiClient } from "@/lib/api-client";
import axios from "axios";
import type { ApiSuccess, ApiError } from "@/types/api";
import type { JoinFormValues } from "@/features/join/join-schema";
export interface CheckoutSessionResult { checkoutUrl: string; }
export function getJoinErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.data) return (error.response.data as Partial<ApiError>).message ?? "Something went wrong. Please try again.";
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
export const joinRepository = { async createSignupCheckout(values: JoinFormValues, referralCode?: string): Promise<ApiSuccess<CheckoutSessionResult>> { const {data}=await apiClient.post<ApiSuccess<CheckoutSessionResult>>("/billing/signup-checkout",{...values,referralCode}); return data; } };
