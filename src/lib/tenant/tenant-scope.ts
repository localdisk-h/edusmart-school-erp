import { z } from "zod";

const tenantIdSchema = z.string().uuid();

export interface TenantContext {
  schoolId: string;
}

export class TenantBoundaryError extends Error {
  constructor() {
    super("Akses lintas sekolah ditolak.");
    this.name = "TenantBoundaryError";
  }
}

export function createTenantScope(schoolId: string) {
  return {
    schoolId: tenantIdSchema.parse(schoolId),
    deletedAt: null,
  } as const;
}

export function assertTenantBoundary(
  context: TenantContext,
  resourceSchoolId: string,
): void {
  const contextSchoolId = tenantIdSchema.parse(context.schoolId);
  const parsedResourceSchoolId = tenantIdSchema.parse(resourceSchoolId);

  if (contextSchoolId !== parsedResourceSchoolId) {
    throw new TenantBoundaryError();
  }
}
