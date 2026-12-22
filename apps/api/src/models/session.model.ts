import { Schema, model, Types } from "mongoose";

const sessionSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        refreshTokenHash: {
            type: String,
            required: true,
            unique: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 },
);

export const SessionModel = model("Session", sessionSchema);

export type SessionDocument = {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    refreshTokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
};