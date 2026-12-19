const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";


async function apiRequest(endpoint, options = {}) {

    try {

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {

            headers: {
                "Content-Type": "application/json",
                ...options.headers
            },

            ...options

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || `Request failed with status ${response.status}`
            );

        }

        return data;

    } catch (error) {

        console.error("API Error:", error.message);

        throw error;

    }

}


// ==========================================
// API METHODS
// ==========================================

export const api = {

    get: (endpoint) =>
        apiRequest(endpoint),

    post: (endpoint, body) =>
        apiRequest(endpoint, {
            method: "POST",
            body: JSON.stringify(body)
        }),

    put: (endpoint, body) =>
        apiRequest(endpoint, {
            method: "PUT",
            body: JSON.stringify(body)
        }),

    patch: (endpoint, body) =>
        apiRequest(endpoint, {
            method: "PATCH",
            body: JSON.stringify(body)
        }),

    delete: (endpoint) =>
        apiRequest(endpoint, {
            method: "DELETE"
        })

};