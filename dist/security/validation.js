import * as z from "zod";
import { userGenderEnum } from "../commen/enums/user.enum.js";
import { Types } from "mongoose";
export const validateFields = {
    username: z.string().regex(/^[A-Z][a-z]{1,24}\s[A-Z][a-z]{1,24}$/),
    email: z.email(),
    password: z.string(),
    confirmPassword: z.string(),
    phoneNumber: z.e164().optional(),
    gender: z.enum(userGenderEnum).optional(),
    DOB: z.date().optional(),
    otp: z.string().regex(/^\d{6}$/),
    messageContent: z.string().min(1).max(1000).optional(),
    id: z.string().refine((v) => {
        return Types.ObjectId.isValid(v);
    }, { error: "Invalid objectId" }),
};
