"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Send, Star } from "lucide-react";
import { submitPublicReview } from "@/app/actions/testimonial-actions";

export default function SubmitReviewPage() {
  const [formData, setFormData] = useState({
    clientName: "",
    clientRole: "",
    company: "",
    content: "",
    rating: 5,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await submitPublicReview(formData);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center font-mono text-xs text-[#81918a] hover:text-[#e87a24] transition-colors mb-8"
        >
          <ArrowLeft size={14} className="mr-2" />
          <span>BACK TO PORTFOLIO</span>
        </Link>

        <div className="bg-[#0c0f10] border border-[#1e2624]">
          <div className="p-4 bg-[#101415] border-b border-[#1e2624] flex items-center justify-between font-mono text-xs">
            <div className="text-[#e87a24] font-semibold flex items-center gap-2">
              <span className="w-2 h-2 bg-[#e87a24]" />
              <span>PEER &amp; CLIENT ENDORSEMENT</span>
            </div>
            <span className="text-[#53625b] text-[10px]">REF // SUBMISSION</span>
          </div>

          {submitted ? (
            <div className="p-8 sm:p-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto bg-[#141a18] border border-[#1e2624] flex items-center justify-center text-[#25D366]">
                <CheckCircle2 size={24} />
              </div>
              <h1 className="text-2xl font-bold text-[#e5ece8] uppercase tracking-tight">
                Thank You for Your Review
              </h1>
              <p className="text-sm text-[#81918a] max-w-md mx-auto leading-relaxed">
                Your testimonial has been submitted and will appear on the portfolio once approved.
              </p>
              <div className="pt-4">
                <Link
                  href="/"
                  className="inline-flex items-center px-5 py-2.5 bg-[#e87a24] text-[#0a0d0e] font-mono text-xs font-semibold hover:bg-[#f38a38] transition-colors"
                >
                  RETURN HOME
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#e5ece8] uppercase tracking-tight mb-2">
                  Share a Technical Review
                </h1>
                <p className="text-xs sm:text-sm text-[#81918a] leading-relaxed">
                  Worked with Janaka on a project or engineering team? A brief 2–3 sentence note on
                  delivery, architecture, or collaboration helps others evaluate his work.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] text-[#81918a] uppercase mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    placeholder="e.g. Nimal Perera"
                    className="w-full bg-[#101415] border border-[#1e2624] focus:border-[#e87a24] px-3.5 py-2.5 text-sm text-[#e5ece8] placeholder-[#53625b] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#81918a] uppercase mb-1.5">
                    Role / Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.clientRole}
                    onChange={(e) => setFormData({ ...formData, clientRole: e.target.value })}
                    placeholder="e.g. Founder / Engineering Lead"
                    className="w-full bg-[#101415] border border-[#1e2624] focus:border-[#e87a24] px-3.5 py-2.5 text-sm text-[#e5ece8] placeholder-[#53625b] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block font-mono text-[11px] text-[#81918a] uppercase mb-1.5">
                    Company or Project *
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Vibewear / Zebra Technologies"
                    className="w-full bg-[#101415] border border-[#1e2624] focus:border-[#e87a24] px-3.5 py-2.5 text-sm text-[#e5ece8] placeholder-[#53625b] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#81918a] uppercase mb-1.5">
                    Rating
                  </label>
                  <div className="flex items-center gap-1.5 bg-[#101415] border border-[#1e2624] px-3.5 py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          size={18}
                          className={star <= formData.rating ? "text-[#e87a24]" : "text-[#2d3834]"}
                          fill={star <= formData.rating ? "currentColor" : "none"}
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-mono text-xs text-[#81918a]">
                      {formData.rating}/5
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#81918a] uppercase mb-1.5">
                  Your Review *
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="What did we build together, how was the code quality / communication, and what was the outcome?"
                  className="w-full bg-[#101415] border border-[#1e2624] focus:border-[#e87a24] px-3.5 py-2.5 text-sm text-[#e5ece8] placeholder-[#53625b] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-[#e87a24] hover:bg-[#f38a38] disabled:opacity-50 text-[#0a0d0e] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="mr-2 animate-spin" />
                    SUBMITTING...
                  </>
                ) : (
                  <>
                    <Send size={14} className="mr-2" />
                    SUBMIT ENDORSEMENT
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
