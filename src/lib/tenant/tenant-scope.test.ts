import { describe, expect, it } from "vitest";

import {
  assertTenantBoundary,
  createTenantScope,
  TenantBoundaryError,
} from "@/lib/tenant/tenant-scope";

const SCHOOL_A = "7deefc21-57ca-4b4e-af25-1e0be341ea0a";
const SCHOOL_B = "b1d4d221-f59a-48b2-a869-d2e1ece04d5b";

describe("tenant scope", () => {
  it("selalu menyertakan schoolId dan mengecualikan data soft-deleted", () => {
    expect(createTenantScope(SCHOOL_A)).toEqual({
      schoolId: SCHOOL_A,
      deletedAt: null,
    });
  });

  it("menolak akses resource milik sekolah lain", () => {
    expect(() =>
      assertTenantBoundary({ schoolId: SCHOOL_A }, SCHOOL_B),
    ).toThrow(TenantBoundaryError);
  });

  it("mengizinkan akses resource pada tenant yang sama", () => {
    expect(() =>
      assertTenantBoundary({ schoolId: SCHOOL_A }, SCHOOL_A),
    ).not.toThrow();
  });
});
