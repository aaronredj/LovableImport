import React, { useState } from "react";
import { Code, Copy, Key, Webhook, FileText, Zap } from "lucide-react";

export default function ApiDocs() {
  const [activeSection, setActiveSection] = useState("overview");
  const [copiedCode, setCopiedCode] = useState("");

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(""), 2000);
  };

  const CodeBlock = ({ code, language = "json", id }) => (
    <div className="relative bg-gray-900 rounded-lg p-4 my-4">
      <button
        onClick={() => copyToClipboard(code, id)}
        className="absolute top-2 right-2 p-2 text-gray-400 hover:text-white transition-colors"
      >
        {copiedCode === id ? "Copied!" : <Copy className="w-4 h-4" />}
      </button>
      <pre className="text-sm text-gray-300 overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );

  const sections = [
    { id: "overview", title: "Overview", icon: FileText },
    { id: "authentication", title: "Authentication", icon: Key },
    { id: "opportunities", title: "Opportunities", icon: Code },
    { id: "files", title: "File Management", icon: FileText },
    { id: "webhooks", title: "Webhooks", icon: Webhook },
    { id: "integrations", title: "Integrations", icon: Zap },
  ];

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 overflow-y-auto">
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">API Documentation</h2>
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                  activeSection === section.id
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700"
                }`}
              >
                <section.icon className="w-5 h-5" />
                <span>{section.title}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto">
          
          {activeSection === "overview" && (
            <div className="text-gray-300">
              <h1 className="text-3xl font-bold text-white mb-6">Mission Control API</h1>
              <p className="text-lg mb-6">
                A comprehensive API for managing luxury car rental operations, designed for seamless integration with platforms like Zapier, Make.com, and custom applications.
              </p>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-3">Base URL</h3>
                  <CodeBlock code="https://api.jungleexotics.com/v1" id="base-url" />
                </div>
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-3">Response Format</h3>
                  <p className="text-sm">All responses are in JSON format with consistent error handling.</p>
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-xl font-semibold text-white mb-4">Features</h3>
                <ul className="list-disc list-inside space-y-2">
                  <li>Complete CRUD operations for rental opportunities</li>
                  <li>Real-time webhooks for status changes</li>
                  <li>File upload and management for each stage</li>
                  <li>Stage-specific actions and workflows</li>
                  <li>Integration-friendly endpoints</li>
                  <li>Rate limiting and authentication</li>
                </ul>
              </div>
            </div>
          )}

          {activeSection === "authentication" && (
            <div className="text-gray-300">
              <h1 className="text-3xl font-bold text-white mb-6">Authentication</h1>
              
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">API Key Authentication</h3>
                <p className="mb-4">All API requests require authentication using an API key in the header:</p>
                <CodeBlock 
                  code="Authorization: Bearer YOUR_API_KEY"
                  id="auth-header" 
                />
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">Generate API Key</h3>
                <CodeBlock 
                  code={`POST /api/keys
Content-Type: application/json

{
  "key_name": "Zapier Integration",
  "permissions": ["read", "write", "webhooks"],
  "webhook_url": "https://hooks.zapier.com/hooks/catch/YOUR_HOOK",
  "rate_limit": 1000
}`}
                  id="create-key" 
                />
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-xl font-semibold text-white mb-4">Rate Limiting</h3>
                <p className="mb-4">Default rate limit is 1000 requests per hour. Headers include:</p>
                <CodeBlock 
                  code={`X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200`}
                  id="rate-limit" 
                />
              </div>
            </div>
          )}

          {activeSection === "opportunities" && (
            <div className="text-gray-300">
              <h1 className="text-3xl font-bold text-white mb-6">Opportunities API</h1>
              
              <div className="space-y-8">
                {/* Create Opportunity */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Create Opportunity</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-green-600 text-white px-2 py-1 rounded text-sm font-mono">POST</span>
                    <span className="font-mono text-blue-400">/api/opportunities</span>
                  </div>
                  <CodeBlock 
                    code={`{
  "unit_name": "Urus Widebody-White",
  "customer_name": "Doe, John H",
  "customer_email": "john.doe@email.com",
  "customer_phone": "+1 555 123 4567",
  "rental_start_date": "2024-02-01",
  "rental_end_date": "2024-02-03",
  "total_amount": 2500.00,
  "security_deposit": 5000.00
}`}
                    id="create-opp" 
                  />
                </div>

                {/* Get Opportunities */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">List Opportunities</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-mono">GET</span>
                    <span className="font-mono text-blue-400">/api/opportunities</span>
                  </div>
                  <p className="mb-4">Query Parameters:</p>
                  <CodeBlock 
                    code={`GET /api/opportunities?stage=insurance&status=processing&limit=50&offset=0

