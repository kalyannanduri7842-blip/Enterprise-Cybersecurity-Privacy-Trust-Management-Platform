package com.securevault;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.securevault.entity.VaultThreatEntities.VaultCredentialEntity;
import com.securevault.repository.SecureVaultRepositories.VaultCredentialRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SecureVaultSecurityIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private VaultCredentialRepository credentialRepository;

    private JsonNode loginAs(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
            .andExpect(status().isOk())
            .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("data");
    }

    @Test
    void refreshTokenRotationDetectsReuseAndRevokesFamily() throws Exception {
        JsonNode auth = loginAs("secadmin@securevault.demo", "SecureVault@1234");
        String refresh1 = auth.get("refreshToken").asText();
        String access1 = auth.get("accessToken").asText();

        // First rotation succeeds
        MvcResult rotated = mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"refreshToken\":\"" + refresh1 + "\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.refreshToken", not(is(refresh1))))
            .andReturn();
        String refresh2 = objectMapper.readTree(rotated.getResponse().getContentAsString())
            .get("data").get("refreshToken").asText();

        // Replaying already-used refresh1 triggers reuse detection -> 401 and family revocation
        mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"refreshToken\":\"" + refresh1 + "\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message", containsString("reuse detected")));

        // Subsequent refresh2 in same compromised family must also fail!
        mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"refreshToken\":\"" + refresh2 + "\"}"))
            .andExpect(status().isUnauthorized());

        // Compromised session's access token is now rejected on protected routes
        mockMvc.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + access1))
            .andExpect(status().isForbidden());
    }

    @Test
    void passwordVaultEnforcesLockAndNoPlaintextStorage() throws Exception {
        String token = loginAs("user@securevault.demo", "SecureVault@1234").get("accessToken").asText();

        // Wrong master password rejected
        mockMvc.perform(post("/api/v1/vault/unlock")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"masterPassword\":\"WrongMasterKey!\"}"))
            .andExpect(status().isUnauthorized());

        // Locked vault blocks credential listing
        mockMvc.perform(get("/api/v1/vault/credentials")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isForbidden());

        // Correct master unlocks & decrypts seeded entries
        mockMvc.perform(post("/api/v1/vault/unlock")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"masterPassword\":\"VaultMaster@2026\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.unlocked").value(true));

        String uniqueSecret = "BankVault#UltraSecret2026!";
        mockMvc.perform(post("/api/v1/vault/credentials")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Corporate Treasury\",\"websiteUrl\":\"https://bank.example.com\",\"username\":\"treasury_admin\",\"password\":\"" + uniqueSecret + "\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.password").value(uniqueSecret));

        // Verify database never contains plaintext secret
        for (VaultCredentialEntity vc : credentialRepository.findAll()) {
            assertNotEquals(uniqueSecret, vc.getPasswordEncrypted());
            assertFalse(vc.getPasswordEncrypted().contains(uniqueSecret));
        }

        // Lock again blocks access
        mockMvc.perform(post("/api/v1/vault/lock").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.unlocked").value(false));
    }

    @Test
    void urlScannerBlocksSsrfAndAuditorIsStrictlyReadOnly() throws Exception {
        String userToken = loginAs("user@securevault.demo", "SecureVault@1234").get("accessToken").asText();
        String auditorToken = loginAs("auditor@securevault.demo", "SecureVault@1234").get("accessToken").asText();

        // SSRF metadata target blocked before network access
        mockMvc.perform(post("/api/v1/url-scanner/scan")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"url\":\"http://169.254.169.254/latest/meta-data/\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.ssrfBlocked").value(true))
            .andExpect(jsonPath("$.data.riskLevel").value("CRITICAL_RISK"));

        // Phishing lookalike HTTP link flagged HIGH or CRITICAL with non-guarantee disclaimer
        mockMvc.perform(post("/api/v1/url-scanner/scan")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"url\":\"http://paypa1-account-verify.tk/login\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.riskScore", greaterThanOrEqualTo(50)))
            .andExpect(jsonPath("$.data.safetyDisclaimer", containsString("does NOT guarantee")));

        // Regular user cannot read admin policies
        mockMvc.perform(get("/api/v1/admin/policies").header("Authorization", "Bearer " + userToken))
            .andExpect(status().isForbidden());

        // Security auditor can verify append-only hash chain integrity & export CSV, but cannot mutate policies
        mockMvc.perform(get("/api/v1/audit-logs/verify-integrity").header("Authorization", "Bearer " + auditorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.valid").value(true));

        mockMvc.perform(put("/api/v1/admin/policies")
                .header("Authorization", "Bearer " + auditorToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"policyKey\":\"AUTH_LOCKOUT_ATTEMPTS\",\"policyValue\":\"99\"}"))
            .andExpect(status().isForbidden());
    }
}
