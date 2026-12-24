import type { Permission } from "./permissions";

/** Simple admin records are described here once. The form, validation and saving all read this file. */
export type FieldDef = {
  name: string; label: string; type: "text" | "slug" | "textarea" | "number" | "money" | "bool" | "select" | "colour" | "time" | "date" | "image" | "lookup";
  required?: boolean; hint?: string; options?: [string, string][]; from?: string; lookup?: "blog_categories"; wide?: boolean; nullable?: boolean; min?: number; max?: number; initial?: string; upper?: boolean;
};
export type Resource = { table: string; permission: Permission; one: string; fields: FieldDef[]; path: string; deleteNote?: string };
const active: FieldDef = { name: "is_active", label: "Show on the site", type: "bool", initial: "1" };
const sort: FieldDef = { name: "sort", label: "Position", type: "number", min: 0, initial: "0", hint: "Lower numbers come first" };

const search: FieldDef[] = [
  { name: "seo_title", label: "Search title", type: "text", wide: true, hint: "Up to about 60 characters. Leave empty to use the name." },
  { name: "seo_description", label: "Search description", type: "textarea", wide: true, hint: "Up to about 155 characters. Leave empty to use the description." }];
const guide: FieldDef = { name: "guide", label: "Longer text for the page", type: "textarea", wide: true, hint: "Leave empty for the starting text. ## makes a heading." };

