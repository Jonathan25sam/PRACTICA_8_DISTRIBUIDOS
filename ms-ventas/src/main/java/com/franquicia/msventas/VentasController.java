package com.franquicia.msventas;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping; 
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/ventas")
public class VentasController {

    @Autowired
    private InventarioClient telefonoInventario; 

    @Autowired
    private RabbitTemplate rabbitTemplate; 

    @GetMapping("/ver-disponibilidad")
    public String checarDisponibilidad() {
        System.out.println("iniciando comunicación");
        String respuestaInventario = telefonoInventario.obtenerMenuDeCarnes();
        return respuestaInventario;
    }

   @PostMapping("/simular-compra")
    public String procesarVentaReal(@RequestBody dto.TicketCompra ticket) {
        System.out.println("=== NUEVA ORDEN DE COMPRA RECIBIDA ===");
        System.out.println("Correo del cliente: " + ticket.getEmail());
        System.out.println("Total a cobrar: $" + ticket.getTotal());
        System.out.println("Artículos comprados:");
        
       
        for (dto.ItemCarrito item : ticket.getArticulos()) {
            System.out.println("- " + item.getCantidad() + "kg de " + item.getNombreCorte());
            telefonoInventario.restarStock(item.getId(), item.getCantidad());
        }

        
        String cuerpoMensaje = "Nueva venta aprobada para " + ticket.getEmail() + " por un total de $" + ticket.getTotal();
        String mensajeParaRabbit = ticket.getEmail() + "|" + cuerpoMensaje;
        
        rabbitTemplate.convertAndSend("ventas.alertas.queue", mensajeParaRabbit);
        
        System.out.println("======================================");
        
        return "Venta procesada en el backend exitosamente";
    }
}