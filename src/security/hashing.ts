import { hash, compare } from "bcrypt";
import { SALT_ROUNDS } from "../config/config.js";

export async function hashValue(
  value: string,
  saltRounds: number = SALT_ROUNDS,
) {
  if (typeof value !== "string") {
    value = String(value);
  }
  return await hash(value, saltRounds);
}

export async function compareValue(value: string, hashedValue: string) {
  return await compare(value, hashedValue);
}