export const RESOURCES = {
  categories: { table: "categories", permission: "catalogue", one: "category", path: "/admin/categories", deleteNote: "Products stay, but leave this category.", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "Web address", type: "slug", from: "name" },
    { name: "description", label: "Description", type: "textarea", wide: true }, guide, sort, active, ...search] },
  flavours: { table: "flavours", permission: "catalogue", one: "flavour", path: "/admin/categories", deleteNote: "Products stay, but lose this flavour.", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "Web address", type: "slug", from: "name" },
    { name: "tagline", label: "Short line", type: "text" }, sort, { name: "description", label: "Description", type: "textarea", wide: true },
    { name: "colour", label: "Background colour", type: "colour", initial: "#F45B9A" }, { name: "ink", label: "Text colour", type: "select", options: [["#24133F", "Dark"], ["#FFFFFF", "White"]] },
    { name: "image", label: "Photo", type: "image", wide: true }, guide, active, ...search] },
  coupons: { table: "coupons", permission: "promotions", one: "offer", path: "/admin/promotions", fields: [
    { name: "title", label: "Title customers see", type: "text", required: true }, { name: "code", label: "Code", type: "text", required: true, upper: true },
    { name: "description", label: "Description", type: "textarea", wide: true },
    { name: "kind", label: "Type", type: "select", options: [["percent", "Percentage off"], ["fixed", "Rupees off"], ["bundle", "Buy some, get some free (cups)"]] },
    { name: "value", label: "Amount", type: "number", min: 0, initial: "0", hint: "Percent for percentage offers, rupees for rupees off. Ignored for cup deals." },
    { name: "buy_qty", label: "Cup deal: buy", type: "number", min: 0, initial: "0" }, { name: "free_qty", label: "Cup deal: get free", type: "number", min: 0, initial: "0" },
    { name: "min_subtotal", label: "Minimum order (₹)", type: "money", initial: "0" }, { name: "max_discount", label: "Largest discount (₹)", type: "money", nullable: true },
    { name: "starts_at", label: "Starts", type: "date", nullable: true }, { name: "expires_at", label: "Ends at midnight after", type: "date", nullable: true },
    { name: "usage_limit", label: "Total uses", type: "number", min: 1, nullable: true, hint: "Blank means no limit" }, { name: "per_customer_limit", label: "Uses per customer", type: "number", min: 1, nullable: true },
    { name: "auto_apply", label: "Apply by itself, no code needed", type: "bool" }, { ...active, label: "Switched on" }] },
  stores: { table: "stores", permission: "settings", one: "store", path: "/admin/settings", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "Web address", type: "slug", from: "name" },
    { name: "address", label: "Address", type: "textarea", nullable: true, wide: true }, { name: "city", label: "City", type: "text", nullable: true }, { name: "pincode", label: "PIN code", type: "text", nullable: true },
    { name: "phone", label: "Phone", type: "text", nullable: true }, { name: "map_url", label: "Google Maps link", type: "text", nullable: true },
    { name: "hours", label: "Opening hours", type: "textarea", nullable: true, wide: true, hint: "One line per day range" }, sort,
    { name: "offers_pickup", label: "Customers can pick up here", type: "bool", initial: "1" }, { name: "is_placeholder", label: "This is a placeholder", type: "bool" }, active] },
  zones: { table: "delivery_zones", permission: "settings", one: "delivery zone", path: "/admin/settings", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "fee", label: "Delivery fee (₹)", type: "money", initial: "0" },
    { name: "free_over", label: "Free over (₹)", type: "money", nullable: true }, { name: "min_order", label: "Minimum order (₹)", type: "money", initial: "0" },
    { name: "pincodes", label: "PIN codes", type: "textarea", wide: true, hint: "Separate with spaces or commas. Blank means everywhere." }, { ...active, label: "Switched on" }] },
  slots: { table: "delivery_slots", permission: "settings", one: "time slot", path: "/admin/settings", fields: [
    { name: "label", label: "Label", type: "text", required: true, hint: "For example 4 pm to 7 pm" }, { name: "capacity", label: "Most orders per day", type: "number", min: 1, nullable: true, hint: "Blank means no limit" },
    { name: "starts_at", label: "Starts", type: "time", required: true }, { name: "ends_at", label: "Ends", type: "time", required: true }, { ...active, label: "Switched on" }] },
  faqs: { table: "faqs", permission: "content", one: "question", path: "/admin/content", fields: [
    { name: "topic", label: "Topic", type: "select", options: ["Products", "Ingredients", "Allergies", "Delivery", "Orders", "Payments", "Refunds", "Storage"].map((t) => [t, t] as [string, string]) }, sort,
    { name: "question", label: "Question", type: "text", required: true, wide: true }, { name: "answer", label: "Answer", type: "textarea", required: true, wide: true }, active] },
  posts: { table: "blog_posts", permission: "content", one: "post", path: "/admin/content", fields: [
    { name: "title", label: "Title", type: "text", required: true, wide: true }, { name: "slug", label: "Web address", type: "slug", from: "title" }, { name: "category_id", label: "Category", type: "lookup", lookup: "blog_categories", nullable: true },
    { name: "excerpt", label: "Summary", type: "textarea", wide: true }, { name: "body", label: "Text", type: "textarea", wide: true, hint: "Blank line for a new paragraph. ## for a heading. Start lines with - or 1. for lists." },
    { name: "cover", label: "Picture", type: "image", wide: true }, { name: "status", label: "Status", type: "select", options: [["draft", "Draft"], ["published", "Published"]] },
    { name: "published_at", label: "Publish on", type: "date", nullable: true, hint: "Blank means now" }, { name: "is_sample", label: "This is a sample post", type: "bool" }, ...search] },
  blogCategories: { table: "blog_categories", permission: "content", one: "blog category", path: "/admin/content", deleteNote: "Its posts stay, without a category.", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "Web address", type: "slug", from: "name" }, sort] },
  testimonials: { table: "testimonials", permission: "content", one: "testimonial", path: "/admin/content", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "detail", label: "Detail", type: "text", hint: "City or what they ordered" },
    { name: "quote", label: "What they said", type: "textarea", required: true, wide: true, hint: "Only use words a real customer has agreed to share." }, sort, active] },
} satisfies Record<string, Resource>;
export type ResourceKey = keyof typeof RESOURCES;
