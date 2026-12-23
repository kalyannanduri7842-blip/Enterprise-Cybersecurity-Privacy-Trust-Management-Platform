package com.securevault.security;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.spec.KeySpec;
import java.util.Base64;
import java.util.HexFormat;

public final class CryptoUtility {
    public static final String KDF_ALGORITHM = "PBKDF2WithHmacSHA256";
    public static final int DEFAULT_KDF_ITERATIONS = 310_000;
    private static final int GCM_IV_BYTES = 12;
    private static final int GCM_TAG_BITS = 128;
    private static final SecureRandom RANDOM = new SecureRandom();

    private CryptoUtility() {}

    public static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("SHA-256 computation failed", ex);
        }
    }

    public static String generateOpaqueToken(int byteLength) {
        byte[] bytes = new byte[byteLength];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String generateRandomSaltBase64() {
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        return Base64.getEncoder().encodeToString(salt);
    }

    public static SecretKey deriveAesKey(String masterPassword, String saltBase64, int iterations) {
        try {
            byte[] salt = Base64.getDecoder().decode(saltBase64);
            SecretKeyFactory factory = SecretKeyFactory.getInstance(KDF_ALGORITHM);
            KeySpec spec = new PBEKeySpec(masterPassword.toCharArray(), salt, iterations, 256);
            byte[] derived = factory.generateSecret(spec).getEncoded();
            return new SecretKeySpec(derived, "AES");
        } catch (Exception ex) {
            throw new IllegalStateException("Key derivation failed", ex);
        }
    }

    public record EncryptedPayload(String ciphertextBase64, String ivBase64) {}

    public static EncryptedPayload encryptAesGcm(String plaintext, SecretKey key) {
        try {
            byte[] iv = new byte[GCM_IV_BYTES];
            RANDOM.nextBytes(iv);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_BITS, iv));
            byte[] encrypted = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));
            return new EncryptedPayload(
                Base64.getEncoder().encodeToString(encrypted),
                Base64.getEncoder().encodeToString(iv)
            );
        } catch (Exception ex) {
            throw new IllegalStateException("AES-256-GCM encryption failed", ex);
        }
    }

    public static String decryptAesGcm(String ciphertextBase64, String ivBase64, SecretKey key) {
        try {
            byte[] iv = Base64.getDecoder().decode(ivBase64);
            byte[] cipherBytes = Base64.getDecoder().decode(ciphertextBase64);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_BITS, iv));
            byte[] plain = cipher.doFinal(cipherBytes);
            return new String(plain, StandardCharsets.UTF_8);
        } catch (Exception ex) {
            throw new SecurityException("AES-256-GCM decryption or integrity verification failed", ex);
        }
    }

    public static String hmacBlindFingerprint(String plaintextPassword, SecretKey key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(key);
            byte[] out = mac.doFinal(plaintextPassword.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(out);
        } catch (Exception ex) {
            throw new IllegalStateException("Blind fingerprint generation failed", ex);
        }
    }

    public record PasswordStrength(int score, String label, double entropyBits) {}

    public static PasswordStrength evaluateStrength(String password) {
        if (password == null || password.isEmpty()) {
            return new PasswordStrength(0, "WEAK", 0.0);
        }
        int pool = 0;
        boolean hasLower = password.chars().anyMatch(Character::isLowerCase);
        boolean hasUpper = password.chars().anyMatch(Character::isUpperCase);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        boolean hasSymbol = password.chars().anyMatch(ch -> !Character.isLetterOrDigit(ch));
        if (hasLower) pool += 26;
        if (hasUpper) pool += 26;
        if (hasDigit) pool += 10;
        if (hasSymbol) pool += 32;
        double entropy = pool > 0 ? password.length() * (Math.log(pool) / Math.log(2)) : 0;

        int score = 0;
        score += Math.min(40, password.length() * 3);
        if (hasLower) score += 12;
        if (hasUpper) score += 15;
        if (hasDigit) score += 15;
        if (hasSymbol) score += 18;
        String lower = password.toLowerCase();
        if (lower.contains("password") || lower.contains("123456") || lower.contains("qwerty")) {
            score = Math.max(5, score - 45);
        }
        score = Math.min(100, score);
        String label = score >= 80 ? "STRONG" : score >= 55 ? "MODERATE" : "WEAK";
        return new PasswordStrength(score, label, Math.round(entropy * 10.0) / 10.0);
    }

    public static String generateStrongPassword(int length, boolean upper, boolean lower, boolean digits, boolean symbols) {
        int safeLen = Math.max(10, Math.min(64, length));
        StringBuilder pool = new StringBuilder();
        if (upper) pool.append("ABCDEFGHJKLMNPQRSTUVWXYZ");
        if (lower) pool.append("abcdefghijkmnopqrstuvwxyz");
        if (digits) pool.append("23456789");
        if (symbols) pool.append("!@#$%^&*()-_=+[]{}");
        if (pool.isEmpty()) pool.append("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*");
        StringBuilder sb = new StringBuilder(safeLen);
        for (int i = 0; i < safeLen; i++) {
            sb.append(pool.charAt(RANDOM.nextInt(pool.length())));
        }
        return sb.toString();
    }
}
