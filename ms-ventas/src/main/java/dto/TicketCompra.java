package dto;

import java.util.List;

public class TicketCompra {
    private String email;
    private List<ItemCarrito> articulos;
    private double total;

   
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public List<ItemCarrito> getArticulos() { return articulos; }
    public void setArticulos(List<ItemCarrito> articulos) { this.articulos = articulos; }
    public double getTotal() { return total; }
    public void setTotal(double total) { this.total = total; }
}
