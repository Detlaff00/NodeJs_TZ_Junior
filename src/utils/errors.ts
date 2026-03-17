export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function notFound(message = 'Not found'): ApiError {
  return new ApiError(404, message);
}

export function badRequest(message = 'Bad request'): ApiError {
  return new ApiError(400, message);
}

export function unauthorized(message = 'Unauthorized'): ApiError {
  return new ApiError(401, message);
}

export function forbidden(message = 'Forbidden'): ApiError {
  return new ApiError(403, message);
}

export function conflict(message = 'Conflict'): ApiError {
  return new ApiError(409, message);
}
