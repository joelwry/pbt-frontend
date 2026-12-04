import { z } from "zod";
const meetsStrength = (password: string) => password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[^A-Za-z]/.test(password);
const strengthMessage = "Use at least 8 characters, including uppercase and lowercase letters and a number or symbol";
const setPasswordSchema = z.object({ password: z.string().refine(meetsStrength, strengthMessage), confirmPassword: z.string().min(1, "Confirm your password") }).refine((data) => data.password === data.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });
export type SetPasswordValues = z.infer<typeof setPasswordSchema>;
