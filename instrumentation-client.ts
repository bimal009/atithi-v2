import posthog from "posthog-js"

if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    capture_pageview: "history_change",
    capture_exceptions: true,
    person_profiles: "identified_only",
    // Every click is captured. Words on the page are hidden, so give a button you want to
    // follow a name: data-ph-capture-attribute-button="new_reservation".
    autocapture: true,
    // Screens show guest names, phones and money, so no words from the page are sent.
    mask_all_text: true,
    mask_all_element_attributes: true,
    mask_personal_data_properties: true,
    custom_personal_data_properties: ["q", "chat", "token"],
    session_recording: { maskAllInputs: true, maskTextSelector: "*", blockSelector: "img" },
  })
}
