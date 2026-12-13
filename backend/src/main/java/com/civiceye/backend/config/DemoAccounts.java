package com.civiceye.backend.config;
import com.civiceye.backend.entity.*;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.*;
@Component
public class DemoAccounts implements ApplicationRunner {
 private final UserRepository users; private final AreaRepository areas; private final RepresentativeProfileRepository profiles; private final PasswordEncoder encoder;
 @Value("${app.demo.admin-password:}") private String adminPassword;
 @Value("${app.demo.rep-password:}") private String repPassword;
 public DemoAccounts(UserRepository users,AreaRepository areas,RepresentativeProfileRepository profiles,PasswordEncoder encoder){this.users=users;this.areas=areas;this.profiles=profiles;this.encoder=encoder;}
 @Override @Transactional public void run(ApplicationArguments args){
  create("admin@civiceye.com","admin","CivicEye Admin",Role.ADMIN,adminPassword);
  User rep=create("rep@civiceye.com","demo_rep","Demo Representative",Role.REPRESENTATIVE,repPassword);
  if(rep!=null){var assigned=new HashSet<Area>(); for(Area area:areas.findAll()) if(Set.of("Mahal","Sadar").contains(area.getName()) && "Nagpur".equals(area.getDistrict().getName())) assigned.add(area);
   if(assigned.size()!=2) throw new IllegalStateException("Seed Nagpur Mahal and Sadar before creating demo representative");
   var profile=new RepresentativeProfile(); profile.setUser(rep); profile.setDesignation("MLA (Demo)"); profile.setPoliticalParty("Independent"); profile.setBio("Demonstration account, not a real elected official."); profile.setAreas(assigned); profiles.save(profile);
  }
 }
 private User create(String email,String username,String name,Role role,String password){
  if(password.isBlank()) return null;
  var existing=users.findByEmail(email); if(existing.isPresent()){if(existing.get().getRole()!=role || !existing.get().getUsername().equals(username)) throw new IllegalStateException("Demo account identity conflict"); return null;}
  if(users.existsByUsername(username) || password.length()<12 || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72) throw new IllegalStateException("Demo account conflict or password must be 12–72 bytes");
  User u=new User();u.setEmail(email);u.setUsername(username);u.setFullName(name);u.setRole(role);u.setAccountStatus(AccountStatus.ACTIVE);u.setPasswordHash(encoder.encode(password));return users.save(u);
 }
}
