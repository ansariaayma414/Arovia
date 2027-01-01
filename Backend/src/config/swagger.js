import { env } from "./env.js";

export const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Arovia Healthcare Resource Discovery API",
    version: "1.0.0",
    description:
      "REST API for discovering medicines, blood availability, and healthcare resources by location with JWT authentication and role-based access control.",
  },
  servers: [
    {
      url: `http://localhost:${env.port}`,
      description: "Local development server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ApiError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          statusCode: { type: "integer", example: 400 },
          message: { type: "string", example: "Validation failed" },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
  tags: [
    { name: "Health", description: "Server health check" },
    { name: "Auth", description: "Signup, login, logout, and current session" },
    {
      name: "Users",
      description: "User profile, password, and saved providers",
    },
    {
      name: "Providers",
      description: "Healthcare provider directory and profile management",
    },
    {
      name: "Medicines",
      description: "Medicine catalog and provider stock management",
    },
    {
      name: "Blood",
      description: "Blood group availability and inventory management",
    },
    {
      name: "Resources",
      description: "General healthcare resources (oxygen, beds, ambulance)",
    },
    {
      name: "Admin",
      description: "Platform stats, user status, and provider moderation",
    },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Check API health status",
        responses: {
          200: { description: "API is healthy" },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a customer or provider account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["full_name", "email", "password"],
                properties: {
                  full_name: { type: "string", example: "Asha Verma" },
                  email: {
                    type: "string",
                    format: "email",
                    example: "asha@example.com",
                  },
                  password: { type: "string", example: "Password@123" },
                  phone: { type: "string", example: "9820001234" },
                  role: {
                    type: "string",
                    enum: ["customer", "provider"],
                    default: "customer",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Account created with JWT token" },
          400: { description: "Validation error" },
          409: { description: "Email already exists" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login and receive a JWT token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "rahul@example.com",
                  },
                  password: { type: "string", example: "Password@123" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login successful" },
          401: { description: "Invalid credentials" },
          403: { description: "Account deactivated" },
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout current user",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Logged out successfully" },
          401: { description: "Unauthorized" },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get authenticated user profile",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Profile returned" },
          401: { description: "Unauthorized" },
        },
      },
    },
    "/api/users/me": {
      patch: {
        tags: ["Users"],
        summary: "Update authenticated user profile",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  full_name: { type: "string" },
                  phone: { type: "string", nullable: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Profile updated" },
          400: { description: "Validation error" },
        },
      },
    },
    "/api/users/me/password": {
      patch: {
        tags: ["Users"],
        summary: "Change account password",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["current_password", "new_password"],
                properties: {
                  current_password: { type: "string" },
                  new_password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Password updated" },
          400: {
            description: "Incorrect current password or validation error",
          },
        },
      },
    },
    "/api/users/me/saved-providers": {
      get: {
        tags: ["Users"],
        summary: "List bookmarked providers",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "page",
            in: "query",
            schema: { type: "integer", default: 1 },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 12 },
          },
        ],
        responses: {
          200: { description: "Saved providers fetched" },
        },
      },
    },
    "/api/users/me/saved-providers/{providerId}": {
      post: {
        tags: ["Users"],
        summary: "Bookmark a provider",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "providerId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          201: { description: "Provider saved" },
          404: { description: "Provider not found" },
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Remove a bookmarked provider",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "providerId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Provider removed" },
          404: { description: "Bookmark not found" },
        },
      },
    },
    "/api/providers": {
      get: {
        tags: ["Providers"],
        summary: "List active healthcare providers",
        parameters: [
          { name: "city", in: "query", schema: { type: "string" } },
          { name: "area", in: "query", schema: { type: "string" } },
          {
            name: "provider_type",
            in: "query",
            schema: {
              type: "string",
              enum: [
                "pharmacy",
                "blood_bank",
                "hospital",
                "clinic",
                "diagnostic_center",
              ],
            },
          },
          {
            name: "verified",
            in: "query",
            schema: { type: "string", enum: ["true", "false"] },
          },
          { name: "q", in: "query", schema: { type: "string" } },
          {
            name: "page",
            in: "query",
            schema: { type: "integer", default: 1 },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 12 },
          },
        ],
        responses: { 200: { description: "Providers fetched" } },
      },
    },
    "/api/providers/{id}": {
      get: {
        tags: ["Providers"],
        summary:
          "Get provider details with medicines, blood stock, and resources",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Provider details fetched" },
          404: { description: "Provider not found" },
        },
      },
    },
    "/api/providers/me/profile": {
      get: {
        tags: ["Providers"],
        summary: "Get logged-in provider profile",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Profile returned" },
          404: { description: "Profile not created yet" },
        },
      },
      post: {
        tags: ["Providers"],
        summary: "Create provider profile (provider role required)",
        security: [{ bearerAuth: [] }],
        responses: {
          201: { description: "Provider profile created" },
          409: { description: "Already exists" },
        },
      },
      patch: {
        tags: ["Providers"],
        summary: "Update provider profile (provider role required)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Provider profile updated" } },
      },
    },
    "/api/medicines": {
      get: {
        tags: ["Medicines"],
        summary: "List master medicine catalog",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "dosage_form", in: "query", schema: { type: "string" } },
          {
            name: "requires_prescription",
            in: "query",
            schema: { type: "string", enum: ["true", "false"] },
          },
          {
            name: "page",
            in: "query",
            schema: { type: "integer", default: 1 },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 12 },
          },
        ],
        responses: { 200: { description: "Medicines fetched" } },
      },
      post: {
        tags: ["Medicines"],
        summary: "Add medicine to master catalog (admin or provider)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Medicine created" } },
      },
    },
    "/api/medicines/{id}": {
      get: {
        tags: ["Medicines"],
        summary: "Get medicine details and providers carrying it",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Medicine fetched" },
          404: { description: "Not found" },
        },
      },
    },
    "/api/medicines/inventory/me": {
      get: {
        tags: ["Medicines"],
        summary: "Get logged-in provider medicine inventory",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Inventory fetched" } },
      },
    },
    "/api/medicines/inventory": {
      post: {
        tags: ["Medicines"],
        summary: "Add or update medicine stock for logged-in provider",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Inventory saved" } },
      },
    },
    "/api/medicines/inventory/{inventoryId}": {
      patch: {
        tags: ["Medicines"],
        summary: "Update price, stock, or availability of an inventory record",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "inventoryId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: { description: "Inventory updated" },
          404: { description: "Not found" },
        },
      },
      delete: {
        tags: ["Medicines"],
        summary: "Delete medicine from provider inventory",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "inventoryId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Inventory deleted" } },
      },
    },
    "/api/blood": {
      get: {
        tags: ["Blood"],
        summary: "Discover blood availability across providers",
        parameters: [
          {
            name: "blood_group",
            in: "query",
            schema: {
              type: "string",
              enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
            },
          },
          {
            name: "component",
            in: "query",
            schema: {
              type: "string",
              enum: ["whole_blood", "plasma", "platelets", "rbc"],
            },
          },
          { name: "city", in: "query", schema: { type: "string" } },
          { name: "area", in: "query", schema: { type: "string" } },
          {
            name: "available_only",
            in: "query",
            schema: { type: "string", enum: ["true", "false"] },
          },
        ],
        responses: { 200: { description: "Blood inventory fetched" } },
      },
      post: {
        tags: ["Blood"],
        summary: "Add or update blood group stock (provider)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Blood stock saved" } },
      },
    },
    "/api/blood/me": {
      get: {
        tags: ["Blood"],
        summary: "Get logged-in provider blood inventory",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Provider blood stock fetched" } },
      },
    },
    "/api/blood/{id}": {
      patch: {
        tags: ["Blood"],
        summary: "Update blood inventory record (provider)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Blood stock updated" } },
      },
      delete: {
        tags: ["Blood"],
        summary: "Delete blood inventory record (provider)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Blood stock deleted" } },
      },
    },
    "/api/resources": {
      get: {
        tags: ["Resources"],
        summary: "List general healthcare resources",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" } },
          {
            name: "resource_type",
            in: "query",
            schema: {
              type: "string",
              enum: [
                "oxygen",
                "icu_bed",
                "general_bed",
                "ambulance",
                "ventilator",
                "diagnostic",
                "equipment",
                "other",
              ],
            },
          },
          { name: "city", in: "query", schema: { type: "string" } },
          { name: "area", in: "query", schema: { type: "string" } },
        ],
        responses: { 200: { description: "Resources fetched" } },
      },
      post: {
        tags: ["Resources"],
        summary: "Create healthcare resource (provider)",
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: "Resource created" } },
      },
    },
    "/api/resources/me": {
      get: {
        tags: ["Resources"],
        summary: "Get logged-in provider healthcare resources",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Provider resources fetched" } },
      },
    },
    "/api/resources/{id}": {
      get: {
        tags: ["Resources"],
        summary: "Get healthcare resource details",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Resource fetched" } },
      },
      patch: {
        tags: ["Resources"],
        summary: "Update healthcare resource (provider)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Resource updated" } },
      },
      delete: {
        tags: ["Resources"],
        summary: "Delete healthcare resource (provider)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Resource deleted" } },
      },
    },

    "/api/admin/stats": {
      get: {
        tags: ["Admin"],
        summary: "Get platform summary statistics (admin only)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Statistics fetched" },
          403: { description: "Admin access required" },
        },
      },
    },
    "/api/admin/users": {
      get: {
        tags: ["Admin"],
        summary: "List all platform users (admin only)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Users fetched" } },
      },
    },
    "/api/admin/users/{id}/status": {
      patch: {
        tags: ["Admin"],
        summary: "Activate or deactivate a user account (admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "User status updated" } },
      },
    },
    "/api/admin/providers": {
      get: {
        tags: ["Admin"],
        summary: "List providers for moderation (admin only)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Providers fetched" } },
      },
    },
    "/api/admin/providers/{id}/moderation": {
      patch: {
        tags: ["Admin"],
        summary:
          "Verify/unverify or activate/deactivate a provider (admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: { 200: { description: "Provider updated" } },
      },
    },
  },
};
