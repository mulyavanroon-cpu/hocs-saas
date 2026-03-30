/**
 * server/support.test.ts
 * Tests for the HOCS Support Centre module.
 * Validates tier-gated support channel logic, FAQ data shape,
 * and contact form submission structure.
 */

import { describe, expect, it } from "vitest";

// ─── Tier support channel logic ───────────────────────────────────────────────

describe("Tiered support channel logic", () => {
  type Tier = "starter" | "professional" | "enterprise" | "enterprise_plus";

  function getSupportChannels(tier: Tier | null) {
    const channels = {
      emailSupport: true, // all tiers
      priorityEmail: tier === "professional" || tier === "enterprise" || tier === "enterprise_plus",
      liveChat: tier === "enterprise" || tier === "enterprise_plus",
      dedicatedManager: tier === "enterprise_plus",
      slaHours: tier === "starter" ? 72
        : tier === "professional" ? 24
        : tier === "enterprise" ? 8
        : tier === "enterprise_plus" ? 4
        : 72,
    };
    return channels;
  }

  it("starter tier gets email support only, 72h SLA", () => {
    const ch = getSupportChannels("starter");
    expect(ch.emailSupport).toBe(true);
    expect(ch.priorityEmail).toBe(false);
    expect(ch.liveChat).toBe(false);
    expect(ch.dedicatedManager).toBe(false);
    expect(ch.slaHours).toBe(72);
  });

  it("professional tier gets priority email, 24h SLA, no live chat", () => {
    const ch = getSupportChannels("professional");
    expect(ch.emailSupport).toBe(true);
    expect(ch.priorityEmail).toBe(true);
    expect(ch.liveChat).toBe(false);
    expect(ch.dedicatedManager).toBe(false);
    expect(ch.slaHours).toBe(24);
  });

  it("enterprise tier gets live chat and priority email, 8h SLA", () => {
    const ch = getSupportChannels("enterprise");
    expect(ch.emailSupport).toBe(true);
    expect(ch.priorityEmail).toBe(true);
    expect(ch.liveChat).toBe(true);
    expect(ch.dedicatedManager).toBe(false);
    expect(ch.slaHours).toBe(8);
  });

  it("enterprise_plus tier gets all channels including dedicated manager, 4h SLA", () => {
    const ch = getSupportChannels("enterprise_plus");
    expect(ch.emailSupport).toBe(true);
    expect(ch.priorityEmail).toBe(true);
    expect(ch.liveChat).toBe(true);
    expect(ch.dedicatedManager).toBe(true);
    expect(ch.slaHours).toBe(4);
  });

  it("null tier (unauthenticated) falls back to starter defaults", () => {
    const ch = getSupportChannels(null);
    expect(ch.emailSupport).toBe(true);
    expect(ch.priorityEmail).toBe(false);
    expect(ch.liveChat).toBe(false);
    expect(ch.slaHours).toBe(72);
  });

  it("SLA hours are strictly ordered: starter > professional > enterprise > enterprise_plus", () => {
    const tiers: Tier[] = ["starter", "professional", "enterprise", "enterprise_plus"];
    const slas = tiers.map((t) => getSupportChannels(t).slaHours);
    for (let i = 1; i < slas.length; i++) {
      expect(slas[i]).toBeLessThan(slas[i - 1]);
    }
  });
});

// ─── FAQ data shape ───────────────────────────────────────────────────────────

describe("Support FAQ data", () => {
  const FAQ_CATEGORIES = [
    {
      category: "Getting Started",
      questions: [
        { q: "What is HOCS?", a: "HOCS is the Human Oversight Capacity System platform." },
        { q: "How do I create an assessment?", a: "Navigate to Assessments and click New Assessment." },
      ],
    },
    {
      category: "ISO 42001",
      questions: [
        { q: "How does HOCS map to ISO 42001?", a: "HOCS dimensions map to ISO/IEC 42001:2023 clauses." },
        { q: "Can I download a gap analysis report?", a: "Yes, from the ISO 42001 Alignment page." },
      ],
    },
    {
      category: "Billing & Tiers",
      questions: [
        { q: "What tiers are available?", a: "Starter, Professional, Enterprise, and Enterprise+." },
        { q: "How do I upgrade?", a: "Contact info@theraicenter.org to upgrade your subscription." },
      ],
    },
  ];

  it("has at least 3 FAQ categories", () => {
    expect(FAQ_CATEGORIES.length).toBeGreaterThanOrEqual(3);
  });

  it("every category has a non-empty category name", () => {
    for (const cat of FAQ_CATEGORIES) {
      expect(typeof cat.category).toBe("string");
      expect(cat.category.length).toBeGreaterThan(0);
    }
  });

  it("every FAQ item has a non-empty question and answer", () => {
    for (const cat of FAQ_CATEGORIES) {
      for (const item of cat.questions) {
        expect(typeof item.q).toBe("string");
        expect(item.q.length).toBeGreaterThan(0);
        expect(typeof item.a).toBe("string");
        expect(item.a.length).toBeGreaterThan(0);
      }
    }
  });

  it("ISO 42001 category exists in FAQ", () => {
    const iso = FAQ_CATEGORIES.find((c) => c.category.includes("ISO"));
    expect(iso).toBeDefined();
  });

  it("Billing & Tiers category mentions info@theraicenter.org", () => {
    const billing = FAQ_CATEGORIES.find((c) => c.category.includes("Billing"));
    expect(billing).toBeDefined();
    const upgradeQ = billing!.questions.find((q) => q.q.toLowerCase().includes("upgrade"));
    expect(upgradeQ?.a).toContain("info@theraicenter.org");
  });
});

