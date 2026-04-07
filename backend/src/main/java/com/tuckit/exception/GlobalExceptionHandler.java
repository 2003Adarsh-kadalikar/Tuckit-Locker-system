package com.tuckit.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mongodb.MongoWriteException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // ── Structured error response ────────────────────────────────
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ErrorResponse(
        String timestamp,
        int status,
        String error,
        String message,
        String path,
        List<String> details
    ) {
        public ErrorResponse(int status, String error, String message, String path) {
            this(Instant.now().toString(), status, error, message, path, null);
        }
        public ErrorResponse(int status, String error, String message, String path, List<String> details) {
            this(Instant.now().toString(), status, error, message, path, details);
        }
    }

    // ── HTTP status exceptions (ResponseStatusException) ────────
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleResponseStatus(
        ResponseStatusException ex, HttpServletRequest req) {

        int status = ex.getStatusCode().value();
        return ResponseEntity.status(status).body(new ErrorResponse(
            status,
            ex.getStatusCode().toString(),
            ex.getReason() != null ? ex.getReason() : "Request failed",
            req.getRequestURI()
        ));
    }

    // ── Validation errors (@Valid on DTOs) ───────────────────────
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(
        MethodArgumentNotValidException ex, HttpServletRequest req) {

        List<String> details = ex.getBindingResult().getFieldErrors()
            .stream()
            .map(e -> e.getField() + ": " + e.getDefaultMessage())
            .collect(Collectors.toList());

        String firstMessage = ex.getBindingResult().getFieldErrors().isEmpty()
            ? "Validation failed"
            : ex.getBindingResult().getFieldErrors().get(0).getDefaultMessage();

        return ResponseEntity.badRequest().body(new ErrorResponse(
            400, "Validation Error", firstMessage, req.getRequestURI(), details
        ));
    }

    // ── MongoDB duplicate key (email already exists) ─────────────
    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<ErrorResponse> handleDuplicate(
        DuplicateKeyException ex, HttpServletRequest req) {

        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResponse(
            409, "Conflict", "Email is already registered. Please login instead.", req.getRequestURI()
        ));
    }

    // ── MongoWriteException fallback ─────────────────────────────
    @ExceptionHandler(MongoWriteException.class)
    public ResponseEntity<ErrorResponse> handleMongoWrite(
        MongoWriteException ex, HttpServletRequest req) {

        if (ex.getCode() == 11000) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(new ErrorResponse(
                409, "Conflict", "Email is already registered. Please login instead.", req.getRequestURI()
            ));
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorResponse(
            500, "Database Error", "A database error occurred. Please try again.", req.getRequestURI()
        ));
    }

    // ── Catch-all generic exception ──────────────────────────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneral(Exception ex, HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorResponse(
            500, "Internal Server Error",
            "An unexpected error occurred. Please try again later.",
            req.getRequestURI()
        ));
    }
}