Response:
{
  "data": [
    {
      "id": "opp_123",
      "unit_name": "Urus Widebody-White",
      "customer_name": "Doe, John H",
      "current_stage": "insurance",
      "stage_statuses": {
        "inquiry": "completed",
        "insurance": "processing"
      },
      "created_date": "2024-01-15T10:00:00Z",
      "updated_date": "2024-01-15T15:30:00Z"
    }
  ],
  "total": 1,
  "has_more": false
}`}
                    id="list-opp" 
                  />
                </div>

                {/* Update Stage Status */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Update Stage Status</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-yellow-600 text-white px-2 py-1 rounded text-sm font-mono">PATCH</span>
                    <span className="font-mono text-blue-400">/api/opportunities/&#123;opportunity_id&#125;/stage</span>
                  </div>
                  <CodeBlock 
                    code={`{
  "stage": "insurance",
  "status": "completed",
  "metadata": {
    "dl_expiration_date": "2025-12-31",
    "insurance_expiration_date": "2025-06-30",
    "approved_by": "agent_123"
  }
}`}
                    id="update-stage" 
                  />
                </div>
              </div>
            </div>
          )}

          {activeSection === "files" && (
            <div className="text-gray-300">
              <h1 className="text-3xl font-bold text-white mb-6">File Management API</h1>
              
              <div className="space-y-8">
                {/* Upload File */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Upload File to Stage</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-green-600 text-white px-2 py-1 rounded text-sm font-mono">POST</span>
                    <span className="font-mono text-blue-400">/api/opportunities/&#123;opportunity_id&#125;/files</span>
                  </div>
                  <CodeBlock 
                    code={`Content-Type: multipart/form-data

{
  "file": [FILE_DATA],
  "stage": "insurance",
  "description": "Driver's License - Front",
  "file_type": "drivers_license"
}

