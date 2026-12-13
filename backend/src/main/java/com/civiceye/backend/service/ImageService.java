package com.civiceye.backend.service;
import com.civiceye.backend.dto.ImageUploadResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.net.URLEncoder;
@Service
public class ImageService {
 @Value("${app.cloudinary.name:}") private String cloud;
 @Value("${app.cloudinary.key:}") private String key;
 @Value("${app.cloudinary.secret:}") private String secret;
 private final ObjectMapper json = new ObjectMapper();
 private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
 public static byte[] checkedImage(MultipartFile file) throws Exception {
  if(file.isEmpty() || file.getSize()>5*1024*1024 || !Set.of("image/jpeg","image/png").contains(Objects.toString(file.getContentType(),""))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Use a JPG or PNG image up to 5MB");
  byte[] bytes=file.getBytes();
  try(var stream=javax.imageio.ImageIO.createImageInputStream(new java.io.ByteArrayInputStream(bytes))) {
   var readers=javax.imageio.ImageIO.getImageReaders(stream);
   if(!readers.hasNext()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid image");
   var reader=readers.next();
   try { reader.setInput(stream); String format=reader.getFormatName(); if(!Set.of("JPEG","PNG").contains(format.toUpperCase(Locale.ROOT)) || (long)reader.getWidth(0)*reader.getHeight(0)>20000000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid or oversized image"); reader.read(0); } finally {reader.dispose();}
  }
  return bytes;
 }
 private static String enc(String s){return URLEncoder.encode(s,StandardCharsets.UTF_8);}
 public ImageUploadResponse uploadImage(MultipartFile file) {
  if(!cloud.matches("[a-zA-Z0-9_-]+") || key.isBlank() || secret.isBlank()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Cloudinary is not configured");
  try {
   byte[] bytes=checkedImage(file);
   String id="civiceye/"+UUID.randomUUID(); String timestamp=Long.toString(java.time.Instant.now().getEpochSecond());
   String signature=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-1").digest(("public_id="+id+"&timestamp="+timestamp+secret).getBytes(StandardCharsets.UTF_8)));
   String body="file="+enc("data:"+file.getContentType()+";base64,"+Base64.getEncoder().encodeToString(bytes))+"&public_id="+enc(id)+"&timestamp="+timestamp+"&api_key="+enc(key)+"&signature="+signature;
   var response=http.send(HttpRequest.newBuilder(URI.create("https://api.cloudinary.com/v1_1/"+cloud+"/image/upload")).timeout(Duration.ofSeconds(60)).header("Content-Type","application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(body)).build(),HttpResponse.BodyHandlers.ofString());
   if(response.statusCode()/100!=2) throw new IllegalStateException();
   String url=json.readTree(response.body()).path("secure_url").asText();
   if(!isCloudUrl(url,cloud)) throw new IllegalStateException();
   return new ImageUploadResponse(url,"Image uploaded successfully");
  } catch(ResponseStatusException e){throw e;} catch(Exception e){throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Image upload failed");}
 }
 public static boolean isCloudUrl(String url,String cloud){return url!=null && !cloud.isBlank() && url.matches("https://res\\.cloudinary\\.com/"+java.util.regex.Pattern.quote(cloud)+"/image/upload/v[0-9]+/civiceye/[a-f0-9-]{36}\\.(jpg|jpeg|png)");}
}
