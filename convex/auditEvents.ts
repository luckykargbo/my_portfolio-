import { paginationOptsValidator } from "convex/server";
import { query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

export const listAuditEvents = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("auditEvents")
      .withIndex("by_created_at")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});
