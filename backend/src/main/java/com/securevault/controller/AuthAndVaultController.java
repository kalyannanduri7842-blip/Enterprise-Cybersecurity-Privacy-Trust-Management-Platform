package com.securevault.controller;

import com.securevault.dto.SecureVaultDtos.*;
import com.securevault.entity.VaultThreatEntities.VaultFolderEntity;
import com.securevault.service.AuthService;
import com.securevault.service.VaultService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AuthAndVaultController {
    private final AuthService authService;
    private final VaultService vaultService;

    public AuthAndVaultController(AuthService authService, VaultService vaultService) {
        this.authService = authService;
        this.vaultService = vaultService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("success", true, "status", "UP", "service", "SECUREVAULT Enterprise Cybersecurity Platform");
    }

    @PostMapping("/auth/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(@Valid @RequestBody RegisterRequest req, HttpServletRequest http) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Account registered", authService.register(req, clientIp(http))));
    }

    @PostMapping("/auth/verify-email")
    public ApiResponse<String> verifyEmail(@Valid @RequestBody VerifyEmailRequest req, HttpServletRequest http) {
        authService.verifyEmail(req, clientIp(http));
        return ApiResponse.ok("Email verified successfully", "VERIFIED");
    }

    @PostMapping("/auth/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Authenticated", authService.login(req, clientIp(http), http.getHeader("User-Agent")));
    }

    @PostMapping("/auth/refresh")
    public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Token rotated", authService.refresh(req, clientIp(http)));
    }

    @PostMapping("/auth/logout")
    public ApiResponse<String> logout(Authentication auth, @RequestBody(required = false) LogoutRequest req, HttpServletRequest http) {
        String sid = auth.getCredentials() instanceof String s ? s : null;
        authService.logout(auth.getName(), sid, req, clientIp(http));
        return ApiResponse.ok("Logged out", "LOGGED_OUT");
    }

    @PostMapping("/auth/forgot-password")
    public ApiResponse<Map<String, Object>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req, HttpServletRequest http) {
        return ApiResponse.ok(authService.forgotPassword(req, clientIp(http)));
    }

    @PostMapping("/auth/reset-password")
    public ApiResponse<String> resetPassword(@Valid @RequestBody ResetPasswordRequest req, HttpServletRequest http) {
        authService.resetPassword(req, clientIp(http));
        return ApiResponse.ok("Password reset complete", "RESET_OK");
    }

    @PostMapping("/auth/change-password")
    public ApiResponse<String> changePassword(Authentication auth, @Valid @RequestBody ChangePasswordRequest req, HttpServletRequest http) {
        authService.changePassword(auth.getName(), req, clientIp(http));
        return ApiResponse.ok("Password updated", "UPDATED");
    }

    @PostMapping("/auth/mfa")
    public ApiResponse<Map<String, Object>> configureMfa(Authentication auth, @RequestBody MfaToggleRequest req, HttpServletRequest http) {
        return ApiResponse.ok("MFA configuration updated", authService.configureMfa(auth.getName(), req, clientIp(http)));
    }

    @GetMapping("/auth/me")
    public ApiResponse<UserSummaryDto> me(Authentication auth) {
        return ApiResponse.ok(authService.getProfile(auth.getName()));
    }

    // Password Vault Endpoints
    @GetMapping("/vault/status")
    public ApiResponse<VaultStatusDto> vaultStatus(Authentication auth) {
        return ApiResponse.ok(vaultService.getStatus(auth.getName()));
    }

    @PostMapping("/vault/init")
    public ResponseEntity<ApiResponse<VaultStatusDto>> initVault(Authentication auth, @Valid @RequestBody VaultInitRequest req, HttpServletRequest http) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Vault initialized", vaultService.initializeVault(auth.getName(), req, clientIp(http))));
    }

    @PostMapping("/vault/unlock")
    public ApiResponse<VaultStatusDto> unlockVault(Authentication auth, @Valid @RequestBody VaultUnlockRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Vault unlocked", vaultService.unlockVault(auth.getName(), req, clientIp(http)));
    }

    @PostMapping("/vault/lock")
    public ApiResponse<VaultStatusDto> lockVault(Authentication auth, HttpServletRequest http) {
        return ApiResponse.ok("Vault locked", vaultService.lockVault(auth.getName(), clientIp(http)));
    }

    @GetMapping("/vault/folders")
    public ApiResponse<List<VaultFolderEntity>> listFolders(Authentication auth) {
        return ApiResponse.ok(vaultService.listFolders(auth.getName()));
    }

    @PostMapping("/vault/folders")
    public ResponseEntity<ApiResponse<VaultFolderEntity>> createFolder(Authentication auth, @Valid @RequestBody FolderCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Folder created", vaultService.createFolder(auth.getName(), req)));
    }

    @GetMapping("/vault/credentials")
    public ApiResponse<List<DecryptedCredentialDto>> listCredentials(Authentication auth,
                                                                     @RequestParam(required = false) String q,
                                                                     @RequestParam(required = false) Long folderId) {
        return ApiResponse.ok(vaultService.listCredentials(auth.getName(), q, folderId));
    }

    @PostMapping("/vault/credentials")
    public ResponseEntity<ApiResponse<DecryptedCredentialDto>> createCredential(Authentication auth,
                                                                                @Valid @RequestBody CredentialCreateRequest req,
                                                                                HttpServletRequest http) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Credential encrypted and saved", vaultService.createCredential(auth.getName(), req, clientIp(http))));
    }

    @PutMapping("/vault/credentials/{id}")
    public ApiResponse<DecryptedCredentialDto> updateCredential(Authentication auth, @PathVariable Long id,
                                                                @Valid @RequestBody CredentialCreateRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Credential updated", vaultService.updateCredential(auth.getName(), id, req, clientIp(http)));
    }

    @DeleteMapping("/vault/credentials/{id}")
    public ApiResponse<String> deleteCredential(Authentication auth, @PathVariable Long id, HttpServletRequest http) {
        vaultService.deleteCredential(auth.getName(), id, clientIp(http));
        return ApiResponse.ok("Credential deleted", "DELETED");
    }

    @GetMapping("/vault/notes")
    public ApiResponse<List<DecryptedNoteDto>> listNotes(Authentication auth) {
        return ApiResponse.ok(vaultService.listNotes(auth.getName()));
    }

    @PostMapping("/vault/notes")
    public ResponseEntity<ApiResponse<DecryptedNoteDto>> createNote(Authentication auth, @Valid @RequestBody NoteCreateRequest req, HttpServletRequest http) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Secure note saved", vaultService.createNote(auth.getName(), req, clientIp(http))));
    }

    @DeleteMapping("/vault/notes/{id}")
    public ApiResponse<String> deleteNote(Authentication auth, @PathVariable Long id, HttpServletRequest http) {
        vaultService.deleteNote(auth.getName(), id, clientIp(http));
        return ApiResponse.ok("Secure note deleted", "DELETED");
    }

    @PostMapping("/vault/generate-password")
    public ApiResponse<PasswordGenerateResponse> generatePassword(@RequestBody PasswordGenerateRequest req) {
        return ApiResponse.ok(vaultService.generatePassword(req));
    }

    @PostMapping("/vault/export")
    public ApiResponse<Map<String, Object>> exportVault(Authentication auth, @RequestBody Map<String, String> body, HttpServletRequest http) {
        return ApiResponse.ok("Encrypted vault bundle exported", vaultService.exportEncryptedVault(auth.getName(), body.get("exportPassword"), clientIp(http)));
    }

    @PostMapping("/vault/import")
    public ApiResponse<Map<String, Object>> importVault(Authentication auth, @Valid @RequestBody EncryptedBundleRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Vault bundle imported", vaultService.importEncryptedVault(auth.getName(), req, clientIp(http)));
    }

    private String clientIp(HttpServletRequest req) {
        String forwarded = req.getHeader("X-Forwarded-For");
        return (forwarded != null && !forwarded.isBlank()) ? forwarded.split(",")[0].trim() : req.getRemoteAddr();
    }
}
