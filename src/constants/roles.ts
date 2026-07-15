export const ROLE_CODES = {
  SUPER_ADMIN: "super_admin",
  SCHOOL_ADMIN: "school_admin",
  PRINCIPAL: "principal",
  ADMINISTRATION: "administration",
  TREASURER: "treasurer",
  TEACHER: "teacher",
  HOMEROOM_TEACHER: "homeroom_teacher",
  LIBRARIAN: "librarian",
  STUDENT: "student",
  PARENT: "parent",
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];
