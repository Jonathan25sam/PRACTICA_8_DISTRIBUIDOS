package com.primecuts.msauth.security;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

class PoliticaPasswordTest {

    private final PoliticaPassword politica = new PoliticaPassword(false);

    @ParameterizedTest
    @ValueSource(strings = {"Tq8#vLm2!pRz", "Cecina-Del-Rancho_47", "N0ches.De.Fogata#9"})
    void aceptaContrasenasFuertes(String password) {
        assertTrue(politica.validar(password, "jonathan", "jonathan@correo.com").isEmpty());
    }

    @Test
    void rechazaContrasenaVacia() {
        assertTrue(politica.validar("", "jonathan", "jonathan@correo.com").contains("La contraseña es obligatoria."));
    }

    @Test
    void exigeLongitudMinima() {
        assertTrue(contiene(politica.validar("Ab1!xyz", "u", "u@c.com"), "al menos 10"));
    }

    @Test
    void respetaElLimiteDeBcrypt() {
        String larga = "Aa1!" + "x".repeat(70);
        assertTrue(contiene(politica.validar(larga, "u", "u@c.com"), "No puede pasar de 72"));
    }

    @Test
    void exigeMayusculaMinusculaNumeroYSimbolo() {
        List<String> errores = politica.validar("soloLetrasLargas", "u", "u@c.com");
        assertTrue(contiene(errores, "número"));
        assertTrue(contiene(errores, "símbolo"));
    }

    @Test
    void noPermiteElUsuarioNiElCorreo() {
        assertTrue(contiene(politica.validar("Jonathan#2026x", "jonathan", "otro@c.com"), "nombre de usuario"));
        assertTrue(contiene(politica.validar("Xk#lopez.perezQ9", "pepe", "lopez.perez@gmail.com"), "correo"));
    }

    @Test
    void detectaSecuenciasYRepeticiones() {
        assertTrue(contiene(politica.validar("Xy#1234Lmnq", "u", "u@c.com"), "secuencias"));
        assertTrue(contiene(politica.validar("Xy#9aaaLmnq", "u", "u@c.com"), "repitas"));
    }

    @Test
    void detectaContrasenasComunesDisfrazadas() {
        assertTrue(contiene(politica.validar("P@ssw0rd!2026", "u", "u@c.com"), "común"));
        assertTrue(contiene(politica.validar("C4rn1cer1a#26", "u", "u@c.com"), "común"));
    }

    private static boolean contiene(List<String> errores, String fragmento) {
        return errores.stream().anyMatch(e -> e.contains(fragmento));
    }
}
