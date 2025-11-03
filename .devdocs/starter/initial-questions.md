# Initial Questions for P4-Math AI Tutor

Before generating the full planning documents, we need to clarify the following aspects of the project:

## 1. Authentication & User Management
**Question:** Should the system require user authentication? If yes, what level of user management is needed (anonymous sessions, sign-up/login, user profiles with progress tracking)?

**Context:** The stack mentions "Firebase for auth" but it's unclear if authentication is actually required for the MVP or if this is just infrastructure that could be used.

## 2. Problem Types & Scope
**Question:** What are the 5+ specific problem types that must be supported to meet the success criteria? (e.g., linear equations, quadratic equations, word problems, geometry, calculus, etc.)

**Context:** Success criteria mentions "5+ problem types" but doesn't specify which types. This affects the complexity of the Socratic logic and testing.

## 3. Image Processing Provider
**Question:** Which vision/OCR service should be used for parsing problem screenshots? (OpenAI GPT-4 Vision, Google Cloud Vision API, Tesseract, Mathpix, or other?)

**Context:** The prompt mentions "OCR/Vision LLM parsing" but doesn't specify the provider, which affects implementation approach and API costs.

## 4. Math Rendering Library
**Question:** Should we use KaTeX or MathJax for LaTeX rendering? Do we need to support both input and output of LaTeX, or just output?

**Context:** Prompt mentions "LaTeX/KaTeX" but doesn't specify which library or the rendering requirements.

## 5. Conversation History Persistence
**Question:** Should conversation history persist across sessions? If yes, where should it be stored (Firebase Firestore, local storage, or ephemeral only)?

**Context:** "conversation history" is mentioned in the UI but persistence requirements aren't clear, which affects database design.

## 6. AI-SDK Agent Framework
**Question:** Which specific ai-sdk workflows/patterns should be used? (e.g., tool calling, streaming, multi-step reasoning, structured outputs?)

**Context:** The stack mentions "use ai-sdk for agent workflow construction" but doesn't specify which patterns or capabilities to leverage.

## 7. Validation Logic
**Question:** How should the system validate student responses? Should it check mathematical equivalence (e.g., "4" = "2+2"), accept partial progress, or use the LLM for semantic validation?

**Context:** "validates responses" is mentioned but the validation approach significantly impacts the architecture and reliability.

## 8. Error Handling & Stuck Students
**Question:** What should happen if a student remains stuck after 2+ hints? Should the system escalate to more direct guidance, show a worked example, or suggest moving to an easier problem?

**Context:** The Socratic approach mentions "concrete hint" after 2 turns but doesn't specify what happens next.

## 9. Deployment Target
**Question:** Where should the application be deployed? (Firebase Hosting, Vercel, Netlify, other?) What are the requirements for the demo video and documentation?

**Context:** Timeline mentions "deployment" but doesn't specify the target platform or deployment requirements.

## 10. Problem Input Format
**Question:** Should the system support multiple formats for text input (plain text, LaTeX, MathML)? Can students edit/correct OCR results before starting tutoring?

**Context:** The prompt mentions both text and image input but doesn't clarify the expected text input formats or the OCR correction workflow.
