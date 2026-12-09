import { z } from "zod";

export const BUDGET_OPTIONS = [
  "Under ₹25,000 / <$500",
  "₹25,000 – ₹75,000 / $500 – $1.5k",
  "₹75,000 – ₹2,00,000 / $1.5k – $3k",
  "₹2,00,000+ / $3k+",
  "Not sure yet — let's discuss",
] as const;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160, "Email address is too long."),
  project: z
    .string()
    .trim()
    .min(12, "Tell me a bit about what you're building (at least 12 characters).")
    .max(2000, "Message must be 2,000 characters or fewer."),
  budget: z.enum(BUDGET_OPTIONS, {
    message: "Please select an estimated budget range.",
  }),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
export type ContactFieldErrors = Partial<Record<keyof ContactFormValues, string>>;

export const CONTACT_EMAIL = "richardsdakarapu19@gmail.com";

export function buildContactMailtoUrl(values: ContactFormValues): string {
  const subject = `Project inquiry from ${values.name} (${values.budget})`;
  const body = [
    `Hi Richards,`,
    ``,
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Budget range: ${values.budget}`,
    ``,
    `What I'm building:`,
    values.project,
  ].join("\n");

  const params = new URLSearchParams({ subject, body });
  return `mailto:${CONTACT_EMAIL}?${params.toString().replace(/\+/g, "%20")}`;
}
