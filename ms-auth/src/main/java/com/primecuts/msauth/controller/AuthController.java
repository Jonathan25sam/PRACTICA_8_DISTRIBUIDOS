package com.primecuts.msauth.controller;

import com.primecuts.msauth.entity.Usuario;
import com.primecuts.msauth.repository.UsuarioRepository;
import com.primecuts.msauth.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // ==========================================
    // 1. ENDPOINT PARA REGISTRAR NUEVOS USUARIOS
    // ==========================================
    @PostMapping("/registrar")
    public String registrarUsuario(@RequestBody Usuario nuevoUsuario) {
       
        String passwordEncriptada = passwordEncoder.encode(nuevoUsuario.getPassword());
        nuevoUsuario.setPassword(passwordEncriptada);
        
      
        usuarioRepository.save(nuevoUsuario);
        
        return "¡Usuario " + nuevoUsuario.getUsername() + " registrado exitosamente con contraseña segura!";
    }

   
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        
        
        Optional<Usuario> usuarioOpt = usuarioRepository.findByUsername(request.getUsername());
        
        
        if (usuarioOpt.isPresent() && passwordEncoder.matches(request.getPassword(), usuarioOpt.get().getPassword())) {
            
           
            String token = jwtUtil.generarToken(request.getUsername());
            
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("mensaje", "Autenticación exitosa. ¡Bienvenido a PrimeCuts, " + request.getUsername() + "!");
            
            return ResponseEntity.ok(response);
        } else {
            
            return ResponseEntity.status(401).body("Credenciales inválidas. Acceso denegado.");
        }
    }
}


class AuthRequest {
    private String username;
    private String password;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}