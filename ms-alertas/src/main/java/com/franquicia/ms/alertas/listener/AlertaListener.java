package com.franquicia.ms.alertas.listener;

import jakarta.mail.internet.MimeMessage;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
public class AlertaListener {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String remitente;

    @RabbitListener(queues = "ventas.alertas.queue")
    public void recibirMensaje(String mensaje) {
        System.out.println("Procesando evento...");
        
        String[] partes = mensaje.split("\\|");
        
        
        if (partes.length == 3 && partes[1].equals("VERIFICACION")) {
          
            String destinatario = partes[0];
            String enlace = partes[2];
            enviarCorreoVerificacion(destinatario, enlace);
            
        } else if (partes.length == 2) {
            
            String destinatario = partes[0]; 
            String cuerpoDelCorreo = partes[1]; 
            enviarTicketPro(destinatario, "Tu recibo de Carnicería El del Sombrero", cuerpoDelCorreo);
        }
        else if (partes.length == 3 && partes[1].equals("RECUPERACION")) {
            String destinatario = partes[0];
            String enlace = partes[2];
            enviarCorreoRecuperacion(destinatario, enlace);}
        
        else {
            System.err.println("Formato de mensaje no reconocido: " + mensaje);
        }
        
    }

    
    private void enviarTicketPro(String para, String asunto, String contenidoCuerpo) {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(remitente);
            helper.setTo(para);
            helper.setSubject(asunto);

            String htmlContent = 
                "<div style='font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 30px; border-radius: 15px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);'>" +
                    "<div style='text-align: center; margin-bottom: 20px;'>" +
                        "<h1 style='color: #991b1b; margin-bottom: 5px;'>El del Sombrero</h1>" +
                        "<p style='color: #666; font-size: 14px;'>Calidad de exportación hasta tu mesa</p>" +
                    "</div>" +
                    "<hr style='border: 0; border-top: 1px solid #eee; margin: 20px 0;'>" +
                    "<div style='background-color: #f9fafb; padding: 20px; border-radius: 10px;'>" +
                        "<h3 style='color: #111827; margin-top: 0;'>Resumen de tu pedido:</h3>" +
                        "<p style='color: #374151; line-height: 1.6; font-size: 16px;'>" + contenidoCuerpo + "</p>" +
                    "</div>" +
                    "<div style='margin-top: 30px; text-align: center;'>" +
                        "<p style='color: #9ca3af; font-size: 12px;'>Gracias por tu preferencia. Si tienes dudas, contáctanos.</p>" +
                    "</div>" +
                "</div>";

            helper.setText(htmlContent, true); 
            mailSender.send(mimeMessage);
            System.out.println("¡Ticket de venta enviado con éxito a " + para + "!");
        } catch (Exception e) {
            System.err.println("Error al generar el ticket: " + e.getMessage());
        }
    }

    
    private void enviarCorreoVerificacion(String para, String enlace) {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(remitente);
            helper.setTo(para);
            helper.setSubject("Activa tu cuenta en PrimeCuts");

            String htmlContent = 
                "<div style='font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 30px; border-radius: 15px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); text-align: center;'>" +
                    "<h1 style='color: #991b1b;'>¡Bienvenido a la familia!</h1>" +
                    "<p style='color: #374151; font-size: 16px; margin-bottom: 30px;'>Estamos casi listos. Solo necesitamos confirmar que este correo es tuyo para poder activar tu cuenta y proteger tus datos.</p>" +
                    "<a href='" + enlace + "' style='background-color: #991b1b; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;'>Activar mi Cuenta</a>" +
                    "<p style='color: #9ca3af; font-size: 12px; margin-top: 30px;'>Si tú no creaste esta cuenta, puedes ignorar este mensaje de forma segura.</p>" +
                "</div>";

            helper.setText(htmlContent, true); 
            mailSender.send(mimeMessage);
            System.out.println("Correo de verificación enviado con éxito a " + para + "!");
        } catch (Exception e) {
            System.err.println("Error al mandar verificación: " + e.getMessage());
        }
    }
    
    private void enviarCorreoRecuperacion(String para, String enlace) {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(remitente);
            helper.setTo(para);
            helper.setSubject("Recupera tu contraseña en PrimeCuts");

            String htmlContent = 
                "<div style='font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 30px; border-radius: 15px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); text-align: center;'>" +
                    "<h1 style='color: #991b1b;'>¿Olvidaste tu contraseña?</h1>" +
                    "<p style='color: #374151; font-size: 16px; margin-bottom: 30px;'>No te preocupes, a los mejores parrilleros se les quema la carne a veces. Haz clic en el botón de abajo para crear una nueva contraseña.</p>" +
                    "<a href='" + enlace + "' style='background-color: #111827; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;'>Restablecer Contraseña</a>" +
                    "<p style='color: #9ca3af; font-size: 12px; margin-top: 30px;'>Si no solicitaste este cambio, ignora este correo. Tu cuenta sigue segura.</p>" +
                "</div>";

            helper.setText(htmlContent, true); 
            mailSender.send(mimeMessage);
            System.out.println("¡Correo de recuperación enviado a " + para + "!");
        } catch (Exception e) {
            System.err.println("Error al mandar recuperación: " + e.getMessage());
        }
    }
}