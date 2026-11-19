package com.primecuts.msauth.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios") 
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email; 
    
    @Column(nullable = false)
    private String password;

   
    private String tokenVerificacion;
    
    private String tokenPassword;

    private LocalDateTime tokenPasswordExpira;
    
    @Column(nullable = false)
    private boolean verificado = false; 

    public String getTokenPassword() { return tokenPassword; }
    public void setTokenPassword(String tokenPassword) { this.tokenPassword = tokenPassword; }

    public LocalDateTime getTokenPasswordExpira() { return tokenPasswordExpira; }
    public void setTokenPasswordExpira(LocalDateTime tokenPasswordExpira) { this.tokenPasswordExpira = tokenPasswordExpira; }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getTokenVerificacion() { return tokenVerificacion; }
    public void setTokenVerificacion(String tokenVerificacion) { this.tokenVerificacion = tokenVerificacion; }

    public boolean isVerificado() { return verificado; }
    public void setVerificado(boolean verificado) { this.verificado = verificado; }
}