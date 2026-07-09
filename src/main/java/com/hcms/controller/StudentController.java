package com.hcms.controller;

import com.hcms.model.Student;
import com.hcms.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");
        String email = request.get("email");
        String fullName = request.get("fullName");

        if (username == null || username.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Username and password are required.");
            return ResponseEntity.ok(response);
        }

        String normalizedUsername = username.trim().toLowerCase();
        if (studentRepository.findByUsername(normalizedUsername).isPresent()) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Username already exists.");
            return ResponseEntity.ok(response);
        }

        Student student = new Student(
            normalizedUsername, 
            password, 
            email != null ? email.trim() : null, 
            fullName != null ? fullName.trim() : null
        );
        studentRepository.save(student);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Registration successful!");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        if (username == null || password == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            return ResponseEntity.ok(response);
        }

        Optional<Student> student = studentRepository.findByUsernameAndPassword(username.trim().toLowerCase(), password);
        Map<String, Object> response = new HashMap<>();
        response.put("success", student.isPresent());
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getRegisteredStudents() {
        List<Student> students = studentRepository.findAll();
        List<Map<String, Object>> result = students.stream().map(student -> {
            Map<String, Object> map = new HashMap<>();
            map.put("username", student.getUsername());
            map.put("email", student.getEmail());
            map.put("fullName", student.getFullName());
            map.put("createdAt", student.getCreatedAt().toString());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }
}
