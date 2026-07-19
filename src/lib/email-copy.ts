import { siteConfig } from "@/lib/seo";

export function verificationEmail(url: string) {
  return `Welcome to ${siteConfig.name}. Verify your email to secure your AI workforce workspace: ${url}`;
}

export function passwordResetEmail(url: string) {
  return `Reset your ${siteConfig.name} password using this secure link: ${url}. The link expires soon. If you did not request it, ignore this message.`;
}
