package com.franquicia.msinventario.controller;

import com.franquicia.msinventario.entity.CorteCarne;
import com.franquicia.msinventario.repository.CorteCarneRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventario") 
public class CorteCarneController {

    @Autowired
    private CorteCarneRepository repository; 
    @Autowired
    private CorteCarneRepository corteCarneRepository;
   
    @GetMapping
    public List<CorteCarne> obtenerInventario() {
        
        return repository.findAll(); 
    }

    
    @PostMapping
    public CorteCarne agregarCorte(@RequestBody CorteCarne nuevoCorte) {
       
        return repository.save(nuevoCorte);
    }
    
    @PutMapping("/restar-stock/{id}")
    public void restarStock(@PathVariable Long id, @RequestParam double kilos) {
      
        CorteCarne corte = corteCarneRepository.findById(id).orElse(null);
        
        if (corte != null) {
           
            double nuevoStock = corte.getKilosDisponibles() - kilos;
            corte.setKilosDisponibles(nuevoStock);
            
            
            corteCarneRepository.save(corte);
            System.out.println("Stock actualizado para " + corte.getNombreCorte() + ": Quedan " + nuevoStock + " kg");
        }
    }
}
