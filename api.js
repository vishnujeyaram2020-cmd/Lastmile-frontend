// Base URL fallback to target Spring Boot backend when opened via Live Server (e.g. port 5500)
const BASE_URL = window.location.port === "8080" ? "" : "https://lastmile-backend-958u.onrender.com";

// API client helper for the Last Mile Delivery Management System
const API = {
    // Get JWT token from sessionStorage
    getToken: function() {
        return sessionStorage.getItem("jwt_token");
    },

    // Save JWT token and user info in sessionStorage
    saveSession: function(token, username, role) {
        sessionStorage.setItem("jwt_token", token);
        sessionStorage.setItem("username", username);
        sessionStorage.setItem("role", role);
    },

    // Clear session details on logout and redirect to login page
    clearSession: function() {
        sessionStorage.clear();
        window.location.href = "login.html";
    },

    // Helper for common headers (injects JWT Bearer token if present)
    getHeaders: function() {
        const headers = {
            "Content-Type": "application/json"
        };
        const token = this.getToken();
        if (token) {
            headers["Authorization"] = "Bearer " + token;
        }
        return headers;
    },

    // Check if user is authenticated and has the correct role
    checkAuth: function(requiredRole) {
        const token = this.getToken();
        const role = sessionStorage.getItem("role");
        
        if (!token) {
            window.location.href = "login.html";
            return false;
        }
        
        if (requiredRole && role !== requiredRole) {
            alert("Access Denied: You do not have permission for this page.");
            // Redirect based on actual role
            if (role === "ADMIN") window.location.href = "admin.html";
            else if (role === "MERCHANT") window.location.href = "merchant.html";
            else if (role === "CUSTOMER") window.location.href = "customer.html";
            else if (role === "COURIER") window.location.href = "courier.html";
            else window.location.href = "login.html";
            return false;
        }
        return true;
    },

    // Send HTTP requests using Fetch API with async/await
    request: async function(url, options = {}) {
        const fullUrl = url.startsWith("http") ? url : (BASE_URL + url);
        options.headers = { ...this.getHeaders(), ...options.headers };
        try {
            const response = await fetch(fullUrl, options);
            const contentType = response.headers.get("content-type");
            let data;
            
            // Parse response body either as JSON or as plain text
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                // Get error message from JSON error response or fallback to string message
                const errorMessage = typeof data === 'object' && data.message ? data.message : (data || "Request failed");
                throw new Error(errorMessage);
            }
            return data;
        } catch (error) {
            console.error("API Error: ", error);
            throw error;
        }
    },

    // HTTP GET request
    get: async function(url) {
        return this.request(url, { method: "GET" });
    },

    // HTTP POST request
    post: async function(url, body) {
        return this.request(url, {
            method: "POST",
            body: JSON.stringify(body)
        });
    },

    // HTTP PUT request
    put: async function(url, body) {
        const options = { method: "PUT" };
        if (body !== undefined) {
            options.body = JSON.stringify(body);
        }
        return this.request(url, options);
    },

    // HTTP DELETE request
    delete: async function(url) {
        return this.request(url, { method: "DELETE" });
    }
};
