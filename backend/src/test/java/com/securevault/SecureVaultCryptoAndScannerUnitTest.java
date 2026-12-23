package com.securevault;

import com.securevault.security.CryptoUtility;
import com.securevault.security.CryptoUtility.EncryptedPayload;
import com.securevault.security.CryptoUtility.PasswordStrength;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;

import static org.junit.jupiter.api.Assertions.*;

class SecureVaultCryptoAndScannerUnitTest {

    @Test
    void aes256GcmGeneratesUniqueIvPerOperationAndRejectsWrongKey() {
        String salt = CryptoUtility.generateRandomSaltBase64();
        SecretKey key = CryptoUtility.deriveAesKey("MasterPass#2026!", salt, 10_000);
        SecretKey wrongKey = CryptoUtility.deriveAesKey("WrongMaster#2026!", salt, 10_000);

        EncryptedPayload first = CryptoUtility.encryptAesGcm("TopSecretAPIKey_991", key);
        EncryptedPayload second = CryptoUtility.encryptAesGcm("TopSecretAPIKey_991", key);

        assertNotEquals(first.ivBase64(), second.ivBase64(), "Every encryption must use a fresh random IV");
        assertNotEquals(first.ciphertextBase64(), second.ciphertextBase64());
        assertEquals("TopSecretAPIKey_991", CryptoUtility.decryptAesGcm(first.ciphertextBase64(), first.ivBase64(), key));
        assertThrows(SecurityException.class,
            () -> CryptoUtility.decryptAesGcm(first.ciphertextBase64(), first.ivBase64(), wrongKey));
    }

    @Test
    void passwordStrengthAndGeneratorEnforceComplexity() {
        String strong = CryptoUtility.generateStrongPassword(20, true, true, true, true);
        PasswordStrength stStrong = CryptoUtility.evaluateStrength(strong);
        PasswordStrength stWeak = CryptoUtility.evaluateStrength("password123");

        assertEquals(20, strong.length());
        assertEquals("STRONG", stStrong.label());
        assertTrue(stStrong.score() >= 80);
        assertEquals("WEAK", stWeak.label());
        assertTrue(stWeak.score() < 55);
    }
}
