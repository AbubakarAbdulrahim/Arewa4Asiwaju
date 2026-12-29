import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { generateMembershipCardPdfTemplate } from "../src/lib/cards/pdf-template.ts";

const cardInput = {
  fullName: "Amina Example",
  membershipNumber: "A4A-2026-KN-000142",
  stateName: "Kano",
  stateCode: "KN",
  lgaName: "Kano Municipal",
  issuedAt: "2026-10-10T12:00:00.000Z",
  expiresAt: "2030-10-10T12:00:00.000Z",
  verificationToken: "a".repeat(64),
};
const appUrl = "https://a4a.example.org";

test("card template creates a two-sided PDF with only an opaque QR token URL", async () => {
  const result = await generateMembershipCardPdfTemplate(cardInput, appUrl);

  const pdf = await PDFDocument.load(result.pdfBuffer);
  assert.equal(pdf.getPageCount(), 2);
  assert.deepEqual(pdf.getPage(0).getSize(), { width: 486, height: 306 });
  assert.deepEqual(pdf.getPage(1).getSize(), { width: 486, height: 306 });
  assert.ok(result.pdfBuffer.byteLength > 5_000);

  const verificationUrl = new URL(result.verificationUrl);
  assert.equal(verificationUrl.origin, appUrl);
  assert.equal(verificationUrl.pathname, "/verify-card");
  assert.equal(verificationUrl.hash, `#${cardInput.verificationToken}`);
  assert.equal(verificationUrl.search, "");
  assert.equal(verificationUrl.href.includes("Amina"), false);
  assert.equal(verificationUrl.href.includes("000142"), false);
});

test("card template loads its logo from the public asset URL when filesystem access is unavailable", async () => {
  const originalCwd = process.cwd();
  const originalFetch = globalThis.fetch;
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "a4a-card-test-"));
  const logoPath = path.join(originalCwd, "public", "brand", "arewa-for-asiwaju-a4a.jpg");
  try {
    process.chdir(temporaryDirectory);
    globalThis.fetch = async (input) => {
      assert.equal(new URL(String(input)).pathname, "/brand/arewa-for-asiwaju-a4a.jpg");
      return new Response(await readFile(logoPath), {
        headers: { "content-type": "image/jpeg" },
      });
    };

    const result = await generateMembershipCardPdfTemplate(cardInput, appUrl);
    const pdf = await PDFDocument.load(result.pdfBuffer);
    assert.equal(pdf.getPageCount(), 2);
  } finally {
    process.chdir(originalCwd);
    globalThis.fetch = originalFetch;
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
});
