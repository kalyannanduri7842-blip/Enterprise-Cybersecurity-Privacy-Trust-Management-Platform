package com.securevault.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

public final class SecureVaultExceptions {
    private SecureVaultExceptions() {}

    public static class BadRequestException extends RuntimeException {
        public BadRequestException(String msg) { super(msg); }
    }
    public static class UnauthorizedException extends RuntimeException {
        public UnauthorizedException(String msg) { super(msg); }
    }
    public static class ForbiddenException extends RuntimeException {
        public ForbiddenException(String msg) { super(msg); }
    }
    public static class NotFoundException extends RuntimeException {
        public NotFoundException(String msg) { super(msg); }
    }
    public static class ConflictException extends RuntimeException {
        public ConflictException(String msg) { super(msg); }
    }
    public static class AccountLockedException extends RuntimeException {
        public AccountLockedException(String msg) { super(msg); }
    }
    public static class RateLimitException extends RuntimeException {
        public RateLimitException(String msg) { super(msg); }
    }

    @RestControllerAdvice
    public static class GlobalExceptionHandler {
        private ResponseEntity<Map<String, Object>> build(HttpStatus status, String error, String message) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("success", false);
            body.put("timestamp", Instant.now().toString());
            body.put("status", status.value());
            body.put("error", error);
            body.put("message", message);
            return ResponseEntity.status(status).body(body);
        }

        @ExceptionHandler(BadRequestException.class)
        public ResponseEntity<Map<String, Object>> handleBadRequest(BadRequestException ex) {
            return build(HttpStatus.BAD_REQUEST, "BAD_REQUEST", ex.getMessage());
        }

        @ExceptionHandler(UnauthorizedException.class)
        public ResponseEntity<Map<String, Object>> handleUnauthorized(UnauthorizedException ex) {
            return build(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", ex.getMessage());
        }

        @ExceptionHandler({ForbiddenException.class, AccessDeniedException.class})
        public ResponseEntity<Map<String, Object>> handleForbidden(RuntimeException ex) {
            return build(HttpStatus.FORBIDDEN, "FORBIDDEN", ex.getMessage());
        }

        @ExceptionHandler(NotFoundException.class)
        public ResponseEntity<Map<String, Object>> handleNotFound(NotFoundException ex) {
            return build(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage());
        }

        @ExceptionHandler(ConflictException.class)
        public ResponseEntity<Map<String, Object>> handleConflict(ConflictException ex) {
            return build(HttpStatus.CONFLICT, "CONFLICT", ex.getMessage());
        }

        @ExceptionHandler(AccountLockedException.class)
        public ResponseEntity<Map<String, Object>> handleLocked(AccountLockedException ex) {
            return build(HttpStatus.LOCKED, "ACCOUNT_LOCKED", ex.getMessage());
        }

        @ExceptionHandler(RateLimitException.class)
        public ResponseEntity<Map<String, Object>> handleRate(RateLimitException ex) {
            return build(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED", ex.getMessage());
        }

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
            StringBuilder sb = new StringBuilder("Validation failed: ");
            for (FieldError err : ex.getBindingResult().getFieldErrors()) {
                sb.append(err.getField()).append(" (").append(err.getDefaultMessage()).append("); ");
            }
            return build(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", sb.toString().trim());
        }

        @ExceptionHandler(Exception.class)
        public ResponseEntity<Map<String, Object>> handleUnexpected(Exception ex) {
            return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "An unexpected security service error occurred.");
        }
    }
}
