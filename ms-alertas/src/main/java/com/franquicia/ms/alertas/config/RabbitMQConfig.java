package com.franquicia.ms.alertas.config;

import org.springframework.amqp.core.Queue;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    @Bean
    public Queue alertasQueue() {
        return new Queue("ventas.alertas.queue", true);
    }
}
