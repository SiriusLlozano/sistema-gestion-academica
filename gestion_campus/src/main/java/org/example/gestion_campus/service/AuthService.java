package org.example.gestion_campus.service;

import lombok.RequiredArgsConstructor;
import org.example.gestion_campus.dto.ApiDtos.LoginRequest;
import org.example.gestion_campus.dto.ApiDtos.LoginResponse;
import org.example.gestion_campus.security.AppUserPrincipal;
import org.example.gestion_campus.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public LoginResponse login(LoginRequest request) {
        var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        AppUserPrincipal principal = (AppUserPrincipal) authentication.getPrincipal();
        return new LoginResponse(
                jwtService.generateToken(principal),
                principal.getIdUsuario(),
                principal.getNombre(),
                principal.getApellido(),
                principal.getEmail(),
                principal.getNombreRol(),
                principal.getIdPerfil()
        );
    }
}
