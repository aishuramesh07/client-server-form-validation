
import { z } from "zod";

export const personalSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().regex(/^[0-9]{10}$/, "Phone number must contain exactly 10 digits"),
});

export const academicSchema = z.object({
  course: z.string().min(1, "Please select your course"),
});

export const registrationSchema = personalSchema.extend({
  course: academicSchema.shape.course,
});
