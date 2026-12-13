package com.civiceye.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

@RestController
@RequestMapping("/api/locations")
public class IndiaLocationController {
    public record Place(String key, String label, String state, String district, String area, double latitude,
            double longitude) {
    }

    private final JdbcTemplate db;
    private final ObjectMapper json = new ObjectMapper();
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
    private final Map<String, List<Place>> cache = new LinkedHashMap<>();
    private long lastRequest;
    @Value("${app.geocoder.url:https://nominatim.openstreetmap.org/search}")
    private String endpoint;
    @Value("${app.geocoder.contact:}")
    private String contact;

    public IndiaLocationController(JdbcTemplate db) {
        this.db = db;
    }

    @GetMapping("/search")
    public synchronized List<Place> search(@RequestParam String q) {
        String query = q.strip();
        if (query.length() < 3 || query.length() > 150)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a location of 3–150 characters");
        String key = query.toLowerCase(Locale.ROOT);
        if (cache.containsKey(key))
            return cache.get(key);
        if (System.currentTimeMillis() - lastRequest < 1100)
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Wait a moment before searching again");
        if (contact.isBlank())
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Configure geocoder contact first");
        lastRequest = System.currentTimeMillis();
        try {
            String url = endpoint + "?format=jsonv2&addressdetails=1&countrycodes=in&limit=8&accept-language=en&q="
                    + URLEncoder.encode(query, StandardCharsets.UTF_8);
            var response = http.send(HttpRequest.newBuilder(URI.create(url))
                    .header("User-Agent", "CivicEyeCollegeDemo/1.0 (" + contact + ")").timeout(Duration.ofSeconds(12))
                    .build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200)
                throw new IllegalStateException();
            List<Place> result = new ArrayList<>();
            for (var item : json.readTree(response.body())) {
                var a = item.path("address");
                if (!"in".equals(a.path("country_code").asText()))
                    continue;
                String state = a.path("state").asText(a.path("union_territory").asText(""));
                String district = a.path("state_district")
                        .asText(a.path("district").asText(a.path("county").asText("")));
                String area = "";
                for (String field : List.of("neighbourhood", "suburb", "quarter", "village", "town", "city",
                        "municipality", "hamlet")) {
                    if (!a.path(field).asText().isBlank()) {
                        area = a.path(field).asText();
                        break;
                    }
                }
                if (state.isBlank() || district.isBlank() || area.isBlank()
                        || List.of(state, district, area).stream().anyMatch(s -> s.length() > 200))
                    continue;
                if (state.equals("Delhi"))
                    state = "Delhi";
                double lat = item.path("lat").asDouble(Double.NaN), lon = item.path("lon").asDouble(Double.NaN);
                if (!Double.isFinite(lat) || !Double.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
                    continue;
                result.add(new Place(UUID.randomUUID().toString(), item.path("display_name").asText(), state, district,
                        area, lat, lon));
            }
            if (cache.size() >= 256)
                cache.remove(cache.keySet().iterator().next());
            cache.put(key, List.copyOf(result));
            return result;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Search interrupted");
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Location provider unavailable; try again later");
        }
    }

    private final Map<String, String> reverseCache = new LinkedHashMap<>();

    @GetMapping("/reverse")
    public synchronized Map<String, String> reverse(
            @RequestParam double lat,
            @RequestParam double lon) {

        if (!Double.isFinite(lat) || !Double.isFinite(lon)
                || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid coordinates");
        }

        String key = String.format(Locale.ROOT, "%.5f,%.5f", lat, lon);

        if (reverseCache.containsKey(key)) {
            return Map.of("address", reverseCache.get(key));
        }

        if (contact.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Configure geocoder contact first");
        }

        if (System.currentTimeMillis() - lastRequest < 1100) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Wait a moment before selecting another location");
        }

        lastRequest = System.currentTimeMillis();

        try {
            String reverseEndpoint = endpoint.replaceFirst("/search/?$", "/reverse");

            String url = reverseEndpoint
                    + "?format=jsonv2&addressdetails=1"
                    + "&accept-language=en&zoom=18"
                    + "&lat=" + lat
                    + "&lon=" + lon;

            var response = http.send(
                    HttpRequest.newBuilder(URI.create(url))
                            .header("User-Agent",
                                    "CivicEyeCollegeDemo/1.0 (" + contact + ")")
                            .timeout(Duration.ofSeconds(12))
                            .build(),
                    HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                throw new IllegalStateException();
            }

            var result = json.readTree(response.body());

            String address = result.path("display_name").asText("");

            if (address.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Address not found");
            }

            if (reverseCache.size() >= 256) {
                reverseCache.remove(
                        reverseCache.keySet().iterator().next());
            }

            reverseCache.put(key, address);

            return Map.of("address", address);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Location lookup interrupted");

        } catch (ResponseStatusException e) {
            throw e;

        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to detect address");
        }
    }

    @PostMapping("/select")
    @Transactional
    public synchronized LocationSelection select(@RequestParam String key) {
        Place p = cache.values().stream().flatMap(Collection::stream).filter(x -> x.key().equals(key)).findFirst()
                .orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Search again before selecting"));
        Long country = db.queryForObject(
                "INSERT INTO countries(name) VALUES ('India') ON CONFLICT(name) DO UPDATE SET name=EXCLUDED.name RETURNING country_id",
                Long.class);
        Long state = db.queryForObject(
                "INSERT INTO states(country_id,name) VALUES (?,?) ON CONFLICT(country_id,name) DO UPDATE SET name=EXCLUDED.name RETURNING state_id",
                Long.class, country, p.state());
        Long district = db.queryForObject(
                "INSERT INTO districts(state_id,name) VALUES (?,?) ON CONFLICT(state_id,name) DO UPDATE SET name=EXCLUDED.name RETURNING district_id",
                Long.class, state, p.district());
        Long area = db.queryForObject(
                "INSERT INTO areas(district_id,name) VALUES (?,?) ON CONFLICT(district_id,name) DO UPDATE SET name=EXCLUDED.name RETURNING area_id",
                Long.class, district, p.area());
        return new LocationSelection(area, p.label(), p.latitude(), p.longitude());
    }

    public record LocationSelection(Long id, String label, double latitude, double longitude) {
    }
}
