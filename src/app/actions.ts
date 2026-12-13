
"use server";

import { registrationSchema } from "@/lib/validation";

export type FormState = {
  success: boolean;
  message: string;
};

export async function submitRegistration(
  previousState: FormState,
  formData: FormData
): Promise<FormState> {
  const result = registrationSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    course: formData.get("course"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  // Server-side validation passed.
  // Database storage can be added in a future step.

  return {
    success: true,
    message: "Registration completed successfully!",
  };
}