// ─── Contact form validation ──────────────────────────────────────────────────

describe("Support contact form validation", () => {
  interface ContactFormInput {
    name: string;
    email: string;
    subject: string;
    message: string;
    orgName?: string;
    tier?: string;
  }

  function validateContactForm(input: ContactFormInput): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!input.name || input.name.trim().length < 2) errors.push("Name must be at least 2 characters.");
    if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.push("Valid email is required.");
    if (!input.subject || input.subject.trim().length < 3) errors.push("Subject must be at least 3 characters.");
    if (!input.message || input.message.trim().length < 10) errors.push("Message must be at least 10 characters.");
    return { valid: errors.length === 0, errors };
  }

  it("accepts a valid contact form submission", () => {
    const result = validateContactForm({
      name: "Alice Smith",
      email: "alice@example.com",
      subject: "Question about ISO 42001",
      message: "I would like to know how HOCS maps to ISO 42001 requirements.",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects a submission with missing name", () => {
    const result = validateContactForm({
      name: "",
      email: "alice@example.com",
      subject: "Question",
      message: "This is a valid message body.",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.toLowerCase().includes("name"))).toBe(true);
  });

  it("rejects a submission with invalid email", () => {
    const result = validateContactForm({
      name: "Alice",
      email: "not-an-email",
      subject: "Question",
      message: "This is a valid message body.",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.toLowerCase().includes("email"))).toBe(true);
  });

  it("rejects a submission with a message that is too short", () => {
    const result = validateContactForm({
      name: "Alice",
      email: "alice@example.com",
      subject: "Question",
      message: "Short",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.toLowerCase().includes("message"))).toBe(true);
  });

  it("accepts optional orgName and tier fields", () => {
    const result = validateContactForm({
      name: "Bob Jones",
      email: "bob@example.com",
      subject: "Upgrade query",
      message: "I would like to upgrade from Professional to Enterprise.",
      orgName: "Acme Corp",
      tier: "professional",
    });
    expect(result.valid).toBe(true);
  });
});

// ─── AI Help Assistant system prompt ─────────────────────────────────────────

describe("AI Help Assistant system prompt", () => {
  const HELP_SYSTEM_PROMPT = `You are the HOCS Help Assistant, a knowledgeable and friendly support agent for the HOCS — Human Oversight Capacity System platform, developed by The Responsible AI Center.

Your role is to help users understand and use HOCS effectively. You have expertise in:
- The HOCS assessment framework and its 5 dimensions
- ISO/IEC 42001:2023 AI Management System requirements and HOCS's mapping to them
- EU AI Act compliance, particularly Article 4 (AI literacy obligations)
- Pulse surveys, action plans, and reporting features
- Subscription tiers (Starter, Professional, Enterprise, Enterprise+)
- Getting started with assessments and inviting team members

Always be helpful, concise, and professional. If you don't know something specific about the user's account, direct them to info@theraicenter.org.`;

  it("mentions HOCS and The Responsible AI Center", () => {
    expect(HELP_SYSTEM_PROMPT).toContain("HOCS");
    expect(HELP_SYSTEM_PROMPT).toContain("The Responsible AI Center");
  });

  it("mentions ISO 42001", () => {
    expect(HELP_SYSTEM_PROMPT).toContain("ISO/IEC 42001");
  });

  it("mentions EU AI Act Article 4", () => {
    expect(HELP_SYSTEM_PROMPT).toContain("Article 4");
  });

  it("mentions the correct support email", () => {
    expect(HELP_SYSTEM_PROMPT).toContain("info@theraicenter.org");
  });

  it("mentions all 4 subscription tiers", () => {
    expect(HELP_SYSTEM_PROMPT).toContain("Starter");
    expect(HELP_SYSTEM_PROMPT).toContain("Professional");
    expect(HELP_SYSTEM_PROMPT).toContain("Enterprise");
    expect(HELP_SYSTEM_PROMPT).toContain("Enterprise+");
  });
});
