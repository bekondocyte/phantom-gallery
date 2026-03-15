// ============================================
// ORCHESTRATOR AGENT
// ============================================

/**
 * Uses an LLM to classify
 * a follow-up question about an artwork.
 *
 * This is a TRUE agent call, not a chat completion.
 */

async function orchestratorAgent({ message, client }) {
    const objective = `
A user is asking a follow-up question about a painting in a museum.

Classify the question into:
- intent: expand | historical | critique | comparison
- focus: technique | symbolism | historical_context | artist_influence | general

User question:
"${message}"

Return ONLY valid JSON.
`;

    if (!client) {
        throw new Error("No OpenAI client provided");
    }

    const response = await client.chat.completions.create({
        model: "meta-llama/Llama-3.3-70B-Instruct",
        messages: [
            { 
                role: "system", 
                content: "A logic-driven problem solver that breaks down complex scenarios into clear, step-by-step conclusions. Break down the user's question and return a structured classification. Return ONLY valid JSON." 
            },
            { role: "user", content: objective }
        ],
        response_format: { type: "json_object" }
    });

    const agentOutput = response.choices[0].message.content;

    return JSON.parse(agentOutput);
}

module.exports = {
    orchestratorAgent
};