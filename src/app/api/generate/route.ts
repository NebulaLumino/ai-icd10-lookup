import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { diagnosis, procedure, patientType, encounterType, additionalInfo } = await req.json();

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "OPENAI_API_KEY not configured" }, { status: 500 });

    const { default: OpenAI } = await import("openai");
    const client = new OpenAI({ apiKey, baseURL: "https://api.deepseek.com/v1" });

    const prompt = `You are a medical coding and billing specialist AI. Generate a complete ICD-10-CM and CPT coding report.

Diagnosis / Clinical Description: ${diagnosis}
Procedure Performed (if any): ${procedure || "N/A"}
Patient Type: ${patientType || "New Patient"}
Encounter Type: ${encounterType || "Office Visit"}
Additional Clinical Information: ${additionalInfo || "None provided"}

Generate a comprehensive Medical Coding & Billing Report with ALL of the following sections:

---
## ICD-10-CM DIAGNOSIS CODES
---
For the diagnosis provided, list:
- Primary (Dx) ICD-10 Code + Description
- Secondary / Comorbid ICD-10 Codes (if applicable)
- Laterality & Manifestation codes where required
- Include code specificity notes (laterality, acute vs chronic, encounter type)

---
## CPT PROCEDURE CODES
---
For the procedure(s) described:
- CPT Code(s) with full descriptions
- Modifier suggestions (e.g., -25, -59, -LT, -RT)
- Code selection rationale

---
## E&M LEVEL DETERMINATION
---
Based on encounter type and complexity:
- Recommended E&M Level (99202-99215 for office/outpatient; appropriate level for inpatient)
- Key components met (History, Exam, Medical Decision Making)
- Level justification based on MDM complexity and time

---
## MEDICAL NECESSITY NOTES
---
Documentation tips to support medical necessity for the selected level and codes.

---
## BILLING TIPS & COMPLIANCE NOTES
---
- Bundling rules to watch for
- LCD/NCD coverage considerations
- Correct modifier usage
- Common billing errors to avoid

Use current 2024 ICD-10-CM and CPT coding conventions. Be specific with codes and descriptions.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are a medical coding and billing specialist AI. Provide accurate ICD-10-CM, CPT codes, and E&M level recommendations based on clinical documentation." },
        { role: "user", content: prompt },
      ],
      max_tokens: 2500,
      temperature: 0.3,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed" }, { status: 500 });
  }
}
