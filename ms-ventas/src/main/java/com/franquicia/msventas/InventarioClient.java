package com.franquicia.msventas;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

// buscar a ms-inventarios
@FeignClient(name = "ms-inventario")
public interface InventarioClient {

    
    @GetMapping("/api/inventario")
    String obtenerMenuDeCarnes(); 

    
    @PutMapping("/api/inventario/restar-stock/{id}")
    void restarStock(@PathVariable("id") Long id, @RequestParam("kilos") double kilos);
}
