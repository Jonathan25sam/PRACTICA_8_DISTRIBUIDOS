package dto; 

public class ItemCarrito {
    private Long id;
    private String nombreCorte;
    private double cantidad;
    private double precioPorKilo;

   
    public Long getId() { return id;}
    public void setId(Long id) { this.id = id; }
    public String getNombreCorte() { return nombreCorte; }
    public void setNombreCorte(String nombreCorte) { this.nombreCorte = nombreCorte; }
    public double getCantidad() { return cantidad; }
    public void setCantidad(double cantidad) { this.cantidad = cantidad; }
    public double getPrecioPorKilo() { return precioPorKilo; }
    public void setPrecioPorKilo(double precioPorKilo) { this.precioPorKilo = precioPorKilo; }
}