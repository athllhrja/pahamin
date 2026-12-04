package com.intercorp.pahamin.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data //Encapsulation (Pengkapsulan)
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String email;
    private String username;
    private String role;
}