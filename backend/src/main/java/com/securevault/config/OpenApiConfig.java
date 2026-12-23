package com.securevault.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI secureVaultOpenApi() {
        return new OpenAPI()
            .info(new Info()
                .title("SECUREVAULT Enterprise Cybersecurity & Trust API")
                .version("1.0.0")
                .description("Encrypted Vault (AES-256-GCM), SSRF-Safe Phishing URL Scanner, Refresh Token Rotation, Sessions & Hash-Chained Audit Platform"))
            .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
            .components(new Components().addSecuritySchemes("bearerAuth",
                new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
