
import mongoose, { Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            minlength: 3,
            maxlength: 30,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },

        passwordHash: {
            type: String,
            required: true,
            select: false,
        },

        displayName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50,
        },

        avatar: {
            type: String,
            default: null,
        },

        status: {
            type: String,
            enum: ["online", "offline"],
            default: "offline",
        },

        lastSeenAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export type UserDocument = InferSchemaType<typeof userSchema>;

export const UserModel = mongoose.model("User", userSchema);
