
package com.civiceye.backend.config;

import com.civiceye.backend.enums.AccountStatus;
import com.civiceye.backend.repository.UserRepository;

import jakarta.servlet.DispatcherType;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    @Bean
    public JwtAuthenticationConverter
    jwtAuthenticationConverter() {

        JwtGrantedAuthoritiesConverter converter =
                new JwtGrantedAuthoritiesConverter();

        converter.setAuthoritiesClaimName("role");
        converter.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter jwtConverter =
                new JwtAuthenticationConverter();

        jwtConverter.setJwtGrantedAuthoritiesConverter(
                converter);

        return jwtConverter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            UserRepository userRepository)
            throws Exception {

        http
            .cors(Customizer.withDefaults())

            .csrf(AbstractHttpConfigurer::disable)

            .formLogin(AbstractHttpConfigurer::disable)

            .httpBasic(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                    session.sessionCreationPolicy(
                            SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth

                    .dispatcherTypeMatchers(
                            DispatcherType.ERROR)
                    .permitAll()

                    .requestMatchers(
                            HttpMethod.POST,
                            "/api/auth/signup/citizen",
                            "/api/auth/signup/representative",
                            "/api/auth/login",
                            "/api/locations/select")
                    .permitAll()

                    .requestMatchers(
                            HttpMethod.GET,
                            "/api/locations/**",
                            "/uploads/**",
                            "/api/posts/**",
                            "/api/profiles/**")
                    .permitAll()

                    .requestMatchers("/api/ai/chat").hasAnyRole("CITIZEN", "REPRESENTATIVE", "ADMIN")
                    .requestMatchers("/api/ai/**").hasRole("CITIZEN")
                    .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                    .anyRequest()
                    .authenticated()
            )

            .oauth2ResourceServer(oauth ->
                    oauth.jwt(jwt ->
                            jwt.jwtAuthenticationConverter(
                                    token -> {

                Long userId;

                try {

                    userId = Long.valueOf(
                            token.getSubject());

                } catch (NumberFormatException e) {

                    throw new InvalidBearerTokenException(
                            "Invalid user ID");
                }

                var user = userRepository
                        .findById(userId)
                        .orElseThrow(() ->
                                new InvalidBearerTokenException(
                                        "User not found"));

                if (user.getAccountStatus()
                        != AccountStatus.ACTIVE ||

                        !user.getRole().name().equals(
                                token.getClaimAsString("role"))) {

                    throw new InvalidBearerTokenException(
                            "Account inactive or role changed");
                }

                return jwtAuthenticationConverter()
                        .convert(token);
            })));

        return http.build();
    }
}
