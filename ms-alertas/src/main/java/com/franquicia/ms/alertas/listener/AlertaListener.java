package com.franquicia.ms.alertas.listener;

import jakarta.mail.internet.MimeMessage;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
public class AlertaListener {

    @Autowired
    private JavaMailSender mailSender;

    @RabbitListener(queues = "ventas.alertas.queue")
    @RabbitListener(queues = "ventas.alertas.queue")
    public void recibirMensaje(String mensaje) {
        System.out.println("Generando ticket con diseño profesional...");
        
      
        String[] partes = mensaje.split("\\|");
        String destinatario = partes[0]; 
        String cuerpoDelCorreo = partes[1]; 
        
       
        enviarTicketPro(destinatario, "Tu recibo de Carnicería El del Sombrero", cuerpoDelCorreo);
    }

    private void enviarTicketPro(String para, String asunto, String contenidoCuerpo) {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        
        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom("tu_correo@gmail.com");
            helper.setTo(para);
            helper.setSubject(asunto);

           
            String htmlContent = 
                "<div style='font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 30px; border-radius: 15px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);'>" +
                    "<div style='text-align: center; margin-bottom: 20px;'>" +
                        "<h1 style='color: #991b1b; margin-bottom: 5px;'>🥩 El del Sombrero</h1>" +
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
            
            System.out.println("¡Ticket de diseño enviado con éxito!");
            
        } catch (Exception e) {
            System.err.println("Error al generar el ticket pro: " + e.getMessage());
        }
    }
}