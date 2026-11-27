package org.example.gestion_campus.config;

import lombok.RequiredArgsConstructor;
import org.example.gestion_campus.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        usuarioRepository.findAll().stream()
                .filter(usuario -> usuario.getPasswordHash() != null)
                .filter(usuario -> !usuario.getPasswordHash().startsWith("$2a$"))
                .forEach(usuario -> usuario.setPasswordHash(
                        passwordEncoder.encode(usuario.getPasswordHash())
                ));
        usuarioRepository.flush();
    }
}
