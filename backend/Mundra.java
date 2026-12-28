import com.sun.net.httpserver.*;
import java.net.*;
import java.nio.file.*;
import java.util.*;

public class Mundra {
 public static void main(String[] args) throws Exception {
  var server=HttpServer.create(new InetSocketAddress("127.0.0.1",18765),0);
  var types=Map.of("html","text/html","css","text/css","js","text/javascript","png","image/png","woff2","font/woff2","json","application/json");
  server.createContext("/", e->{
   try(e){
    String path=e.getRequestURI().getPath();
    var file=switch(path){
     case "/terms-and-conditions.html", "/privacy-policy.html", "/disclaimer.html", "/about-us.html" -> Path.of("frontend",path.substring(1));
     case "/" -> Path.of("frontend/index.html");
     case "/api/products" -> Path.of("backend/products.json");
     default -> path.matches("/[a-z]+[.](css|js|png|woff2)") ? Path.of("frontend",path.substring(1)):null;
    };
    if(file==null || !Files.isRegularFile(file)){e.sendResponseHeaders(404,-1);return;}
    String name=file.toString();
    e.getResponseHeaders().set("Content-Type",types.get(name.substring(name.lastIndexOf('.')+1)));
    e.sendResponseHeaders(200,Files.size(file));
    Files.copy(file,e.getResponseBody());
   }
  });
  server.start();
  System.out.println("http://127.0.0.1:18765");
 }
}
