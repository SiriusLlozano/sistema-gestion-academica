package org.example.gestion_campus.security;

import java.util.Collection;
import java.util.List;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

@Getter
public class AppUserPrincipal implements UserDetails {

    private final Integer idUsuario;
    private final String email;
    private final String password;
    private final String nombre;
    private final String apellido;
    private final String nombreRol;
    private final Integer idPerfil;
    private final boolean enabled;

    public AppUserPrincipal(
            Integer idUsuario,
            String email,
            String password,
            String nombre,
            String apellido,
            String nombreRol,
            Integer idPerfil,
            boolean enabled
    ) {
        this.idUsuario = idUsuario;
        this.email = email;
        this.password = password;
        this.nombre = nombre;
        this.apellido = apellido;
        this.nombreRol = nombreRol;
        this.idPerfil = idPerfil;
        this.enabled = enabled;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + nombreRol));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }
}
