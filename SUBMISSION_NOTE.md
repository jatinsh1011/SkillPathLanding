# Submission note (edit before sharing)

## Published Framer link

(https://warmhearted-calendar-672587.framer.app/)

## Code

Add your public GitHub repository or Gist URL here.

## Short note

With two more days, I would add request retry/backoff for the intentionally flaky API, analytics around searches and failed loads, and a course-detail route. I chose to keep a visible retry button because it gives the learner a clear recovery path when the course request fails. If the country request fails while courses load, the component falls back to USD rather than hiding working data; this is a deliberate product tradeoff and could be refined with a location selector.

The trickiest part was ensuring that the independent, unreliable endpoints did not cause a blank section. I am least happy that the price-location fallback is an assumption rather than a user choice.

AI used: ChatGPT/Codex assisted with the initial component structure and styling. I reviewed and adapted the data handling, error states, and currency conversion, and can explain each part of the submitted code.
