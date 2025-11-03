# Initial Questions for P4-Math AI Tutor

Before generating the full planning documents, we need to clarify the following aspects of the project:

## 1. Authentication & User Management
**Question:** Should the system require user authentication? If yes, what level of user management is needed (anonymous sessions, sign-up/login, user profiles with progress tracking)?

**Context:** The stack mentions "Firebase for auth" but it's unclear if authentication is actually required for the MVP or if this is just infrastructure that could be used.

**Answer:** Yes, implement authentication with sign-up/login capability, but also support anonymous sessions for basic functionality. Login enables profile creation for progress tracking, but progress tracking is a post-MVP feature.

## 2. Problem Types & Scope
**Question:** What are the 5+ specific problem types that must be supported to meet the success criteria? (e.g., linear equations, quadratic equations, word problems, geometry, calculus, etc.)

**Context:** Success criteria mentions "5+ problem types" but doesn't specify which types. This affects the complexity of the Socratic logic and testing.

**Answer:** Focus on 5 problem types for MVP:
1. Linear equations (e.g., 2x + 5 = 13)
2. Quadratic equations (e.g., x² - 5x + 6 = 0)
3. Word problems (translating scenarios to math)
4. Fractions (operations, simplification)
5. Geometry (special case with visual/diagram support)

## 3. Image Processing Provider
**Question:** Which vision/OCR service should be used for parsing problem screenshots? (OpenAI GPT-4 Vision, Google Cloud Vision API, Tesseract, Mathpix, or other?)

**Context:** The prompt mentions "OCR/Vision LLM parsing" but doesn't specify the provider, which affects implementation approach and API costs.

**Answer:** Use OpenAI GPT-4 Vision for image processing. This keeps everything in one API and simplifies the stack.

## 4. Math Rendering Library
**Question:** Should we use KaTeX or MathJax for LaTeX rendering? Do we need to support both input and output of LaTeX, or just output?

**Context:** Prompt mentions "LaTeX/KaTeX" but doesn't specify which library or the rendering requirements.

**Answer:** Use KaTeX for better React/TypeScript support, faster performance, and lighter bundle size. Support both input and output - students can type LaTeX and system renders it. Test examples will use LaTeX input before image processing is implemented.

## 5. Conversation History Persistence
**Question:** Should conversation history persist across sessions? If yes, where should it be stored (Firebase Firestore, local storage, or ephemeral only)?

**Context:** "conversation history" is mentioned in the UI but persistence requirements aren't clear, which affects database design.

**Answer:** Start with ephemeral conversation history (clears on page refresh) for MVP. Move to Firebase Firestore persistence post-MVP, which will tie into the progress tracking feature.

## 6. AI-SDK Agent Framework
**Question:** Which specific ai-sdk workflows/patterns should be used? (e.g., tool calling, streaming, multi-step reasoning, structured outputs?)

**Context:** The stack mentions "use ai-sdk for agent workflow construction" but doesn't specify which patterns or capabilities to leverage.

**Answer:** Use Vercel AI SDK with:
- Tool calling for structured operations
- Session memory to maintain conversation context
- Multi-step reasoning for Socratic flow
- Streaming responses pushed to post-MVP

## 7. Validation Logic
**Question:** How should the system validate student responses? Should it check mathematical equivalence (e.g., "4" = "2+2"), accept partial progress, or use the LLM for semantic validation?

**Context:** "validates responses" is mentioned but the validation approach significantly impacts the architecture and reliability.

**Answer:** Use a hybrid approach: math library (like math.js) for objective equivalence checking, and LLM for conceptual understanding and partial progress validation.

## 8. Error Handling & Stuck Students
**Question:** What should happen if a student remains stuck after 2+ hints? Should the system escalate to more direct guidance, show a worked example, or suggest moving to an easier problem?

**Context:** The Socratic approach mentions "concrete hint" after 2 turns but doesn't specify what happens next.

**Answer:** Escalate to more concrete/direct guidance after 2+ hints while still maintaining the teaching approach (avoid just giving the answer outright).

## 9. Deployment Target
**Question:** Where should the application be deployed? (Firebase Hosting, Vercel, Netlify, other?) What are the requirements for the demo video and documentation?

**Context:** Timeline mentions "deployment" but doesn't specify the target platform or deployment requirements.

**Answer:** Self-hosted deployment on custom domain. Ensure CORS is properly configured for Firebase Cloud Functions and backend endpoints. Standard documentation (README + walkthrough video) with no specific requirements at this time.

## 10. Problem Input Format
**Question:** Should the system support multiple formats for text input (plain text, LaTeX, MathML)? Can students edit/correct OCR results before starting tutoring?

**Context:** The prompt mentions both text and image input but doesn't clarify the expected text input formats or the OCR correction workflow.

**Answer:** Support both plain text and LaTeX input for MVP. OCR result editing is post-MVP - extracted text goes directly to tutoring session initially.
