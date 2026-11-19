package com.primecuts.msauth.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Component
public class PoliticaPassword {

    public static final int LONGITUD_MINIMA = 10;
    public static final int LONGITUD_MAXIMA = 72;

    private static final Set<String> PALABRAS_COMUNES = Set.of(
            "password", "contrasena", "qwerty", "asdfgh", "zxcvbn", "123456", "654321",
            "iloveyou", "teamo", "admin", "welcome", "bienvenido", "letmein", "dragon",
            "monkey", "football", "futbol", "america", "mexico", "princesa", "superman",
            "batman", "carniceria", "primecuts", "sombrero", "abc123", "secreto");

    private static final String SECUENCIAS = "abcdefghijklmnopqrstuvwxyz|0123456789|qwertyuiop|asdfghjkl|zxcvbnm";

    private final boolean revisarFiltraciones;
    private final HttpClient http;

    public PoliticaPassword(@Value("${seguridad.hibp.enabled:true}") boolean revisarFiltraciones) {
        this.revisarFiltraciones = revisarFiltraciones;
        this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    }

    public List<String> validar(String password, String username, String email) {
        List<String> errores = new ArrayList<>();
        if (password == null || password.isBlank()) {
            errores.add("La contraseña es obligatoria.");
            return errores;
        }
        if (password.length() < LONGITUD_MINIMA) {
            errores.add("Debe tener al menos " + LONGITUD_MINIMA + " caracteres.");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > LONGITUD_MAXIMA) {
            errores.add("No puede pasar de " + LONGITUD_MAXIMA + " caracteres.");
        }
        if (!password.chars().anyMatch(Character::isUpperCase)) {
            errores.add("Debe incluir al menos una letra mayúscula.");
        }
        if (!password.chars().anyMatch(Character::isLowerCase)) {
            errores.add("Debe incluir al menos una letra minúscula.");
        }
        if (!password.chars().anyMatch(Character::isDigit)) {
            errores.add("Debe incluir al menos un número.");
        }
        if (password.chars().allMatch(Character::isLetterOrDigit)) {
            errores.add("Debe incluir al menos un símbolo (por ejemplo ! # $ % & * ?).");
        }

        String minusculas = password.toLowerCase(Locale.ROOT);
        if (contieneDatoPersonal(minusculas, username)) {
            errores.add("No puede contener tu nombre de usuario.");
        }
        if (email != null && email.contains("@") && contieneDatoPersonal(minusculas, email.substring(0, email.indexOf('@')))) {
            errores.add("No puede contener tu correo electrónico.");
        }
        if (tieneRepeticion(minusculas)) {
            errores.add("No repitas el mismo carácter más de 2 veces seguidas.");
        }
        if (tieneSecuencia(minusculas)) {
            errores.add("No uses secuencias como 1234, abcd o qwer.");
        }
        if (esComun(minusculas)) {
            errores.add("Es una contraseña demasiado común, aunque cambies letras por números o símbolos.");
        }

        if (errores.isEmpty()) {
            long veces = vecesFiltrada(password);
            if (veces > 0) {
                errores.add("Esta contraseña apareció " + veces + " veces en filtraciones de datos públicas. Elige otra.");
            }
        }
        return errores;
    }

    private boolean contieneDatoPersonal(String password, String dato) {
        if (dato == null || dato.isBlank()) {
            return false;
        }
        String limpio = dato.trim().toLowerCase(Locale.ROOT);
        return limpio.length() >= 3 && password.contains(limpio);
    }

    private boolean tieneRepeticion(String password) {
        for (int i = 2; i < password.length(); i++) {
            if (password.charAt(i) == password.charAt(i - 1) && password.charAt(i) == password.charAt(i - 2)) {
                return true;
            }
        }
        return false;
    }

    private boolean tieneSecuencia(String password) {
        for (int i = 0; i + 4 <= password.length(); i++) {
            String tramo = password.substring(i, i + 4);
            String invertido = new StringBuilder(tramo).reverse().toString();
            if (SECUENCIAS.contains(tramo) || SECUENCIAS.contains(invertido)) {
                return true;
            }
        }
        return false;
    }

    private boolean esComun(String password) {
        String normalizado = password
                .replace('0', 'o').replace('1', 'i').replace('3', 'e').replace('4', 'a')
                .replace('5', 's').replace('7', 't').replace('@', 'a').replace('$', 's')
                .replace('!', 'i').replace("ñ", "n");
        return PALABRAS_COMUNES.stream().anyMatch(normalizado::contains);
    }

    long vecesFiltrada(String password) {
        if (!revisarFiltraciones) {
            return 0;
        }
        try {
            byte[] hash = MessageDigest.getInstance("SHA-1").digest(password.getBytes(StandardCharsets.UTF_8));
            String sha1 = HexFormat.of().withUpperCase().formatHex(hash);
            String prefijo = sha1.substring(0, 5);
            String sufijo = sha1.substring(5);

            HttpRequest peticion = HttpRequest.newBuilder(URI.create("https://api.pwnedpasswords.com/range/" + prefijo))
                    .header("Add-Padding", "true")
                    .header("User-Agent", "carniceria-ms-auth")
                    .timeout(Duration.ofSeconds(3))
                    .GET().build();
            HttpResponse<String> respuesta = http.send(peticion, HttpResponse.BodyHandlers.ofString());
            if (respuesta.statusCode() != 200) {
                return 0;
            }
            return respuesta.body().lines()
                    .map(linea -> linea.split(":"))
                    .filter(partes -> partes.length == 2 && partes[0].equalsIgnoreCase(sufijo))
                    .mapToLong(partes -> Long.parseLong(partes[1].trim()))
                    .findFirst().orElse(0);
        } catch (Exception e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            return 0;
        }
    }
}
