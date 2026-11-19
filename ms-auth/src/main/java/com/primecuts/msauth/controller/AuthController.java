package com.primecuts.msauth.controller;

import com.primecuts.msauth.entity.Usuario;
import com.primecuts.msauth.repository.UsuarioRepository;
import com.primecuts.msauth.security.PoliticaPassword;
import com.primecuts.msauth.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.amqp.rabbit.core.RabbitTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PoliticaPassword politicaPassword;

    private static final int MINUTOS_VIGENCIA_ENLACE = 30;

    
    @Autowired
    private RabbitTemplate rabbitTemplate;

    @Value("${app.api-url}")
    private String apiUrl;

    @Value("${app.frontend-url}")
    private String frontendUrl;

   
    @PostMapping("/registrar")
    public ResponseEntity<?> registrarUsuario(@RequestBody Usuario nuevoUsuario) {
        
       
        if (nuevoUsuario.getUsername() == null || nuevoUsuario.getUsername().isBlank()
                || nuevoUsuario.getEmail() == null || nuevoUsuario.getEmail().isBlank()) {
            return error(400, "El usuario y el correo son obligatorios.", List.of());
        }
        nuevoUsuario.setUsername(nuevoUsuario.getUsername().trim());
        nuevoUsuario.setEmail(nuevoUsuario.getEmail().trim().toLowerCase());

        if(usuarioRepository.findByUsername(nuevoUsuario.getUsername()).isPresent()) {
             return error(409, "El nombre de usuario ya está en uso.", List.of());
        }
        if(usuarioRepository.findByEmail(nuevoUsuario.getEmail()).isPresent()) {
             return error(409, "Ya existe una cuenta con ese correo.", List.of());
        }

        List<String> errores = politicaPassword.validar(nuevoUsuario.getPassword(), nuevoUsuario.getUsername(), nuevoUsuario.getEmail());
        if (!errores.isEmpty()) {
            return error(400, "La contraseña no es segura.", errores);
        }

        String passwordEncriptada = passwordEncoder.encode(nuevoUsuario.getPassword());
        nuevoUsuario.setPassword(passwordEncriptada);
        
        
        String tokenUnico = UUID.randomUUID().toString();
        nuevoUsuario.setTokenVerificacion(tokenUnico);
        nuevoUsuario.setVerificado(false); 
        
       
        usuarioRepository.save(nuevoUsuario);
        
       
       String enlaceReact = apiUrl + "/api/auth/confirmar?token=" + tokenUnico;
       String mensajeRabbit = nuevoUsuario.getEmail() + "|VERIFICACION|" + enlaceReact;
       rabbitTemplate.convertAndSend("ventas.alertas.queue", mensajeRabbit);
        
        return ResponseEntity.ok("Usuario registrado Por favor, revisa tu correo electrónico para activar tu cuenta.");
    }

    
    @GetMapping("/confirmar")
    public ResponseEntity<?> confirmarCuenta(@RequestParam String token) {
       
        for (Usuario user : usuarioRepository.findAll()) {
             if(token.equals(user.getTokenVerificacion())) {
                 user.setVerificado(true);
                 user.setTokenVerificacion(null); 
                 usuarioRepository.save(user);
                return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                .location(java.net.URI.create(frontendUrl))
                 .build();
             }
        }
        return ResponseEntity.status(400).body("El enlace de verificación es inválido o ya fue utilizado.");
    }

    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        
        Optional<Usuario> usuarioOpt = usuarioRepository.findByUsername(request.getUsername());
        
        if (usuarioOpt.isPresent() && passwordEncoder.matches(request.getPassword(), usuarioOpt.get().getPassword())) {
            
            
            if (!usuarioOpt.get().isVerificado()) {
                return ResponseEntity.status(403).body("Tu cuenta aún no está verificada. Por favor, revisa tu bandeja de entrada.");
            }

            String token = jwtUtil.generarToken(request.getUsername());
            
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("mensaje", "Autenticación exitosa. ¡Bienvenido a PrimeCuts! " + request.getUsername() + "!");
            
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(401).body("Credenciales inválidas");
        }
    }
    
   @GetMapping("/olvide-password")
    public ResponseEntity<?> olvidePassword(@RequestParam String email) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email.trim().toLowerCase());

        
        Map<String, String> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Si el correo es valido se han enviado las instrucciones");

        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();
            String tokenRecuperacion = UUID.randomUUID().toString();
            usuario.setTokenPassword(tokenRecuperacion);
            usuario.setTokenPasswordExpira(LocalDateTime.now().plusMinutes(MINUTOS_VIGENCIA_ENLACE));
            usuarioRepository.save(usuario);

            String enlaceReact = frontendUrl + "/resetear?token=" + tokenRecuperacion;
            String mensajeRabbit = usuario.getEmail() + "|RECUPERACION|" + enlaceReact;
            rabbitTemplate.convertAndSend("ventas.alertas.queue", mensajeRabbit);

            return ResponseEntity.ok(respuesta); 
        }

        return ResponseEntity.ok(respuesta); 
    }
    
    @PostMapping("/resetear-password")
public ResponseEntity<?> resetearPassword(@RequestParam String token, @RequestBody Map<String, String> body) {
    String nuevaPassword = body.get("nuevaPassword");
    Map<String, String> respuesta = new HashMap<>();

    for (Usuario user : usuarioRepository.findAll()) {
        if(token.equals(user.getTokenPassword())) {
            if (user.getTokenPasswordExpira() == null || LocalDateTime.now().isAfter(user.getTokenPasswordExpira())) {
                user.setTokenPassword(null);
                user.setTokenPasswordExpira(null);
                usuarioRepository.save(user);
                break;
            }

            List<String> errores = politicaPassword.validar(nuevaPassword, user.getUsername(), user.getEmail());
            if (errores.isEmpty() && passwordEncoder.matches(nuevaPassword, user.getPassword())) {
                errores = List.of("La nueva contraseña no puede ser igual a la anterior.");
            }
            if (!errores.isEmpty()) {
                return error(400, "La contraseña no es segura.", errores);
            }

            user.setPassword(passwordEncoder.encode(nuevaPassword)); 
            user.setTokenPassword(null); 
            user.setTokenPasswordExpira(null);
            usuarioRepository.save(user);
            
            respuesta.put("mensaje", "Tu contraseña ha sido actualizada");
            return ResponseEntity.ok(respuesta);
        }
    }
    
    respuesta.put("mensaje", "El enlace es inválido o ya expiró. Solicita uno nuevo.");
    return ResponseEntity.status(400).body(respuesta);
}

    private ResponseEntity<Map<String, Object>> error(int status, String mensaje, List<String> errores) {
        Map<String, Object> cuerpo = new HashMap<>();
        cuerpo.put("mensaje", mensaje);
        cuerpo.put("errores", errores);
        return ResponseEntity.status(status).body(cuerpo);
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