Response:
{
  "id": "file_456",
  "file_url": "https://files.jungleexotics.com/opp_123/insurance/dl_front.pdf",
  "file_name": "dl_front.pdf",
  "stage": "insurance",
  "uploaded_date": "2024-01-15T16:00:00Z"
}`}
                    id="upload-file" 
                  />
                </div>

                {/* List Files */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">List Files by Stage</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-mono">GET</span>
                    <span className="font-mono text-blue-400">/api/opportunities/&#123;opportunity_id&#125;/files?stage=insurance</span>
                  </div>
                  <CodeBlock 
                    code={`{
  "files": [
    {
      "id": "file_456",
      "file_name": "dl_front.pdf",
      "file_url": "https://files.jungleexotics.com/opp_123/insurance/dl_front.pdf",
      "stage": "insurance",
      "file_type": "drivers_license",
      "description": "Driver's License - Front",
      "uploaded_date": "2024-01-15T16:00:00Z"
    }
  ]
}`}
                    id="list-files" 
                  />
                </div>

                {/* Delete File */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Delete File</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-red-600 text-white px-2 py-1 rounded text-sm font-mono">DELETE</span>
                    <span className="font-mono text-blue-400">/api/files/&#123;file_id&#125;</span>
                  </div>
                  <p className="mb-4">Permanently removes a file from the system.</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === "webhooks" && (
            <div className="text-gray-300">
              <h1 className="text-3xl font-bold text-white mb-6">Webhooks</h1>
              
              <div className="mb-8">
                <p className="mb-4">
                  Webhooks allow you to receive real-time notifications when events occur in the system.
                  Perfect for Zapier, Make.com, and other automation platforms.
                </p>
              </div>

              <div className="space-y-8">
                {/* Setup Webhook */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Configure Webhook</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-green-600 text-white px-2 py-1 rounded text-sm font-mono">POST</span>
                    <span className="font-mono text-blue-400">/api/webhooks</span>
                  </div>
                  <CodeBlock 
                    code={`{
  "url": "https://hooks.zapier.com/hooks/catch/12345/abcdef",
  "events": [
    "opportunity_created",
    "stage_changed",
    "insurance_approved",
    "payment_captured",
    "file_uploaded"
  ],
  "secret": "your_webhook_secret"
}`}
                    id="setup-webhook" 
                  />
                </div>

                {/* Webhook Events */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Available Events</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-white mb-2">Opportunity Events</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>opportunity_created</li>
                        <li>opportunity_updated</li>
                        <li>stage_changed</li>
                        <li>status_changed</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-white mb-2">Process Events</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>insurance_approved</li>
                        <li>insurance_denied</li>
                        <li>payment_authorized</li>
                        <li>payment_captured</li>
                        <li>agreement_signed</li>
                        <li>file_uploaded</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Webhook Payload */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Webhook Payload Example</h3>
                  <CodeBlock 
                    code={`{
  "event": "insurance_approved",
  "timestamp": "2024-01-15T16:30:00Z",
  "data": {
    "opportunity_id": "opp_123",
    "opportunity": {
      "id": "opp_123",
      "unit_name": "Urus Widebody-White",
      "customer_name": "Doe, John H",
      "customer_email": "john.doe@email.com",
      "current_stage": "payment",
      "stage_statuses": {
        "inquiry": "completed",
        "insurance": "completed",
        "payment": "processing"
      }
    },
    "stage": "insurance",
    "old_status": "processing",
    "new_status": "completed",
    "metadata": {
      "dl_expiration_date": "2025-12-31",
      "insurance_expiration_date": "2025-06-30",
      "approved_by": "agent_123"
    }
  }
}`}
                    id="webhook-payload" 
                  />
                </div>
              </div>
            </div>
          )}

          {activeSection === "integrations" && (
            <div className="text-gray-300">
              <h1 className="text-3xl font-bold text-white mb-6">Platform Integrations</h1>
              
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-3 mb-4">
                    <Zap className="w-8 h-8 text-orange-500" />
                    <h3 className="text-xl font-semibold text-white">Zapier</h3>
                  </div>
                  <p className="mb-4">Connect to 5000+ apps with pre-built triggers and actions.</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>New opportunity created</li>
                    <li>Stage status changed</li>
                    <li>File uploaded</li>
                    <li>Payment processed</li>
                  </ul>
                </div>

                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-sm">M</span>
                    </div>
                    <h3 className="text-xl font-semibold text-white">Make.com</h3>
                  </div>
                  <p className="mb-4">Build complex automation scenarios with visual workflow builder.</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Watch for new opportunities</li>
                    <li>Create opportunity</li>
                    <li>Update stage status</li>
                    <li>Upload files</li>
                  </ul>
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">Zapier Setup Example</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-white mb-2">1. Trigger: New Opportunity</h4>
                    <CodeBlock 
                      code={`Webhook URL: https://hooks.zapier.com/hooks/catch/YOUR_HOOK
Event: opportunity_created
Filter: stage = "inquiry"`}
                      id="zapier-trigger" 
                    />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-2">2. Action: Send Slack Message</h4>
                    <CodeBlock 
                      code={`Channel: #rentals
Message: New rental inquiry: {{unit_name}} for {{customer_name}}
Email: {{customer_email}}
Amount: ${{rental_amount}}`}
                      id="zapier-action" 
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-xl font-semibold text-white mb-4">Common Integration Patterns</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-white">📧 Email Automation</h4>
                    <p className="text-sm">Send customer emails when insurance is approved or payment is processed.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">📊 CRM Sync</h4>
                    <p className="text-sm">Automatically create or update contacts in Salesforce, HubSpot, or Pipedrive.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">💰 Accounting Integration</h4>
                    <p className="text-sm">Create invoices in QuickBooks or Xero when payments are captured.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">📱 Team Notifications</h4>
                    <p className="text-sm">Send Slack or Microsoft Teams messages for important status changes.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}