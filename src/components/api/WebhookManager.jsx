import React, { useState, useEffect } from "react";
import { WebhookEvent } from "@/api/entities";
import { SendEmail } from "@/api/integrations";

export default function WebhookManager() {
  const [webhookQueues, setWebhookQueues] = useState([]);

  const sendWebhook = async (event, webhookUrl, opportunityData) => {
    try {
      const payload = {
        event: event.event_type,
        timestamp: new Date().toISOString(),
        data: {
          opportunity_id: event.opportunity_id,
          opportunity: opportunityData,
          stage: event.stage,
          old_status: event.old_status,
          new_status: event.new_status,
          metadata: event.metadata,
          file_url: event.file_url
        }
      };

      // In a real implementation, this would make an HTTP POST request
      // For now, we'll simulate webhook delivery
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': generateSignature(payload)
        },
        body: JSON.stringify(payload)
      });

      await WebhookEvent.update(event.id, {
        sent: true,
        response_code: response.status
      });

    } catch (error) {
      await WebhookEvent.update(event.id, {
        sent: false,
        error_message: error.message
      });
    }
  };

  const generateSignature = (payload) => {
    // In production, use HMAC-SHA256 with webhook secret
    return 'sha256=' + btoa(JSON.stringify(payload)).substring(0, 40);
  };

  const triggerWebhook = async (eventType, opportunityId, stage, oldStatus, newStatus, metadata = {}) => {
    // Create webhook event record
    const webhookEvent = await WebhookEvent.create({
      event_type: eventType,
      opportunity_id: opportunityId,
      stage: stage,
      old_status: oldStatus,
      new_status: newStatus,
      metadata: metadata,
      sent: false
    });

    // Send to all registered webhook URLs
    // In production, this would query active API keys with webhook URLs
    const mockWebhookUrl = "https://hooks.zapier.com/hooks/catch/example";
    
    // Simulate sending webhook
    setTimeout(() => {
      sendWebhook(webhookEvent, mockWebhookUrl, {
        id: opportunityId,
        // Would fetch full opportunity data here
      });
    }, 100);
  };

  // Export function for use in other components
  window.triggerWebhook = triggerWebhook;

  return null; // This is a utility component
}