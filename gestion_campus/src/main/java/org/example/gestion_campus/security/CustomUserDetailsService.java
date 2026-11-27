package org.example.gestion_campus.security;

import lombok.RequiredArgsConstructor;
import org.example.gestion_campus.model.Usuario;
import org.example.gestion_campus.repository.AlumnoRepository;
import org.example.gestion_campus.repository.DocenteRepository;
import org.example.gestion_campus.repository.UsuarioRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;
    private final DocenteRepository docenteRepository;
    private final AlumnoRepository alumnoRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Credenciales inválidas"));

        if (usuario.getRol() == null || usuario.getRol().getNombreRol() == null) {
            throw new UsernameNotFoundException("El usuario no tiene un rol válido");
        }

        String rol = usuario.getRol().getNombreRol();
        Integer idPerfil = switch (rol) {
            case "DOCENTE" -> docenteRepository.findByUsuarioIdUsuario(usuario.getIdUsuario())
                    .map(docente -> docente.getIdDocente())
                    .orElse(null);
            case "ALUMNO" -> alumnoRepository.findByUsuarioIdUsuario(usuario.getIdUsuario())
                    .map(alumno -> alumno.getIdAlumno())
                    .orElse(null);
            default -> null;
        };

        return new AppUserPrincipal(
                usuario.getIdUsuario(),
                usuario.getEmail(),
                usuario.getPasswordHash(),
                usuario.getNombre(),
                usuario.getApellido(),
                rol,
                idPerfil,
                Boolean.TRUE.equals(usuario.getEstado())
        );
    }
}
