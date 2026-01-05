import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

// Get all todos for the current user
export const getTodos = query({
    args: {},
    handler: async (ctx) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) {
            return [];
        }

        return await ctx.db
            .query("todos")
            .filter((q) => q.eq(q.field("userId"), user._id))
            .order("desc")
            .collect();
    },
});

// Add a new todo
export const addTodo = mutation({
    args: { text: v.string() },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) {
            throw new Error("Not authenticated");
        }

        return await ctx.db.insert("todos", {
            text: args.text,
            isCompleted: false,
            userId: user._id,
        });
    },
});

// Toggle todo completion
export const toggleTodo = mutation({
    args: { id: v.id("todos") },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) {
            throw new Error("Not authenticated");
        }

        const todo = await ctx.db.get(args.id);
        if (!todo || todo.userId !== user._id) {
            throw new Error("Todo not found or unauthorized");
        }

        await ctx.db.patch(args.id, {
            isCompleted: !todo.isCompleted,
        });
    },
});

// Delete a todo
export const deleteTodo = mutation({
    args: { id: v.id("todos") },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) {
            throw new Error("Not authenticated");
        }

        const todo = await ctx.db.get(args.id);
        if (!todo || todo.userId !== user._id) {
            throw new Error("Todo not found or unauthorized");
        }

        await ctx.db.delete(args.id);
    },
});
