export const ROLES = {
  owner: "Owner", manager: "Manager", support: "Order support", editor: "Content editor",
} as const;
export type Role = keyof typeof ROLES;
export type Permission = "dashboard" | "catalogue" | "orders" | "customers" | "promotions" | "reviews" | "content" | "analytics" | "settings" | "roles";

const GRANTS: Record<Role, Permission[]> = {
  owner: ["dashboard", "catalogue", "orders", "customers", "promotions", "reviews", "content", "analytics", "settings", "roles"],
  manager: ["dashboard", "catalogue", "orders", "customers", "promotions", "reviews", "content", "analytics", "settings"],
  support: ["dashboard", "orders", "customers"],
  editor: ["dashboard", "reviews", "content"],
};
export const can = (role: Role | null | undefined, permission: Permission) => Boolean(role && GRANTS[role]?.includes(permission));
