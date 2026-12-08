export class AppException extends Error {
  constructor(
    message?: string,
    public statusCode?: number,
    cause?: any,
  ) {
    super(message, { cause });
    this.name = this.constructor.name;
  }
}
