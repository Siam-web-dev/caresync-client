"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, AlertCircle, Send, Loader2, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { apiClient } from "@/lib/api-client";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiClient.post("/contact", form);
      setSentId(res?.data?.ticketId || "received");
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Message submitted! Our support team will reply soon.");
    } catch (err) {
      toast.error(err.message || "Failed to send message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-cs-heading">
          Get in Touch
        </h1>
        <p className="text-sm text-cs-body">
          We are here to help with bookings, doctor verification, and support.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 cs-card p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-cs-heading">Contact Information</h2>
          <div className="space-y-4 text-sm text-cs-body">
            <p className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </span>
              +880 1234 567890
            </p>
            <p className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </span>
              support@caresync.com
            </p>
            <p className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </span>
              Banani, Dhaka, Bangladesh
            </p>
          </div>

          <div className="rounded-xl bg-cs-danger-soft/70 border border-cs-danger/20 p-4 flex items-start gap-2.5 text-xs text-cs-danger">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              <strong>Medical Emergency?</strong> Call emergency services (999) or
              go to the nearest hospital immediately. Do not use this contact form
              for urgent emergencies.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 cs-card-elevated p-6 sm:p-8">
          <h2 className="text-lg font-bold text-cs-heading mb-4">Send a Message</h2>

          {sentId ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-cs-success mx-auto" />
              <h3 className="text-lg font-bold text-cs-heading">Support Ticket Created</h3>
              <p className="text-xs text-cs-muted">
                Reference ID: <span className="font-mono font-bold text-cs-heading">{sentId}</span>
              </p>
              <button
                type="button"
                onClick={() => setSentId("")}
                className="cs-btn-outline px-5 py-2 text-xs"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-cs-border bg-cs-bg px-4 py-2.5 text-sm text-cs-heading"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-cs-border bg-cs-bg px-4 py-2.5 text-sm text-cs-heading"
                />
              </div>
              <input
                required
                type="text"
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-4 py-2.5 text-sm text-cs-heading"
              />
              <textarea
                required
                rows={5}
                minLength={10}
                placeholder="How can we help you?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-cs-border bg-cs-bg px-4 py-2.5 text-sm text-cs-heading"
              />
              <button
                type="submit"
                disabled={submitting}
                className="cs-btn-primary px-6 py-3 text-sm"
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                ) : (
                  <>Send Message <Send className="w-4 h-4" /></>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
