package com.hcms.controller;

import com.hcms.model.Complaint;
import com.hcms.repository.ComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    @Autowired
    private ComplaintRepository complaintRepository;

    private void seedComplaintsIfEmpty() {
        if (complaintRepository.count() == 0) {
            System.out.println("Seeding database with mock complaints...");
            List<Complaint> seed = new ArrayList<>();
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            
            seed.add(new Complaint("c1", "John Doe", "302-B", "Water", 
                LocalDate.now().minusDays(2).format(dtf), 
                "The bathroom tap is leaking continuously, causing water accumulation on the floor.", 
                "Pending", "student"));
                
            seed.add(new Complaint("c2", "John Doe", "302-B", "Electricity", 
                LocalDate.now().minusDays(5).format(dtf), 
                "Ceiling fan speed controller is broken and runs only at maximum speed. It makes a loud buzzing sound.", 
                "In Progress", "student"));
                
            seed.add(new Complaint("c3", "John Doe", "302-B", "Internet", 
                LocalDate.now().minusDays(10).format(dtf), 
                "Unable to connect to the hostel Wi-Fi in the room. The signal keeps dropping continuously.", 
                "Resolved", "student"));
                
            seed.add(new Complaint("c4", "Alex Smith", "105-A", "Cleaning", 
                LocalDate.now().minusDays(1).format(dtf), 
                "Corridor trash bins have not been cleared for three days, creating a bad smell.", 
                "Pending", "alex"));
                
            seed.add(new Complaint("c5", "Sarah Jenkins", "214-C", "Food", 
                LocalDate.now().format(dtf), 
                "The dinner quality was poor today. The rice was undercooked and the curry tasted sour.", 
                "Pending", "sarah"));

            complaintRepository.saveAll(seed);
        }
    }

    @GetMapping
    public ResponseEntity<?> getComplaints(@RequestParam(value = "user", required = false) String user) {
        seedComplaintsIfEmpty();
        List<Complaint> list;
        if (user != null && !user.trim().isEmpty()) {
            list = complaintRepository.findByUserOrderByCreatedAtDesc(user.trim());
        } else {
            list = complaintRepository.findAllByOrderByCreatedAtDesc();
        }
        return ResponseEntity.ok(list);
    }

    @PostMapping
    public ResponseEntity<?> createComplaint(@RequestBody Complaint complaint) {
        if (complaint.getId() == null || complaint.getId().trim().isEmpty()) {
            complaint.setId("comp_" + UUID.randomUUID().toString().substring(0, 8));
        }
        complaint.setCreatedAt(LocalDateTime.now());
        if (complaint.getStatus() == null) {
            complaint.setStatus("Pending");
        }
        Complaint saved = complaintRepository.save(complaint);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("id", saved.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/update-status")
    public ResponseEntity<?> updateStatus(@RequestBody Map<String, String> request) {
        String id = request.get("id");
        String status = request.get("status");

        if (id == null || status == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "ID and status are required.");
            return ResponseEntity.badRequest().body(response);
        }

        Optional<Complaint> opt = complaintRepository.findById(id);
        if (opt.isPresent()) {
            Complaint complaint = opt.get();
            complaint.setStatus(status);
            complaintRepository.save(complaint);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(response);
        } else {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Complaint not found.");
            return ResponseEntity.ok(response);
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<?> deleteComplaint(@RequestBody Map<String, String> request) {
        String id = request.get("id");
        if (id == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "ID is required.");
            return ResponseEntity.badRequest().body(response);
        }

        complaintRepository.deleteById(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        return ResponseEntity.ok(response);
    }
}
