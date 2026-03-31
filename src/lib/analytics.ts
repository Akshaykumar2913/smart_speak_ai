/**
 * Smart Speak Analytics Event Plan
 * 
 * This module defines the core events to track for conversion optimization
 * and user engagement analysis.
 */

export const AnalyticsEvents = {
  // Conversion Events
  SIGNUP_STARTED: 'signup_started',
  SIGNUP_COMPLETED: 'signup_completed',
  DEMO_WATCHED: 'demo_watched',
  PRICING_VIEWED: 'pricing_viewed',

  // Engagement Events
  PRACTICE_STARTED: 'practice_started',
  PRACTICE_COMPLETED: 'practice_completed',
  FEEDBACK_VIEWED: 'feedback_viewed',
  LEADERBOARD_VIEWED: 'leaderboard_viewed',
  REPORT_EXPORTED: 'report_exported',

  // Retention Events
  STREAK_MAINTAINED: 'streak_maintained',
  DAILY_CHALLENGE_COMPLETED: 'daily_challenge_completed',
};

export function trackEvent(eventName: string, properties?: Record<string, any>) {
  // In a real app, this would integrate with Segment, Mixpanel, or Google Analytics
  console.log(`[Analytics] Event: ${eventName}`, properties || {});
  
  // Example implementation for GA4:
  // if (window.gtag) {
  //   window.gtag('event', eventName, properties);
  // }
}
