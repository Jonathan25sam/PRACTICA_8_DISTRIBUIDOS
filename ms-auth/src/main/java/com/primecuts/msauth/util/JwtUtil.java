package com.primecuts.msauth.util;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {
    
    

private static final String SECRET = "***REMOVED***";
private static final Key SECRET_KEY = Keys.hmacShaKeyFor(SECRET.getBytes());
    
  
    private static final long EXPIRATION_TIME = 86400000; 

    
    public String generarToken(String username) {
        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(SECRET_KEY)
                .compact();
    }

    
    public void validarToken(String token) {
        Jwts.parserBuilder()
            .setSigningKey(SECRET_KEY)
            .build()
            .parseClaimsJws(token);
    }
}
