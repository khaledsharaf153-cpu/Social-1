import { AppException } from "./error.type.js";

export class BadRequestException extends AppException {
  constructor({
    message = "Bad Request",
    cause,
  }: { message?: string; cause?: any } = {}) {
    super(message, 400, cause);
  }
}

export class NotFoundException extends AppException {
  constructor({
    message = "Not Found",
    cause,
  }: { message?: string; cause?: any } = {}) {
    super(message, 404, cause);
  }
}

export class UnauthorizedException extends AppException {
  constructor({
    message = "Unauthorized",
    cause,
  }: { message?: string; cause?: any } = {}) {
    super(message, 401, cause);
  }
}

export class ConflictExceptions extends AppException {
  constructor({
    message = "Conflict",
    cause,
  }: { message?: string; cause?: any } = {}) {
    super(message, 409, cause);
  }
}

export class ForbiddenExceptions extends AppException {
  constructor({
    message = "Forbidden",
    cause,
  }: { message?: string; cause?: any } = {}) {
    super(message, 403, cause);
  }
}
