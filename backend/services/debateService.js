async function runDebate({ artworkTitle, artist, client, sendSSE }) {
    console.log(`⚔️ IGNITING REAL-TIME DEBATE: ${artworkTitle}`);

    if (!client) {
        // Mock stream for testing without API key
        sendSSE({ speaker: "lorenzo", text: "Ah, behold the divine light! (Mock SSE)" });
        await new Promise(r => setTimeout(r, 1500));
        sendSSE({ speaker: "edmund", text: "Hmph. Just sloppy brushwork if you ask me. (Mock SSE)" });
        return;
    }

    const conversation = [];
    const turns = 5;
    let currentSpeaker = "lorenzo";

    for (let i = 0; i < turns; i++) {
        const isLorenzo = currentSpeaker === "lorenzo";

        // Construct prompt
        let prompt = "";
        if (i === 0) {
            prompt = `You are Lorenzo, a Renaissance art curator. 
            PRAISE the artwork "${artworkTitle}" by ${artist || 'Unknown'}. 
            Be poetic. Write exactly 3 sentences.`;
        } else {
            const lastMessage = conversation[conversation.length - 1].text;
            if (isLorenzo) {
                prompt = `You are Lorenzo. The critic Edmund just said: "${lastMessage}". 
                DEFEND the artwork and counter his criticism with passion. 
                Write exactly 3 sentences. Be poetic.`;
            } else {
                prompt = `You are Edmund. The curator Lorenzo just said: "${lastMessage}". 
                DISMISS his praise as naive. Find a flaw in the artwork he missed. 
                Write exactly 3 sentences. Be harsh.`;
            }
        }

        let reply = "";

        try {
            const response = await client.chat.completions.create({
                model: "meta-llama/Llama-3.3-70B-Instruct",
                messages: [
                    { role: "system", content: "You are an AI debater. Respond in character." },
                    { role: "user", content: prompt }
                ],
                max_completion_tokens: 150
            });
            reply = response.choices[0]?.message?.content || "Indescribable...";
        } catch (err) {
            console.error(`Turn ${i + 1} failed:`, err.message);
            reply = "...";
        }

        // Add to local history
        conversation.push({ speaker: currentSpeaker, text: reply });

        // Stream to frontend
        sendSSE({ speaker: currentSpeaker, text: reply });

        // Toggle speaker
        currentSpeaker = isLorenzo ? "edmund" : "lorenzo";
    }

    console.log("Debate streaming complete.");
}

module.exports = {
    runDebate
};
