import { Schema, model } from "mongoose";
import {
  userGenderEnum,
  userProviderEnum,
  userRoleEnum,
} from "../../commen/enums/user.enum.js";
import type { IUser } from "../../commen/interface/user.interface.js";

const userSchema = new Schema<IUser>(
  {
    firstname: {
      type: String,
      required: true,
      minlength: [2, "minimun length for firstname is 2"],
      maxlength: [20, "maximun length for firstname is 20"],
    },
    lastname: {
      type: String,
      required: true,
      minlength: [2, "minimun length for lastname is 2"],
      maxlength: [20, "maximun length for lastname is 20"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: function (): boolean {
        return this.provider === userProviderEnum.SYSTEM;
      },
    },
    gender: {
      type: Number,
      enum: userGenderEnum,
      default: userGenderEnum.MALE,
    },
    role: {
      type: Number,
      enum: userRoleEnum,
      default: userRoleEnum.USER,
    },
    phoneNumber: String,
    DOB: Date,
    profilePicPath: String,
    coverPicsPath: [String],
    confirmEmail: {
      type: Boolean,
      default: false,
    },
    provider: {
      type: Number,
      enum: userProviderEnum,
      default: userProviderEnum.SYSTEM,
    },
    deletedAt: Date,
    changeCredentialTime: Date,
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: {
      virtuals: true,
    },
  },
);

userSchema
  .virtual("username")
  .get(function () {
    return `${this.firstname} ${this.lastname}`;
  })
  .set(function (v) {
    const [firstname, lastname] = v.split(" ");
    this.set({ firstname, lastname });
  });

export const userModel = model<IUser>("Users", userSchema);
